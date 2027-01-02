import { beforeEach, describe, expect, it, vi } from 'vitest'
import { query, type Options } from '@anthropic-ai/claude-agent-sdk'
import { skillsOf } from '../../../../src/modules/chat/domain/skill-settings.js'
import { defineTool, type Skill } from '../../../../src/modules/chat/domain/skill.js'
import ClaudeAgentAssistant from '../../../../src/modules/chat/infrastructure/claude-agent-assistant.js'

vi.mock('@anthropic-ai/claude-agent-sdk', async (original) => ({
    ...await original<object>(),
    query: vi.fn(async function* () {}),
}))

const tool = (name: string) => defineTool({name, description: name, input: {}, run: async () => ({})})
const weather: Skill = {
    info: {id: 'weather', name: 'Clima', description: 'El pronóstico.'},
    instructions: 'Use get_weather.',
    tools: [tool('get_weather')],
}
const memory: Skill = {tools: [tool('remember')], context: async () => 'The profile'}

const promptOf = ({systemPrompt}: Options) => (systemPrompt as {prompt: string}).prompt

// What the agent gets depends on the user's switches at each answer.
describe('ClaudeAgentAssistant skills', () => {
    let disabled: string[]
    let assistant: ClaudeAgentAssistant

    beforeEach(() => {
        vi.mocked(query).mockClear()
        disabled = []
        assistant = new ClaudeAgentAssistant({
            apiKey: 'key', model: 'model', systemPrompt: 'You are Elber.', webTools: true, workDir: '/tmp', configDir: '/tmp',
            skillsFor: async (uid) => skillsOf(uid, [weather, memory], disabled),
        })
    })

    const optionsOfReply = async (): Promise<Options> => {
        const events = assistant.reply({
            text: 'Hola', signal: new AbortController().signal, uid: 'uid-1', conversationId: 'c1', locate: async () => null,
        })
        for await (const _ of events) { /* drain */ }
        return vi.mocked(query).mock.lastCall![0].options!
    }

    // Otherwise an open conversation would keep its first prompt: the switches,
    // the profile and the date of its first answer.
    it('never lets the SDK reuse the first prompt of a conversation', async () => {
        expect((await optionsOfReply()).systemPrompt).toMatchObject({type: 'custom', snapshot: false})
    })

    it('gives the instructions and tools of the skills that are on, before what changes per user', async () => {
        const options = await optionsOfReply()

        expect(options.allowedTools).toEqual(['WebSearch', 'WebFetch', 'mcp__elber__get_weather', 'mcp__elber__remember'])
        expect(promptOf(options)).toMatch(/^You are Elber\.\n\nUse get_weather\.\n\nThe profile\n\nToday is/)
    })

    it('takes them away from the next answer once it is off, and says which one is off', async () => {
        await optionsOfReply()
        disabled = ['weather']
        const options = await optionsOfReply()

        expect(options.allowedTools).toEqual(['WebSearch', 'WebFetch', 'mcp__elber__remember'])
        expect(promptOf(options)).not.toContain('Use get_weather.')
        expect(promptOf(options)).toContain('- Clima: El pronóstico.')
    })
})
