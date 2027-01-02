import { router, Stack, useLocalSearchParams } from 'expo-router'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { AccessibilityInfo, FlatList, Image, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { Button, Text, TextField } from '../components'
import { WifiOffIcon } from '../components/icons'
import { useAuth } from '../context/AuthContext'
import { ApiError } from '../lib/api'
import { signOutUser } from '../services/auth.service'
import { useSuggestions } from '../skills/useSuggestions'
import { brand, chatColors, colors, gradients } from '../theme'
import { CallBar } from './call/CallBar'
import { useCall } from './call/useCall'
import ChatDialog from './ChatDialog'
import ChatHeader from './ChatHeader'
import { Composer } from './Composer'
import { ConversationsDrawer, useEdgeSwipe } from './ConversationsDrawer'
import { getConversation, getToday, MAX_TITLE_LENGTH, toTurns, type ConversationSummary } from './history'
import { ElberMessage, UserMessage } from './Messages'
import type { ChatSection } from './section'
import type { Turn } from './types'
import { useChat } from './useChat'
import { useConversations } from './useConversations'
import { useForegroundReconnect } from './useForegroundReconnect'

type LoadState = 'idle' | 'loading' | 'not_found' | 'error'

// The screen of a chat section (web/src/pages/Chat.tsx). Like the web's URL,
// the route's `id` decides which conversation is on screen (none: a new one,
// or in the diary, today's).
// It is a search param of this one screen, not a route of its own, so
// switching conversations only changes the param: same screen, same socket.
export default function ChatScreen({ section }: { section: ChatSection }) {
  const { api, daily } = section
  const { user } = useAuth()
  const name = (user?.displayName || user?.email?.split('@')[0] || 'tú').split(' ')[0]
  const { id: routeId } = useLocalSearchParams<{ id?: string }>()
  const history = useConversations(api)
  const { touch } = history
  const onConversation = useCallback(
    (id: string, title: string) => {
      touch(id, title)
      // Same screen, now with its id: nothing to load (see the effect below).
      router.setParams({ id })
    },
    [touch],
  )
  const { turns, conversation, connection, retryIn, responding, send, stop, retry, reconnectNow, reset, show, currentConversation } = useChat(
    section.transport,
    { onConversation },
  )
  useForegroundReconnect(connection, reconnectNow)
  const call = useCall({ turns, connection, send: (text) => handleSend(text, true), stop })

  const [drawerOpen, setDrawerOpen] = useState(false)
  const openDrawer = useCallback(() => setDrawerOpen(true), [])
  const closeDrawer = useCallback(() => setDrawerOpen(false), [])
  const edgeSwipe = useEdgeSwipe(openDrawer)
  // Why the conversation in the route didn't load, for that id and attempt.
  const [loadFailure, setLoadFailure] = useState<{ id: string; state: 'not_found' | 'error' } | null>(null)
  const [loadAttempt, setLoadAttempt] = useState(0)
  // In the diary, today's conversation before its first message: there is
  // nothing to load yet, and the first message starts it.
  const [unstarted, setUnstarted] = useState<string | null>(null)
  // Without an id, a failure is of finding out which day is today's.
  const failed = loadFailure && loadFailure.id === (routeId ?? '') ? loadFailure.state : null
  const loadState: LoadState = routeId
    ? routeId === conversation || routeId === unstarted
      ? 'idle'
      : (failed ?? 'loading')
    : daily
      ? (failed ?? 'loading')
      : 'idle'
  const empty = loadState === 'idle' && turns.length === 0
  const suggestions = useSuggestions(section.suggestions, empty)
  // What the delete dialog asks about: one conversation, or all of them.
  const [pendingDelete, setPendingDelete] = useState<ConversationSummary | 'all' | null>(null)
  const [deleteStatus, setDeleteStatus] = useState<'idle' | 'deleting' | 'error'>('idle')
  const [renaming, setRenaming] = useState<ConversationSummary | null>(null)

  // The diary opens on today: the backend says which day that is.
  useEffect(() => {
    if (!daily || routeId) return
    let cancelled = false
    getToday(api)
      .then((today) => {
        if (!cancelled) router.setParams({ id: today.id })
      })
      .catch(() => {
        if (!cancelled) setLoadFailure({ id: '', state: 'error' })
      })
    return () => {
      cancelled = true
    }
  }, [daily, routeId, api, loadAttempt])

  // Follows the route. When it already shows that conversation (e.g. the one
  // the first message just created) there is nothing to load.
  useEffect(() => {
    if ((routeId ?? null) === currentConversation()) return
    reset()
    if (!routeId) return
    let cancelled = false
    getConversation(api, routeId)
      .then((saved) => {
        if (!cancelled) show(saved.id, toTurns(saved.messages))
      })
      .catch(async (error: unknown) => {
        const notFound = error instanceof ApiError && error.status === 404
        // A missing diary day may just be today's, not started yet.
        if (notFound && daily) {
          const today = await getToday(api).catch(() => null)
          if (cancelled) return
          if (today?.id === routeId) {
            setUnstarted(routeId)
            return
          }
        }
        if (!cancelled) setLoadFailure({ id: routeId, state: notFound ? 'not_found' : 'error' })
      })
    return () => {
      cancelled = true
    }
  }, [routeId, loadAttempt, reset, show, currentConversation, api, daily])

  // Also what the user says during a call (`voice`): Elber then writes to be heard.
  function handleSend(text: string, voice = call.phase !== 'off') {
    const result = send(text, { voice })
    const id = currentConversation()
    if (result === 'sent' && id) touch(id)
    return result
  }

  // In the diary, back to today.
  function handleNew() {
    // The call is about the conversation on screen: changing it hangs up.
    call.hangUp()
    // Already without an id while the first message creates one: the
    // route doesn't change, so reset here.
    reset()
    router.setParams({ id: undefined })
    setDrawerOpen(false)
  }

  function handleSelect(id: string) {
    if (id !== routeId) call.hangUp()
    router.setParams({ id })
    setDrawerOpen(false)
  }

  async function handleConfirmDelete() {
    if (!pendingDelete) return
    setDeleteStatus('deleting')
    try {
      if (pendingDelete === 'all') {
        await history.removeAll()
        if (routeId) handleNew()
      } else {
        await history.remove(pendingDelete.id)
        if (pendingDelete.id === routeId) handleNew()
      }
      closeDeleteDialog()
    } catch {
      setDeleteStatus('error')
    }
  }

  function closeDeleteDialog() {
    setPendingDelete(null)
    setDeleteStatus('idle')
  }

  // The list is inverted (newest at the bottom, anchored there while Elber
  // writes), so it gets the turns newest first.
  const reversed = useMemo(() => [...turns].reverse(), [turns])
  const canRetry = connection === 'open' && !responding
  // Only the last answer can be retried (see useChat's retry).
  const lastTurnId = turns.at(-1)?.id

  // Stable, unlike `retry` (it changes with every piece of an answer), so the
  // messages that didn't change aren't drawn again.
  const latestRetry = useRef(retry)
  useEffect(() => {
    latestRetry.current = retry
  })
  const handleRetry = useCallback((id: string) => latestRetry.current(id), [])

  useAnswerAnnouncer(turns, call.phase !== 'off')

  const renderTurn = ({ item }: { item: Turn }) =>
    item.role === 'user' ? (
      <UserMessage turn={item} />
    ) : (
      <ElberMessage turn={item} canRetry={canRetry && item.id === lastTurnId} onRetry={handleRetry} />
    )

  return (
    <View style={styles.root} {...edgeSwipe}>
      {/* The swipe from the left edge opens the conversations instead of going
          back (iOS); the back button and Android's back still go to Inicio. */}
      <Stack.Screen options={{ gestureEnabled: false }} />
      {/* Under the open drawer, TalkBack must not reach the chat (VoiceOver: accessibilityViewIsModal). */}
      <SafeAreaView style={styles.flex} edges={['top']} importantForAccessibility={drawerOpen ? 'no-hide-descendants' : 'auto'}>
        <KeyboardAvoidingView style={styles.flex} behavior="padding">
          <ChatHeader connection={connection} onOpenHistory={openDrawer} onNew={daily ? undefined : handleNew} />

          {connection === 'reconnecting' && (
            <View style={styles.banner} accessibilityLiveRegion="polite">
              <View style={styles.bannerText}>
                <WifiOffIcon color={chatColors.warnText} />
                <Text size={13.5} color={chatColors.warnText}>
                  {retryIn > 0 ? `Sin conexión. Reintentando en ${retryIn} s…` : 'Sin conexión. Reintentando…'}
                </Text>
              </View>
              <Pressable accessibilityRole="button" onPress={reconnectNow} hitSlop={8}>
                <Text font="semibold" size={13.5} color={chatColors.warn} style={styles.underline}>
                  Reintentar ahora
                </Text>
              </Pressable>
            </View>
          )}

          {loadState !== 'idle' ? (
            <LoadMessage
              state={loadState}
              daily={daily}
              onNew={handleNew}
              onRetry={() => {
                setLoadFailure(null)
                setLoadAttempt((n) => n + 1)
              }}
            />
          ) : empty ? (
            <ScrollView contentContainerStyle={styles.empty} keyboardShouldPersistTaps="handled">
              <Mascot source={connection === 'connecting' ? MASCOTS.idle : MASCOTS.happy} />
              {connection === 'connecting' ? (
                <View style={styles.emptyCopy}>
                  <Text font="display" size={26} color={brand.mint} style={styles.center}>
                    Conectando con Elber…
                  </Text>
                  <Text style={styles.center}>Esto toma solo un momento.</Text>
                </View>
              ) : (
                <>
                  <View style={styles.emptyCopy}>
                    <Text font="display" size={26} color={brand.mint} style={styles.center} accessibilityRole="header">
                      Hola,{' '}
                      {/* The web paints the name with the brand gradient; a gradient can't sit inside a line of text here. */}
                      <Text font="display" size={26} color={brand.cyan}>
                        {name}
                      </Text>
                      . {section.greeting}
                    </Text>
                    <Text size={15.5} style={styles.center}>
                      {section.intro}
                    </Text>
                  </View>
                  <View style={styles.suggestions}>
                    {suggestions.map((s) => (
                      <Pressable
                        key={s}
                        accessibilityRole="button"
                        disabled={connection !== 'open'}
                        onPress={() => handleSend(s)}
                        style={({ pressed }) => [styles.suggestion, pressed && styles.suggestionPressed, connection !== 'open' && styles.dim]}
                      >
                        <Text size={14.5} color={brand.mint}>
                          {s}
                        </Text>
                      </Pressable>
                    ))}
                  </View>
                </>
              )}
            </ScrollView>
          ) : (
            <FlatList
              inverted
              data={reversed}
              keyExtractor={(t) => t.id}
              renderItem={renderTurn}
              contentContainerStyle={styles.thread}
              keyboardDismissMode={Platform.OS === 'ios' ? 'interactive' : 'on-drag'}
              keyboardShouldPersistTaps="handled"
            />
          )}

          {call.phase !== 'off' ? (
            <CallBar
              phase={call.phase}
              ready={call.ready}
              heard={call.heard}
              problem={call.problem}
              onInterrupt={call.interrupt}
              onHangUp={call.hangUp}
            />
          ) : (
            <Composer
              connection={connection}
              responding={responding}
              onSend={handleSend}
              onStop={stop}
              locked={loadState !== 'idle'}
              loading={loadState === 'loading'}
              onCall={() => void call.start()}
              notice={call.problem}
            />
          )}
        </KeyboardAvoidingView>
      </SafeAreaView>

      <ConversationsDrawer
        open={drawerOpen}
        onClose={closeDrawer}
        conversations={history.conversations}
        status={history.status}
        hasMore={history.hasMore}
        activeId={routeId}
        onNew={daily ? undefined : handleNew}
        onSelect={handleSelect}
        onRename={setRenaming}
        onDelete={setPendingDelete}
        onDeleteAll={() => setPendingDelete('all')}
        onLoadMore={history.loadMore}
        onRetry={history.reload}
      />

      {pendingDelete && (
        <ChatDialog
          title={pendingDelete === 'all' ? '¿Borrar todas las conversaciones?' : '¿Borrar esta conversación?'}
          text={
            pendingDelete === 'all'
              ? 'Se borrarán todas tus conversaciones con sus mensajes. No se puede deshacer.'
              : `«${pendingDelete.title}» se borrará con todos sus mensajes. No se puede deshacer.`
          }
          error={deleteStatus === 'error' ? 'No se pudo borrar, inténtalo de nuevo.' : undefined}
          cancel={{ title: 'Cancelar', onPress: closeDeleteDialog }}
          action={{
            title: pendingDelete === 'all' ? 'Borrar todas' : 'Borrar',
            loading: deleteStatus === 'deleting',
            onPress: () => void handleConfirmDelete(),
          }}
        />
      )}

      {renaming && <RenameDialog conversation={renaming} onSave={history.rename} onDone={() => setRenaming(null)} />}

      {connection === 'forbidden' && (
        <ChatDialog
          title="Esta sección no está disponible"
          text="Tu cuenta no tiene acceso a ella."
          action={{ title: 'Volver al inicio', onPress: () => router.replace('/inicio') }}
        />
      )}
      {connection === 'rejected' && (
        <ChatDialog
          title="Tu sesión ya no es válida"
          text="Inicia sesión otra vez para seguir hablando con Elber."
          // Signing out is enough: the root layout's guard opens the welcome screen.
          action={{ title: 'Volver a iniciar sesión', onPress: () => void signOutUser() }}
        />
      )}
    </View>
  )
}

// Tells screen readers that Elber finished (the web's aria-live thread). Only
// that it did, not the whole answer, which they can then read at their pace;
// and nothing during a call, where Elber is already talking.
function useAnswerAnnouncer(turns: Turn[], inCall: boolean) {
  const last = turns.at(-1)
  const status = last?.role === 'elber' ? last.status : null
  const live = status === 'thinking' || status === 'streaming'
  const wasLive = useRef(false)
  useEffect(() => {
    if (wasLive.current && !inCall) {
      if (status === 'done') AccessibilityInfo.announceForAccessibility('Elber respondió')
      if (status === 'error') AccessibilityInfo.announceForAccessibility('Elber no pudo responder')
    }
    wasLive.current = live
  }, [status, live, inCall])
}

interface RenameDialogProps {
  conversation: ConversationSummary
  /** Rejects if it could not be renamed. */
  onSave: (id: string, title: string) => Promise<void>
  /** Saved, unchanged or cancelled. */
  onDone: () => void
}

// The web renames in the sidebar's row; on a phone a dialog leaves room for
// the keyboard. Saving an empty or unchanged title just closes it.
function RenameDialog({ conversation, onSave, onDone }: RenameDialogProps) {
  const [draft, setDraft] = useState(conversation.title)
  const [status, setStatus] = useState<'editing' | 'saving' | 'error'>('editing')

  async function save() {
    if (status === 'saving') return
    const clean = draft.replace(/\s+/g, ' ').trim()
    if (clean === '' || clean === conversation.title) return onDone()
    setStatus('saving')
    try {
      await onSave(conversation.id, clean)
      onDone()
    } catch {
      // Stays open so the title isn't lost.
      setStatus('error')
    }
  }

  return (
    <ChatDialog
      mascot={false}
      title="Renombrar conversación"
      error={status === 'error' ? 'No se pudo renombrar, inténtalo de nuevo.' : undefined}
      cancel={{ title: 'Cancelar', onPress: onDone }}
      action={{ title: 'Guardar', loading: status === 'saving', onPress: () => void save() }}
    >
      <TextField
        label="Nuevo título"
        value={draft}
        maxLength={MAX_TITLE_LENGTH}
        autoFocus
        selectTextOnFocus
        returnKeyType="done"
        editable={status !== 'saving'}
        onChangeText={(t) => {
          setDraft(t)
          if (status === 'error') setStatus('editing')
        }}
        onSubmitEditing={() => void save()}
      />
    </ChatDialog>
  )
}

const MASCOTS = {
  idle: require('../../assets/images/elber.webp'),
  happy: require('../../assets/images/elber_happy.webp'),
  surprise: require('../../assets/images/elber_surprise.webp'),
}

function Mascot({ source }: { source: number }) {
  return (
    <View style={styles.mascotWrap}>
      <View style={styles.mascotGlow} pointerEvents="none" />
      <Image source={source} style={styles.mascot} resizeMode="contain" accessibilityLabel="Elber" />
    </View>
  )
}

function LoadMessage({ state, daily, onNew, onRetry }: { state: Exclude<LoadState, 'idle'>; daily: boolean; onNew: () => void; onRetry: () => void }) {
  return (
    <ScrollView contentContainerStyle={styles.empty}>
      <Mascot source={state === 'loading' ? MASCOTS.idle : MASCOTS.surprise} />
      <View style={styles.emptyCopy}>
        {state === 'loading' && (
          <Text font="display" size={26} color={brand.mint} style={styles.center}>
            Cargando conversación…
          </Text>
        )}
        {state === 'not_found' && (
          <>
            <Text font="display" size={26} color={brand.mint} style={styles.center}>
              {daily ? 'No encontré este día' : 'No encontré esta conversación'}
            </Text>
            <Text style={styles.center}>
              {daily ? 'Puede que lo hayas borrado. Platícame de hoy cuando quieras.' : 'Puede que la hayas borrado. Empieza una nueva cuando quieras.'}
            </Text>
          </>
        )}
        {state === 'error' && (
          <>
            <Text font="display" size={26} color={brand.mint} style={styles.center}>
              No pude cargar esta conversación
            </Text>
            <Text style={styles.center}>Revisa tu conexión e inténtalo de nuevo.</Text>
          </>
        )}
      </View>
      {state === 'not_found' && <Button title={daily ? 'Ir a hoy' : 'Nueva conversación'} onPress={onNew} />}
      {state === 'error' && <Button title="Reintentar" onPress={onRetry} />}
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg, backgroundImage: gradients.screen },
  flex: { flex: 1 },
  center: { textAlign: 'center' },
  underline: { textDecorationLine: 'underline' },
  dim: { opacity: 0.5 },
  banner: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'center',
    columnGap: 12,
    rowGap: 6,
    paddingVertical: 9,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: chatColors.bannerLine,
    backgroundColor: chatColors.bannerBg,
  },
  bannerText: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  empty: { flexGrow: 1, alignItems: 'center', justifyContent: 'center', gap: 24, paddingVertical: 32, paddingHorizontal: 20 },
  emptyCopy: { gap: 10, maxWidth: 540 },
  mascotWrap: { width: 128, height: 128, alignItems: 'center', justifyContent: 'center' },
  mascotGlow: { position: 'absolute', width: 188, height: 188, backgroundImage: gradients.glow },
  mascot: { width: 128, height: 128 },
  suggestions: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 10 },
  suggestion: {
    paddingVertical: 11,
    paddingHorizontal: 16,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: chatColors.suggestionLine,
    backgroundColor: chatColors.suggestionBg,
  },
  suggestionPressed: { borderColor: brand.cyan },
  thread: { gap: 22, paddingHorizontal: 16, paddingVertical: 20 },
})
