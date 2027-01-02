import { Stack } from 'expo-router'
import { colors } from '../../../../theme'

export const unstable_settings = { anchor: 'ajustes' }

// Ajustes and its pages.
export default function TabLayout() {
  return <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.bg } }} />
}
