import { Client } from '@atscript/db-client'
import { setMetaCacheIdentity, type ClientFactory } from '@atscript/ui'
import { ref } from 'vue'

import { router } from './router'

/** Who is signed in, as /api/me says */
export interface Me {
  id: string
  name: string
  roles: string[]
  /** the tables this user may read */
  reads: string[]
  orders: boolean
  invites: boolean
}

export const me = ref<Me | null>(null)

export async function loadMe() {
  const response = await request('/api/me')
  me.value = response.ok ? await response.json() : null
  // what the server says of a table (/meta) differs from user to user
  setMetaCacheIdentity(me.value?.id ?? null)
}

export async function signOut() {
  await request('/api/auth/logout', { method: 'POST' })
  me.value = null
  setMetaCacheIdentity(null)
  await router.push('/sign-in')
}

let refreshing: Promise<boolean> | undefined

/** fetch, and once more with a new access token when the old one is over (after 15 minutes). */
export async function request(input: RequestInfo | URL, init?: RequestInit): Promise<Response> {
  const response = await fetch(input, init)
  if (response.status !== 401) return response
  refreshing ??= fetch('/api/auth/refresh', { method: 'POST' })
    .then(answer => answer.ok)
    .finally(() => (refreshing = undefined))
  return (await refreshing) ? fetch(input, init) : response
}

const clients = new Map<string, Client>()

/** One client for each address. It knows the table from /meta, and checks rows before it sends them. */
export const clientFactory: ClientFactory = (url, options) => {
  const key = `${url}#${options?.locale ?? ''}`
  let client = clients.get(key)
  if (!client) {
    client = new Client(url, { ...options, fetch: request, navigate: async to => void (await router.push(to)) })
    clients.set(key, client)
  }
  return client
}

export const clientOf = (url: string) => clientFactory(url) as Client
