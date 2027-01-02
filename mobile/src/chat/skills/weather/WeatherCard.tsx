import { useState } from 'react'
import { Pressable, ScrollView, StyleSheet, View } from 'react-native'
import { Text, TIGHT_TEXT_SCALE, useTextScale } from '../../../components'
import { AlertIcon, ChevronIcon } from '../../../components/icons'
import { chatColors, gradients } from '../../../theme'
import { WeatherIcon } from './WeatherIcon'
import { capitalize, dayLabel, deg, hourOf, longDate, type WeatherReport } from './weather'

// The web's weather card (web/src/chat/skills/weather/WeatherCard.tsx), as it lays
// out on phones: the stats in two columns, the hours scrolling sideways.

// Below this, a chance of rain is noise.
const SHOW_RAIN_FROM = 20

function RainChance({ chance, style }: { chance: number; style?: object }) {
  return (
    <Text size={11.5} color={chatColors.weatherRain} maxFontSizeMultiplier={TIGHT_TEXT_SCALE} style={style}>
      {chance >= SHOW_RAIN_FROM ? `${chance}%` : ''}
    </Text>
  )
}

type Alert = WeatherReport['alerts'][number]

// A <details> on the web: the event and until when, the description on tap.
function WeatherAlert({ alert, today }: { alert: Alert; today: string }) {
  const [open, setOpen] = useState(false)
  const endDay = alert.end.slice(0, 10)
  const until = endDay === today ? hourOf(alert.end) : `${dayLabel(endDay, today)} ${hourOf(alert.end)}`
  return (
    <View style={styles.alert}>
      <Pressable accessibilityRole="button" accessibilityState={{ expanded: open }} onPress={() => setOpen((v) => !v)} style={styles.alertHead}>
        <AlertIcon size={15} color={chatColors.warn} />
        <Text size={13.5} font="semibold" color={chatColors.warnText} style={styles.shrink}>
          {alert.event}
        </Text>
        <Text size={13.5} color={chatColors.warn} style={styles.alertUntil}>
          hasta {until}
        </Text>
        <View style={open && styles.flipped}>
          <ChevronIcon size={14} color={chatColors.warn} />
        </View>
      </Pressable>
      {open && (
        <Text size={13.5} color={chatColors.warnText} style={styles.alertText}>
          {alert.description}
        </Text>
      )}
    </View>
  )
}

export function WeatherCard({ report }: { report: WeatherReport }) {
  const { place, localTime, current, hourly, daily, alerts } = report
  const today = localTime.slice(0, 10)
  // The hours and days line up in columns: their text grows less, and the columns with it.
  const scale = useTextScale(TIGHT_TEXT_SCALE)
  const wide = (width: number) => ({ width: width * scale })
  // Hours without a chance of rain don't get an empty row.
  const rainSoon = hourly.some((h) => h.rainChance >= SHOW_RAIN_FROM)

  // The bars of the days share one scale: the week's coldest to warmest.
  const low = Math.min(...daily.map((d) => d.min))
  const span = Math.max(...daily.map((d) => d.max)) - low || 1

  const stats = [
    ['Sensación', deg(current.feelsLike)],
    ['Humedad', `${current.humidity}%`],
    ['Viento', `${Math.round(current.windKmh)} km/h`],
    ['UV', String(Math.round(current.uvIndex))],
  ]

  return (
    <View style={styles.card} accessibilityLabel={`Clima en ${place.name}`}>
      <View style={styles.head}>
        <View style={styles.place}>
          <Text font="display" size={16} color={chatColors.inkStrong}>
            {place.name}
          </Text>
          {/* Not the state: Geocoding only has it in English ("Community of Madrid"). */}
          {place.country ? (
            <Text size={12.5} color={chatColors.muted}>
              {place.country}
            </Text>
          ) : null}
        </View>
        <Text size={12.5} color={chatColors.muted}>
          {capitalize(longDate(localTime))} · {hourOf(localTime)}
        </Text>
      </View>

      <View style={styles.now}>
        <WeatherIcon code={current.icon} size={52} />
        <Text font="display" size={38} color={chatColors.inkStrong} style={styles.nowTemp}>
          {deg(current.temp)}
        </Text>
        <Text size={15} color={chatColors.ink} style={styles.shrink}>
          {capitalize(current.description)}
        </Text>
      </View>

      <View style={styles.stats}>
        {stats.map(([label, value]) => (
          <View key={label} style={styles.stat}>
            <Text size={11} color={chatColors.muted} style={styles.statLabel}>
              {label.toUpperCase()}
            </Text>
            <Text size={14} font="semibold" color={chatColors.inkStrong}>
              {value}
            </Text>
          </View>
        ))}
      </View>

      {alerts.map((alert, i) => (
        <WeatherAlert key={i} alert={alert} today={today} />
      ))}

      {hourly.length > 0 && (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.hours} contentContainerStyle={styles.hoursContent} accessibilityLabel="Próximas horas">
          {hourly.map((h) => (
            <View key={h.time} style={[styles.hour, wide(46)]} accessible accessibilityLabel={`${hourOf(h.time)}, ${deg(h.temp)}, ${h.description}`}>
              <Text maxFontSizeMultiplier={TIGHT_TEXT_SCALE} size={12} color={chatColors.muted}>
                {hourOf(h.time)}
              </Text>
              <WeatherIcon code={h.icon} size={20} />
              <Text maxFontSizeMultiplier={TIGHT_TEXT_SCALE} size={14} font="semibold" color={chatColors.inkStrong}>
                {deg(h.temp)}
              </Text>
              {rainSoon && <RainChance chance={h.rainChance} />}
            </View>
          ))}
        </ScrollView>
      )}

      {daily.length > 0 && (
        <View style={styles.days} accessibilityLabel="Próximos días">
          {daily.map((d, i) => (
            <View key={d.date} style={styles.day} accessible accessibilityLabel={`${dayLabel(d.date, today)}: ${d.summary}, ${deg(d.min)} a ${deg(d.max)}`}>
              <Text maxFontSizeMultiplier={TIGHT_TEXT_SCALE} size={14} font={i === 0 ? 'semibold' : 'regular'} color={i === 0 ? chatColors.inkStrong : chatColors.ink} style={wide(58)}>
                {capitalize(dayLabel(d.date, today))}
              </Text>
              <WeatherIcon code={d.icon} size={20} />
              <RainChance chance={d.rainChance} style={[styles.dayRain, wide(36)]} />
              <Text maxFontSizeMultiplier={TIGHT_TEXT_SCALE} size={14} color={chatColors.muted} style={[styles.dayMin, wide(30)]}>
                {deg(d.min)}
              </Text>
              <View style={styles.range}>
                <View
                  style={[styles.rangeFill, { left: `${((d.min - low) / span) * 100}%`, width: `${((d.max - d.min) / span) * 100}%` }]}
                />
              </View>
              <Text maxFontSizeMultiplier={TIGHT_TEXT_SCALE} size={14} font="semibold" color={chatColors.inkStrong} style={[styles.dayMax, wide(30)]}>
                {deg(d.max)}
              </Text>
            </View>
          ))}
        </View>
      )}
    </View>
  )
}

const PAD = 14

const styles = StyleSheet.create({
  card: {
    gap: 14,
    padding: PAD,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: chatColors.line,
    backgroundColor: chatColors.weatherBg,
  },
  shrink: { flexShrink: 1 },
  flipped: { transform: [{ rotate: '180deg' }] },
  head: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'baseline', justifyContent: 'space-between', columnGap: 12 },
  place: { flexDirection: 'row', alignItems: 'baseline', gap: 8, flexShrink: 1 },
  now: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  nowTemp: { lineHeight: 42, letterSpacing: -1, fontVariant: ['tabular-nums'] },
  stats: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  stat: { flexGrow: 1, flexBasis: '40%', gap: 2, paddingVertical: 8, paddingHorizontal: 10, borderRadius: 10, backgroundColor: chatColors.weatherStatBg },
  statLabel: { letterSpacing: 0.55 },
  alert: { borderRadius: 10, borderWidth: 1, borderColor: chatColors.weatherAlertLine, backgroundColor: chatColors.weatherAlertBg },
  alertHead: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 8, paddingHorizontal: 12 },
  alertUntil: { marginLeft: 'auto' },
  alertText: { paddingLeft: 35, paddingRight: 12, paddingBottom: 10 },
  // Edge to edge inside the card, like the web's negative margins.
  hours: { marginHorizontal: -PAD, borderTopWidth: 1, borderTopColor: chatColors.line },
  hoursContent: { gap: 4, paddingTop: 12, paddingHorizontal: PAD },
  hour: { alignItems: 'center', gap: 6, paddingVertical: 4 },
  days: { paddingTop: 12, borderTopWidth: 1, borderTopColor: chatColors.line },
  day: { flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 34 },
  dayRain: { textAlign: 'right' },
  dayMin: { textAlign: 'right', fontVariant: ['tabular-nums'] },
  dayMax: { fontVariant: ['tabular-nums'] },
  range: { flex: 1, height: 5, borderRadius: 3, backgroundColor: chatColors.weatherRangeTrack },
  rangeFill: { position: 'absolute', top: 0, bottom: 0, minWidth: 5, borderRadius: 3, backgroundImage: gradients.range },
})
