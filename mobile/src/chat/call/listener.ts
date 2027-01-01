import { ExpoSpeechRecognitionModule as Recognition, type ExpoSpeechRecognitionErrorCode } from 'expo-speech-recognition'
import { Platform } from 'react-native'

// The phone's speech recognition (Apple's or Google's), where the web uses the
// browser's (web/src/chat/call/listener.ts).

/** 'failed': it may work if tried again. The others need the user. */
export type ListenError = 'denied' | 'unavailable' | 'network' | 'interrupted' | 'failed'

interface Handlers {
  /** The microphone is really capturing: words said before this are lost. */
  onReady: () => void
  /** What it understands so far, while the user speaks. */
  onInterim: (text: string) => void
  /** The user finished a sentence. */
  onFinal: (text: string) => void
  /** It stopped without hearing anything (silence). */
  onSilence: () => void
  onError: (error: ListenError) => void
}

// iOS only: how long the user is quiet before their turn is over. Android's
// recognizer decides it by itself; Apple's would wait 3 s after the last word,
// and stop after 3 s without any.
const END_OF_SPEECH_MS = 1600

const SILENCE: ExpoSpeechRecognitionErrorCode[] = ['no-speech', 'speech-timeout']

const ERRORS: Partial<Record<ExpoSpeechRecognitionErrorCode, ListenError>> = {
  'not-allowed': 'denied',
  // The permissions are checked before the call: here it's the service that
  // is missing (Siri and dictation off, no language pack…).
  'service-not-allowed': 'unavailable',
  'language-not-supported': 'unavailable',
  network: 'network',
  interrupted: 'interrupted',
}

/** Asks for the microphone (and on iOS, the speech recognition). 'blocked': only the phone's settings can change it. */
export async function askToListen(): Promise<'granted' | 'denied' | 'blocked'> {
  const { granted, canAskAgain } = await Recognition.requestPermissionsAsync()
  if (granted) return 'granted'
  return canAskAgain ? 'denied' : 'blocked'
}

/**
 * Adds a result to what was already heard. After a pause iOS 18+ may close a
 * sentence and start the next result from zero, or repeat the same one.
 */
export function joinHeard(before: string, next: string) {
  const text = next.trim()
  if (!before || text.startsWith(before)) return text
  if (!text || before.endsWith(text)) return before
  return `${before} ${text}`
}

/**
 * Listens for one utterance. Returns a function that stops listening without
 * calling any handler.
 */
export function listenOnce({ onReady, onInterim, onFinal, onSilence, onError }: Handlers): () => void {
  // The module is one for the whole app and its events don't say which start
  // they belong to: until this one starts, they are the previous one's last.
  let started = false
  let over = false
  // Sentences already closed, and those plus the one in progress.
  let closed = ''
  let heard = ''
  let failure: ListenError | null = null
  let quiet: ReturnType<typeof setTimeout> | undefined

  const finish = () => {
    over = true
    clearTimeout(quiet)
    for (const s of subscriptions) s.remove()
  }

  const end = () => {
    if (over) return
    finish()
    // What was understood is worth more than a hiccup after it.
    if (heard && (!failure || failure === 'failed')) onFinal(heard)
    else if (failure) onError(failure)
    else onSilence()
  }

  const subscriptions = [
    Recognition.addListener('start', () => {
      if (started) return
      started = true
      onReady()
    }),
    Recognition.addListener('result', ({ results, isFinal }) => {
      const transcript = results[0]?.transcript
      if (!started || !transcript) return
      heard = joinHeard(closed, transcript)
      if (isFinal) closed = heard
      onInterim(heard)
      if (Platform.OS !== 'ios') return
      clearTimeout(quiet)
      quiet = setTimeout(() => {
        // In this order: `end` may start listening again.
        Recognition.abort()
        end()
      }, END_OF_SPEECH_MS)
    }),
    Recognition.addListener('error', ({ error }) => {
      if (error === 'aborted' || SILENCE.includes(error)) return
      failure = ERRORS[error] ?? 'failed'
    }),
    Recognition.addListener('end', () => {
      // An error before starting also ends without a 'start'.
      if (started || failure) end()
    }),
  ]

  try {
    Recognition.start({
      lang: 'es-MX',
      interimResults: true,
      continuous: Platform.OS === 'ios',
      addsPunctuation: true,
      // Other apps' music stops while the user talks.
      androidAudioFocus: true,
      // The same session as the speaker's (prepareAudio). The module's default,
      // 'measurement', would leave Elber's voice very low.
      iosCategory: { category: 'playAndRecord', categoryOptions: ['defaultToSpeaker', 'allowBluetooth'], mode: 'default' },
    })
  } catch {
    failure = 'failed'
    // Not inside this call: the caller doesn't have its stop function yet.
    quiet = setTimeout(end, 0)
  }

  return () => {
    if (over) return
    finish()
    Recognition.abort()
  }
}
