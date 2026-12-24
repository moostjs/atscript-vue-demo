import { getAoothUserHandleSpec } from '@aooth/arbac-moost/atscript'
import { AuthCredential } from '@aooth/auth'
import { type AuthCredentialTable, CredentialStoreAtscriptDb } from '@aooth/auth/atscript-db'
import { deriveWfStateSecret, WfTriggerProvider } from '@aooth/auth-moost'
import { ppHasMinLength, UserService } from '@aooth/user'
import { type AuthUserTable, UsersStoreAtscriptDb } from '@aooth/user/atscript-db'
import { AsWfStore } from '@atscript/moost-wf/store'
import { createEmailOutlet, HandleStateStrategy, MoostWf } from '@moostjs/event-wf'
import { Injectable } from 'moost'

import { AppSession, AppUser, WorkflowState } from '../../models/accounts.as'
import { db } from '../db'
import { sendEmail, url } from '../web/outbox'

// Where users, sessions and waiting workflows are kept.

const MINUTE = 60_000
const DAY = 24 * 60 * MINUTE

// Only for trying the demo out. A real app has secrets of its own, from its environment:
//   openssl rand -hex 32
const secret = process.env.SECRET ?? 'only-for-the-demo-not-for-a-real-app'

const { handleFields, emailField } = getAoothUserHandleSpec(AppUser)

export const users = new UserService<AppUser>(
  new UsersStoreAtscriptDb({ table: db.getTable(AppUser) as unknown as AuthUserTable<AppUser>, handleFields }),
  { emailField, password: { policies: [ppHasMinLength(10)] }, deviceTrust: { secret } }
)

export const credentials = new AuthCredential({
  store: new CredentialStoreAtscriptDb({ table: db.getTable(AppSession) as unknown as AuthCredentialTable }),
  accessTtl: 15 * MINUTE,
  refresh: { ttl: 14 * DAY, rotation: 'sliding' },
  tokens: { hashAtRest: true },
})

const states = new AsWfStore({ table: db.getTable(WorkflowState) })

/** Workflows that wait for someone: for a form, or for the link in an email. */
@Injectable()
export class Waiting extends WfTriggerProvider {
  constructor(wf: MoostWf, auth: AuthCredential) {
    super(wf, auth)
    this.outlets.push(
      createEmailOutlet(async ({ target, template, context, token }) => {
        const wfs = encodeURIComponent(token)
        if (template === 'approval') {
          const { customer, enteredBy, summary } = context
          sendEmail(target, `Please approve an order for ${customer}`, `${enteredBy} has entered: ${summary}`, `${url}/approve?wfs=${wfs}`)
        } else {
          sendEmail(target, 'Choose a new password', '', `${url}/recover?wfs=${wfs}`)
        }
      })
    )
  }

  protected override wfStateSecret() {
    return deriveWfStateSecret(secret)
  }

  protected override storeStrategy() {
    return new HandleStateStrategy({ store: states, defaultTtl: 60 * MINUTE, hashHandles: true })
  }

  protected override magicLinkStore() {
    return states
  }
}
