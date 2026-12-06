import { useState } from 'react'
import { Pressable, StyleSheet, View } from 'react-native'
import { Text } from '../components'
import { ChevronIcon } from '../components/icons'
import { colors } from '../theme'
import { Kicker, Muted, TrCard } from './pieces'
import { shortDate, type TrainingPlan } from './plan'
import { RoutineList } from './RoutineList'

function PastPlan({ plan, first }: { plan: TrainingPlan; first: boolean }) {
  const [open, setOpen] = useState(false)
  return (
    <View style={[styles.item, !first && styles.divider]}>
      <Pressable accessibilityRole="button" accessibilityState={{ expanded: open }} onPress={() => setOpen((v) => !v)} style={styles.summary}>
        <Text font="semibold" size={15} color={colors.textHeading} style={styles.name}>
          {plan.name}
        </Text>
        <Muted>
          {shortDate(plan.startedOn, true)} – {plan.closedOn ? shortDate(plan.closedOn, true) : ''}
        </Muted>
        <View style={open && styles.flipped}>
          <ChevronIcon color={colors.text} />
        </View>
      </Pressable>
      {open && (
        <View style={styles.body}>
          {plan.goal ? <Text size={15}>{plan.goal}</Text> : null}
          <RoutineList routines={plan.routines} />
        </View>
      )}
    </View>
  )
}

// Closed plans, newest first. Each one opens to show what it had
// (web/src/training/PlanHistory.tsx).
export function PlanHistory({ plans }: { plans: TrainingPlan[] }) {
  if (plans.length === 0) return null
  return (
    <TrCard>
      <Kicker>Historial</Kicker>
      <View>
        {plans.map((plan, i) => (
          <PastPlan key={plan.id} plan={plan} first={i === 0} />
        ))}
      </View>
    </TrCard>
  )
}

const styles = StyleSheet.create({
  item: { alignSelf: 'stretch' },
  divider: { borderTopWidth: 1, borderTopColor: colors.border },
  summary: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12 },
  name: { flex: 1 },
  flipped: { transform: [{ rotate: '180deg' }] },
  body: { gap: 10, paddingBottom: 16 },
})
