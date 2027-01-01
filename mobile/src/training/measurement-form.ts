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
  date: form.date,
  weightKg: toNumber(form.weightKg) ?? 0,
  bodyFatPct: toNumber(form.bodyFatPct),
  waistCm: toNumber(form.waistCm),
  hipCm: toNumber(form.hipCm),
  chestCm: toNumber(form.chestCm),
  armCm: toNumber(form.armCm),
  thighCm: toNumber(form.thighCm),
})
