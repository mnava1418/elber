import { StyleSheet, View } from 'react-native'
import { colors } from '../theme'
import Button from './Button'
import Text from './Text'

type LoadErrorProps = {
  message: string
  onRetry: () => void
  retrying: boolean
}

// Something didn't load: why, and a button to try again. Pulling down also
// reloads, but nothing on screen says so.
export default function LoadError({ message, onRetry, retrying }: LoadErrorProps) {
  return (
    <View style={styles.error}>
      <Text size={15} color={colors.diary} accessibilityRole="alert">
        {message}
      </Text>
      <Button title="Reintentar" variant="ghost" loading={retrying} onPress={onRetry} style={styles.button} />
    </View>
  )
}

const styles = StyleSheet.create({
  error: { gap: 10 },
  button: { alignSelf: 'flex-start' },
})
