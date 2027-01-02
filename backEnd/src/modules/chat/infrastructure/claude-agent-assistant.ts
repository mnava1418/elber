import { createSdkMcpServer, deleteSession, getSessionInfo, query, tool, type HookCallbackMatcher, type McpSdkServerConfigWithInstance, type Options, type SDKMessage } from '@anthropic-ai/claude-agent-sdk'
import type { Skill, SkillContext, SkillTool, Widget } from '../domain/skill.js'
import type { UserSkills } from '../domain/skill-settings.js'
import type { Assistant, AssistantEvent, ReplyInput } from '../domain/assistant.port.js'
import { skillsOffContext, systemPromptWith, todayContext, VOICE_CONTEXT } from './elber-system-prompt.js'
import { citationContext, SourceList, sourcesIn } from './web-sources.js'

// The only built-in tools the agent may have, when its section searches the
// web. The SDK ships Claude Code's tools (Bash, Read, Write...): on a server
// reachable from the internet they must not exist.
const WEB_TOOLS = ['WebSearch', 'WebFetch']

// Lets the model load a tool's definition when it needs it, instead of sending
// them all in every message: they were most of the context, and with many it
// starts to pick the wrong one. It only finds tools the agent already has.
const TOOL_SEARCH = 'ToolSearch'

// The skills' tools are served by an in-process MCP server with this name;
// the model sees them as mcp__elber__<name>.
const SKILLS_SERVER = 'elber'
const SKILL_PREFIX = `mcp__${SKILLS_SERVER}__`

interface ClaudeAgentAssistantConfig {
    apiKey: string
    model: string
    // Who the agent is in this section (Elber, the diary...). Fixed, so it is cached.
    systemPrompt: string
    // Whether it can search the web and read pages.
    webTools: boolean
    // Whether it looks its tools up instead of having them all from the start.
    toolSearch: boolean
    // Empty directory the agent runs in, away from the backend's code and secrets.
    workDir: string
    // Where the agent keeps its sessions (one .jsonl per conversation), apart
    // from the ~/.claude of whoever runs the server.
    configDir: string
    // The section's skills as this user has them now. Asked on every answer,
    // so a switch applies from the next message, also in open conversations.
    skillsFor: (uid: string) => Promise<UserSkills>
}

// Adapter: answers with the Claude Agent SDK, which runs the Claude Code
// agent loop in a child process.
class ClaudeAgentAssistant implements Assistant {
    private readonly options: Options
    private readonly systemPrompt: string
    private readonly workDir: string
    private readonly skillsFor: ClaudeAgentAssistantConfig['skillsFor']
    private readonly builtInTools: string[]

    constructor({apiKey, model, systemPrompt, webTools, toolSearch, workDir, configDir, skillsFor}: ClaudeAgentAssistantConfig) {
        this.systemPrompt = systemPrompt
        this.workDir = workDir
        this.skillsFor = skillsFor
        // The agent (child process) gets it in `env` below; this process needs
        // it too: deleteSession() and getSessionInfo() run here and look for
        // sessions in this process's CLAUDE_CONFIG_DIR.
        process.env.CLAUDE_CONFIG_DIR = configDir
        // An empty list leaves the agent with no built-in tool at all.
        this.builtInTools = [...(toolSearch ? [TOOL_SEARCH] : []), ...(webTools ? WEB_TOOLS : [])]
        this.options = {
            model,
            // `tools` decides which built-in tools exist; `allowedTools` (set
            // per answer) only auto-approves them and the skills', and
            // `dontAsk` denies anything else.
            tools: this.builtInTools,
            permissionMode: 'dontAsk',
            // Only the MCP servers passed here, never one configured on the machine.
            strictMcpConfig: true,
            // Don't load ~/.claude or any CLAUDE.md: the agent must not pick
            // up the settings, memory or MCP servers of whoever runs the server.
            settingSources: [],
            // Claude Code's built-in skills (code review, debug...) are of no
            // use to Elber and only take up context.
            skills: [],
            cwd: workDir,
            // Replaces the child's environment: it gets only what it needs,
            // not the backend's other secrets.
            env: {
                PATH: process.env.PATH,
                HOME: process.env.HOME,
                CLAUDE_CONFIG_DIR: configDir,
                ANTHROPIC_API_KEY: apiKey,
                CLAUDE_AGENT_SDK_CLIENT_APP: 'elber',
                // Explicit: left out, the SDK decides by itself.
                ENABLE_TOOL_SEARCH: String(toolSearch),
            },
            // Stream the text as it's written, not only complete messages.
            includePartialMessages: true,
            // Safety net against runaway tool loops. Looking tools up takes
            // turns too, and the coach already uses several.
            maxTurns: 15,
        }
    }

    async *reply({text, signal, sessionId, uid, conversationId, locate, voice}: ReplyInput): AsyncGenerator<AssistantEvent> {
        const abortController = new AbortController()
        const abort = () => abortController.abort()
        signal.addEventListener('abort', abort, {once: true})

        const sources = new SourceList()
        let sentSources = 0
        // Shown by tools as they run, sent between the SDK's messages.
        const widgets: Widget[] = []
        const show = (widget: Widget) => widgets.push(widget)
        // The whole answer, to know which sources it cites.
        let answer = ''

        try {
            const skills = await this.skillsFor(uid)
            const tools = skills.on.flatMap((skill) => skill.tools)
            const options: Options = {
                ...this.options,
                allowedTools: [...this.builtInTools, ...tools.map((skillTool) => SKILL_PREFIX + skillTool.name)],
                // Per answer: the switches, what the skills know about this
                // user and the date may have changed. By default the SDK
                // records a conversation's first prompt and reuses it on
                // `resume`, ignoring this one: `snapshot: false` turns it off.
                systemPrompt: {type: 'custom', snapshot: false, prompt: systemPromptWith(this.systemPrompt, [
                    // First what only changes with a switch, so it stays cached.
                    ...instructionsFor(skills),
                    ...await contextsFor(skills.on, uid),
                    todayContext(),
                    ...(voice ? [VOICE_CONTEXT] : []),
                ])},
                abortController,
                // The SDK reloads the conversation's history and sends it with the new message.
                resume: sessionId,
                hooks: {PostToolUse: [citeSources(sources)]},
                // One per answer: its tools run with this request's user and location.
                mcpServers: {[SKILLS_SERVER]: skillsServer(tools, {uid, conversationId, signal, locate, show})},
            }
            for await (const message of query({prompt: text, options})) {
                // A new text block after earlier text (e.g. after a search)
                // would be glued to it: toEvents separates them.
                for (const event of toEvents(message, answer !== '')) {
                    if (event.type === 'delta') answer += event.text
                    yield event
                }
                // New sources (added by the hook): send them before the text that cites them.
                if (sources.size > sentSources) {
                    sentSources = sources.size
                    yield {type: 'sources', sources: sources.all()}
                }
                for (const widget of widgets.splice(0)) yield {type: 'widget', widget}
            }
            // The final list: only what the answer cites (a search returns many pages).
            if (sentSources > 0) yield {type: 'sources', sources: sources.citedIn(answer)}
        } finally {
            signal.removeEventListener('abort', abort)
        }
    }

    async forget(sessionId: string): Promise<void> {
        // deleteSession throws a plain Error when the session doesn't exist:
        // checking first tells that case apart from real failures.
        const dir = this.workDir
        if (!(await getSessionInfo(sessionId, {dir}))) return
        await deleteSession(sessionId, {dir})
    }
}

// How to use the skills that are on, and which ones are off. Exported for tests.
export const instructionsFor = ({on, off}: UserSkills): string[] =>
    [...on.map((skill) => skill.instructions), skillsOffContext(off)].filter((text) => text != null)

// What the skills know about the user, for this answer's system prompt. A
// skill that fails to tell is left out: Elber still answers, knowing less.
// Exported for tests.
export const contextsFor = async (skills: Skill[], uid: string): Promise<string[]> => {
    const contexts = await Promise.all(skills.map(async (skill, i) => {
        try {
            return await skill.context?.(uid) ?? null
        } catch (error) {
            console.error(`Context of skill #${i} failed for ${uid}:`, error)
            return null
        }
    }))
    return contexts.filter((context) => context !== null)
}

// Serves the skills' tools to the agent. Their results go to the model as JSON.
const skillsServer = (tools: SkillTool[], context: SkillContext): McpSdkServerConfigWithInstance => createSdkMcpServer({
    name: SKILLS_SERVER,
    tools: tools.map((skillTool) => tool(skillTool.name, skillTool.description, skillTool.input, async (input) => {
        try {
            const result = await skillTool.run(input, context)
            return {content: [{type: 'text', text: JSON.stringify(result)}]}
        } catch (error) {
            console.error(`Tool ${skillTool.name} failed for ${context.uid}:`, error)
            // The model tells the user instead of the whole answer failing.
            return {content: [{type: 'text', text: 'The tool failed, try again later.'}], isError: true}
        }
    }, {alwaysLoad: skillTool.alwaysLoaded})),
})

// After each search or page read, numbers its sources and tells the model
// which number to cite each one with.
const citeSources = (sources: SourceList): HookCallbackMatcher => ({
    matcher: 'WebSearch|WebFetch',
    hooks: [async (input) => {
        if (input.hook_event_name !== 'PostToolUse') return {}
        const found = sources.add(sourcesIn(input.tool_name, input.tool_response))
        if (found.length === 0) return {}
        return {hookSpecificOutput: {hookEventName: 'PostToolUse', additionalContext: citationContext(found)}}
    }],
})

// Translates one SDK message into assistant events. Exported for tests.
export function* toEvents(message: SDKMessage, hasText: boolean): Generator<AssistantEvent> {
    switch (message.type) {
        case 'system': {
            // The first message: says which session (conversation) this is.
            if (message.subtype === 'init') yield {type: 'session', id: message.session_id}
            return
        }
        case 'stream_event': {
            const {event} = message
            if (event.type === 'content_block_start' && event.content_block.type === 'text' && hasText) {
                yield {type: 'delta', text: '\n\n'}
            }
            if (event.type === 'content_block_delta' && event.delta.type === 'text_delta') {
                yield {type: 'delta', text: event.delta.text}
            }
            return
        }
        case 'assistant': {
            // Complete messages: their text already arrived as deltas, only
            // tool calls matter here (their input is complete by now).
            for (const block of message.message.content) {
                // Looking a tool up is internal: the user only sees its use.
                if (block.type === 'tool_use' && block.name !== TOOL_SEARCH) {
                    yield {type: 'tool', name: toolName(block.name), detail: toolDetail(block.input)}
                }
            }
            return
        }
        case 'result': {
            if (message.subtype !== 'success') {
                throw new Error(`Agent stopped (${message.subtype}): ${message.errors.join('; ')}`)
            }
            if (message.is_error) {
                throw new Error(`Agent failed: ${message.result}`)
            }
            return
        }
    }
}

// The skills' tools without the MCP prefix: the UI knows them as get_weather...
const toolName = (name: string) => name.startsWith(SKILL_PREFIX) ? name.slice(SKILL_PREFIX.length) : name

// WebSearch receives {query}, WebFetch {url, prompt}, get_weather {place?},
// remember {section, fact}, forget {fact} and read_month {month}.
const toolDetail = (input: unknown): string | undefined => {
    if (typeof input !== 'object' || input === null) return undefined
    const {query, url, place, fact, task, title, from, to, month} = input as {
        query?: unknown, url?: unknown, place?: unknown, fact?: unknown, task?: unknown, title?: unknown, from?: unknown, to?: unknown,
        month?: unknown
    }
    if (typeof query === 'string') return query
    if (typeof url === 'string') return url
    if (typeof place === 'string') return place
    if (typeof fact === 'string') return fact
    if (typeof task === 'string') return task
    if (typeof title === 'string') return title
    if (typeof from === 'string' && typeof to === 'string') return `${from} → ${to}`
    if (typeof month === 'string') return month
    return undefined
}

export default ClaudeAgentAssistant
