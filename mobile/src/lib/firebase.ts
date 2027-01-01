import AsyncStorage from '@react-native-async-storage/async-storage'
import { getApp, getApps, initializeApp } from 'firebase/app'
// From @firebase/auth, not firebase/auth: only its react-native build (which
// Metro and TypeScript pick through the "react-native" export condition) has
// getReactNativePersistence. firebase/auth re-exports this same package.
import { getAuth, getReactNativePersistence, initializeAuth, type Auth } from '@firebase/auth'
import { envResult, type Env } from '../config/env'

// Same Firebase web app as the web (web/src/lib/firebase.ts). On a phone the
// session is kept in AsyncStorage, so it survives closing the app.
// Null when the configuration is invalid: the root layout shows ConfigError then.
export const auth: Auth | null = envResult.ok ? createAuth(envResult.env.firebase) : null

function createAuth(config: Env['firebase']): Auth {
  // In development, saving a file this one imports runs it again while Firebase
  // is still there, and initializing twice throws.
  if (getApps().length > 0) return getAuth(getApp())
  return initializeAuth(initializeApp(config), { persistence: getReactNativePersistence(AsyncStorage) })
}
