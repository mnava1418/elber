import { numberText, toNumber, toText } from '../../src/training/form'
import { CALENDAR_WEEKS, calendarStartOf, daysBetween, localToday, longDay, mondayOf, pickerDate, plannedEndOf } from '../../src/training/plan'

describe('training days', () => {
  it('finds the Monday of a week, which starts on Monday', () => {
    expect(mondayOf('2026-12-05')).toBe('2026-11-30') // Saturday
    expect(mondayOf('2026-11-30')).toBe('2026-11-30') // Monday
    expect(mondayOf('2026-12-06')).toBe('2026-11-30') // Sunday
  })

  it('starts the calendar on the Monday three weeks before this one', () => {
    expect(calendarStartOf('2026-12-05')).toBe('2026-11-09')
    expect(CALENDAR_WEEKS).toBe(4)
  })

  it('counts days and ends a plan on its last planned day', () => {
    expect(daysBetween('2026-11-30', '2026-12-05')).toBe(5)
    expect(plannedEndOf({ startedOn: '2026-11-30', durationWeeks: 4 })).toBe('2026-12-27')
    // Started over: it counts from that day.
    expect(plannedEndOf({ startedOn: '2026-11-30', restartedOn: '2026-12-14', durationWeeks: 4 })).toBe('2027-01-10')
  })

  it('gives the calendar a day and gets the same one back', () => {
    for (const day of ['2026-01-01', '2026-04-05', '2026-12-31']) expect(localToday(pickerDate(day))).toBe(day)
  })

  it('writes a long day in Spanish', () => {
    expect(longDay('2026-11-17')).toBe('Martes 17 nov')
  })
})

describe('training forms', () => {
  it('keeps numbers as text and back', () => {
    expect(numberText(null)).toBe('')
    expect(numberText(72.5)).toBe('72.5')
    expect(toNumber('72,5')).toBe(72.5)
    expect(toNumber(' ')).toBeNull()
    expect(toNumber('abc')).toBeNull()
    expect(toText('  ')).toBeNull()
  })
})
