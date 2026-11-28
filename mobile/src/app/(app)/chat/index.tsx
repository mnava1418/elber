import ChatScreen from '../../../chat/ChatScreen'
import { CHAT } from '../../../chat/section'

// /chat?id=… opens a saved conversation; without an id, a new one.
export default function ChatRoute() {
  return <ChatScreen section={CHAT} />
}
