import { Redirect } from 'expo-router'
import { CHAT } from '../../../chat/section'

// Only here so the tab bar has a Chat button, which never opens this screen
// (see the layout). A link to it still ends up in the chat.
export default function NewChatTab() {
  return <Redirect href={CHAT.path} />
}
