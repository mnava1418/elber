import { act, renderHook, waitFor } from '@testing-library/react-native'
import { Alert } from 'react-native'
import { listSkills, setSkillEnabled, type SkillSwitch } from '../../src/skills/api'
import { useSkills } from '../../src/skills/useSkills'
import { useSuggestions } from '../../src/skills/useSuggestions'

jest.mock('../../src/lib/firebase', () => ({ auth: null }))
jest.mock('../../src/skills/api', () => ({ listSkills: jest.fn(), setSkillEnabled: jest.fn() }))

const skill = (enabled: boolean): SkillSwitch => ({ id: 'weather', name: 'Clima', description: 'El clima.', enabled })
const SUGGESTIONS = [{ text: 'El clima', skill: 'weather' }, { text: 'Mis pendientes' }]

beforeEach(() => {
  jest.clearAllMocks()
  jest.spyOn(console, 'warn').mockImplementation(() => {})
  jest.spyOn(Alert, 'alert').mockImplementation(() => {})
})

describe('useSkills', () => {
  it('loads the skills and saves a switch', async () => {
    jest.mocked(listSkills).mockResolvedValue([skill(true)])
    jest.mocked(setSkillEnabled).mockResolvedValue(skill(false))
    const { result } = await renderHook(() => useSkills())
    await waitFor(() => expect(result.current.skills).toEqual([skill(true)]))

    await act(() => result.current.toggle(skill(true)))

    expect(setSkillEnabled).toHaveBeenCalledWith('weather', false)
    expect(result.current).toMatchObject({ skills: [skill(false)], saving: [] })
  })

  it('leaves the switch as it was when it cannot save, and says so', async () => {
    jest.mocked(listSkills).mockResolvedValue([skill(true)])
    jest.mocked(setSkillEnabled).mockRejectedValue(new Error('boom'))
    const { result } = await renderHook(() => useSkills())
    await waitFor(() => expect(result.current.skills).not.toBeNull())

    await act(() => result.current.toggle(skill(true)))

    expect(result.current).toMatchObject({ skills: [skill(true)], saving: [] })
    expect(Alert.alert).toHaveBeenCalled()
  })

  it('can try again after failing to load', async () => {
    jest.mocked(listSkills).mockRejectedValueOnce(new Error('boom')).mockResolvedValue([skill(true)])
    const { result } = await renderHook(() => useSkills())
    await waitFor(() => expect(result.current.error).not.toBeNull())

    await act(() => result.current.retry())

    await waitFor(() => expect(result.current).toMatchObject({ skills: [skill(true)], error: null, loading: false }))
  })
})

describe('useSuggestions', () => {
  it('hides the ones of a skill that is off', async () => {
    jest.mocked(listSkills).mockResolvedValue([skill(false)])
    const { result } = await renderHook(() => useSuggestions(SUGGESTIONS, true))
    await waitFor(() => expect(listSkills).toHaveBeenCalled())
    expect(result.current).toEqual(['Mis pendientes'])
  })

  it('asks the backend only once, and only when the empty chat is on screen', async () => {
    jest.mocked(listSkills).mockResolvedValue([skill(true)])
    const { result, rerender } = await renderHook(({ visible }: { visible: boolean }) => useSuggestions(SUGGESTIONS, visible), {
      initialProps: { visible: false },
    })
    expect(listSkills).not.toHaveBeenCalled()

    for (const visible of [true, false, true]) await rerender({ visible })

    expect(result.current).toEqual(['El clima', 'Mis pendientes'])
    expect(listSkills).toHaveBeenCalledTimes(1)
  })

  it('asks nothing when no suggestion needs a skill (the diary)', async () => {
    await renderHook(() => useSuggestions([{ text: 'Hoy fue un buen día' }], true))
    expect(listSkills).not.toHaveBeenCalled()
  })
})
