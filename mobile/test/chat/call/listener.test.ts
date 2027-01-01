const mockListeners = new Map<string, Set<(event: unknown) => void>>()
const mockModule = {
  start: jest.fn(),
  abort: jest.fn(),
  requestPermissionsAsync: jest.fn(),
  addListener: (name: string, fn: (event: unknown) => void) => {
    const set = mockListeners.get(name) ?? new Set()
    mockListeners.set(name, set.add(fn))
    return { remove: () => set.delete(fn) }
  },
}
jest.mock('expo-speech-recognition', () => ({
  get ExpoSpeechRecognitionModule() {
    return mockModule
  },
}))

import { Platform } from 'react-native'
import { askToListen, joinHeard, listenOnce } from '../../../src/chat/call/listener'

const emit = (name: string, event: unknown = null) => [...(mockListeners.get(name) ?? [])].forEach((fn) => fn(event))
const result = (transcript: string, isFinal = false) => emit('result', { isFinal, results: [{ transcript }] })

function listen() {
  const h = { onReady: jest.fn(), onInterim: jest.fn(), onFinal: jest.fn(), onSilence: jest.fn(), onError: jest.fn() }
  return { ...h, stop: listenOnce(h) }
}

describe('joinHeard', () => {
  it('adds a sentence that starts over and ignores a repeated one', () => {
    expect(joinHeard('', ' hola')).toBe('hola')
    expect(joinHeard('hola', 'hola Elber')).toBe('hola Elber')
    expect(joinHeard('hola Elber', ' ¿cómo estás?')).toBe('hola Elber ¿cómo estás?')
    expect(joinHeard('hola Elber', 'hola Elber')).toBe('hola Elber')
  })
})

describe('listenOnce', () => {
  const os = Platform.OS
  beforeEach(() => {
    jest.useFakeTimers()
    jest.clearAllMocks()
    mockModule.start.mockReset()
    mockListeners.clear()
  })
  afterEach(() => {
    jest.useRealTimers()
    Platform.OS = os
  })

  it('on iOS ends the turn a moment after the last word', () => {
    Platform.OS = 'ios'
    const l = listen()
    emit('start')
    expect(l.onReady).toHaveBeenCalledTimes(1)
    result('dame el')
    jest.advanceTimersByTime(1500)
    result('dame el clima', true)
    jest.advanceTimersByTime(1500)
    result(' de mañana')
    expect(l.onFinal).not.toHaveBeenCalled()
    jest.advanceTimersByTime(1600)
    expect(l.onInterim).toHaveBeenLastCalledWith('dame el clima de mañana')
    expect(l.onFinal).toHaveBeenCalledWith('dame el clima de mañana')
    expect(mockModule.abort).toHaveBeenCalledTimes(1)
    emit('end')
    expect(l.onFinal).toHaveBeenCalledTimes(1)
  })

  it('on Android waits for its recognizer to end', () => {
    Platform.OS = 'android'
    const l = listen()
    emit('start')
    result('hola')
    jest.advanceTimersByTime(10_000)
    expect(l.onFinal).not.toHaveBeenCalled()
    result('hola Elber', true)
    emit('end')
    expect(l.onFinal).toHaveBeenCalledWith('hola Elber')
  })

  it("ignores the previous recognition's last events", () => {
    const l = listen()
    emit('error', { error: 'aborted' })
    result('viejo')
    emit('end')
    expect(l.onInterim).not.toHaveBeenCalled()
    expect(l.onSilence).not.toHaveBeenCalled()
    emit('start')
    emit('error', { error: 'no-speech' })
    emit('end')
    expect(l.onSilence).toHaveBeenCalledTimes(1)
  })

  it('says why it could not listen, even before starting', () => {
    const l = listen()
    emit('error', { error: 'service-not-allowed' })
    emit('end')
    expect(l.onError).toHaveBeenCalledWith('unavailable')
  })

  it('keeps what was heard if the microphone fails after it, but not if it was taken away', () => {
    const l = listen()
    emit('start')
    result('hola')
    emit('error', { error: 'audio-capture' })
    emit('end')
    expect(l.onFinal).toHaveBeenCalledWith('hola')

    const taken = listen()
    emit('start')
    result('hola')
    emit('error', { error: 'interrupted' })
    emit('end')
    expect(taken.onError).toHaveBeenCalledWith('interrupted')
  })

  it('reports a start that throws, after returning', () => {
    mockModule.start.mockImplementation(() => {
      throw new Error('no')
    })
    const l = listen()
    expect(l.onError).not.toHaveBeenCalled()
    jest.runAllTimers()
    expect(l.onError).toHaveBeenCalledWith('failed')
  })

  it('stops without calling anyone', () => {
    const l = listen()
    emit('start')
    result('hola')
    l.stop()
    emit('end')
    jest.runAllTimers()
    expect(mockModule.abort).toHaveBeenCalledTimes(1)
    expect(l.onFinal).not.toHaveBeenCalled()
  })
})

describe('askToListen', () => {
  it('tells a no from one that only the settings can change', async () => {
    mockModule.requestPermissionsAsync.mockResolvedValueOnce({ granted: true, canAskAgain: true })
    expect(await askToListen()).toBe('granted')
    mockModule.requestPermissionsAsync.mockResolvedValueOnce({ granted: false, canAskAgain: true })
    expect(await askToListen()).toBe('denied')
    mockModule.requestPermissionsAsync.mockResolvedValueOnce({ granted: false, canAskAgain: false })
    expect(await askToListen()).toBe('blocked')
  })
})
