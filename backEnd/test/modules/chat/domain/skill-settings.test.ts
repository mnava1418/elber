import { describe, expect, it, vi } from 'vitest'
import { currentSkills, skillsOf } from '../../../../src/modules/chat/domain/skill-settings.js'
import type { Skill } from '../../../../src/modules/chat/domain/skill.js'
import { InMemorySkillSettings } from '../in-memory-skill-settings.js'

const weather: Skill = {info: {id: 'weather', name: 'Clima', description: 'El clima.'}, tools: []}
const bugs: Skill = {info: {id: 'bugs', name: 'Bugs', description: 'Reportes.'}, availableTo: (uid) => uid === 'owner', tools: []}
const memory: Skill = {tools: []}

describe('skillsOf', () => {
    it('has everything on until the user turns something off', () => {
        expect(skillsOf('owner', [weather, memory, bugs], [])).toEqual({on: [weather, memory, bugs], off: []})
    })

    it('splits off the skills turned off, ignoring ids that no longer exist', () => {
        expect(skillsOf('owner', [weather, memory, bugs], ['weather', 'old'])).toEqual({on: [memory, bugs], off: [weather.info]})
    })

    it("leaves out the skills that aren't for the user, on or off", () => {
        expect(skillsOf('someone', [weather, bugs], [])).toEqual({on: [weather], off: []})
        expect(skillsOf('someone', [weather, bugs], ['bugs'])).toEqual({on: [weather], off: []})
    })
})

describe('currentSkills', () => {
    it("follows the user's switches", async () => {
        const settings = new InMemorySkillSettings()
        await settings.setEnabled('owner', 'weather', false)

        expect(await currentSkills('owner', [weather, memory], settings)).toEqual({on: [memory], off: [weather.info]})
    })

    it("doesn't read the switches when no skill has one (the diary)", async () => {
        const settings = new InMemorySkillSettings()
        const disabled = vi.spyOn(settings, 'disabled')

        expect(await currentSkills('owner', [memory], settings)).toEqual({on: [memory], off: []})
        expect(disabled).not.toHaveBeenCalled()
    })
})
