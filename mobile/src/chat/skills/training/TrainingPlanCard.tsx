import { router } from 'expo-router'
import { Pressable, StyleSheet, View } from 'react-native'
import { Text, TIGHT_TEXT_SCALE, useTextScale } from '../../../components'
import { DumbbellIcon } from './icons'
import { brand, chatColors } from '../../../theme'
import { countsFrom, restLabel, shortDate, type PlanCardData, type PlanExercise } from '../../../training/plan'

function ExerciseRow({ exercise }: { exercise: PlanExercise }) {
  const { name, sets, reps, weightLb, restSeconds, notes } = exercise
  // With big text the numbers go under the name instead of squeezing it.
  const stacked = useTextScale() > TIGHT_TEXT_SCALE
  return (
    <View>
      <View style={[styles.exercise, stacked && styles.stacked]}>
        <Text size={14} color={chatColors.ink} style={!stacked && styles.exerciseName}>
          {name}
        </Text>
        <Text size={13} font="mono" color={chatColors.inkStrong}>
          {sets}×{reps}
          {weightLb !== null && ` · ${weightLb} lb`}
          {restSeconds !== null && ` · ${restLabel(restSeconds)}`}
        </Text>
      </View>
      {notes ? (
        <Text size={12.5} color={chatColors.muted}>
          {notes}
        </Text>
      ) : null}
    </View>
  )
}

// The plan Elber just saved, so the user sees what was stored without asking
// (web/src/chat/skills/training/TrainingPlanCard.tsx). A ready plan hasn't started:
// the user starts it in the training screen.
export function TrainingPlanCard({ plan }: { plan: PlanCardData }) {
  const { name, goal, notes, durationWeeks, daysPerWeek, routines } = plan
  const ready = plan.status === 'ready'
  const weeks = durationWeeks === 1 ? '1 semana' : `${durationWeeks} semanas`
  const days = daysPerWeek === 1 ? '1 día' : `${daysPerWeek} días`
  return (
    <View style={styles.card} accessibilityLabel={`Plan ${name}`}>
      <View style={styles.head}>
        <DumbbellIcon size={16} color={brand.cyan} />
        <Text size={12.5} color={chatColors.muted} style={styles.kicker}>
          PLAN DE ENTRENAMIENTO
        </Text>
        {ready && (
          <Text size={12} color={brand.cyan} style={styles.badge}>
            Listo para iniciar
          </Text>
        )}
      </View>
      <Text font="display" size={17} color={chatColors.inkStrong}>
        {name}
      </Text>
      <Text size={13} color={chatColors.muted}>
        {weeks} · {days} por semana{plan.status === 'ready' ? '' : ` · desde el ${shortDate(countsFrom(plan))}`}
      </Text>
      {goal ? (
        <Text size={14} color={chatColors.ink}>
          {goal}
        </Text>
      ) : null}

      <View style={styles.routines}>
        {routines.map((routine) => (
          <View key={routine.id} style={styles.routine}>
            <Text font="display" size={14.5} color={chatColors.inkStrong}>
              {routine.name}
            </Text>
            {routine.exercises.map((exercise, i) => (
              <ExerciseRow key={i} exercise={exercise} />
            ))}
          </View>
        ))}
      </View>

      {notes ? (
        <Text size={13} color={chatColors.muted} style={styles.notes}>
          {notes}
        </Text>
      ) : null}

      <Pressable accessibilityRole="link" onPress={() => router.push('/chat/entrenamiento')} hitSlop={8} style={styles.link}>
        <Text size={13.5} font="semibold" color={brand.cyan}>
          {ready ? 'Iniciarlo en Entrenamiento' : 'Ver en Entrenamiento'}
        </Text>
      </Pressable>
    </View>
  )
}

const styles = StyleSheet.create({
  card: { gap: 8, paddingVertical: 14, paddingHorizontal: 16, borderRadius: 16, borderWidth: 1, borderColor: chatColors.line, backgroundColor: chatColors.glass },
  head: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 8 },
  kicker: { letterSpacing: 0.6, flexShrink: 1 },
  badge: { marginLeft: 'auto', paddingVertical: 2, paddingHorizontal: 9, borderRadius: 999, borderWidth: 1, borderColor: brand.cyan, overflow: 'hidden' },
  routines: { gap: 12, marginTop: 6 },
  routine: { gap: 6, paddingTop: 10, borderTopWidth: 1, borderTopColor: chatColors.line },
  exercise: { flexDirection: 'row', alignItems: 'baseline', gap: 12 },
  stacked: { flexDirection: 'column', alignItems: 'flex-start', gap: 0 },
  exerciseName: { flex: 1 },
  notes: { marginTop: 4, paddingTop: 10, borderTopWidth: 1, borderTopColor: chatColors.line },
  link: { alignSelf: 'flex-end' },
})
