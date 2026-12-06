import { useState } from 'react'
import { Alert, Pressable, StyleSheet, View } from 'react-native'
import { Button, Text, TextField } from '../components'
import { TrashIcon } from '../components/icons'
import { brand, chatColors, colors } from '../theme'
import type { BodyMeasurement, MeasurementDraft } from './api'
import { FormSheet } from './FormSheet'
import { dateProblem, emptyMeasurementForm, toMeasurementDraft, type MeasurementForm } from './measurement-form'
import { MEASURES } from './measures'
import { Actions, Kicker, Muted, TrCard } from './pieces'
import { shortDate } from './plan'

interface Props {
  // Oldest first.
  measurements: BodyMeasurement[]
  due: boolean
  today: string
  busy: boolean
  onAdd: (draft: MeasurementDraft) => Promise<boolean>
  onDelete: (id: string) => Promise<boolean>
}

// "Peso 72.5 kg · Cintura 80 cm": what one day measured. On a phone a row
// per day reads better than the web's eight-column table.
const valuesOf = (m: BodyMeasurement) =>
  MEASURES.filter(({ key }) => m[key] !== null)
    .map(({ key, label, unit }) => `${label} ${m[key]} ${unit}`)
    .join(' · ')

// Body measurements: added any day, with a reminder once a month has passed
// (web/src/training/MeasurementsCard.tsx).
export function MeasurementsCard({ measurements, due, today, busy, onAdd, onDelete }: Props) {
  const [form, setForm] = useState<MeasurementForm | null>(null)
  const [dateError, setDateError] = useState<string | null>(null)
  const last = measurements.at(-1) ?? null

  const save = async () => {
    if (!form) return
    const problem = dateProblem(form.date, today)
    setDateError(problem)
    if (problem) return
    if (await onAdd(toMeasurementDraft(form))) setForm(null)
  }

  const confirmDelete = (m: BodyMeasurement) =>
    Alert.alert('¿Borrar estas medidas?', `Las del ${shortDate(m.date, true)}. No se puede deshacer.`, [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Borrar', style: 'destructive', onPress: () => void onDelete(m.id) },
    ])

  return (
    <TrCard>
      <Kicker>Medidas</Kicker>

      {due && (
        <View style={styles.reminder} accessibilityRole="alert">
          <Text size={14.5} color={colors.textHeading}>
            {last ? `Ya pasó un mes desde tus últimas medidas (${shortDate(last.date, true)}). ¿Te mides hoy?` : 'Aún no tienes medidas. Agrega las primeras para ver tu progreso.'}
          </Text>
        </View>
      )}

      <Actions>
        <Button
          title="Agregar medidas"
          variant={due ? 'primary' : 'ghost'}
          disabled={busy}
          onPress={() => {
            setDateError(null)
            setForm(emptyMeasurementForm(today))
          }}
        />
      </Actions>

      {[...measurements].reverse().map((m) => (
        <View key={m.id} style={styles.row}>
          <View style={styles.flex}>
            <Text font="semibold" size={14.5} color={colors.textHeading}>
              {shortDate(m.date, true)}
            </Text>
            <Muted>{valuesOf(m)}</Muted>
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Borrar medidas del ${shortDate(m.date, true)}`}
            disabled={busy}
            onPress={() => confirmDelete(m)}
            hitSlop={6}
            style={styles.delete}
          >
            <TrashIcon size={16} color={chatColors.errorIcon} />
          </Pressable>
        </View>
      ))}

      {form && (
        <FormSheet title="Agregar medidas" saveTitle="Guardar" busy={busy} onSave={() => void save()} onCancel={() => setForm(null)}>
          <TextField
            label="Fecha (AAAA-MM-DD)"
            keyboardType="numbers-and-punctuation"
            autoCorrect={false}
            maxLength={10}
            value={form.date}
            error={dateError ?? undefined}
            onChangeText={(date) => setForm({ ...form, date })}
          />
          {MEASURES.map(({ key, label, unit }) => (
            <TextField
              key={key}
              label={`${label} (${unit})${key === 'weightKg' ? '' : ' · opcional'}`}
              keyboardType="decimal-pad"
              value={form[key]}
              onChangeText={(value) => setForm({ ...form, [key]: value })}
            />
          ))}
          <Muted>Brazo y muslo, del lado dominante.</Muted>
        </FormSheet>
      )}
    </TrCard>
  )
}

const styles = StyleSheet.create({
  reminder: { padding: 12, borderRadius: 12, borderWidth: 1, borderColor: brand.orange },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingTop: 10, borderTopWidth: 1, borderTopColor: colors.wellBorder },
  flex: { flex: 1 },
  delete: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center' },
})
