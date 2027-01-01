import { routeForLink } from '../../src/lib/deep-link'

describe('routeForLink', () => {
  it.each([
    ['elber://chat/abc123', '/chat?id=abc123'],
    ['elber:///chat/abc123/', '/chat?id=abc123'],
    ['/chat/abc123', '/chat?id=abc123'],
    ['elber://diario/2027-01-01', '/diario?id=2027-01-01'],
    ['https://example.test/chat/abc123?x=1', '/chat?id=abc123'],
  ])('opens the conversation of %s', (link, route) => {
    expect(routeForLink(link)).toBe(route)
  })

  it.each([
    'elber://chat',
    'elber://inicio',
    'elber://chat?id=abc123',
    'elber://chat/abc/more',
    'elber://otherchat/abc',
    'elber://expo-development-client/?url=http%3A%2F%2F192.168.1.2%3A8081',
  ])('leaves %s alone', (link) => {
    expect(routeForLink(link)).toBe(link)
  })
})
