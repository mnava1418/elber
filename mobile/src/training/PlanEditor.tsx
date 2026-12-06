import { useState } from 'react'
import { Pressable, StyleSheet, View } from 'react-native'
import { Text, TextField } from '../components'
import { ChevronIcon, PlusIcon, TrashIcon } from '../components/icons'
import { chatColors, colors } from '../theme'
import type { PlanDraft } from './api'
import { FormSheet } from './FormSheet'
import {
  emptyExercise, MAX_EXERCISES, MAX_ROUTINES, moveRoutine, newRoutine, toPlanDraft, toPlanForm,
  type EditablePlan, type ExerciseForm, type PlanForm, type RoutineForm,
} from './plan-form'

interface Props {
  title: string
  plan: EditablePlan
  busy: boolean
  onSave: (draft: PlanDraft) => Promise<boolean>
  onClose: () => void
}

function IconButton({ label, disabled, onPress, children }: { label: string; disabled?: boolean; onPress: () => void; children: React.ReactNode }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      hitSlop={4}
      style={({ pressed }) => [styles.iconButton, disabled && styles.disabled, pressed && styles.pressed]}
    >
      {children}
    </Pressable>
  )
}

function AddButton({ title, onPress }: { title: string; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} hitSlop={6} style={styles.add}>
      <PlusIcon size={14} color={colors.accent} />
      <Text font="semibold" size={14} color={colors.accent}>
        {title}
      </Text>
    </Pressable>
  )
}

// Edits a plan by hand, the active one or the one ready to start: the same
// plans Elber edits in the chat (web/src/training/PlanEditor.tsx). On a phone
// each exercise is a block: its name, then its numbers side by side.
export function PlanEditor({ title, plan, busy, onSave, onClose }: Props) {
  const [form, setForm] = useState(() => toPlanForm(plan))
  const set = (changes: Partial<PlanForm>) => setForm((f) => ({ ...f, ...changes }))
  const setRoutine = (i: number, changes: Partial<RoutineForm>) =>
    setForm((f) => ({ ...f, routines: f.routines.map((r, j) => (j === i ? { ...r, ...changes } : r)) }))
  const setExercise = (ri: number, ei: number, changes: Partial<ExerciseForm>) =>
    setForm((f) => ({
      ...f,
      routines: f.routines.map((r, j) => (j === ri ? { ...r, exercises: r.exercises.map((e, k) => (k === ei ? { ...e, ...changes } : e)) } : r)),
    }))

  const save = async () => {
    if (await onSave(toPlanDraft(form))) onClose()
  }

  return (
    <FormSheet title={title} saveTitle="Guardar" busy={busy} onSave={() => void save()} onCancel={onClose}>
      <TextField label="Nombre" maxLength={80} value={form.name} onChangeText={(name) => set({ name })} />
      <View style={styles.row}>
        <View style={styles.flex}>
          <TextField label="Semanas" keyboardType="number-pad" value={form.durationWeeks} onChangeText={(durationWeeks) => set({ durationWeeks })} />
        </View>
        <View style={styles.flex}>
          <TextField label="Días por semana" keyboardType="number-pad" value={form.daysPerWeek} onChangeText={(daysPerWeek) => set({ daysPerWeek })} />
        </View>
      </View>
      <TextField label="Objetivo" maxLength={500} multiline value={form.goal} onChangeText={(goal) => set({ goal })} />
      <TextField
        label="Notas (progresión, calentamiento…)"
        maxLength={500}
        multiline
        style={styles.notes}
        value={form.notes}
        onChangeText={(notes) => set({ notes })}
      />

      {form.routines.map((routine, ri) => (
        <View key={routine.key} style={styles.routine}>
          <View style={styles.routineHead}>
            <View style={styles.flex}>
              <TextField label={`Rutina ${ri + 1}`} maxLength={80} value={routine.name} onChangeText={(name) => setRoutine(ri, { name })} />
            </View>
            <View style={styles.icons}>
              <IconButton label="Subir rutina" disabled={ri === 0} onPress={() => set({ routines: moveRoutine(form.routines, ri, -1) })}>
                <View style={styles.flipped}>
                  <ChevronIcon size={16} color={colors.textHeading} />
                </View>
              </IconButton>
              <IconButton label="Bajar rutina" disabled={ri === form.routines.length - 1} onPress={() => set({ routines: moveRoutine(form.routines, ri, 1) })}>
                <ChevronIcon size={16} color={colors.textHeading} />
              </IconButton>
              <IconButton
                label="Quitar rutina"
                disabled={form.routines.length === 1}
                onPress={() => set({ routines: form.routines.filter((_, j) => j !== ri) })}
              >
                <TrashIcon size={16} color={chatColors.errorIcon} />
              </IconButton>
            </View>
          </View>

          {routine.exercises.map((exercise, ei) => (
            <View key={ei} style={styles.exercise}>
              <View style={styles.exerciseHead}>
                <View style={styles.flex}>
                  <TextField label="Ejercicio" maxLength={80} value={exercise.name} onChangeText={(name) => setExercise(ri, ei, { name })} />
                </View>
                <IconButton
                  label={`Quitar ${exercise.name || 'ejercicio'}`}
                  disabled={routine.exercises.length === 1}
                  onPress={() => setRoutine(ri, { exercises: routine.exercises.filter((_, j) => j !== ei) })}
                >
                  <TrashIcon size={16} color={chatColors.errorIcon} />
                </IconButton>
              </View>
              <View style={styles.row}>
                <View style={styles.flex}>
                  <TextField label="Series" keyboardType="number-pad" value={exercise.sets} onChangeText={(sets) => setExercise(ri, ei, { sets })} />
                </View>
                <View style={styles.flex}>
                  <TextField label="Reps" maxLength={30} value={exercise.reps} onChangeText={(reps) => setExercise(ri, ei, { reps })} />
                </View>
              </View>
              <View style={styles.row}>
                <View style={styles.flex}>
                  <TextField label="Peso (lb)" keyboardType="decimal-pad" value={exercise.weightLb} onChangeText={(weightLb) => setExercise(ri, ei, { weightLb })} />
                </View>
                <View style={styles.flex}>
                  <TextField
                    label="Descanso (s)"
                    keyboardType="number-pad"
                    value={exercise.restSeconds}
                    onChangeText={(restSeconds) => setExercise(ri, ei, { restSeconds })}
                  />
                </View>
              </View>
              <TextField label="Notas" maxLength={500} value={exercise.notes} onChangeText={(notes) => setExercise(ri, ei, { notes })} />
            </View>
          ))}
          {routine.exercises.length < MAX_EXERCISES && (
            <AddButton title="Agregar ejercicio" onPress={() => setRoutine(ri, { exercises: [...routine.exercises, emptyExercise()] })} />
          )}
        </View>
      ))}
      {form.routines.length < MAX_ROUTINES && <AddButton title="Agregar rutina" onPress={() => set({ routines: [...form.routines, newRoutine(form.routines.length)] })} />}
    </FormSheet>
  )
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  row: { flexDirection: 'row', gap: 10 },
  notes: { minHeight: 88, textAlignVertical: 'top' },
  routine: { gap: 12, padding: 14, borderRadius: 12, borderWidth: 1, borderColor: colors.border },
  routineHead: { flexDirection: 'row', alignItems: 'flex-end', gap: 6 },
  icons: { flexDirection: 'row', paddingBottom: 6 },
  iconButton: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center', borderRadius: 8 },
  disabled: { opacity: 0.3 },
  pressed: { backgroundColor: colors.accentBg },
  flipped: { transform: [{ rotate: '180deg' }] },
  exercise: { gap: 10, paddingTop: 12, borderTopWidth: 1, borderTopColor: colors.wellBorder },
  exerciseHead: { flexDirection: 'row', alignItems: 'flex-end', gap: 6 },
  add: { flexDirection: 'row', alignItems: 'center', gap: 6, alignSelf: 'flex-start', paddingVertical: 4 },
})
