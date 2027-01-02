import Constants from 'expo-constants'
import { router } from 'expo-router'
import { useState } from 'react'
import { Alert, Pressable, StyleSheet, View } from 'react-native'
import { Button, Card, Screen, Text, TIGHT_TEXT_SCALE } from '../../../../components'
import { ChevronIcon, SparkIcon } from '../../../../components/icons'
import { useAuth } from '../../../../context/AuthContext'
import { signOutUser } from '../../../../services/auth.service'
import { brand, colors } from '../../../../theme'

// Who is signed in, and what is set once in a while: the skills and signing out.
// Everything here is already in the app: it makes no requests.
export default function Settings() {
  const { user } = useAuth()
  const [leaving, setLeaving] = useState(false)
  const email = user?.email ?? ''
  const name = user?.displayName || email.split('@')[0] || ''

  async function signOut() {
    setLeaving(true)
    try {
      // The root layout's guard sends the user back to the welcome screen.
      await signOutUser()
    } catch {
      setLeaving(false)
      Alert.alert('No se pudo cerrar la sesión', 'Inténtalo de nuevo.')
    }
  }

  const askSignOut = () =>
    Alert.alert('¿Cerrar sesión?', 'Tendrás que volver a entrar con tu correo y contraseña.', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Cerrar sesión', style: 'destructive', onPress: () => void signOut() },
    ])

  return (
    <Screen contentStyle={styles.content}>
      <Text font="display" size={28} color={colors.textHeading} accessibilityRole="header" style={styles.title}>
        Ajustes
      </Text>

      <Card style={styles.row}>
        <View style={styles.avatar} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
          <Text font="display" size={22} color={brand.mint} maxFontSizeMultiplier={TIGHT_TEXT_SCALE}>
            {name.charAt(0).toUpperCase()}
          </Text>
        </View>
        <View style={styles.rowText} accessible>
          <Text font="display" size={19} color={colors.textHeading}>
            {name}
          </Text>
          <Text size={14}>{email}</Text>
        </View>
      </Card>

      <Pressable accessibilityRole="link" accessibilityLabel="Skills, elige qué puede hacer Elber" onPress={() => router.push('/skills')}>
        {({ pressed }) => (
          <Card style={[styles.row, pressed && styles.pressed]}>
            <View style={styles.icon}>
              <SparkIcon color={colors.accent} />
            </View>
            <View style={styles.rowText}>
              <Text font="semibold" size={16} color={colors.textHeading}>
                Skills
              </Text>
              <Text size={14}>Elige qué puede hacer Elber</Text>
            </View>
            <View style={styles.forward}>
              <ChevronIcon size={18} color={colors.textMuted} />
            </View>
          </Card>
        )}
      </Pressable>

      <View style={styles.bottom}>
        <Button title="Cerrar sesión" variant="ghost" size="lg" loading={leaving} onPress={askSignOut} />
        <Text size={13} color={colors.textMuted} style={styles.version}>
          {versionText()}
        </Text>
      </View>
    </Screen>
  )
}

// The build number tells TestFlight's versions apart: the version stays the same.
function versionText() {
  const build = Constants.platform?.ios?.buildNumber
  return `Versión ${Constants.expoConfig?.version ?? '?'}${build ? ` (${build})` : ''}`
}

const styles = StyleSheet.create({
  content: { gap: 16, paddingBottom: 24 },
  title: { paddingHorizontal: 4, marginBottom: 4 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 14, padding: 18 },
  rowText: { flex: 1, gap: 2 },
  pressed: { borderColor: colors.accent },
  avatar: { width: 52, height: 52, borderRadius: 26, alignItems: 'center', justifyContent: 'center', backgroundColor: brand.secondary },
  icon: { width: 46, height: 46, borderRadius: 14, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.accentBg },
  // The icon points down.
  forward: { transform: [{ rotate: '-90deg' }] },
  // At the end of the screen, away from what is used more.
  bottom: { marginTop: 'auto', gap: 14, paddingTop: 16 },
  version: { textAlign: 'center' },
})
