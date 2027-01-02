import { capitalize, dayLabel, deg, hourOf, longDate } from '../../src/chat/skills/weather/weather'
import { restLabel, shortDate } from '../../src/training/plan'

describe('weather formats', () => {
  it('reads the place local times as they are', () => {
    expect(hourOf('2026-11-28T20:30')).toBe('20:30')
    expect(capitalize(longDate('2026-11-28T20:30'))).toMatch(/^Sábado, 28 nov/)
  })

  it('names today, tomorrow and then the weekday', () => {
    expect(dayLabel('2026-11-28', '2026-11-28')).toBe('Hoy')
    expect(dayLabel('2026-11-29', '2026-11-28')).toBe('Mañana')
    expect(dayLabel('2026-11-30', '2026-11-28')).toMatch(/^lun/)
  })

  it('rounds to whole degrees', () => {
    expect(deg(21.6)).toBe('22°')
    expect(deg(-0.4)).toBe('0°')
  })
})

describe('plan formats', () => {
  it('says rests like a gym', () => {
    expect(restLabel(45)).toBe('45 s')
    expect(restLabel(60)).toBe('1 min')
    expect(restLabel(150)).toBe('2:30')
  })

  it('writes a day without moving it by time zone', () => {
    expect(shortDate('2026-11-20')).toBe('20 nov')
  })
})
