import { dateProblem, emptyMeasurementForm, toMeasurementDraft } from '../../src/training/measurement-form'
import { moveRoutine, newRoutine, toPlanDraft, toPlanForm, type EditablePlan } from '../../src/training/plan-form'

const plan: EditablePlan = {
  name: 'Fuerza',
  goal: null,
  notes: 'Subir 5 lb cada semana',
  durationWeeks: 6,
  daysPerWeek: 3,
  routines: [
    { id: 'a', name: 'Día A', exercises: [{ name: 'Sentadilla', sets: 4, reps: '6', weightLb: 135, restSeconds: 150, notes: null }] },
    { id: 'b', name: 'Día B', exercises: [{ name: 'Peso muerto', sets: 3, reps: '5', weightLb: null, restSeconds: null, notes: 'Agarre mixto' }] },
  ],
}

describe('plan editor form', () => {
  it('goes back to the same plan when nothing changes', () => {
    expect(toPlanDraft(toPlanForm(plan))).toEqual(plan)
  })

  it('sends new routines without an id, and cleans what was typed', () => {
    const form = toPlanForm(plan)
    const added = newRoutine(form.routines.length)
    expect(added.name).toBe('Día C')
    added.exercises[0]!.name = '  Dominadas '
    added.exercises[0]!.weightLb = ''
    const draft = toPlanDraft({ ...form, goal: '  ', routines: [...form.routines, added] })
    expect(draft.goal).toBeNull()
    expect(draft.routines[2]).toEqual({
      name: 'Día C',
      exercises: [{ name: 'Dominadas', sets: 3, reps: '10', weightLb: null, restSeconds: null, notes: null }],
    })
  })

  it('sends empty required numbers as 0, for the backend to name the field', () => {
    const form = toPlanForm(plan)
    expect(toPlanDraft({ ...form, durationWeeks: '' }).durationWeeks).toBe(0)
  })

  it('moves a routine in the rotation', () => {
    const { routines } = toPlanForm(plan)
    expect(moveRoutine(routines, 1, -1).map((r) => r.id)).toEqual(['b', 'a'])
    expect(routines.map((r) => r.id)).toEqual(['a', 'b'])
  })
})

describe('measurements form', () => {
  it('sends only what was measured', () => {
    const form = { ...emptyMeasurementForm('2026-12-06'), weightKg: '72,5', waistCm: '80' }
    expect(toMeasurementDraft(form)).toEqual({
      date: '2026-12-06',
      weightKg: 72.5,
      bodyFatPct: null,
      waistCm: 80,
      hipCm: null,
      chestCm: null,
      armCm: null,
      thighCm: null,
    })
  })

  it('accepts real days up to today', () => {
    expect(dateProblem('2026-12-06', '2026-12-06')).toBeNull()
    expect(dateProblem(' 2026-11-30 ', '2026-12-06')).toBeNull()
    expect(dateProblem('2026-12-07', '2026-12-06')).toMatch(/después de hoy/)
    expect(dateProblem('2026-02-30', '2026-12-06')).toMatch(/AAAA-MM-DD/)
    expect(dateProblem('6/12/2026', '2026-12-06')).toMatch(/AAAA-MM-DD/)
  })
})
