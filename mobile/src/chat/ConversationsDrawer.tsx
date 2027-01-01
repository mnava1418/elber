import { useEffect, useMemo, useState } from 'react'
import { AccessibilityInfo, Animated, BackHandler, PanResponder, Pressable, SectionList, StyleSheet, useWindowDimensions, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { Text } from '../components'
import { CloseIcon, EditIcon, PlusIcon, TrashIcon } from '../components/icons'
import { brand, chatColors, colors } from '../theme'
import type { ConversationSummary } from './history'
import { groupByDate, type ListStatus } from './useConversations'

interface Props {
  open: boolean
  onClose: () => void
  conversations: ConversationSummary[]
  status: ListStatus
  hasMore: boolean
  /** The conversation on screen. */
  activeId?: string
  /** Left out where there is no new conversation (the diary: one per day). */
  onNew?: () => void
  onSelect: (id: string) => void
  onRename: (conversation: ConversationSummary) => void
  onDelete: (conversation: ConversationSummary) => void
  onDeleteAll: () => void
  onLoadMore: () => void
  onRetry: () => void
}

const DURATION = 220
// How far from the left edge a swipe must start to open the drawer, and how far it must go.
const EDGE = 30
const SWIPE = 40

// A horizontal swipe, not a vertical scroll that drifts sideways.
const isHorizontal = (dx: number, dy: number) => Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(dy) * 1.5

// Builds pan handlers that call `onSwipe` once a swipe matching `starts` covers
// `SWIPE` px in `direction`. They claim the touch only on the capture phase of
// a move, so taps and vertical scrolls underneath still work. `onSwipe` must be
// stable (useCallback): a new one rebuilds the responder.
function useSwipe(direction: 1 | -1, starts: (x0: number) => boolean, onSwipe: () => void) {
  return useMemo(
    () =>
      PanResponder.create({
        onMoveShouldSetPanResponderCapture: (_, g) => starts(g.x0) && isHorizontal(g.dx, g.dy) && g.dx * direction > 0,
        onPanResponderRelease: (_, g) => {
          if (g.dx * direction >= SWIPE) onSwipe()
        },
      }).panHandlers,
    [direction, starts, onSwipe],
  )
}

const fromEdge = (x0: number) => x0 <= EDGE
const anywhere = () => true

/** Spread on the chat's root: a swipe from the left edge opens the drawer. */
export function useEdgeSwipe(onOpen: () => void) {
  return useSwipe(1, fromEdge, onOpen)
}

// The web's sidebar as it is on phones (web/src/chat/Sidebar.tsx): a drawer
// over the chat, from the left. It isn't a Modal, so the rename and delete
// dialogs (which are) can open over it.
export function ConversationsDrawer(props: Props) {
  const { open, onClose } = props
  const { width } = useWindowDimensions()
  const insets = useSafeAreaInsets()
  const panelWidth = Math.min(320, width * 0.85)
  const [progress] = useState(() => new Animated.Value(0))
  // Stays mounted while it slides out. Set while rendering, React's way to
  // follow a prop without an extra pass.
  const [mounted, setMounted] = useState(open)
  if (open && !mounted) setMounted(true)
  // Swiping the panel back to the left closes it.
  const closeSwipe = useSwipe(-1, anywhere, onClose)

  useEffect(() => {
    let cancelled = false
    void AccessibilityInfo.isReduceMotionEnabled().then((reduce) => {
      if (cancelled) return
      Animated.timing(progress, { toValue: open ? 1 : 0, duration: reduce ? 0 : DURATION, useNativeDriver: true }).start(({ finished }) => {
        if (finished && !open && !cancelled) setMounted(false)
      })
    })
    return () => {
      cancelled = true
    }
  }, [open, progress])

  // Android's back closes the drawer before leaving the chat.
  useEffect(() => {
    if (!open) return
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      onClose()
      return true
    })
    return () => sub.remove()
  }, [open, onClose])

  if (!mounted) return null
  const translateX = progress.interpolate({ inputRange: [0, 1], outputRange: [-panelWidth, 0] })

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents={open ? 'auto' : 'none'}>
      <Animated.View style={[StyleSheet.absoluteFill, styles.backdrop, { opacity: progress }]}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} accessibilityLabel="Cerrar conversaciones" />
      </Animated.View>
      <Animated.View
        style={[styles.panel, { width: panelWidth, paddingTop: insets.top, paddingBottom: insets.bottom, transform: [{ translateX }] }]}
        accessibilityViewIsModal
        // VoiceOver's two-finger Z.
        onAccessibilityEscape={onClose}
        accessibilityLabel="Conversaciones"
        {...closeSwipe}
      >
        <Panel {...props} />
      </Animated.View>
    </View>
  )
}

function Panel({ conversations, status, hasMore, activeId, onClose, onNew, onSelect, onRename, onDelete, onDeleteAll, onLoadMore, onRetry }: Props) {
  const sections = useMemo(() => groupByDate(conversations).map((g) => ({ title: g.label, data: g.items })), [conversations])
  // After an error, only the Reintentar button loads again (no retry loop).
  const autoLoad = hasMore && status === 'idle'

  return (
    <>
      <View style={styles.head}>
        <Text font="display" size={16} color={colors.textHeading} accessibilityRole="header">
          Conversaciones
        </Text>
        <Pressable accessibilityRole="button" accessibilityLabel="Cerrar conversaciones" onPress={onClose} hitSlop={8} style={styles.iconButton}>
          <CloseIcon color={colors.text} />
        </Pressable>
      </View>

      {onNew && (
        <Pressable accessibilityRole="button" onPress={onNew} style={({ pressed }) => [styles.new, pressed && styles.pressed]}>
          <PlusIcon color={brand.mint} />
          <Text font="semibold" size={14.5} color={brand.mint}>
            Nueva conversación
          </Text>
        </Pressable>
      )}

      <SectionList
        sections={sections}
        keyExtractor={(c) => c.id}
        stickySectionHeadersEnabled={false}
        contentContainerStyle={styles.list}
        onEndReached={autoLoad ? onLoadMore : undefined}
        onEndReachedThreshold={0.5}
        renderSectionHeader={({ section }) => (
          <Text size={11.5} color={chatColors.muted} style={styles.group} accessibilityRole="header">
            {section.title.toUpperCase()}
          </Text>
        )}
        renderItem={({ item }) => {
          const active = item.id === activeId
          return (
            <View style={[styles.row, active && styles.rowActive]}>
              <Pressable
                accessibilityRole="button"
                accessibilityState={{ selected: active }}
                onPress={() => onSelect(item.id)}
                style={styles.item}
              >
                <Text size={14.5} color={active ? brand.mint : chatColors.ink} numberOfLines={1}>
                  {item.title}
                </Text>
              </Pressable>
              <Pressable accessibilityRole="button" accessibilityLabel={`Renombrar «${item.title}»`} onPress={() => onRename(item)} hitSlop={4} style={styles.action}>
                <EditIcon color={colors.text} />
              </Pressable>
              <Pressable accessibilityRole="button" accessibilityLabel={`Borrar «${item.title}»`} onPress={() => onDelete(item)} hitSlop={4} style={styles.action}>
                <TrashIcon color={chatColors.errorIcon} />
              </Pressable>
            </View>
          )
        }}
        ListFooterComponent={
          <View style={styles.footer}>
            {status === 'loading' && <Text size={13.5}>Cargando…</Text>}
            {status === 'idle' && conversations.length === 0 && <Text size={13.5}>Aún no tienes conversaciones.</Text>}
            {status === 'error' && (
              <Text size={13.5}>
                No se pudieron cargar.{' '}
                <Text size={13.5} font="semibold" color={brand.cyan} onPress={conversations.length ? onLoadMore : onRetry} accessibilityRole="button">
                  Reintentar
                </Text>
              </Text>
            )}
          </View>
        }
      />

      {conversations.length > 0 && (
        <Pressable accessibilityRole="button" onPress={onDeleteAll} style={({ pressed }) => [styles.clear, pressed && styles.pressed]}>
          <TrashIcon color={chatColors.errorIcon} />
          <Text size={14} color={chatColors.errorIcon}>
            Borrar todas
          </Text>
        </Pressable>
      )}
    </>
  )
}

const styles = StyleSheet.create({
  backdrop: { backgroundColor: chatColors.dialogBackdrop },
  panel: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    borderRightWidth: 1,
    borderRightColor: chatColors.headerLine,
    backgroundColor: colors.bg,
  },
  head: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: 56, paddingLeft: 18, paddingRight: 10 },
  iconButton: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center' },
  new: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginHorizontal: 12,
    marginBottom: 8,
    paddingVertical: 11,
    paddingHorizontal: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: chatColors.suggestionLine,
    backgroundColor: chatColors.suggestionBg,
  },
  pressed: { opacity: 0.7 },
  list: { paddingHorizontal: 8, paddingBottom: 12 },
  group: { letterSpacing: 0.7, paddingTop: 16, paddingBottom: 6, paddingHorizontal: 10 },
  row: { flexDirection: 'row', alignItems: 'center', borderRadius: 10 },
  rowActive: { backgroundColor: chatColors.stepIconBg },
  item: { flex: 1, paddingVertical: 11, paddingLeft: 10 },
  action: { width: 36, height: 40, alignItems: 'center', justifyContent: 'center' },
  footer: { paddingVertical: 12, paddingHorizontal: 10 },
  clear: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderTopWidth: 1,
    borderTopColor: chatColors.headerLine,
  },
})
