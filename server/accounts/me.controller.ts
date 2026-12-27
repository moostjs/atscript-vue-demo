import { ArbacAction, ArbacResource, useArbac } from '@aooth/arbac-moost'
import { Get } from '@moostjs/event-http'
import { Controller } from 'moost'

import { users } from './accounts'

/** Tells the web page who is signed in, and which pages to offer. */
@Controller()
@ArbacResource('Me')
export class MeController {
  @Get('')
  @ArbacAction('read')
  async me() {
    const access = useArbac()
    const allows = async (resource: string, action: string) => (await access.evaluate({ resource, action })).allowed
    const { userId, effectiveRoles } = await access.principal()
    const reads: string[] = []
    for (const table of ['OrderRow', 'OrderLineRow', 'Product', 'Customer', 'Category', 'Member']) {
      if (await allows(table, 'query')) reads.push(table)
    }
    return {
      id: userId,
      name: (await users.getUser(userId)).username,
      roles: effectiveRoles,
      reads,
      orders: await allows('NewOrder', 'start'),
      invites: await allows('Member', 'invite'),
    }
  }
}
