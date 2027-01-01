// The web's addresses carry the conversation in the path (/chat/<id>,
// /diario/<day>); here it is the screen's `id` param, so that switching
// conversations keeps the screen and its socket (see ChatScreen).
const CONVERSATION = /^(?:[a-z][\w.+-]*:\/\/(?:[^?#]*\/)?)?\/?(chat|diario)\/([^/?#]+)\/?(?:[?#].*)?$/i

/** The app's route for an opened link, e.g. elber://chat/<id>. Any other link stays as it is. */
export function routeForLink(link: string) {
  const match = CONVERSATION.exec(link)
  return match ? `/${match[1]!.toLowerCase()}?id=${match[2]}` : link
}
