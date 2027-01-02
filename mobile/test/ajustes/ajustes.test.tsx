import { fireEvent, render, waitFor } from '@testing-library/react-native'
import { router } from 'expo-router'
import { Alert, type AlertButton } from 'react-native'
import Settings from '../../src/app/(app)/(tabs)/(ajustes)/ajustes'
import { signOutUser } from '../../src/services/auth.service'

jest.mock('../../src/lib/firebase', () => ({ auth: null }))
jest.mock('../../src/services/auth.service', () => ({ signOutUser: jest.fn() }))
jest.mock('../../src/context/AuthContext', () => ({
  useAuth: () => ({ user: { displayName: 'Ana Pérez', email: 'ana@example.com' }, loading: false }),
}))
jest.mock('expo-router', () => ({ router: { push: jest.fn() } }))

const alert = jest.spyOn(Alert, 'alert').mockImplementation(() => {})
const answer = (text: string) => (alert.mock.calls[0]![2] as AlertButton[]).find((b) => b.text === text)!.onPress?.()

beforeEach(() => jest.clearAllMocks())

describe('Ajustes', () => {
  it('shows who is signed in and leads to the skills', async () => {
    const screen = await render(<Settings />)
    expect(screen.getByText('Ana Pérez')).toBeTruthy()
    expect(screen.getByText('ana@example.com')).toBeTruthy()

    await fireEvent.press(screen.getByRole('link'))
    expect(router.push).toHaveBeenCalledWith('/skills')
  })

  it('signs out only after confirming', async () => {
    const screen = await render(<Settings />)
    await fireEvent.press(screen.getByRole('button', { name: 'Cerrar sesión' }))
    expect(signOutUser).not.toHaveBeenCalled()

    answer('Cerrar sesión')
    await waitFor(() => expect(signOutUser).toHaveBeenCalledTimes(1))
  })

  it('says so when it cannot sign out', async () => {
    jest.mocked(signOutUser).mockRejectedValue(new Error('boom'))
    const screen = await render(<Settings />)
    await fireEvent.press(screen.getByRole('button', { name: 'Cerrar sesión' }))
    answer('Cerrar sesión')
    await waitFor(() => expect(alert).toHaveBeenLastCalledWith('No se pudo cerrar la sesión', 'Inténtalo de nuevo.'))
  })
})
