import { useEffect, useState } from 'react'
import { AccessibilityInfo, Animated, Pressable, StyleSheet, View } from 'react-native'
import { Button, Text } from '../../components'
import { HangUpIcon } from '../../components/icons'
import { brand, chatColors } from '../../theme'
import type { CallPhase } from './useCall'

const STATUS: Record<Exclude<CallPhase, 'off'>, string> = {
  waiting: 'Tu turno',
  thinking: 'Pensando…',
  speaking: 'Hablando…',
}

interface Props {
  phase: Exclude<CallPhase, 'off'>
  problem: string | null
  onInterrupt: () => void
  onHangUp: () => void
}

// The call, above the composer (web/src/chat/call/CallBar.tsx). The web's takes
// the composer's place; here the user still types, until phase 14.
export function CallBar({ phase, problem, onInterrupt, onHangUp }: Props) {
  const detail = problem ?? (phase === 'waiting' ? 'Escríbele y te contesta hablando.' : null)

  return (
    <View style={styles.bar}>
      <Orb phase={phase} />
      <View style={styles.copy} accessibilityLiveRegion="polite">
        <Text font="display" size={15} color={chatColors.inkStrong}>
          {STATUS[phase]}
        </Text>
        {detail && (
          <Text size={13} color={problem ? chatColors.warnText : chatColors.ink}>
            {detail}
          </Text>
        )}
      </View>
      {phase !== 'waiting' && <Button title="Interrumpir" variant="ghost" onPress={onInterrupt} style={styles.interrupt} />}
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
function Orb({ phase }: { phase: Props['phase'] }) {
  const [scale] = useState(() => new Animated.Value(1))

  useEffect(() => {
    if (phase === 'waiting') return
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
      <Animated.View style={[styles.orbCore, phase === 'thinking' && styles.orbThinking, { transform: [{ scale }] }]} />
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
  orbThinking: { backgroundColor: brand.mint },
})
