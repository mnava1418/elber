import { act, renderHook } from '@testing-library/react-native'
import type { ConnectionState, ElberTurn, Turn } from '../../../src/chat/types'

const mockSpeaker = { say: jest.fn(), clear: jest.fn(), close: jest.fn(), busy: false }
let mockHandlers: { onStart: () => void; onIdle: () => void; onError: () => void }
jest.mock('../../../src/chat/call/speaker', () => ({
  prepareAudio: () => Promise.resolve(),
  Speaker: function (handlers: typeof mockHandlers) {
    mockHandlers = handlers
    return mockSpeaker
  },
}))
jest.mock('../../../src/chat/call/chime', () => ({ chime: jest.fn() }))

import { useCall } from '../../../src/chat/call/useCall'

const elber = (id: string, status: ElberTurn['status'], text = ''): Turn => ({
  id,
  role: 'elber',
  replyTo: `q-${id}`,
  status,
  text,
  steps: [],
  sources: [],
  widgets: [],
})
const LONG = 'Este fin de semana se espera clima templado.'

async function setup(turns: Turn[] = []) {
  const stop = jest.fn()
  const view = await renderHook((props: { turns: Turn[]; connection: ConnectionState }) => useCall({ ...props, stop }), {
    initialProps: { turns, connection: 'open' as ConnectionState },
  })
  await act(async () => view.result.current.start())
  const update = (next: Turn[], connection: ConnectionState = 'open') => view.rerender({ turns: next, connection })
  return { ...view, stop, update }
}

describe('useCall', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    mockSpeaker.busy = false
  })

  it('reads a new answer as it streams, then gives the turn back', async () => {
    const { result, update } = await setup([elber('old', 'done', LONG)])
    expect(result.current.phase).toBe('waiting')
    expect(mockSpeaker.say).not.toHaveBeenCalled()

    await update([elber('a', 'thinking')])
    expect(result.current.phase).toBe('thinking')
    await update([elber('a', 'streaming', `${LONG} El`)])
    expect(mockSpeaker.say).toHaveBeenLastCalledWith(LONG)
    mockSpeaker.busy = true
    await act(() => mockHandlers.onStart())
    expect(result.current.phase).toBe('speaking')

    await update([elber('a', 'done', `${LONG} El domingo no.`)])
    expect(mockSpeaker.say).toHaveBeenLastCalledWith('El domingo no.')
    expect(result.current.phase).toBe('speaking')
    await act(() => mockHandlers.onIdle())
    expect(result.current.phase).toBe('waiting')
  })

  it('goes silent when interrupted and ignores the rest of that answer', async () => {
    const { result, update, stop } = await setup()
    await update([elber('a', 'streaming', `${LONG} `)])
    await act(() => result.current.interrupt())
    expect(stop).toHaveBeenCalled()
    expect(mockSpeaker.clear).toHaveBeenCalled()
    expect(result.current.phase).toBe('waiting')

    mockSpeaker.say.mockClear()
    await update([elber('a', 'stopped', `${LONG} ${LONG} `)])
    expect(mockSpeaker.say).not.toHaveBeenCalled()
  })

  it('reads a failed answer again when it is retried', async () => {
    const { update } = await setup()
    await update([elber('a', 'error')])
    expect(mockSpeaker.say).toHaveBeenLastCalledWith(expect.stringMatching(/Perdón/))
    await update([elber('a', 'thinking')])
    await update([elber('a', 'done', LONG)])
    expect(mockSpeaker.say).toHaveBeenLastCalledWith(LONG)
  })

  it('hangs up when the connection drops, and says why', async () => {
    const { result, update } = await setup()
    await update([], 'reconnecting')
    expect(result.current.phase).toBe('off')
    expect(result.current.problem).toMatch(/perdió la conexión/)
    expect(mockSpeaker.close).toHaveBeenCalled()
  })

  it('closes the voice when the screen goes away', async () => {
    const { unmount } = await setup()
    await unmount()
    expect(mockSpeaker.close).toHaveBeenCalled()
  })
})
