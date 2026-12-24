import type { MoostHttp } from '@moostjs/event-http'
import { beforeAll, expect, it } from 'vitest'

import { credentials, users } from '../server/accounts/accounts'
import { createServer } from '../server/server'

// What the roles promise, asked for as a browser would ask.

let server: MoostHttp
beforeAll(async () => {
  server = await createServer()
})

async function ask(who: string, path: string, method = 'GET', body?: unknown) {
  const { accessToken } = await credentials.issue((await users.findByHandle(who))!.id)
  const headers = { cookie: `aooth_session=${accessToken}`, 'content-type': 'application/json' }
  const response = (await server.request(path, { method, headers, body: body && JSON.stringify(body) } as RequestInit))!
  return { status: response.status, body: await response.json() }
}

it('only admins see what we pay', async () => {
  const [ann, sam, wim] = await Promise.all(['ann', 'sam', 'wim'].map(who => ask(who, '/api/products/one/1')))
  expect(ann!.body).toMatchObject({ cost: expect.anything(), price: expect.anything() })
  expect(sam!.body).toHaveProperty('price')
  expect(sam!.body).not.toHaveProperty('cost')
  expect(wim!.body).not.toHaveProperty('price')
  // nor can it be found out with a filter: the field does not exist for sam
  expect((await ask('sam', '/api/products/query?cost>5')).status).toBe(400)
})

it('sales people see their region', async () => {
  expect((await ask('sam', '/api/customers/query?region=south')).body).toEqual([])
  expect((await ask('wim', '/api/customers/query')).status).toBe(403)
})

it('sales people cannot give a customer away', async () => {
  expect((await ask('sam', '/api/customers', 'PATCH', { id: 1, region: 'south' })).status).toBe(403)
})

it('the model holds for everyone', async () => {
  const { status, body } = await ask('ann', '/api/categories', 'POST', { name: 'x' })
  expect(status).toBe(400)
  expect(body.errors[0].message).toBe('Give at least two letters')
})

it('nobody sees anything without signing in', async () => {
  expect((await server.request('/api/products/query'))!.status).toBe(401)
})
