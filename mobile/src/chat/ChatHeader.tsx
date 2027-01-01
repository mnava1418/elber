import { router } from 'expo-router'
import { Pressable, StyleSheet, View } from 'react-native'
import { Logo, Text, TIGHT_TEXT_SCALE } from '../components'
import { BackIcon, MenuIcon, NewChatIcon } from '../components/icons'
import { brand, chatColors, colors } from '../theme'
import type { ConnectionState } from './types'

// The web's labels (web/src/chat/ChatHeader.tsx).
const STATUS: Record<ConnectionState, string> = {
  connecting: 'Conectando…',
  open: 'Conectado',
  reconnecting: 'Reconectando…',
  rejected: 'Sesión inválida',
  forbidden: 'Sin acceso',
}

const DOT: Record<ConnectionState, string> = {
  connecting: brand.mint,
  open: brand.cyan,
  reconnecting: brand.orange,
  rejected: chatColors.error,
  forbidden: chatColors.error,
}

type ChatHeaderProps = {
  connection: ConnectionState
  onOpenHistory: () => void
  /** Left out where there is no new conversation (the diary). */
  onNew?: () => void
}

// Back to Inicio, the history, the logo, the connection's state and a new
// conversation. The user menu of the web lives in Inicio here (sign out).
export default function ChatHeader({ connection, onOpenHistory, onNew }: ChatHeaderProps) {
  return (
    <View style={styles.header}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Volver al inicio"
        // Only 6 px from the menu button: no extra touch area on that side, or a tap on the menu would go back.
        hitSlop={{ top: 10, bottom: 10, left: 10, right: 3 }}
        onPress={() => (router.canGoBack() ? router.back() : router.replace('/inicio'))}
        style={styles.back}
      >
        <BackIcon color={colors.textHeading} />
      </Pressable>
      {/* Next to back, on the side the drawer comes from: where the thumb goes. */}
      <Pressable accessibilityRole="button" accessibilityLabel="Abrir conversaciones" hitSlop={{ top: 6, bottom: 6, left: 3, right: 6 }} onPress={onOpenHistory} style={styles.icon}>
        <MenuIcon color={colors.textHeading} />
      </Pressable>
      <Logo size="sm" />
      <View style={styles.spacer} />
      <View style={styles.status} accessible accessibilityRole="text" accessibilityLabel={`Estado: ${STATUS[connection]}`}>
        <View style={[styles.dot, { backgroundColor: DOT[connection], boxShadow: `0 0 8px ${DOT[connection]}` }]} />
        <Text size={12.5} maxFontSizeMultiplier={TIGHT_TEXT_SCALE} numberOfLines={1} style={styles.statusText}>
          {STATUS[connection]}
        </Text>
      </View>
      {onNew && (
        <Pressable accessibilityRole="button" accessibilityLabel="Nueva conversación" hitSlop={6} onPress={onNew} style={[styles.icon, styles.last]}>
          <NewChatIcon color={colors.textHeading} />
        </Pressable>
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    minHeight: 56,
    paddingHorizontal: 12,
    borderBottomWidth: 1,
    borderBottomColor: chatColors.headerLine,
    backgroundColor: chatColors.headerBg,
  },
  back: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center', marginLeft: -4 },
  spacer: { flex: 1 },
  icon: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center' },
  last: { marginRight: -4 },
  status: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    flexShrink: 1,
    minHeight: 28,
    paddingHorizontal: 10,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: chatColors.line,
    backgroundColor: chatColors.statusBg,
  },
  statusText: { flexShrink: 1 },
  dot: { width: 7, height: 7, borderRadius: 4 },
})
