import { router, Tabs } from 'expo-router'
import { StyleSheet } from 'react-native'
import { Text, TIGHT_TEXT_SCALE } from '../../../components'
import { ChatIcon, HomeIcon, SettingsIcon } from '../../../components/icons'
import { CHAT } from '../../../chat/section'
import { colors } from '../../../theme'

// The phone's navigation (the web has its own on top of Inicio). Chat is a
// button more than a tab: it opens a new conversation over the tabs, where the
// bar would take room from the message box and the call.
export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        sceneStyle: { backgroundColor: colors.bg },
        tabBarStyle: styles.bar,
        tabBarActiveTintColor: colors.accent,
        tabBarInactiveTintColor: colors.textMuted,
        // Ours, for the app's font and a limit to how much it grows.
        tabBarLabel: ({ color, children }) => (
          <Text font="semibold" size={11} color={color as string} maxFontSizeMultiplier={TIGHT_TEXT_SCALE} numberOfLines={1}>
            {children}
          </Text>
        ),
      }}
    >
      <Tabs.Screen name="(inicio)" options={{ title: 'Inicio', tabBarIcon: ({ color }) => <HomeIcon color={color as string} /> }} />
      <Tabs.Screen
        name="nuevo-chat"
        options={{
          title: 'Chat',
          tabBarAccessibilityLabel: 'Chat, nueva conversación',
          tabBarIcon: ({ color }) => <ChatIcon size={24} color={color as string} />,
        }}
        listeners={{
          tabPress: (e) => {
            e.preventDefault()
            // Not push: a double tap would open two chats, each with its socket.
            router.navigate(CHAT.path)
          },
        }}
      />
      <Tabs.Screen name="(ajustes)" options={{ title: 'Ajustes', tabBarIcon: ({ color }) => <SettingsIcon color={color as string} /> }} />
    </Tabs>
  )
}

const styles = StyleSheet.create({
  bar: { backgroundColor: colors.bg, borderTopWidth: 1, borderTopColor: colors.wellBorder },
})
