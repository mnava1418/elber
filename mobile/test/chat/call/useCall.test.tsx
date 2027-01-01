import { act, renderHook } from '@testing-library/react-native'
import { Alert, AppState } from 'react-native'
import type { ConnectionState, ElberTurn, Turn } from '../../../src/chat/types'

const mockSpeaker = { say: jest.fn(), clear: jest.fn(), close: jest.fn(), chime: jest.fn(), busy: false }
let mockVoice: { onStart: () => void; onIdle: () => void; onError: () => void; onPaused: () => void }
jest.mock('../../../src/chat/call/speaker', () => ({
  prepareAudio: () => Promise.resolve(),
  Speaker: function (handlers: typeof mockVoice) {
    mockVoice = handlers
    return mockSpeaker
  },
}))
const mockAsk = jest.fn()
const mockStopListening = jest.fn()
const mockListen = jest.fn()
type Ears = {
  onReady: () => void
  onInterim: (t: string) => void
  onFinal: (t: string) => void
  onSilence: () => void
  onError: (e: string) => void
}
jest.mock('../../../src/chat/call/listener', () => ({
  askToListen: () => mockAsk(),
  listenOnce: (handlers: unknown) => {
    mockListen(handlers)
    return mockStopListening
  },
}))
jest.mock('expo-keep-awake', () => ({
  activateKeepAwakeAsync: jest.fn(() => Promise.resolve()),
  deactivateKeepAwake: jest.fn(() => Promise.resolve()),
}))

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
const ears = () => mockListen.mock.lastCall?.[0] as Ears

async function setup(turns: Turn[] = []) {
  const stop = jest.fn()
  const send = jest.fn(() => 'sent' as const)
  const view = await renderHook((props: { turns: Turn[]; connection: ConnectionState }) => useCall({ ...props, send, stop }), {
    initialProps: { turns, connection: 'open' as ConnectionState },
  })
  await act(() => view.result.current.start())
  const update = (next: Turn[], connection: ConnectionState = 'open') => view.rerender({ turns: next, connection })
  return { ...view, stop, send, update }
}

describe('useCall', () => {
  let changeApp: (state: string) => void
  beforeEach(() => {
    jest.clearAllMocks()
    mockSpeaker.busy = false
    mockAsk.mockResolvedValue('granted')
    jest.spyOn(AppState, 'addEventListener').mockImplementation((_, fn) => {
      changeApp = fn as (state: string) => void
      return { remove: () => {} } as ReturnType<typeof AppState.addEventListener>
    })
  })
  afterEach(() => {
    jest.restoreAllMocks()
    jest.useRealTimers()
  })

  it('goes through a whole turn: listens, sends, reads the answer and listens again', async () => {
    const { result, update, send } = await setup([elber('old', 'done', LONG)])
    expect(result.current).toMatchObject({ phase: 'listening', ready: false })
    await act(() => ears().onReady())
    expect(result.current.ready).toBe(true)
    expect(mockSpeaker.chime).toHaveBeenCalledTimes(1)
    await act(() => ears().onInterim('dame el'))
    expect(result.current.heard).toBe('dame el')
    await act(() => ears().onFinal('dame el clima'))
    expect(send).toHaveBeenCalledWith('dame el clima')
    expect(result.current.phase).toBe('thinking')

    await update([elber('a', 'streaming', `${LONG} El`)])
    expect(mockSpeaker.say.mock.calls).toEqual([[LONG]])
    mockSpeaker.busy = true
    await act(() => mockVoice.onStart())
    expect(result.current.phase).toBe('speaking')
    await update([elber('a', 'done', `${LONG} El domingo no.`)])
    // The microphone stays off until the voice ends.
    expect(mockListen).toHaveBeenCalledTimes(1)
    await act(() => mockVoice.onIdle())
    expect(result.current.phase).toBe('listening')
    expect(mockListen).toHaveBeenCalledTimes(2)
  })

  it('keeps listening through a silence, with a single tone', async () => {
    const { result } = await setup()
    await act(() => ears().onReady())
    await act(() => ears().onSilence())
    await act(() => ears().onReady())
    expect(mockListen).toHaveBeenCalledTimes(2)
    expect(mockSpeaker.chime).toHaveBeenCalledTimes(1)
    expect(result.current.phase).toBe('listening')
  })

  it('tries again when the microphone fails for a moment, then gives up', async () => {
    const { result } = await setup()
    jest.useFakeTimers()
    for (let i = 0; i < 3; i++) {
      await act(() => ears().onError('failed'))
      expect(result.current.phase).toBe('listening')
      await act(() => jest.advanceTimersByTime(500))
    }
    expect(mockListen).toHaveBeenCalledTimes(4)
    await act(() => ears().onError('failed'))
    expect(result.current.phase).toBe('off')
    expect(result.current.problem).toMatch(/micrófono/)
  })

  it("doesn't start without permission, and points to the settings when they are the only way", async () => {
    mockAsk.mockResolvedValue('denied')
    const { result } = await setup()
    expect(result.current.phase).toBe('off')
    expect(result.current.problem).toMatch(/permiso/)

    const alert = jest.spyOn(Alert, 'alert').mockImplementation(() => {})
    mockAsk.mockResolvedValue('blocked')
    await act(() => result.current.start())
    expect(alert).toHaveBeenCalled()
    expect(mockListen).not.toHaveBeenCalled()
  })

  it('goes silent when interrupted and ignores the rest of that answer', async () => {
    const { result, update, stop } = await setup()
    await update([elber('a', 'streaming', `${LONG} `)])
    expect(mockStopListening).toHaveBeenCalled()
    await act(() => result.current.interrupt())
    expect(stop).toHaveBeenCalled()
    expect(mockSpeaker.clear).toHaveBeenCalled()
    expect(result.current.phase).toBe('listening')

    mockSpeaker.say.mockClear()
    await update([elber('a', 'stopped', `${LONG} ${LONG} `)])
    expect(mockSpeaker.say).not.toHaveBeenCalled()
  })

  it('listens instead of reading on when the phone stops the voice', async () => {
    const { result, update } = await setup()
    await update([elber('a', 'streaming', `${LONG} `)])
    await act(() => mockVoice.onStart())
    await act(() => mockVoice.onPaused())
    expect(mockSpeaker.clear).toHaveBeenCalled()
    expect(result.current.phase).toBe('listening')
  })

  it('reads a failed answer again when it is retried', async () => {
    const { update } = await setup()
    await update([elber('a', 'error')])
    expect(mockSpeaker.say).toHaveBeenLastCalledWith(expect.stringMatching(/Perdón/))
    await update([elber('a', 'thinking')])
    await update([elber('a', 'done', LONG)])
    expect(mockSpeaker.say).toHaveBeenLastCalledWith(LONG)
  })

  it('hangs up when the connection drops or the app is left, and says why', async () => {
    const { result, update } = await setup()
    await update([], 'reconnecting')
    expect(result.current.phase).toBe('off')
    expect(result.current.problem).toMatch(/perdió la conexión/)
    expect(mockSpeaker.close).toHaveBeenCalled()

    await update([], 'open')
    await act(() => result.current.start())
    await act(() => changeApp('inactive'))
    expect(result.current.phase).toBe('listening')
    await act(() => changeApp('background'))
    expect(result.current.phase).toBe('off')
    expect(result.current.problem).toMatch(/saliste/)
  })

  it('turns off the microphone and the voice when the screen goes away', async () => {
    const { unmount } = await setup()
    await unmount()
    expect(mockStopListening).toHaveBeenCalled()
    expect(mockSpeaker.close).toHaveBeenCalled()
  })
})
