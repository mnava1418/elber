import { useState } from 'react'
import { Pressable, StyleSheet, View } from 'react-native'
import { Button, Text } from '../components'
import { CheckIcon } from '../components/icons'
import { colors } from '../theme'
import type { TrainingSession, TrainingSummary } from './api'
import { Actions, Choices, Kicker, TrCard } from './pieces'
import { longDay, type TrainingPlan } from './plan'

// Any training that isn't one of the plan's routines.
const OTHER = 'other'

interface Props {
  date: string
  today: string
  session: TrainingSession | null
  plan: TrainingPlan | null
  nextRoutine: TrainingSummary['nextRoutine']
  busy: boolean
  onMark: (date: string, routineId: string | null) => void
  onUnmark: (date: string) => void
  onBackToToday: () => void
}

// One day, today unless another is picked in the calendar: mark it trained
// (with the routine done) or unmark it (web/src/training/DayCard.tsx).
export function DayCard({ date, today, session, plan, nextRoutine, busy, onMark, onUnmark, onBackToToday }: Props) {
  const isToday = date === today
  // The rotation's suggestion only makes sense for today. A day before the
  // plan started wasn't part of it: only the day counts.
  const routines = plan && date >= plan.startedOn ? plan.routines : []
  const [choice, setChoice] = useState((isToday && nextRoutine?.id) || OTHER)

  const head = (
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
  )

  if (session) {
    return (
      <TrCard>
        {head}
        <View style={styles.title}>
          <CheckIcon size={20} color={colors.accent} />
          <Text font="display" size={22} color={colors.textHeading} style={styles.shrink}>
            {session.routineName ? `Entrenaste ${session.routineName}` : isToday ? 'Entrenaste hoy' : 'Entrenaste este día'}
          </Text>
        </View>
        <Actions>
          <Button title="Desmarcar" variant="ghost" disabled={busy} onPress={() => onUnmark(date)} />
        </Actions>
      </TrCard>
    )
  }

  return (
    <TrCard>
      {head}
      <Text font="display" size={22} color={colors.textHeading}>
        {isToday ? (nextRoutine ? `Te toca ${nextRoutine.name}` : '¿Entrenaste hoy?') : '¿Entrenaste este día?'}
      </Text>
      {routines.length > 0 && (
        <Choices
          label="¿Qué hiciste?"
          options={[...routines.map((r) => ({ value: r.id, label: r.name })), { value: OTHER, label: 'Otro entrenamiento' }]}
          value={choice}
          onChange={setChoice}
        />
      )}
      <Actions>
        <Button title="Marcar como entrenado" loading={busy} onPress={() => onMark(date, choice === OTHER ? null : choice)} />
      </Actions>
    </TrCard>
  )
}

const styles = StyleSheet.create({
  head: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  title: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  shrink: { flexShrink: 1 },
})
