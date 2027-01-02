import { Stack } from 'expo-router'
import { colors } from '../../../../theme'

export const unstable_settings = { anchor: 'inicio' }

// Inicio and what opens from its cards with the tab bar still there.
export default function TabLayout() {
  return <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.bg } }} />
}
