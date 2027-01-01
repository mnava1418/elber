import { useCallback, useEffect, useRef, useState } from 'react'
import type { ConnectionState, Turn } from '../types'
import { chime } from './chime'
import { SentenceSplitter } from './sentences'
import { prepareAudio, Speaker } from './speaker'

// The web's useCall without its ears: until phase 14 adds the microphone the
// user types ('waiting') where the web listens.
export type CallPhase = 'off' | 'waiting' | 'thinking' | 'speaking'

const PROBLEMS = {
  audio: 'No pude usar el audio del teléfono.',
  voice: 'No pude generar la voz de Elber. Su respuesta sigue en el chat.',
  offline: 'Se cortó la llamada: Elber perdió la conexión.',
}

const SORRY = 'Perdón, algo falló. ¿Me lo repites?'

interface Options {
  turns: Turn[]
  connection: ConnectionState
  /** Stops the answer in progress. */
  stop: () => void
}

/**
 * A call with Elber on top of the chat (web/src/chat/call/useCall.ts): every
 * answer that starts during the call is read aloud, a sentence at a time, as
 * it streams in.
 */
export function useCall({ turns, connection, stop }: Options) {
  const [phase, setPhase] = useState<CallPhase>('off')
  const [problem, setProblem] = useState<string | null>(null)

  const phaseRef = useRef<CallPhase>('off')
  const speaker = useRef<Speaker | null>(null)
  // Answers that aren't read aloud: those from before the call and the interrupted ones.
  const silenced = useRef(new Set<string>())
  // The answer being read and how much of it was handed to the speaker.
  const current = useRef<{ id: string; splitter: SentenceSplitter; done: boolean } | null>(null)

  const move = useCallback((next: CallPhase) => {
    phaseRef.current = next
    setPhase(next)
  }, [])

  const endCall = useCallback(
    (reason?: keyof typeof PROBLEMS) => {
      speaker.current?.close()
      speaker.current = null
      current.current = null
      setProblem(reason ? PROBLEMS[reason] : null)
      move('off')
    },
    [move],
  )

  const yourTurn = useCallback(() => {
    move('waiting')
    chime()
  }, [move])

  // The speaker ran out of text: the user's turn if the answer is over.
  const onIdle = useCallback(() => {
    if (phaseRef.current === 'off') return
    if (current.current?.done) yourTurn()
    else move('thinking')
  }, [yourTurn, move])

  const start = useCallback(() => {
    if (phaseRef.current !== 'off') return
    setProblem(null)
    silenced.current = new Set(turns.map((t) => t.id))
    current.current = null
    try {
      speaker.current = new Speaker({
        onStart: () => phaseRef.current !== 'off' && move('speaking'),
        onIdle,
        onError: () => setProblem(PROBLEMS.voice),
      })
    } catch {
      endCall('audio')
      return
    }
    move('waiting')
    prepareAudio().then(
      // Hung up, or a message already sent, while the phone got ready.
      () => phaseRef.current === 'waiting' && chime(),
      () => endCall('audio'),
    )
  }, [turns, move, onIdle, endCall])

  const hangUp = useCallback(() => {
    if (phaseRef.current !== 'off') endCall()
  }, [endCall])

  /** Cuts Elber off: stops its voice and its answer. */
  const interrupt = useCallback(() => {
    if (current.current) silenced.current.add(current.current.id)
    current.current = null
    speaker.current?.clear()
    stop()
    yourTurn()
  }, [stop, yourTurn])

  // Reads the answers aloud as they stream in.
  useEffect(() => {
    if (phaseRef.current === 'off') return
    const turn = turns.at(-1)
    if (turn?.role !== 'elber' || silenced.current.has(turn.id)) return
    const done = turn.status !== 'thinking' && turn.status !== 'streaming'
    // A retried answer keeps its id but starts over.
    const retried = current.current?.done && !done
    if (current.current?.id !== turn.id || retried) {
      current.current = { id: turn.id, splitter: new SentenceSplitter(), done: false }
      // The user wrote while Elber was still reading the previous one.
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
      if (!speaker.current?.busy) yourTurn()
    }
  }, [turns, move, yourTurn])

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

  // Leaving the screen hangs up.
  useEffect(
    () => () => {
      phaseRef.current = 'off'
      speaker.current?.close()
    },
    [],
  )

  return { phase, problem, start, hangUp, interrupt }
}
