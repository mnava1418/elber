jest.mock('../../src/lib/firebase', () => ({ auth: null }))

import { composerHint } from '../../src/chat/composer-hint'
import { toTurns } from '../../src/chat/history'
import { hostOf } from '../../src/chat/host'
import { toolUi } from '../../src/chat/tools'
import { groupByDate } from '../../src/chat/useConversations'
import { shouldReconnectOnReturn } from '../../src/chat/useForegroundReconnect'

describe('hostOf', () => {
  it('reads the host of a URL without www', () => {
    expect(hostOf('https://www.Ejemplo.com/a?b=1')).toBe('ejemplo.com')
    expect(hostOf('http://user@api.test:3000/x')).toBe('api.test')
  })

  it('is null for something that is not a URL', () => {
    expect(hostOf('clima en CDMX')).toBeNull()
  })
})

describe('toolUi', () => {
  it('knows the backend names, with web search as the fallback', () => {
    expect(toolUi('get_weather').label).toBe('Consultando el clima')
    expect(toolUi('get_active_plan')).toBe(toolUi('get_plans'))
    expect(toolUi('something_new')).toBe(toolUi('WebSearch'))
  })

  it('shows the domain for pages and the user for a weather without place', () => {
    const page = toolUi('WebFetch').detail
    expect(page?.('https://www.ejemplo.com/a')).toBe('ejemplo.com')
    expect(page?.('no es url')).toBe('no es url')
    expect(toolUi('get_weather').detail?.('')).toBe('tu ubicación')
  })
})

describe('toTurns', () => {
  it('links each answer to the question before it', () => {
    const turns = toTurns([
      { id: 'u1', createdAt: '', role: 'user', text: 'hola' },
      {
        id: 'e1',
        createdAt: '',
        role: 'elber',
        text: 'Hola',
        status: 'done',
        sources: [],
        tools: [{ name: 'WebSearch', detail: 'clima' }],
        widgets: [],
      },
    ])
    expect(turns[1]).toMatchObject({ role: 'elber', replyTo: 'u1', steps: [{ id: 'e1-0', tool: 'WebSearch', detail: 'clima', status: 'done' }] })
  })
})

describe('composerHint', () => {
  it('explains why it cannot send', () => {
    expect(composerHint('connecting', false)).toBe('Conectando con Elber…')
    expect(composerHint('reconnecting', false)).toMatch(/Sin conexión/)
    expect(composerHint('open', true)).toMatch(/4,000|4 000|4000/)
    expect(composerHint('open', false)).toBeNull()
  })
})

describe('shouldReconnectOnReturn', () => {
  it('only while waiting to reconnect', () => {
    expect(shouldReconnectOnReturn('reconnecting')).toBe(true)
    expect(shouldReconnectOnReturn('open')).toBe(false)
    expect(shouldReconnectOnReturn('rejected')).toBe(false)
  })
})

describe('groupByDate', () => {
  it('groups by local day, newest first as given', () => {
    const now = new Date(2026, 10, 28, 12)
    const at = (days: number) => new Date(2026, 10, 28 - days, 9).toISOString()
    const c = (id: string, days: number) => ({ id, title: id, createdAt: at(days), updatedAt: at(days) })
    const groups = groupByDate([c('a', 0), c('b', 1), c('c', 3), c('d', 20), c('e', 90)], now)
    expect(groups.map((g) => [g.label, g.items.map((i) => i.id)])).toEqual([
      ['Hoy', ['a']],
      ['Ayer', ['b']],
      ['Últimos 7 días', ['c']],
      ['Últimos 30 días', ['d']],
      ['Anteriores', ['e']],
    ])
  })
})
