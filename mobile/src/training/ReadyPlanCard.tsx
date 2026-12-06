import { StyleSheet } from 'react-native'
import { Text } from '../components'
import { colors } from '../theme'
import { Kicker, Muted, Title, TrCard } from './pieces'
import { shortDate, type ReadyPlan } from './plan'
import { RoutineList } from './RoutineList'

// The plan Elber prepared (web/src/training/ReadyPlanCard.tsx). It waits here
// until the user starts it; starting, editing and discarding it arrive in
// phase 11.
export function ReadyPlanCard({ plan }: { plan: ReadyPlan }) {
  return (
    <TrCard style={styles.ready}>
      <Kicker>Plan listo para iniciar</Kicker>
      <Title>{plan.name}</Title>
      <Muted>
        {plan.durationWeeks === 1 ? '1 semana' : `${plan.durationWeeks} semanas`} · {plan.daysPerWeek} {plan.daysPerWeek === 1 ? 'día' : 'días'} por semana ·
        lo armó Elber el {shortDate(plan.preparedOn)}
      </Muted>
      {plan.goal ? <Text size={15}>{plan.goal}</Text> : null}
      <RoutineList routines={plan.routines} />
      {plan.notes ? (
        <Text size={14} color={colors.textMuted}>
          {plan.notes}
        </Text>
      ) : null}
    </TrCard>
  )
}

const styles = StyleSheet.create({
  ready: { borderColor: colors.accent },
})
