import { RequestHandler, Router } from 'express'
import { z } from 'zod'
import { BadRequestError, NotFoundError } from '../../../shared/http/errors.js'
import { authUser } from '../../../shared/http/middlewares/auth.middleware.js'
import type SwitchSkillsUseCase from '../application/switch-skills.use-case.js'
import { SkillNotFoundError } from '../domain/skill-settings.js'

const switchBodySchema = z.object({enabled: z.boolean()})

// The Skills screen over HTTP: the user's skills and their switches.
const buildSkillsRoutes = (requireAuth: RequestHandler, switchSkills: SwitchSkillsUseCase) => {
    const router = Router()
    router.use(requireAuth)

    router.get('/', async (_req, res) => {
        res.json({skills: await switchSkills.list(authUser(res).uid)})
    })

    router.patch('/:id', async (req, res) => {
        const parsed = switchBodySchema.safeParse(req.body)
        if (!parsed.success) throw new BadRequestError('enabled must be true or false', 'INVALID_BODY')
        try {
            res.json(await switchSkills.setEnabled({uid: authUser(res).uid, skillId: req.params.id, enabled: parsed.data.enabled}))
        } catch (error) {
            if (error instanceof SkillNotFoundError) throw new NotFoundError('This skill does not exist', 'SKILL_NOT_FOUND')
            throw error
        }
    })

    return router
}

export default buildSkillsRoutes
