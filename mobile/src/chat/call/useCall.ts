import { activateKeepAwakeAsync, deactivateKeepAwake } from 'expo-keep-awake'
import { useCallback, useEffect, useRef, useState } from 'react'
import { Alert, AppState, Keyboard, Linking, Platform } from 'react-native'
import type { ConnectionState, SendResult, Turn } from '../types'
import { askToListen, listenOnce, type ListenError } from './listener'
import { SentenceSplitter } from './sentences'
import { prepareAudio, Speaker } from './speaker'

// Half duplex, like a walkie-talkie: while Elber thinks or talks the
// microphone is off, so it never hears (and answers) itself.
export type CallPhase = 'off' | 'listening' | 'thinking' | 'speaking'

const PROBLEMS: Record<ListenError | 'audio' | 'voice' | 'offline' | 'background', string> = {
  denied: 'No tengo permiso para escucharte.',
  unavailable: 'El reconocimiento de voz no está disponible en este teléfono.',
  network: 'No pude entenderte: el reconocimiento de voz no tiene conexión.',
  interrupted: 'Se cortó la llamada: otra app usó el micrófono.',
  failed: 'No pude usar el micrófono.',
  audio: 'No pude usar el audio del teléfono.',
  voice: 'No pude generar la voz de Elber. Su respuesta sigue en el chat.',
  offline: 'Se cortó la llamada: Elber perdió la conexión.',
  background: 'Colgué la llamada porque saliste de la app.',
}

const SORRY = 'Perdón, algo falló. ¿Me lo repites?'

// The microphone may fail for a moment (e.g. while headphones connect):
// tries again this many times in a row before hanging up.
const MAX_RETRIES = 3
const RETRY_MS = 500

const KEEP_AWAKE = 'elber-call'

interface Options {
  turns: Turn[]
  connection: ConnectionState
  send: (text: string) => SendResult
  /** Stops the answer in progress. */
  stop: () => void
}

/**
 * A call with Elber on top of the chat (web/src/chat/call/useCall.ts): what
 * the user says goes as a normal message, and every answer that starts during
 * the call is read aloud, a sentence at a time, as it streams in.
 */
export function useCall({ turns, connection, send, stop }: Options) {
  const [phase, setPhase] = useState<CallPhase>('off')
  // What the phone understands while the user speaks.
  const [heard, setHeard] = useState('')
  // Listening starts a moment after it's asked for; until then the user waits.
  const [ready, setReady] = useState(false)
  const [problem, setProblem] = useState<string | null>(null)

  const phaseRef = useRef<CallPhase>('off')
  // While the phone asks for the permissions there is no call yet.
  const starting = useRef(false)
  const gone = useRef(false)
  const stopListening = useRef<(() => void) | null>(null)
  const failures = useRef(0)
  // Whether the tone already told the user it's their turn.
  const announced = useRef(false)
  const speaker = useRef<Speaker | null>(null)
  // Answers that aren't read aloud: those from before the call and the interrupted ones.
  const silenced = useRef(new Set<string>())
  // The answer being read and how much of it was handed to the speaker.
  const current = useRef<{ id: string; splitter: SentenceSplitter; done: boolean } | null>(null)
  // Latest values, for what runs later: the recognition's callbacks and the permissions' answer.
  const latest = useRef({ turns, connection, send, stop })
  useEffect(() => {
    latest.current = { turns, connection, send, stop }
  })

  const move = useCallback((next: CallPhase) => {
    phaseRef.current = next
    setPhase(next)
  }, [])

  const endCall = useCallback(
    (reason?: keyof typeof PROBLEMS) => {
      stopListening.current?.()
      stopListening.current = null
      speaker.current?.close()
      speaker.current = null
      current.current = null
      setHeard('')
      setProblem(reason ? PROBLEMS[reason] : null)
      move('off')
    },
    [move],
  )

  // Named, so it can start over from its own callbacks. `again`: still the
  // same turn of the user.
  const listen = useCallback(
    function listenAgain(again = false) {
      stopListening.current?.()
      setHeard('')
      if (!again) {
        setReady(false)
        failures.current = 0
        announced.current = false
      }
      move('listening')
      stopListening.current = listenOnce({
        onReady: () => {
          setReady(true)
          // Android's recognizer plays its own.
          if (!announced.current && Platform.OS === 'ios') speaker.current?.chime()
          announced.current = true
        },
        onInterim: setHeard,
        onFinal: (text) => {
          stopListening.current = null
          setHeard(text)
          const result = latest.current.send(text)
          // Busy: a typed message got there first; its answer is read instead.
          if (result === 'sent' || result === 'busy') move('thinking')
          else listenAgain()
        },
        // Nothing heard: keep listening, a call doesn't time out.
        onSilence: () => {
          stopListening.current = null
          failures.current = 0
          if (phaseRef.current === 'listening') listenAgain(true)
        },
        onError: (error) => {
          stopListening.current = null
          if (error !== 'failed' || ++failures.current > MAX_RETRIES) {
            endCall(error)
            return
          }
          const retry = setTimeout(() => listenAgain(true), RETRY_MS)
          stopListening.current = () => clearTimeout(retry)
        },
      })
    },
    [move, endCall],
  )

  /** Cuts Elber off: stops its voice and its answer, and listens again. */
  const interrupt = useCallback(() => {
    if (current.current) silenced.current.add(current.current.id)
    current.current = null
    speaker.current?.clear()
    latest.current.stop()
    listen()
  }, [listen])

  // The speaker ran out of text: back to listening if the answer is over.
  const onIdle = useCallback(() => {
    if (phaseRef.current === 'off') return
    if (current.current?.done) listen()
    else move('thinking')
  }, [listen, move])

  const start = useCallback(async () => {
    if (phaseRef.current !== 'off' || starting.current) return
    starting.current = true
    setProblem(null)
    Keyboard.dismiss()
    try {
      const permission = await askToListen()
      if (gone.current) return
      if (permission === 'blocked') {
        Alert.alert('Elber no puede escucharte', 'Para llamarle, activa el micrófono y el reconocimiento de voz de Elber en los ajustes del teléfono.', [
          { text: 'Ahora no', style: 'cancel' },
          { text: 'Abrir ajustes', onPress: () => void Linking.openSettings() },
        ])
        return
      }
      if (permission === 'denied') {
        setProblem(PROBLEMS.denied)
        return
      }
      await prepareAudio()
      if (gone.current) return
      if (latest.current.connection !== 'open') {
        setProblem(PROBLEMS.offline)
        return
      }
      silenced.current = new Set(latest.current.turns.map((t) => t.id))
      current.current = null
      speaker.current = new Speaker({
        onStart: () => phaseRef.current !== 'off' && move('speaking'),
        onIdle,
        onError: () => setProblem(PROBLEMS.voice),
        // Headphones unplugged: better quiet than reading the rest aloud to
        // the whole room. What it wrote stays in the chat.
        onPaused: () => phaseRef.current === 'speaking' && interrupt(),
      })
      listen()
    } catch {
      if (!gone.current) endCall('audio')
    } finally {
      starting.current = false
    }
  }, [listen, move, onIdle, interrupt, endCall])

  const hangUp = useCallback(() => {
    if (phaseRef.current !== 'off') endCall()
  }, [endCall])

  // Reads the answers aloud as they stream in.
  useEffect(() => {
    if (phaseRef.current === 'off') return
    const turn = turns.at(-1)
    if (turn?.role !== 'elber' || silenced.current.has(turn.id)) return
    const done = turn.status !== 'thinking' && turn.status !== 'streaming'
    // A retried answer keeps its id but starts over.
    const retried = current.current?.done && !done
    if (current.current?.id !== turn.id || retried) {
      // A new answer, maybe from a tapped suggestion: stop listening for this one.
      current.current = { id: turn.id, splitter: new SentenceSplitter(), done: false }
      stopListening.current?.()
      stopListening.current = null
      speaker.current?.clear()
      move('thinking')
    }
    const reading = current.current
    if (!reading || reading.done) return
    const pieces = turn.status === 'stopped' ? [] : reading.splitter.push(turn.text, done)
    if (turn.status === 'error' && !turn.text) pieces.push(SORRY)
    for (const piece of pieces) speaker.current?.say(piece)
    if (done) {
      reading.done = true
      if (!speaker.current?.busy) listen()
    }
  }, [turns, move, listen])

  // A notice, not a dialog: it goes away on its own.
  useEffect(() => {
    if (!problem) return
    const id = setTimeout(() => setProblem(null), 6000)
    return () => clearTimeout(id)
  }, [problem])

  // A call needs the chat: without it nothing would answer.
  useEffect(() => {
    if (connection !== 'open' && phaseRef.current !== 'off') endCall('offline')
  }, [connection, endCall])

  // Out of the app (also when answering a phone call) the phone takes the
  // microphone away, and nobody expects to be heard. 'inactive' isn't leaving:
  // it's the Control Center or a call still ringing.
  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'background' && phaseRef.current !== 'off') endCall('background')
    })
    return () => subscription.remove()
  }, [endCall])

  // The user talks without touching the screen: if it turned off, the call would end.
  const inCall = phase !== 'off'
  useEffect(() => {
    if (!inCall) return
    activateKeepAwakeAsync(KEEP_AWAKE).catch(() => {})
    return () => void deactivateKeepAwake(KEEP_AWAKE).catch(() => {})
  }, [inCall])

  // Leaving the screen hangs up.
  useEffect(() => {
    gone.current = false
    return () => {
      gone.current = true
      phaseRef.current = 'off'
      stopListening.current?.()
      speaker.current?.close()
    }
  }, [])

  return { phase, ready, heard, problem, start, hangUp, interrupt }
}
