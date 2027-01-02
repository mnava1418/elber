// A URL's host without "www.". React Native's URL doesn't implement
// `hostname`, so it is read with a pattern; null when it isn't a URL.
export function hostOf(url: string): string | null {
  const host = url.match(/^[a-z][a-z0-9+.-]*:\/\/(?:[^/?#@]*@)?([^/?#:]+)/i)?.[1]
  return host ? host.toLowerCase().replace(/^www\./, '') : null
}
