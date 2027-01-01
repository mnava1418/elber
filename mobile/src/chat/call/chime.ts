import { createAudioPlayer, type AudioPlayer } from 'expo-audio'

// A short, soft tone when it's the user's turn: in a call they listen rather
// than look. The web synthesizes it (web/src/chat/call/chime.ts); here it is
// the same 880 Hz tone as a file.
let player: AudioPlayer | null = null

export function chime() {
  try {
    if (!player) {
      player = createAudioPlayer(require('../../../assets/sounds/chime.wav'))
      player.play()
      return
    }
    // It stays at the end after playing: rewind first.
    const again = player
    again.seekTo(0).then(
      () => again.play(),
      () => {},
    )
  } catch {
    // Without the tone the call bar still says whose turn it is.
  }
}
