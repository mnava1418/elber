import { useState } from 'react'
import { StyleSheet, View } from 'react-native'
import { Button, Text, TextField } from '../components'
import { colors } from '../theme'
import { LEVELS, PLACES, type TrainingProfile } from './api'
import { FormSheet } from './FormSheet'
import { numberText, toNumber, toText } from './form'
import { Actions, Choices, Kicker, TrCard } from './pieces'

export const LEVEL_LABEL: Record<(typeof LEVELS)[number], string> = { beginner: 'Principiante', intermediate: 'Intermedio', advanced: 'Avanzado' }
export const PLACE_LABEL: Record<(typeof PLACES)[number], string> = { gym: 'Gimnasio', home: 'Casa', mixed: 'Gimnasio y casa' }

const toForm = (p: TrainingProfile) => ({
  goal: p.goal ?? '',
  level: p.level ?? '',
  daysPerWeek: numberText(p.daysPerWeek),
  minutesPerSession: numberText(p.minutesPerSession),
  place: p.place ?? '',
  equipment: p.equipment ?? '',
  injuries: p.injuries ?? '',
  preferences: p.preferences ?? '',
  heightCm: numberText(p.heightCm),
})

type Form = ReturnType<typeof toForm>

// Every field goes: an empty one clears it (null), as the user left it.
const toChanges = (f: Form): TrainingProfile => ({
  goal: toText(f.goal),
  level: (f.level || null) as TrainingProfile['level'],
  daysPerWeek: toNumber(f.daysPerWeek),
  minutesPerSession: toNumber(f.minutesPerSession),
  place: (f.place || null) as TrainingProfile['place'],
  equipment: toText(f.equipment),
  injuries: toText(f.injuries),
  preferences: toText(f.preferences),
  heightCm: toNumber(f.heightCm),
})

// "Sin definir" is the empty choice, like the web's select.
const UNSET = { value: '', label: 'Sin definir' }

interface Props {
  profile: TrainingProfile
  busy: boolean
  onSave: (changes: TrainingProfile) => Promise<boolean>
}

// What Elber knows to coach the user (web/src/training/ProfileCard.tsx). He
// fills it in while talking; here the user sees it and corrects it.
export function ProfileCard({ profile, busy, onSave }: Props) {
  const [form, setForm] = useState<Form | null>(null)
  const set = (changes: Partial<Form>) => setForm((f) => (f ? { ...f, ...changes } : f))
  const save = async () => {
    if (form && (await onSave(toChanges(form)))) setForm(null)
  }

  const rows: [string, string | null][] = [
    ['Objetivo', profile.goal],
    ['Nivel', profile.level && LEVEL_LABEL[profile.level]],
    ['Días por semana', numberText(profile.daysPerWeek) || null],
    ['Minutos por sesión', numberText(profile.minutesPerSession) || null],
    ['Dónde entrenas', profile.place && PLACE_LABEL[profile.place]],
    ['Equipo', profile.equipment],
    ['Lesiones', profile.injuries],
    ['Preferencias', profile.preferences],
    ['Estatura', profile.heightCm === null ? null : `${profile.heightCm} cm`],
  ]
  return (
    <TrCard>
      <Kicker>Tu perfil</Kicker>
      <View style={styles.list}>
        {rows.map(([label, value]) => (
          <View key={label} accessible accessibilityLabel={`${label}: ${value ?? 'sin definir'}`}>
            <Text size={12.5} color={colors.textMuted}>
              {label}
            </Text>
            <Text size={15} color={value ? colors.textHeading : colors.placeholder}>
              {value ?? 'Sin definir'}
            </Text>
          </View>
        ))}
      </View>
      <Actions>
        <Button title="Editar perfil" variant="ghost" disabled={busy} onPress={() => setForm(toForm(profile))} />
      </Actions>

      {form && (
        <FormSheet title="Editar perfil" saveTitle="Guardar" busy={busy} onSave={() => void save()} onCancel={() => setForm(null)}>
          <TextField label="Objetivo" maxLength={500} multiline value={form.goal} onChangeText={(goal) => set({ goal })} />
          <Choices
            label="Nivel"
            options={[UNSET, ...LEVELS.map((l) => ({ value: l, label: LEVEL_LABEL[l] }))]}
            value={form.level}
            onChange={(level) => set({ level })}
          />
          <Choices
            label="Dónde entrenas"
            options={[UNSET, ...PLACES.map((p) => ({ value: p, label: PLACE_LABEL[p] }))]}
            value={form.place}
            onChange={(place) => set({ place })}
          />
          <View style={styles.row}>
            <View style={styles.flex}>
              <TextField label="Días por semana" keyboardType="number-pad" value={form.daysPerWeek} onChangeText={(daysPerWeek) => set({ daysPerWeek })} />
            </View>
            <View style={styles.flex}>
              <TextField
                label="Minutos por sesión"
                keyboardType="number-pad"
                value={form.minutesPerSession}
                onChangeText={(minutesPerSession) => set({ minutesPerSession })}
              />
            </View>
          </View>
          <TextField label="Estatura (cm)" keyboardType="decimal-pad" value={form.heightCm} onChangeText={(heightCm) => set({ heightCm })} />
          <TextField label="Equipo" maxLength={500} multiline value={form.equipment} onChangeText={(equipment) => set({ equipment })} />
          <TextField label="Lesiones o limitaciones" maxLength={500} multiline value={form.injuries} onChangeText={(injuries) => set({ injuries })} />
          <TextField label="Preferencias" maxLength={500} multiline value={form.preferences} onChangeText={(preferences) => set({ preferences })} />
        </FormSheet>
      )}
    </TrCard>
  )
}

const styles = StyleSheet.create({
  list: { gap: 12 },
  row: { flexDirection: 'row', gap: 10 },
  flex: { flex: 1 },
})
