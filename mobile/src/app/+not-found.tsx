import { router } from 'expo-router'
import { Image, StyleSheet } from 'react-native'
import { Button, Screen, Text } from '../components'
import { useAuth } from '../context/AuthContext'
import { colors } from '../theme'

// A link to a screen that doesn't exist (web/src/pages/NotFound.tsx).
export default function NotFound() {
  const { user } = useAuth()
  return (
    <Screen contentStyle={styles.content}>
      <Image source={require('../../assets/images/elber_surprise.webp')} style={styles.mascot} resizeMode="contain" />
      <Text font="display" size={26} color={colors.textHeading} style={styles.center} accessibilityRole="header">
        Esta página se nos perdió
      </Text>
      <Text style={styles.center}>Busqué por todos lados y no la encontré. Puede que no exista o que la hayan movido.</Text>
      <Button title="Volver al inicio" size="lg" onPress={() => router.replace(user ? '/inicio' : '/')} />
    </Screen>
  )
}

const styles = StyleSheet.create({
  content: { alignItems: 'center', justifyContent: 'center', gap: 16, paddingHorizontal: 24 },
  mascot: { width: 128, height: 128 },
  center: { textAlign: 'center' },
})
