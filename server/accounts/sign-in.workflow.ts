import { type AuthDeliveryPayload, type AuthWfCtx, AuthWorkflow, ConsentStore } from '@aooth/auth-moost'
import { AuthCredential } from '@aooth/auth'
import { UserService } from '@aooth/user'
import { useArbac } from '@aooth/arbac-moost'
import { Controller, Inherit, Injectable } from 'moost'

import { sendEmail, url } from '../web/outbox'

/**
 * What signing in asks for. The forms, their checks and the endpoints come with the package; each method
 * here changes one thing.
 */
@Inherit()
@Injectable('FOR_EVENT')
@Controller()
export class SignIn extends AuthWorkflow {
  constructor(users: UserService, auth: AuthCredential, consents: ConsentStore) {
    super(
      {
        loginUrl: '/sign-in',
        inviteDelivery: 'deliver',
        inviteLinkUrl: token => `${url}/invitation?wfs=${encodeURIComponent(token)}`,
      },
      users,
      auth,
      consents
    )
  }

  protected override async deliver(message: AuthDeliveryPayload) {
    if (message.kind === 'invite-link') sendEmail(message.recipient, 'You are invited to the Teahouse', '', message.url)
    else if ('code' in message) sendEmail(message.recipient, 'Your code for the Teahouse', `Code: ${message.code}`)
    else sendEmail(message.recipient, 'Someone signed in from a new device', '')
  }

  /** Admins need a code from an email, too. `totp` would be one of an authenticator app. */
  protected override async resolveMfaPolicy(ctx: AuthWfCtx) {
    const isAdmin = ctx.subject && (await this.rolesOf(ctx.subject)).includes('admin')
    const mode: 'required' | 'disabled' = isAdmin ? 'required' : 'disabled'
    return { mode, availableTransports: ['email' as const], issuer: 'Teahouse' }
  }

  /** "Trust this browser": no code there for a while. */
  protected override resolveDeviceTrust() {
    return { enabled: true, optIn: true, skipsMfa: true }
  }

  /** Links below the form. */
  protected override resolveAlternateCredentials() {
    return { forgotPassword: true, signup: false, magicLink: false, ssoProviders: [], recoveryUrl: '/recover', signupUrl: '' }
  }

  protected override resolveRecoveryDeliveryMode() {
    return 'magicLink' as const
  }

  protected override async resolveInvitePermission() {
    return (await useArbac().evaluate({ resource: 'Member', action: 'invite' })).allowed
  }

  protected override getAvailableRoles() {
    return ['sales', 'warehouse', 'admin']
  }

  /** More fields of someone who is invited. Sam has the north, so the next one gets the south. */
  protected override prepareUser(input: { email?: string }) {
    return { email: input.email, region: 'south' }
  }

  private async rolesOf(id: string): Promise<string[]> {
    return ((await this.users.getUser(id)) as { roles?: string[] }).roles ?? []
  }
}
