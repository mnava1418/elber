import { Image, RefreshControl, StyleSheet, View } from 'react-native'
import { GradientText, Logo, Screen, Text } from '../../../../components'
import { useAuth } from '../../../../context/AuthContext'
import ChatCard from '../../../../inicio/ChatCard'
import DiaryCard from '../../../../inicio/DiaryCard'
import TrainingCard from '../../../../inicio/TrainingCard'
import { longToday } from '../../../../inicio/format'
import { useInicio } from '../../../../inicio/useInicio'
import { useReloadOnReturn } from '../../../../inicio/useReloadOnReturn'
import { colors } from '../../../../theme'

// The dashboard: a card per section, each showing how the day goes there
// (web/src/pages/Inicio.tsx). Its cards open the sections, and back returns here.
export default function Inicio() {
  const { user } = useAuth()
  const { chat, diary, training, refreshing, refresh, reload } = useInicio()
  const markLoaded = useReloadOnReturn(reload)
  const name = user?.displayName?.split(' ')[0] || user?.email?.split('@')[0] || ''

  // For a card that failed, and for pulling down: both load every card again.
  const retry = {
    retrying: refreshing,
    onRetry: () => {
      markLoaded()
      void refresh()
    },
  }

  return (
    <Screen
      contentStyle={styles.content}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={retry.onRetry}
          tintColor={colors.accent}
          colors={[colors.accent]}
          progressBackgroundColor={colors.surface}
        />
      }
    >
      <View style={styles.nav}>
        <Logo size="sm" />
      </View>

      <View style={styles.hero}>
        <Image source={require('../../../../../assets/images/elber_happy.webp')} style={styles.mascot} resizeMode="contain" />
        <View style={styles.heroText}>
          <View style={styles.greeting} accessible accessibilityRole="header" accessibilityLabel={name ? `Hola, ${name}` : 'Hola'}>
            <Text font="display" size={32} color={colors.textHeading}>
              Hola{name ? ', ' : ''}
            </Text>
            {name ? (
              <GradientText font="display" size={32}>
                {name}
              </GradientText>
            ) : null}
          </View>
          <Text size={16}>{longToday()} · Así va tu día.</Text>
        </View>
      </View>

      <ChatCard state={chat} {...retry} />
      <DiaryCard state={diary} {...retry} />
      <TrainingCard state={training} {...retry} />
    </Screen>
  )
}

const styles = StyleSheet.create({
  content: { gap: 20, paddingBottom: 32 },
  nav: { minHeight: 44, justifyContent: 'center', paddingHorizontal: 8 },
  hero: { flexDirection: 'row', alignItems: 'center', gap: 16, paddingHorizontal: 4, marginBottom: 8 },
  mascot: { width: 64, height: 64 },
  heroText: { flex: 1, gap: 2 },
  greeting: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center' },
})
