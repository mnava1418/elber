import { describe, expect, it } from 'vitest'
import createMemorySkills from '../../../../../src/modules/chat/skills/memory/index.js'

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
