import type { ReactNode } from 'react'
import { KeyboardAvoidingView, Modal, Platform, ScrollView, StyleSheet, View } from 'react-native'
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context'
import { Button, Text, TIGHT_TEXT_SCALE } from '../components'
import { colors, gradients } from '../theme'

interface Props {
  title: string
  saveTitle: string
  busy: boolean
  onSave: () => void
  onCancel: () => void
  children: ReactNode
}

// The web edits plans, the profile and measurements inline in their cards.
// On a phone those forms are long and the keyboard covers half the screen,
// so they open in a sheet of their own that scrolls above the keyboard.
export function FormSheet({ title, saveTitle, busy, onSave, onCancel, children }: Props) {
  return (
    <Modal visible animationType="slide" presentationStyle="pageSheet" onRequestClose={busy ? () => {} : onCancel}>
      {/* A Modal is its own native window: it needs its own safe-area provider. */}
      <SafeAreaProvider>
        <View style={styles.root}>
          <SafeAreaView style={styles.flex} edges={['top', 'bottom']}>
            <View style={styles.head}>
              <Button title="Cancelar" variant="ghost" disabled={busy} onPress={onCancel} maxTextScale={TIGHT_TEXT_SCALE} />
              <Text font="display" size={16} color={colors.textHeading} style={styles.title} maxFontSizeMultiplier={TIGHT_TEXT_SCALE} numberOfLines={2} accessibilityRole="header">
                {title}
              </Text>
              <Button title={saveTitle} loading={busy} onPress={onSave} maxTextScale={TIGHT_TEXT_SCALE} />
            </View>
            <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
              <ScrollView contentContainerStyle={styles.body} keyboardShouldPersistTaps="handled" keyboardDismissMode="interactive">
                {children}
              </ScrollView>
            </KeyboardAvoidingView>
          </SafeAreaView>
        </View>
      </SafeAreaProvider>
    </Modal>
  )
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg, backgroundImage: gradients.screen },
  flex: { flex: 1 },
  head: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  title: { flex: 1, textAlign: 'center' },
  body: { gap: 14, padding: 16, paddingBottom: 40 },
})
