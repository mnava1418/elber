import { envResult } from '../config/env'
import { mockTransport, socketIoTransport, type Transport } from './transport'

// Something to ask, offered in an empty chat.
export interface Suggestion {
  text: string
  // The skill (its id in the backend) that answers it: hidden while it is off.
  skill?: string
}

// A section of the app with its own chat: its own agent and conversations in
// the backend (its namespace and API path), and its own screen here. Copy of
// web/src/chat/section.ts: change both together.
export interface ChatSection {
  // Route of its screen, e.g. /chat/<id>.
  path: '/chat' | '/diario'
  // Backend API path of its history, e.g. /chat/conversations.
  api: string
  // One conversation per day (the diary): the screen opens today's and there
  // is no "new conversation".
  daily: boolean
  // Stable for the screen (useChat needs it so).
  transport: Transport
  greeting: string
  intro: string
  suggestions: Suggestion[]
}

// EXPO_PUBLIC_CHAT_MOCK=true answers with a canned demo: handy to work on the
// UI without the backend (and without spending API credits).
const transportFor = (namespace: string) => (envResult.ok && envResult.env.chatMock ? mockTransport : socketIoTransport(namespace))

export const CHAT: ChatSection = {
  path: '/chat',
  api: '/chat',
  daily: false,
  transport: transportFor('/chat'),
  greeting: '¿En qué te ayudo hoy?',
  intro: 'Pregúntame lo que quieras. Puedo buscar en la web, leer páginas y ayudarte a organizar tu día.',
  suggestions: [
    { text: 'Dame el clima actual en Nueva York', skill: 'weather' },
    { text: '¿Que pendientes tengo?' },
    { text: '¿Cuando juega el Real Madrid?' },
  ],
}

export const DIARY: ChatSection = {
  path: '/diario',
  api: '/diary',
  daily: true,
  transport: transportFor('/diary'),
  greeting: '¿Cómo te fue hoy?',
  intro: 'Platícame de tu día. Cuando terminemos, te propongo un resumen para tu diario.',
  suggestions: [{ text: 'Hoy fue un buen día' }, { text: 'Hoy fue un día pesado' }, { text: 'Quiero platicarte algo' }],
}
