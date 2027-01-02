import { describe, expect, it, vi } from 'vitest'
import createMemorySkills from '../../../../../src/modules/chat/skills/memory/index.js'

// The real one exits without a .env, as in CI.
vi.mock('../../../../../src/config/env.js', () => ({
    default: {OBSIDIAN_VAULT_PATH: '/vault', MEMORY_OWNER_UID: 'owner'},
}))

describe('createMemorySkills', () => {
    const {skill, profile} = createMemorySkills()

    it('has no switch: it is always on', () => {
        expect(skill.info).toBeUndefined()
        expect(profile.info).toBeUndefined()
    })

    it('explains notes and to-dos only where they exist', () => {
        expect(skill.instructions).toContain('search_notes')
        // The diary only gets the profile: naming other tools would confuse it.
        expect(profile.instructions).toBeUndefined()
        expect(profile.tools.map(({name}) => name)).toEqual(['remember', 'forget'])
    })
})
