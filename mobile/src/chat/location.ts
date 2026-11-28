import * as Location from 'expo-location'
import type { LocationReply } from '../lib/socket'

// Like the web's (web/src/chat/location.ts): a fix up to 10 minutes old is
// good enough for the weather, and the backend never waits more than 10 s.
const MAX_AGE = 10 * 60_000
const TIMEOUT = 10_000

// ~1 km: enough for the weather, without sending the exact address.
const round = (n: number) => Math.round(n * 100) / 100

// The fix, or null once TIMEOUT passes. The timer is cleared either way, so it
// doesn't linger after a fast fix.
async function withTimeout<T>(promise: Promise<T>): Promise<T | null> {
  let timer: ReturnType<typeof setTimeout> | undefined
  const expired = new Promise<null>((resolve) => {
    timer = setTimeout(() => resolve(null), TIMEOUT)
  })
  try {
    return await Promise.race([promise, expired])
  } finally {
    clearTimeout(timer)
  }
}

/**
 * The device's location, for the backend's chat:location. Never rejects.
 * The system asks permission the first time ("while using the app"); after a
 * no it answers DENIED without asking again, and Elber explains it.
 */
export async function currentLocation(): Promise<LocationReply> {
  try {
    const { granted } = await Location.requestForegroundPermissionsAsync()
    if (!granted) return { error: 'DENIED' }
    if (!(await Location.hasServicesEnabledAsync())) return { error: 'UNAVAILABLE' }
    const position =
      (await Location.getLastKnownPositionAsync({ maxAge: MAX_AGE })) ??
      (await withTimeout(Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced })))
    if (!position) return { error: 'UNAVAILABLE' }
    return { lat: round(position.coords.latitude), lon: round(position.coords.longitude) }
  } catch {
    return { error: 'UNAVAILABLE' }
  }
}
