import { Stack } from 'expo-router'
import { colors } from '../../theme'

// The tabs are the hub: a section opened straight (e.g. a deep link to a
// conversation) still has Inicio under it to go back to.
export const unstable_settings = { anchor: '(tabs)' }

// Screens for a signed-in user. The root layout only lets this group in with a session.
// What is next to the tabs, not inside them, covers the tab bar: the chat and the diary.
export default function AppLayout() {
  return <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.bg } }} />
}
