import { AddressInfo } from 'node:net'
import { Server } from 'node:http'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import express from 'express'
import SwitchSkillsUseCase from '../../../../src/modules/chat/application/switch-skills.use-case.js'
import type { Skill } from '../../../../src/modules/chat/domain/skill.js'
import buildSkillsRoutes from '../../../../src/modules/chat/presentation/skills.routes.js'
import { buildRequireAuth } from '../../../../src/shared/http/middlewares/auth.middleware.js'
import errorHandler from '../../../../src/shared/http/middlewares/error.middleware.js'
import { InMemorySkillSettings } from '../in-memory-skill-settings.js'

const WEATHER = {id: 'weather', name: 'Clima', description: 'El clima.'}
const BUGS = {id: 'bugs', name: 'Bugs', description: 'Reportes.'}
const SKILLS: Skill[] = [
    {info: WEATHER, tools: []},
    // No switch: always on.
    {tools: []},
    {info: BUGS, availableTo: (uid) => uid === 'uid-owner', tools: []},
]

// Through a real Express app on a random local port. Each token is the uid
// it belongs to.
describe('skills routes', () => {
    let server: Server
    let base: string

    beforeEach(async () => {
        const app = express()
        app.use(express.json())
        const requireAuth = buildRequireAuth(async (token) => token.startsWith('uid-') ? {uid: token} : null)
        app.use('/skills', buildSkillsRoutes(requireAuth, new SwitchSkillsUseCase(SKILLS, new InMemorySkillSettings())))
        app.use(errorHandler)
        server = app.listen(0)
        await new Promise((resolve) => server.once('listening', resolve))
        base = `http://127.0.0.1:${(server.address() as AddressInfo).port}/skills`
    })

    afterEach(() => {
        server.close()
    })

    const call = async (method: string, path = '', {body, token = 'uid-1'}: {body?: unknown, token?: string} = {}) => {
        const response = await fetch(base + path, {
            method,
            headers: {'Content-Type': 'application/json', Authorization: `Bearer ${token}`},
            body: body === undefined ? undefined : JSON.stringify(body),
        })
        return {status: response.status, body: await response.json() as any}
    }

    it('lists the skills with a switch that the user has, on by default', async () => {
        expect(await call('GET')).toEqual({status: 200, body: {skills: [{...WEATHER, enabled: true}]}})
        expect((await call('GET', '', {token: 'uid-owner'})).body.skills).toHaveLength(2)
    })

    it('turns a skill off and on again, only for that user', async () => {
        expect(await call('PATCH', '/weather', {body: {enabled: false}})).toEqual({status: 200, body: {...WEATHER, enabled: false}})
        expect((await call('GET')).body.skills).toEqual([{...WEATHER, enabled: false}])
        expect((await call('GET', '', {token: 'uid-2'})).body.skills).toEqual([{...WEATHER, enabled: true}])

        await call('PATCH', '/weather', {body: {enabled: true}})
        expect((await call('GET')).body.skills).toEqual([{...WEATHER, enabled: true}])
    })

    it("answers 404 for a skill that doesn't exist or isn't for the user", async () => {
        expect((await call('PATCH', '/nope', {body: {enabled: false}})).status).toBe(404)
        expect((await call('PATCH', '/bugs', {body: {enabled: false}})).body.error.code).toBe('SKILL_NOT_FOUND')
    })

    it('rejects a bad body and a missing session', async () => {
        expect((await call('PATCH', '/weather', {body: {enabled: 'no'}})).status).toBe(400)
        expect((await call('GET', '', {token: 'bad'})).status).toBe(401)
    })
})
