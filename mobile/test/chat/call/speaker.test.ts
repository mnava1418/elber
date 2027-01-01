const mockListeners = new Set<(status: object) => void>()
const mockPlayer = {
  replace: jest.fn(),
  play: jest.fn(),
  pause: jest.fn(),
  remove: jest.fn(),
  playing: true,
  seekTo: jest.fn(() => Promise.resolve()),
  addListener: (_: string, fn: (status: object) => void) => {
    mockListeners.add(fn)
    return { remove: () => mockListeners.delete(fn) }
  },
}
const mockFiles = new Map<string, number[]>()
jest.mock('expo-audio', () => ({ createAudioPlayer: () => mockPlayer, setAudioModeAsync: jest.fn() }))
jest.mock('expo-file-system', () => ({
  Paths: { cache: 'cache' },
  File: class {
    uri: string
    constructor(dir: string, name: string) {
      this.uri = `${dir}/${name}`
    }
    create() {}
    async write(bytes: Uint8Array) {
      mockFiles.set(this.uri, [...bytes])
    }
    delete() {
      mockFiles.delete(this.uri)
    }
  },
}))
const mockPost = jest.fn()
jest.mock('../../../src/lib/api', () => ({ apiPostAuthAudio: (...args: unknown[]) => mockPost(...args) }))

import { Speaker } from '../../../src/chat/call/speaker'

const flush = async () => {
  for (let i = 0; i < 20; i++) await Promise.resolve()
}
const emit = async (status: object) => {
  for (const fn of [...mockListeners]) fn(status)
  await flush()
}
// What the player was last told to play, as the byte its piece was made with.
const nowPlaying = () => mockFiles.get(mockPlayer.replace.mock.lastCall?.[0].uri)?.[0]
const audio = (n: number) => new Uint8Array([n]).buffer

// Closed after each test: a voice left playing keeps its timer alive.
let open: Speaker | null = null
function setup() {
  const handlers = { onStart: jest.fn(), onIdle: jest.fn(), onError: jest.fn(), onPaused: jest.fn() }
  const speaker = new Speaker(handlers)
  open = speaker
  return { handlers, speaker }
}

describe('Speaker', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    mockListeners.clear()
    mockFiles.clear()
    mockPost.mockReset()
  })

  afterEach(() => open?.close())

  it('plays the pieces in order even if the second arrives first', async () => {
    let first: (data: ArrayBuffer) => void = () => {}
    mockPost.mockReturnValueOnce(new Promise((r) => (first = r))).mockResolvedValueOnce(audio(2))
    const { speaker, handlers } = setup()
    speaker.say('uno')
    speaker.say('dos')
    await flush()
    expect(mockPlayer.play).not.toHaveBeenCalled()

    first(audio(1))
    await flush()
    expect(nowPlaying()).toBe(1)
    await emit({ playing: true })
    expect(handlers.onStart).toHaveBeenCalledTimes(1)

    await emit({ playing: false, didJustFinish: true })
    expect(nowPlaying()).toBe(2)
    expect(handlers.onIdle).not.toHaveBeenCalled()

    await emit({ playing: false, didJustFinish: true })
    expect(handlers.onIdle).toHaveBeenCalledTimes(1)
    expect(speaker.busy).toBe(false)
    expect(mockFiles.size).toBe(0)
  })

  it('reports a piece without audio and goes on with the next', async () => {
    mockPost.mockRejectedValueOnce(new Error('503')).mockResolvedValueOnce(audio(2))
    const { speaker, handlers } = setup()
    speaker.say('uno')
    speaker.say('dos')
    await flush()
    expect(handlers.onError).toHaveBeenCalledTimes(1)
    expect(nowPlaying()).toBe(2)
  })

  it('goes silent when cleared, drops the files and can talk again', async () => {
    mockPost.mockImplementation(async () => audio(mockPost.mock.calls.length))
    const { speaker, handlers } = setup()
    speaker.say('uno')
    speaker.say('dos')
    await flush()
    speaker.clear()
    await flush()
    expect(mockPlayer.pause).toHaveBeenCalled()
    expect(mockPost.mock.calls[0]?.[2].aborted).toBe(true)
    expect(mockPlayer.play).toHaveBeenCalledTimes(1)
    expect(mockFiles.size).toBe(0)
    expect(handlers.onIdle).not.toHaveBeenCalled()

    speaker.say('tres')
    await flush()
    expect(nowPlaying()).toBe(3)
  })

  it('notices when the phone stops the voice from outside', async () => {
    jest.useFakeTimers()
    mockPost.mockResolvedValueOnce(audio(1))
    const { speaker, handlers } = setup()
    speaker.say('uno')
    await flush()
    jest.advanceTimersByTime(5000)
    expect(handlers.onPaused).not.toHaveBeenCalled()
    mockPlayer.playing = false
    jest.advanceTimersByTime(2000)
    expect(handlers.onPaused).toHaveBeenCalledTimes(1)
    mockPlayer.playing = true
    speaker.close()
    expect(jest.getTimerCount()).toBe(0)
    jest.useRealTimers()
  })

  it('releases the player once when closed and says nothing more', async () => {
    const { speaker } = setup()
    speaker.close()
    speaker.close()
    speaker.say('uno')
    // The voice's player and the tone's.
    expect(mockPlayer.remove).toHaveBeenCalledTimes(2)
    expect(mockPost).not.toHaveBeenCalled()
  })
})
