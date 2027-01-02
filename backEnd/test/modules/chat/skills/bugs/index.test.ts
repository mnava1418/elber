import { describe, expect, it, vi } from 'vitest'
import { skillsOf } from '../../../../../src/modules/chat/domain/skill-settings.js'
import createBugsSkill from '../../../../../src/modules/chat/skills/bugs/index.js'

vi.mock('../../../../../src/config/env.js', () => ({
    default: {MEMORY_OWNER_UID: 'owner', GITHUB_TOKEN: 'token', GITHUB_REPO: 'owner/repo'},
}))

describe('createBugsSkill', () => {
    it('can be turned off by the owner', () => {
        const bugs = createBugsSkill()

        expect(skillsOf('owner', [bugs], [])).toEqual({on: [bugs], off: []})
        expect(skillsOf('owner', [bugs], ['bugs'])).toEqual({on: [], off: [bugs.info]})
    })

    it("doesn't exist for anyone else, on or off", () => {
        const bugs = createBugsSkill()

        expect(skillsOf('someone', [bugs], [])).toEqual({on: [], off: []})
        expect(skillsOf('someone', [bugs], ['bugs'])).toEqual({on: [], off: []})
    })

    it('brings its instructions', () => {
        expect(createBugsSkill().instructions).toContain('report_bug')
    })
})
