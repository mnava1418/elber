import type { ReactNode } from 'react'
import { Image, KeyboardAvoidingView, Modal, Pressable, StyleSheet, View } from 'react-native'
import { Button, Text } from '../components'
import { chatColors, colors, shadows } from '../theme'

type ChatDialogProps = {
  title: string
  text?: string
  action: { title: string; onPress: () => void; loading?: boolean; disabled?: boolean }
  // With it, the dialog can be dismissed: its button, the backdrop and Android's back.
  cancel?: { title: string; onPress: () => void }
  // Shown under the text, e.g. why a deletion failed.
  error?: string
  // Fields between the text and the buttons (renaming).
  children?: ReactNode
  // Elber surprised over the card; left out where it would feel alarming (renaming).
  mascot?: boolean
}

// The chat's dialogs (.chat-dialog): an invalid session (one way out), or a
// question like deleting a conversation (cancel and confirm).
export default function ChatDialog({ title, text, action, cancel, error, children, mascot = true }: ChatDialogProps) {
  const dismiss = cancel?.onPress ?? action.onPress
  return (
    <Modal transparent animationType="fade" statusBarTranslucent onRequestClose={dismiss}>
      <KeyboardAvoidingView style={styles.backdrop} behavior="padding">
        {cancel && <Pressable style={StyleSheet.absoluteFill} onPress={cancel.onPress} accessibilityLabel={cancel.title} />}
        <View style={[styles.dialog, !mascot && styles.plain]} accessibilityRole="alert" accessibilityViewIsModal>
          {mascot && <Image source={require('../../assets/images/elber_surprise.webp')} style={styles.mascot} resizeMode="contain" />}
          <Text font="display" size={22} color={colors.textHeading} style={styles.center} accessibilityRole="header">
            {title}
          </Text>
          {text ? (
            <Text size={15} style={styles.center}>
              {text}
            </Text>
          ) : null}
          {children}
          {error ? (
            <Text size={14} color={chatColors.errorIcon} style={styles.center} accessibilityLiveRegion="polite">
              {error}
            </Text>
          ) : null}
          <View style={styles.actions}>
            {cancel && <Button title={cancel.title} variant="ghost" size="lg" onPress={cancel.onPress} style={styles.flex} />}
            <Button
              title={action.title}
              size="lg"
              loading={action.loading}
              disabled={action.disabled}
              onPress={action.onPress}
              style={styles.flex}
            />
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  )
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 20, backgroundColor: chatColors.dialogBackdrop },
  dialog: {
    width: '100%',
    maxWidth: 400,
    gap: 8,
    paddingTop: 64,
    paddingHorizontal: 28,
    paddingBottom: 28,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: chatColors.composerLine,
    backgroundColor: chatColors.dialogBg,
    boxShadow: shadows.dialog,
  },
  plain: { paddingTop: 28, gap: 14 },
  mascot: { position: 'absolute', top: -54, width: 104, height: 104, alignSelf: 'center' },
  center: { textAlign: 'center' },
  flex: { flex: 1 },
  actions: { flexDirection: 'row', gap: 10, marginTop: 16 },
})
