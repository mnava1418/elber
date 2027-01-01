import { act, render } from '@testing-library/react-native'
import { ElberMessage } from '../../src/chat/Messages'
import type { ElberTurn } from '../../src/chat/types'

let mockDrawn: string[] = []
jest.mock('../../src/chat/Markdown', () => ({
  Markdown: ({ text }: { text: string }) => {
    mockDrawn.push(text)
    return null
  },
}))

const turn = (id: string, text: string, status: ElberTurn['status']): ElberTurn => ({
  id, role: 'elber', replyTo: `q${id}`, status, text, steps: [], sources: [], widgets: [],
})

// A long conversation stays smooth only if a piece of an answer draws that answer alone.
it('draws only the message that changed', async () => {
  const old = turn('1', 'vieja', 'done')
  const onRetry = () => {}
  const thread = (text: string) => (
    <>
      <ElberMessage turn={old} canRetry={false} onRetry={onRetry} />
      <ElberMessage turn={turn('2', text, 'streaming')} canRetry={false} onRetry={onRetry} />
    </>
  )
  const view = await render(thread('Ho'))
  mockDrawn = []
  await view.rerender(thread('Hola'))
  await act(async () => {})
  expect(mockDrawn).toEqual(['Hola'])
})
