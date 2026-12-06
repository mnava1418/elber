import { Pressable, StyleSheet, View } from 'react-native'
import { Text } from '../components'
import { CheckIcon } from '../components/icons'
import { colors } from '../theme'
import type { TrainingSession, TrainingSummary } from './api'
import { Kicker, TrCard } from './pieces'
import { longDay } from './plan'

interface Props {
  date: string
  today: string
  session: TrainingSession | null
  nextRoutine: TrainingSummary['nextRoutine']
  onBackToToday: () => void
}

// One day, today unless another is picked in the calendar
// (web/src/training/DayCard.tsx). For now it only shows the day: marking it
// arrives in phase 11.
export function DayCard({ date, today, session, nextRoutine, onBackToToday }: Props) {
  const isToday = date === today
  const title = session
    ? session.routineName
      ? `Entrenaste ${session.routineName}`
      : isToday
        ? 'Entrenaste hoy'
        : 'Entrenaste este día'
    : isToday
      ? nextRoutine
        ? `Te toca ${nextRoutine.name}`
        : '¿Entrenaste hoy?'
      : '¿Entrenaste este día?'

  return (
    <TrCard>
      <View style={styles.head}>
        <Kicker>{isToday ? 'Hoy' : longDay(date)}</Kicker>
        {!isToday && (
          <Pressable accessibilityRole="button" onPress={onBackToToday} hitSlop={8}>
            <Text font="semibold" size={14} color={colors.accent}>
              Volver a hoy
            </Text>
          </Pressable>
        )}
      </View>
      <View style={styles.title}>
        {session && <CheckIcon size={20} color={colors.accent} />}
        <Text font="display" size={22} color={colors.textHeading} style={styles.flex}>
          {title}
        </Text>
      </View>
    </TrCard>
  )
}

const styles = StyleSheet.create({
  head: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  title: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  flex: { flexShrink: 1 },
})
