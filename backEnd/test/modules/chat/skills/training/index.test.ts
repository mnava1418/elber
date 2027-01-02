import { describe, expect, it } from 'vitest'
import { skillsOf } from '../../../../../src/modules/chat/domain/skill-settings.js'
import createTrainingSkill from '../../../../../src/modules/chat/skills/training/index.js'
import { fakeCoach } from './fake-coach.js'

describe('createTrainingSkill', () => {
    const training = createTrainingSkill(fakeCoach())

    it('can be turned off by any user', () => {
        expect(skillsOf('someone', [training], [])).toEqual({on: [training], off: []})
        expect(skillsOf('someone', [training], ['training'])).toEqual({on: [], off: [training.info]})
    })

    it('brings its instructions', () => {
        expect(training.instructions).toContain('get_coaching_guide')
    })
})
