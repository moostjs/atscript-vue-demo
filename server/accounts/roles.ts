import { allowTableAction, allowTableOps, allowTableRead, defineRole } from '@aooth/arbac'
import type { ArbacDbScope } from '@aooth/arbac-moost'
import { AtscriptArbacUserProvider } from '@aooth/arbac-moost/atscript'
import { useAuth } from '@aooth/auth-moost'
import { Injectable } from 'moost'

import { AppUser } from '../../models/accounts.as'
import { db } from '../db'

// Who may see and do what. The controllers say nothing of it: a row, field or button that a role does not
// have is missing in every answer, and so it is in the browser.

export interface User {
  region?: string
}

const role = (id: string) => defineRole<User, ArbacDbScope>().id(id)
/** What all who work here may do. */
const staff = (id: string) =>
  role(id)
    .allow('Me', 'read')
    .allow('Workflows', 'next')
    .allow('TablePreset', '*')
    .allow('auth.change-password', '*')
    .allow('SwaggerController', '**')
const ownRegion = (user: User): ArbacDbScope => ({ filter: { region: user.region ?? 'none' } })
const without = (...fields: string[]) => ({
  scope: (): ArbacDbScope => ({ projection: Object.fromEntries(fields.map(field => [field, 0])) }),
})

export const roles = [
  role('admin').allow('**', '**').build(),

  // looks after the customers of one region, and does not see what we pay for a product
  staff('sales')
    .use(
      allowTableRead('Product', without('cost')),
      allowTableAction('Product', 'open'),
      allowTableRead('Category'),
      allowTableRead('Customer', { scope: ownRegion }),
      allowTableOps('Customer', ['insert', 'update'], { scope: ownRegion }),
      allowTableAction('Customer', 'open', { scope: ownRegion }),
      allowTableRead('OrderRow', { scope: ownRegion }),
      allowTableAction('OrderRow', ['open', 'cancel'], { scope: ownRegion }),
      allowTableRead('OrderLineRow', { scope: ownRegion })
    )
    .allow('NewOrder', 'start')
    .build(),

  // fills the shelves and ships, and does not see prices
  staff('warehouse')
    .use(
      allowTableRead('Product', without('cost', 'price')),
      allowTableAction('Product', ['open', 'restock'], without('cost', 'price')),
      allowTableRead('Category'),
      allowTableRead('OrderRow', without('total')),
      allowTableAction('OrderRow', ['open', 'ship'], without('total')),
      allowTableRead('OrderLineRow', without('price', 'amount'))
    )
    .build(),
]

/** The roles are a field of the user, which has `@arbac.role` in accounts.as. */
@Injectable()
export class CurrentUser extends AtscriptArbacUserProvider<AppUser> {
  constructor() {
    super(AppUser, db.getTable(AppUser) as never)
  }

  override getUserId() {
    return useAuth().getUserId()
  }
}
