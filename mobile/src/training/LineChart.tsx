import { useState } from 'react'
import { StyleSheet, View, type GestureResponderEvent } from 'react-native'
import Svg, { Circle, G, Line, Polyline, Text as SvgText } from 'react-native-svg'
import { Text, TIGHT_TEXT_SCALE } from '../components'
import { colors, fonts, shadows } from '../theme'
import { axisLabel, CHART_HEIGHT, formatValue, layoutChart, nearest, PAD, type ChartPoint } from './chart-layout'

interface Props {
  points: ChartPoint[]
  unit: string
  // The series' name, for screen readers.
  name: string
}

const TIP_WIDTH = 150
// About the tooltip's height with its three lines.
const TIP_ROOM = 90

// One series over time, in SVG (web/src/training/LineChart.tsx): a 2px line,
// round markers, a recessive grid, and a crosshair with a tooltip. The web
// follows the mouse; here a touch picks the nearest point and its tooltip
// stays until the next touch. With a screen reader, swiping up and down
// moves between points.
export function LineChart({ points, unit, name }: Props) {
  const [width, setWidth] = useState(0)
  const [active, setActive] = useState<number | null>(null)
  const { coords, yTicks, shown, plotH } = layoutChart(points, width)
  const current = active === null ? null : coords[active]

  const pick = (e: GestureResponderEvent) => setActive(nearest(coords, e.nativeEvent.locationX))
  const say = (i: number) => `${coords[i]!.label}: ${formatValue(coords[i]!.value)} ${unit}`

  return (
    <View
      style={styles.chart}
      onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
      // The chart answers touches, but gives them up when the screen scrolls.
      onStartShouldSetResponder={() => true}
      onResponderTerminationRequest={() => true}
      onResponderGrant={pick}
      onResponderMove={pick}
      accessible
      accessibilityRole="adjustable"
      accessibilityLabel={name}
      accessibilityValue={{ text: current ? say(active!) : points.map((p) => `${p.label} ${formatValue(p.value)} ${unit}`).join(', ') }}
      accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
      onAccessibilityAction={(e) => {
        const by = e.nativeEvent.actionName === 'increment' ? 1 : -1
        setActive((a) => Math.min(Math.max((a ?? (by > 0 ? -1 : coords.length)) + by, 0), coords.length - 1))
      }}
    >
      {width > 0 && (
        <Svg width={width} height={CHART_HEIGHT}>
          {yTicks.map((t) => (
            <G key={t.value}>
              <Line x1={PAD.left} x2={width - PAD.right} y1={t.y} y2={t.y} stroke={colors.border} strokeWidth={1} />
              <SvgText x={PAD.left - 8} y={t.y + 4} textAnchor="end" fontSize={11.5} fontFamily={fonts.regular} fill={colors.textMuted}>
                {formatValue(t.value)}
              </SvgText>
            </G>
          ))}
          {coords.map((c, i) =>
            shown.has(i) ? (
              <SvgText
                key={i}
                x={c.cx}
                y={CHART_HEIGHT - 8}
                textAnchor={i === 0 && coords.length > 1 ? 'start' : i === coords.length - 1 && coords.length > 1 ? 'end' : 'middle'}
                fontSize={11.5}
                fontFamily={fonts.regular}
                fill={colors.textMuted}
              >
                {axisLabel(c.label)}
              </SvgText>
            ) : null,
          )}
          {current && (
            <Line x1={current.cx} x2={current.cx} y1={PAD.top} y2={PAD.top + plotH} stroke={colors.text} strokeWidth={1} strokeDasharray="3 3" opacity={0.6} />
          )}
          <Polyline
            points={coords.map((c) => `${c.cx},${c.cy}`).join(' ')}
            fill="none"
            stroke={colors.accent}
            strokeWidth={2}
            strokeLinejoin="round"
            strokeLinecap="round"
          />
          {coords.map((c, i) => (
            <Circle key={i} cx={c.cx} cy={c.cy} r={i === active ? 5.5 : 4} fill={colors.accent} stroke={colors.surface} strokeWidth={2} />
          ))}
        </Svg>
      )}
      {current && (
        <View
          pointerEvents="none"
          importantForAccessibility="no-hide-descendants"
          style={[
            styles.tip,
            { left: Math.min(Math.max(current.cx - TIP_WIDTH / 2, 0), width - TIP_WIDTH) },
            // Above the point, unless it is near the top: then below, inside the chart.
            current.cy < TIP_ROOM ? { top: current.cy + 12 } : { bottom: CHART_HEIGHT - current.cy + 12 },
          ]}
        >
          <Text maxFontSizeMultiplier={TIGHT_TEXT_SCALE} size={12.5} color={colors.textMuted} numberOfLines={1}>
            {current.label}
          </Text>
          <Text maxFontSizeMultiplier={TIGHT_TEXT_SCALE} font="mono" size={14} color={colors.textHeading}>
            {formatValue(current.value)} {unit}
          </Text>
          {current.detail ? (
            <Text maxFontSizeMultiplier={TIGHT_TEXT_SCALE} size={12.5} color={colors.textMuted} numberOfLines={2}>
              {current.detail}
            </Text>
          ) : null}
        </View>
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  chart: { alignSelf: 'stretch', height: CHART_HEIGHT },
  tip: {
    position: 'absolute',
    width: TIP_WIDTH,
    gap: 2,
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    boxShadow: shadows.raised,
  },
})
