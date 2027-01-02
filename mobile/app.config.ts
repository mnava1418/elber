import type { ExpoConfig } from 'expo/config'

const MICROPHONE_TEXT = 'Elber usa el micrófono para escucharte mientras lo llamas.'

// TS instead of app.json for its comments and types. The app's own variables
// are EXPO_PUBLIC_* and are validated in src/config/env.ts, not here.
const config: ExpoConfig = {
  name: 'Elber',
  slug: 'elber',
  scheme: 'elber',
  version: '1.1.0',
  orientation: 'portrait',
  icon: './assets/icon.png',
  // The app is always dark, like every page of the web (see src/theme/colors.ts).
  userInterfaceStyle: 'dark',
  ios: {
    bundleIdentifier: 'tech.namart.elber',
    supportsTablet: false,
    infoPlist: {
      // Only HTTPS: without this, App Store Connect asks on every build.
      ITSAppUsesNonExemptEncryption: false,
      // The app never opens the photos, so nobody sees this. expo-file-system has
      // code that can, and Apple rejects the upload without a text for it.
      NSPhotoLibraryUsageDescription: 'Elber no usa tus fotos. Si algún día las necesita, te pedirá permiso antes.',
    },
  },
  android: {
    package: 'tech.namart.elber',
    adaptiveIcon: {
      // Behind the background image, in case a launcher doesn't draw it.
      backgroundColor: '#051820',
      foregroundImage: './assets/android-icon-foreground.png',
      backgroundImage: './assets/android-icon-background.png',
      monochromeImage: './assets/android-icon-monochrome.png',
    },
    predictiveBackGestureEnabled: false,
  },
  plugins: [
    'expo-router',
    'expo-status-bar',
    'expo-font',
    // Only while the app is in use, for the weather: no "always", no motion
    // sensor, no temporary full accuracy (false drops their Info.plist keys and
    // their English default texts). Android also gets the precise permission
    // by default; the app rounds the position to ~1 km anyway.
    [
      'expo-location',
      {
        locationWhenInUsePermission: 'Elber usa tu ubicación para decirte el clima de donde estás.',
        locationAlwaysAndWhenInUsePermission: false,
        locationAlwaysPermission: false,
        motionUsagePermission: false,
        locationFullAccuracyPermission: false,
        // iOS asks for the approximate location from the start: the weather needs no more.
        isIosReducedAccuracyByDefault: true,
      },
    ],
    // Calls: Elber's voice only with the app open. Background playback would
    // ask for permissions the stores question. It doesn't record: the
    // microphone is for the speech recognition, but both write its text.
    ['expo-audio', { microphonePermission: MICROPHONE_TEXT, recordAudioAndroid: false, enableBackgroundPlayback: false }],
    [
      'expo-speech-recognition',
      {
        microphonePermission: MICROPHONE_TEXT,
        speechRecognitionPermission: 'Elber convierte en texto lo que le dices en una llamada para poder contestarte.',
      },
    ],
    // The logo's flames. The color is colors.bg, the dark end of the screens'
    // gradient, so there's no flash when the app takes over.
    ['expo-splash-screen', { image: './assets/splash-icon.png', imageWidth: 160, backgroundColor: '#051820' }],
  ],
  // The project in EAS (expo.dev, account namart). An id, not a secret.
  owner: 'namart',
  extra: { eas: { projectId: '5b92a0c5-8650-444f-ac93-88e12b4cb7f6' } },
  experiments: {
    typedRoutes: true,
  },
}

export default config
