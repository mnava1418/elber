import { StyleSheet, View } from 'react-native'
import { Text, TIGHT_TEXT_SCALE, useTextScale } from '../components'
import { colors } from '../theme'
import { restLabel, type PlanRoutine } from './plan'

// A plan's routines with their exercises, as the gym reads them: 4×6 · 135 lb · 2:30
// (web/src/training/RoutineList.tsx).
export function RoutineList({ routines, highlight }: { routines: PlanRoutine[]; highlight?: string | null }) {
  // With big text the numbers go under the name instead of squeezing it.
  const stacked = useTextScale() > TIGHT_TEXT_SCALE
  return (
    <View style={styles.list}>
      {routines.map((routine) => {
        const next = routine.id === highlight
        return (
          <View key={routine.id} style={[styles.routine, next && styles.next]}>
            <View style={styles.head}>
              <Text font="display" size={15.5} color={colors.textHeading} style={styles.flex}>
                {routine.name}
              </Text>
              {next && (
                <Text font="semibold" size={12} color={colors.accent} style={styles.badge}>
                  Sigue
                </Text>
              )}
            </View>
            {routine.exercises.map(({ name, sets, reps, weightLb, restSeconds, notes }, i) => (
              <View key={i}>
                <View style={[styles.exercise, stacked && styles.stacked]}>
                  <Text size={14} style={!stacked && styles.flex}>
                    {name}
                  </Text>
                  <Text font="mono" size={13} color={colors.textHeading}>
                    {sets}×{reps}
                    {weightLb !== null && ` · ${weightLb} lb`}
                    {restSeconds !== null && ` · ${restLabel(restSeconds)}`}
                  </Text>
                </View>
                {notes ? (
                  <Text size={12.5} color={colors.textMuted}>
                    {notes}
                  </Text>
                ) : null}
              </View>
            ))}
          </View>
        )
      })}
    </View>
  )
}

const styles = StyleSheet.create({
  list: { gap: 12, alignSelf: 'stretch', marginTop: 6 },
  routine: { gap: 8, paddingVertical: 14, paddingHorizontal: 16, borderRadius: 12, borderWidth: 1, borderColor: colors.border },
  next: { borderColor: colors.accent },
  head: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  flex: { flex: 1 },
  badge: { paddingVertical: 2, paddingHorizontal: 8, borderRadius: 999, backgroundColor: colors.accentBg, overflow: 'hidden' },
  exercise: { flexDirection: 'row', alignItems: 'baseline', gap: 12 },
  stacked: { flexDirection: 'column', alignItems: 'flex-start', gap: 0 },
})
