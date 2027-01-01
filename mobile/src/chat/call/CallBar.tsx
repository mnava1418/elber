import { useEffect, useState } from 'react'
import { AccessibilityInfo, Animated, Pressable, StyleSheet, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { Button, Text, TIGHT_TEXT_SCALE } from '../../components'
import { HangUpIcon } from '../../components/icons'
import { brand, chatColors } from '../../theme'
import type { CallPhase } from './useCall'

const STATUS: Record<Exclude<CallPhase, 'off'>, string> = {
  listening: 'Te escucho…',
  thinking: 'Pensando…',
  speaking: 'Hablando…',
}

interface Props {
  phase: Exclude<CallPhase, 'off'>
  /** The microphone is on: while listening, talking before this is lost. */
  ready: boolean
  heard: string
  problem: string | null
  onInterrupt: () => void
  onHangUp: () => void
}

// Takes the composer's place during a call (web/src/chat/call/CallBar.tsx).
export function CallBar({ phase, ready, heard, problem, onInterrupt, onHangUp }: Props) {
  const insets = useSafeAreaInsets()
  const warming = phase === 'listening' && !ready
  let detail: string | null = null
  if (phase === 'listening') detail = heard || (warming ? 'Espera el tono para hablar.' : 'Habla cuando quieras.')
  if (phase === 'thinking') detail = heard
  if (problem) detail = problem

  return (
    <View style={[styles.bar, { marginBottom: Math.max(insets.bottom, 12) }]}>
      <Orb phase={phase} dim={warming} />
      <View style={styles.copy} accessibilityLiveRegion="polite">
        <Text font="display" size={15} color={chatColors.inkStrong} maxFontSizeMultiplier={TIGHT_TEXT_SCALE}>
          {warming ? 'Un momento…' : STATUS[phase]}
        </Text>
        {!!detail && (
          <Text size={13} color={problem ? chatColors.warnText : chatColors.ink} numberOfLines={3} ellipsizeMode="head">
            {detail}
          </Text>
        )}
      </View>
      {phase !== 'listening' && <Button title="Interrumpir" variant="ghost" onPress={onInterrupt} maxTextScale={TIGHT_TEXT_SCALE} style={styles.interrupt} />}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Colgar"
        onPress={onHangUp}
        style={({ pressed }) => [styles.hangUp, pressed && styles.pressed]}
      >
        <HangUpIcon color={chatColors.hangUpIcon} />
      </Pressable>
    </View>
  )
}

// Beats slowly while Elber thinks and fast while it talks (.call-orb). Still
// when the user asked the system to reduce motion.
function Orb({ phase, dim }: { phase: Props['phase']; dim: boolean }) {
  const [scale] = useState(() => new Animated.Value(1))

  useEffect(() => {
    if (phase === 'listening') return
    const duration = phase === 'speaking' ? 250 : 600
    const beat = Animated.loop(
      Animated.sequence([
        Animated.timing(scale, { toValue: 1.25, duration, useNativeDriver: true }),
        Animated.timing(scale, { toValue: 0.85, duration, useNativeDriver: true }),
      ]),
    )
    let cancelled = false
    void AccessibilityInfo.isReduceMotionEnabled().then((reduce) => {
      if (!reduce && !cancelled) beat.start()
    })
    return () => {
      cancelled = true
      beat.stop()
      scale.setValue(1)
    }
  }, [phase, scale])

  return (
    <View style={styles.orb} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Animated.View style={[styles.orbCore, phase === 'thinking' && styles.orbThinking, dim && styles.orbDim, { transform: [{ scale }] }]} />
    </View>
  )
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    minHeight: 56,
    marginHorizontal: 12,
    marginTop: 8,
    paddingVertical: 8,
    paddingRight: 8,
    paddingLeft: 12,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: chatColors.callLine,
    backgroundColor: chatColors.glass,
  },
  copy: { flex: 1, gap: 2 },
  interrupt: { minHeight: 40, paddingVertical: 8, paddingHorizontal: 12 },
  hangUp: { width: 44, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: chatColors.error },
  pressed: { transform: [{ scale: 0.94 }] },
  orb: { width: 28, height: 28, alignItems: 'center', justifyContent: 'center' },
  orbCore: { width: 18, height: 18, borderRadius: 9, backgroundColor: brand.cyan },
  orbDim: { opacity: 0.4 },
  orbThinking: { backgroundColor: brand.mint },
})
