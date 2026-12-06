import { useState } from 'react'
import { StyleSheet, View } from 'react-native'
import { Text } from '../components'
import { colors } from '../theme'
import type { TrainingProgress } from './api'
import { LineChart } from './LineChart'
import type { MeasureKey } from './measures'
import { Choices, Kicker, Muted, TrCard } from './pieces'
import { chartableExercises, chartableMeasures, exercisePoints, measurePoints } from './progress-series'

function Heading({ children }: { children: string }) {
  return (
    <Text font="display" size={16} color={colors.textHeading} accessibilityRole="header">
      {children}
    </Text>
  )
}

// Each exercise's target weight from plan to plan, and each body measurement
// over time (web/src/training/ProgressCard.tsx). One series per chart, picked
// with pills instead of the web's select.
export function ProgressCard({ progress }: { progress: TrainingProgress }) {
  const exercises = chartableExercises(progress)
  const measures = chartableMeasures(progress)
  const [exerciseKey, setExerciseKey] = useState(exercises[0]?.key ?? '')
  const [measureKey, setMeasureKey] = useState<MeasureKey>(measures[0]?.key ?? 'weightKg')

  const exercise = exercises.find((e) => e.key === exerciseKey) ?? exercises[0]
  const exPoints = exercisePoints(exercise)
  const measure = measures.find((m) => m.key === measureKey) ?? measures[0]
  const mPoints = measurePoints(progress, measure?.key)

  return (
    <TrCard>
      <Kicker>Progreso</Kicker>

      <View style={styles.block}>
        <Heading>Peso objetivo por plan</Heading>
        {exercises.length > 1 && (
          <Choices label="Ejercicio" scroll options={exercises.map((e) => ({ value: e.key, label: e.name }))} value={exercise?.key ?? ''} onChange={setExerciseKey} />
        )}
        {exPoints.length > 0 ? (
          <>
            {/* Keyed by the series: a new one starts without a point picked. */}
            <LineChart key={exercise!.key} points={exPoints} unit="lb" name={exercise!.name} />
            {exPoints.length === 1 && <Muted>Con tu siguiente plan verás aquí cómo sube.</Muted>}
          </>
        ) : (
          <Muted>Cuando tus planes tengan ejercicios con peso, aquí verás cómo cambia de un plan a otro.</Muted>
        )}
      </View>

      <View style={[styles.block, styles.divider]}>
        <Heading>Medidas</Heading>
        {measures.length > 1 && (
          <Choices label="Medida" options={measures.map((m) => ({ value: m.key, label: m.label }))} value={measure?.key ?? 'weightKg'} onChange={setMeasureKey} />
        )}
        {mPoints.length > 0 ? (
          <LineChart key={measure!.key} points={mPoints} unit={measure!.unit} name={measure!.label} />
        ) : (
          <Muted>Agrega tus medidas para ver su gráfica.</Muted>
        )}
      </View>
    </TrCard>
  )
}

const styles = StyleSheet.create({
  block: { gap: 10, alignSelf: 'stretch' },
  divider: { marginTop: 8, paddingTop: 16, borderTopWidth: 1, borderTopColor: colors.wellBorder },
})
