import type { TrainingProgress } from '../../src/training/api'
import { axisLabel, layoutChart, nearest, PAD, ticks } from '../../src/training/chart-layout'
import { chartableExercises, chartableMeasures, exercisePoints, measurePoints } from '../../src/training/progress-series'

const measurement = (date: string, weightKg: number, waistCm: number | null = null) => ({
  id: date,
  date,
  weightKg,
  bodyFatPct: null,
  waistCm,
  hipCm: null,
  chestCm: null,
  armCm: null,
  thighCm: null,
})

const progress: TrainingProgress = {
  exercises: [
    {
      key: 'sentadilla',
      name: 'Sentadilla',
      points: [
        { planId: 'p1', planName: 'Base', startedOn: '2026-09-01', sets: 3, reps: '8', weightLb: 115 },
        { planId: 'p2', planName: 'Fuerza', startedOn: '2026-10-20', sets: 4, reps: '6', weightLb: 135 },
      ],
    },
    { key: 'lagartijas', name: 'Lagartijas', points: [{ planId: 'p2', planName: 'Fuerza', startedOn: '2026-10-20', sets: 3, reps: '12', weightLb: null }] },
  ],
  measurements: [measurement('2026-10-01', 74), measurement('2026-12-01', 72.5, 80)],
}

describe('chart geometry', () => {
  it('picks round steps around the values', () => {
    expect(ticks(115, 135)).toEqual([110, 115, 120, 125, 130, 135, 140])
    expect(ticks(72.5, 74)).toEqual([72, 72.5, 73, 73.5, 74, 74.5])
  })

  it('spans the plot from the first point to the last, and centers a single one', () => {
    const { coords } = layoutChart([{ x: 0, value: 1, label: 'a' }, { x: 10, value: 2, label: 'b' }], 300)
    expect(coords[0]!.cx).toBe(PAD.left)
    expect(coords[1]!.cx).toBe(300 - PAD.right)
    const single = layoutChart([{ x: 5, value: 1, label: 'a' }], 300)
    expect(single.coords[0]!.cx).toBe(PAD.left + (300 - PAD.left - PAD.right) / 2)
  })

  it('finds the point nearest to a touch', () => {
    expect(nearest([{ cx: 10 }, { cx: 100 }, { cx: 200 }], 140)).toBe(1)
    expect(nearest([{ cx: 10 }, { cx: 100 }, { cx: 200 }], 160)).toBe(2)
  })

  it('cuts long plan names under the axis', () => {
    expect(axisLabel('Hipertrofia de verano')).toBe('Hipertrofia d…')
    expect(axisLabel('Fuerza')).toBe('Fuerza')
  })
})

describe('progress series', () => {
  it('charts only exercises with a weight and measures taken', () => {
    expect(chartableExercises(progress).map((e) => e.key)).toEqual(['sentadilla'])
    expect(chartableMeasures(progress).map((m) => m.key)).toEqual(['weightKg', 'waistCm'])
  })

  it('spaces plans evenly, with their dose in the tooltip', () => {
    expect(exercisePoints(progress.exercises[0])).toEqual([
      { x: 0, value: 115, label: 'Base', detail: '3×8 · desde el 1 sep 2026' },
      { x: 1, value: 135, label: 'Fuerza', detail: '4×6 · desde el 20 oct 2026' },
    ])
  })

  it('spaces measurements by date and skips days without that one', () => {
    expect(measurePoints(progress, 'weightKg').map((p) => p.x)).toEqual([0, 61])
    expect(measurePoints(progress, 'waistCm')).toEqual([{ x: 61, value: 80, label: '1 dic' }])
    expect(measurePoints({ ...progress, measurements: [] }, 'weightKg')).toEqual([])
  })
})
