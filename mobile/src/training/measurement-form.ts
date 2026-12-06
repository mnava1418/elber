import type { MeasurementDraft } from './api'
import { toNumber } from './form'
import type { MeasureKey } from './measures'

// The measurements form and its conversion, apart from the component so they
// can be tested. Same as in web/src/training/MeasurementsCard.tsx.
export type MeasurementForm = { date: string } & Record<MeasureKey, string>

export const emptyMeasurementForm = (today: string): MeasurementForm => ({
  date: today,
  weightKg: '',
  bodyFatPct: '',
  waistCm: '',
  hipCm: '',
  chestCm: '',
  armCm: '',
  thighCm: '',
})

// Empty fields go as null: the user measures what they can.
export const toMeasurementDraft = (form: MeasurementForm): MeasurementDraft => ({
  date: form.date.trim(),
  weightKg: toNumber(form.weightKg) ?? 0,
  bodyFatPct: toNumber(form.bodyFatPct),
  waistCm: toNumber(form.waistCm),
  hipCm: toNumber(form.hipCm),
  chestCm: toNumber(form.chestCm),
  armCm: toNumber(form.armCm),
  thighCm: toNumber(form.thighCm),
})

// The web's date input only gives real days up to today. Here the day is
// typed, so it is checked before sending: a real "YYYY-MM-DD", not after today.
export function dateProblem(date: string, today: string): string | null {
  const day = date.trim()
  const parsed = new Date(`${day}T00:00:00Z`)
  // "2026-02-30" parses as March 2nd: a real day reads back the same.
  const valid = /^\d{4}-\d{2}-\d{2}$/.test(day) && !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === day
  if (!valid) return 'Escribe la fecha como AAAA-MM-DD, por ejemplo 2026-12-06.'
  if (day > today) return 'La fecha no puede ser después de hoy.'
  return null
}
