import type { PlanDraft } from './api'
import { numberText, toNumber, toText } from './form'
import type { TrainingPlan } from './plan'

// The plan editor's form and its conversions, apart from the component so
// they can be tested. Same as in web/src/training/PlanEditor.tsx.

export interface ExerciseForm {
  name: string
  sets: string
  reps: string
  weightLb: string
  restSeconds: string
  notes: string
}

export interface RoutineForm {
  // Routines that were already in the plan keep their id; sessions point at it.
  id?: string
  // React key: stable while routines move.
  key: string
  name: string
  exercises: ExerciseForm[]
}

// Any plan with these fields: the active one or the one ready to start.
export type EditablePlan = Pick<TrainingPlan, 'name' | 'goal' | 'notes' | 'durationWeeks' | 'daysPerWeek' | 'routines'>

// The backend's limits (MAX_ROUTINES, MAX_EXERCISES).
export const MAX_ROUTINES = 7
export const MAX_EXERCISES = 15

export const emptyExercise = (): ExerciseForm => ({ name: '', sets: '3', reps: '10', weightLb: '', restSeconds: '', notes: '' })

let nextKey = 0
const newKey = () => `new-${nextKey++}`

// A new routine is named after the next letter: Día A, Día B...
export const newRoutine = (count: number): RoutineForm => ({ key: newKey(), name: `Día ${String.fromCharCode(65 + count)}`, exercises: [emptyExercise()] })

export const toPlanForm = (plan: EditablePlan) => ({
  name: plan.name,
  goal: plan.goal ?? '',
  notes: plan.notes ?? '',
  durationWeeks: String(plan.durationWeeks),
  daysPerWeek: String(plan.daysPerWeek),
  routines: plan.routines.map(
    (r): RoutineForm => ({
      id: r.id,
      key: r.id,
      name: r.name,
      exercises: r.exercises.map((e) => ({
        name: e.name,
        sets: String(e.sets),
        reps: e.reps,
        weightLb: numberText(e.weightLb),
        restSeconds: numberText(e.restSeconds),
        notes: e.notes ?? '',
      })),
    }),
  ),
})

export type PlanForm = ReturnType<typeof toPlanForm>

// Empty numbers go as 0: the backend rejects them, naming the field.
export const toPlanDraft = (form: PlanForm): PlanDraft => ({
  name: form.name.trim(),
  goal: toText(form.goal),
  notes: toText(form.notes),
  durationWeeks: toNumber(form.durationWeeks) ?? 0,
  daysPerWeek: toNumber(form.daysPerWeek) ?? 0,
  routines: form.routines.map(({ id, name, exercises }) => ({
    ...(id ? { id } : {}),
    name: name.trim(),
    exercises: exercises.map((e) => ({
      name: e.name.trim(),
      sets: toNumber(e.sets) ?? 0,
      reps: e.reps.trim(),
      weightLb: toNumber(e.weightLb),
      restSeconds: toNumber(e.restSeconds),
      notes: toText(e.notes),
    })),
  })),
})

// Swaps a routine with its neighbor: the order of the routines is the rotation's.
export function moveRoutine(routines: RoutineForm[], i: number, by: -1 | 1) {
  const moved = [...routines]
  ;[moved[i], moved[i + by]] = [moved[i + by]!, moved[i]!]
  return moved
}
