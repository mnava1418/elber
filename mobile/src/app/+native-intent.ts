import { routeForLink } from '../lib/deep-link'

// Expo Router asks here which route a link from outside the app opens.
export function redirectSystemPath({ path }: { path: string; initial: boolean }) {
  return routeForLink(path)
}
