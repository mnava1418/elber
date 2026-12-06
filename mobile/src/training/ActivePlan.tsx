import { router } from 'expo-router'
import { StyleSheet, View } from 'react-native'
import { Button, Text } from '../components'
import { brand, colors } from '../theme'
import { Kicker, Muted, Title, TrCard } from './pieces'
import { daysBetween, plannedEndOf, shortDate, type TrainingPlan } from './plan'
import { RoutineList } from './RoutineList'

interface Props {
  plan: TrainingPlan | null
  // With a plan ready to start, the empty state points at it, not at the chat.
  hasReadyPlan: boolean
  today: string
  nextRoutineId: string | null
}

// The active plan (web/src/training/ActivePlan.tsx). Editing and closing it
// arrive in phase 11.
export function ActivePlan({ plan, hasReadyPlan, today, nextRoutineId }: Props) {
  if (!plan && hasReadyPlan) return null
  if (!plan) {
    return (
      <TrCard>
        <Kicker>Plan</Kicker>
        <Title>No tienes un plan activo</Title>
        <Muted>Platícale a Elber tus objetivos y te arma uno.</Muted>
        <View style={styles.actions}>
          <Button title="Ir al chat" variant="ghost" onPress={() => router.push('/chat')} />
        </View>
      </TrCard>
    )
  }

  // The week it is in; past its duration it keeps counting until it is closed.
  const week = Math.floor(daysBetween(plan.startedOn, today) / 7) + 1
  return (
    <TrCard>
      <Kicker>Plan activo</Kicker>
      <Title>{plan.name}</Title>
      <Muted>
        Semana {Math.max(week, 1)} de {plan.durationWeeks} · {plan.daysPerWeek} {plan.daysPerWeek === 1 ? 'día' : 'días'} por semana ·{' '}
        {shortDate(plan.startedOn)} – {shortDate(plannedEndOf(plan))}
      </Muted>
      {week > plan.durationWeeks && (
        <Text size={14} color={brand.orange}>
          Ya pasaron las {plan.durationWeeks} semanas del plan. Ciérralo cuando quieras empezar otro.
        </Text>
      )}
      {plan.goal ? <Text size={15}>{plan.goal}</Text> : null}
      <RoutineList routines={plan.routines} highlight={nextRoutineId} />
      {plan.notes ? (
        <Text size={14} color={colors.textMuted}>
          {plan.notes}
        </Text>
      ) : null}
    </TrCard>
  )
}

const styles = StyleSheet.create({
  actions: { flexDirection: 'row' },
})
