import * as Location from 'expo-location'
import { currentLocation } from '../../src/chat/location'

jest.mock('expo-location', () => ({
  Accuracy: { Balanced: 3 },
  requestForegroundPermissionsAsync: jest.fn(),
  hasServicesEnabledAsync: jest.fn(),
  getLastKnownPositionAsync: jest.fn(),
  getCurrentPositionAsync: jest.fn(),
}))

const mocked = jest.mocked(Location)
const position = (latitude: number, longitude: number) => ({ coords: { latitude, longitude } }) as Location.LocationObject

beforeEach(() => {
  jest.resetAllMocks()
  mocked.requestForegroundPermissionsAsync.mockResolvedValue({ granted: true } as Location.LocationPermissionResponse)
  mocked.hasServicesEnabledAsync.mockResolvedValue(true)
  mocked.getLastKnownPositionAsync.mockResolvedValue(null)
})

describe('currentLocation', () => {
  it('rounds the position to ~1 km', async () => {
    mocked.getCurrentPositionAsync.mockResolvedValue(position(19.432608, -99.133209))
    await expect(currentLocation()).resolves.toEqual({ lat: 19.43, lon: -99.13 })
  })

  it('uses a recent last known position without waiting for a new fix', async () => {
    mocked.getLastKnownPositionAsync.mockResolvedValue(position(40.4168, -3.7038))
    await expect(currentLocation()).resolves.toEqual({ lat: 40.42, lon: -3.7 })
    expect(mocked.getCurrentPositionAsync).not.toHaveBeenCalled()
  })

  it('answers DENIED without the permission', async () => {
    mocked.requestForegroundPermissionsAsync.mockResolvedValue({ granted: false } as Location.LocationPermissionResponse)
    await expect(currentLocation()).resolves.toEqual({ error: 'DENIED' })
  })

  it('answers UNAVAILABLE with location services off', async () => {
    mocked.hasServicesEnabledAsync.mockResolvedValue(false)
    await expect(currentLocation()).resolves.toEqual({ error: 'UNAVAILABLE' })
  })

  it('answers UNAVAILABLE when the fix fails', async () => {
    mocked.getCurrentPositionAsync.mockRejectedValue(new Error('no fix'))
    await expect(currentLocation()).resolves.toEqual({ error: 'UNAVAILABLE' })
  })

  it('gives up after 10 s', async () => {
    jest.useFakeTimers()
    mocked.getCurrentPositionAsync.mockReturnValue(new Promise(() => {}))
    const reply = currentLocation()
    await jest.advanceTimersByTimeAsync(10_000)
    await expect(reply).resolves.toEqual({ error: 'UNAVAILABLE' })
    jest.useRealTimers()
  })
})
