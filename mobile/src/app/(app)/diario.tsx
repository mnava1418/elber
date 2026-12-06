import ChatScreen from '../../chat/ChatScreen'
import { DIARY } from '../../chat/section'

// /diario?id=YYYY-MM-DD opens that day; without an id, today's.
export default function Diary() {
  return <ChatScreen section={DIARY} />
}
