import DateTimePicker, { DateTimePickerAndroid } from '@react-native-community/datetimepicker'
import { useState } from 'react'
import { Keyboard, Platform, Pressable, StyleSheet, View } from 'react-native'
import { Text } from '../components'
import { colors } from '../theme'
import { localToday, pickerDate, shortDate } from './plan'

interface Props {
  label: string
  /** "YYYY-MM-DD", like every day of the training. */
  value: string
  /** Last day that can be picked. */
  max: string
  onChange: (day: string) => void
}

// The web's <input type="date"> with the phone's own calendar: Android opens
// it as a dialog, iOS shows it under the field.
export function DateField({ label, value, max, onChange }: Props) {
  const [open, setOpen] = useState(false)
  const date = pickerDate(value)
  const maximumDate = pickerDate(max)

  const press = () => {
    // The calendar would open behind it.
    Keyboard.dismiss()
    if (Platform.OS === 'android') {
      DateTimePickerAndroid.open({ value: date, maximumDate, onValueChange: (_, picked) => onChange(localToday(picked)) })
    } else {
      setOpen((o) => !o)
    }
  }

  return (
    <View style={styles.field}>
      <Text font="semibold" size={13} color={colors.textHeading}>
        {label}
      </Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${label}: ${shortDate(value, true)}`}
        accessibilityHint="Abre el calendario"
        onPress={press}
        style={[styles.input, open && styles.active]}
      >
        <Text size={15} color={colors.textHeading}>
          {shortDate(value, true)}
        </Text>
      </Pressable>
      {open && (
        <DateTimePicker
          mode="date"
          display="inline"
          value={date}
          maximumDate={maximumDate}
          locale="es-MX"
          themeVariant="dark"
          accentColor={colors.accent}
          // Stays open: its month and year wheel also counts as picking a day.
          onValueChange={(_, picked) => onChange(localToday(picked))}
        />
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  field: { gap: 6 },
  // TextField's look.
  input: {
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.well,
  },
  active: { borderColor: colors.accent },
})
