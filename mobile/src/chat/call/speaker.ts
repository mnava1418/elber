import { createAudioPlayer, setAudioModeAsync } from 'expo-audio'
import { File, Paths } from 'expo-file-system'
import { apiPostAuthAudio } from '../../lib/api'

interface Handlers {
  /** A piece started playing. */
  onStart: () => void
  /** Nothing left to play (more may come later). */
  onIdle: () => void
  /** A piece couldn't be turned into audio (no AWS keys, server down…). */
  onError: () => void
  /** The phone stopped the voice: headphones unplugged, another app's sound… */
  onPaused: () => void
}

// How often the voice is checked, and how long without sound means it was
// stopped from outside (starting on Bluetooth may take about a second).
const CHECK_MS = 500
const PAUSED_CHECKS = 4

/**
 * How the phone plays a call: heard even with the iPhone's silent switch on
 * (the user asked to hear Elber), and pausing other apps' music meanwhile.
 * Ready to record too, so the sound doesn't jump between modes every turn.
 */
export const prepareAudio = () =>
  setAudioModeAsync({
    playsInSilentMode: true,
    interruptionMode: 'doNotMix',
    allowsRecording: true,
    shouldPlayInBackground: false,
    shouldRouteThroughEarpiece: false,
  })

// Names repeat after a restart, so files left by a killed app are overwritten
// instead of piling up in the cache.
let fileCount = 0

/**
 * Elber's voice (web/src/chat/call/speaker.ts): plays pieces of text in order,
 * with Polly's audio from the backend. Each piece is fetched as soon as it
 * arrives, so the next one is usually ready when the current one ends. The
 * native player can't read a blob like the browser's, so each piece goes
 * through a temporary file.
 */
export class Speaker {
  // Keeps the audio session between sentences: without it iOS would hand the
  // sound back to the other apps in every pause.
  private readonly player = createAudioPlayer(null, { keepAudioSessionActive: true })
  // The web synthesizes this 880 Hz tone (web/src/chat/call/chime.ts). It also
  // keeps the session: when it ended, it would turn off the microphone it announces.
  private readonly tone = createAudioPlayer(require('../../../assets/sounds/chime.wav'), { keepAudioSessionActive: true })
  private toned = false
  private queue: Promise<File | null>[] = []
  private playing = false
  private closed = false
  private controller = new AbortController()
  // Ends the wait for the current piece when the speaker is cleared.
  private finishPiece: (() => void) | null = null
  private readonly handlers: Handlers

  constructor(handlers: Handlers) {
    this.handlers = handlers
  }

  get busy() {
    return this.playing
  }

  say(text: string) {
    if (this.closed) return
    const signal = this.controller.signal
    this.queue.push(
      fetchPiece(text, signal).catch(() => {
        if (!signal.aborted) this.handlers.onError()
        return null
      }),
    )
    if (!this.playing) void this.playNext()
  }

  /** A short, soft tone when the microphone is on: in a call the user listens rather than looks. */
  chime() {
    if (this.closed) return
    if (!this.toned) {
      this.toned = true
      this.tone.play()
      return
    }
    // It stays at the end after playing: rewind first.
    this.tone.seekTo(0).then(
      () => !this.closed && this.tone.play(),
      () => {},
    )
  }

  /** Silence now: drops what is playing and what was waiting. */
  clear() {
    if (this.closed) return
    this.controller.abort()
    this.controller = new AbortController()
    for (const piece of this.queue) void piece.then(discard)
    this.queue = []
    this.player.pause()
    this.playing = false
    this.finishPiece?.()
  }

  /** The call is over: silence, and the phone's audio goes back to the other apps. */
  close() {
    if (this.closed) return
    this.clear()
    this.closed = true
    this.player.remove()
    this.tone.remove()
  }

  private async playNext(): Promise<void> {
    const next = this.queue.shift()
    if (!next) {
      this.playing = false
      this.handlers.onIdle()
      return
    }
    this.playing = true
    const signal = this.controller.signal
    const file = await next
    if (file && !signal.aborted) await this.play(file.uri)
    discard(file)
    if (signal.aborted) return
    return this.playNext()
  }

  /** Resolves when the file ends, fails or is cleared. */
  private play(uri: string) {
    return new Promise<void>((resolve) => {
      let started = false
      let still = 0
      // Neither platform says that something else paused the player.
      const check = setInterval(() => {
        still = this.player.playing ? 0 : still + 1
        if (still < PAUSED_CHECKS) return
        still = 0
        this.handlers.onPaused()
      }, CHECK_MS)
      const finish = () => {
        clearInterval(check)
        subscription.remove()
        this.finishPiece = null
        resolve()
      }
      const subscription = this.player.addListener('playbackStatusUpdate', (status) => {
        if (status.playing && !started) {
          started = true
          this.handlers.onStart()
        }
        if (status.didJustFinish || status.error) finish()
      })
      this.finishPiece = finish
      try {
        this.player.replace({ uri })
        this.player.play()
      } catch {
        finish()
      }
    })
  }
}

async function fetchPiece(text: string, signal: AbortSignal) {
  const audio = await apiPostAuthAudio('/voice/speech', { text }, signal)
  const file = new File(Paths.cache, `elber-voz-${fileCount++}.mp3`)
  file.create({ overwrite: true })
  await file.write(new Uint8Array(audio))
  return file
}

function discard(file: File | null) {
  try {
    file?.delete()
  } catch {
    // Only a temporary file: the system empties the cache when it needs room.
  }
}
