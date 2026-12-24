import { ArbacResource, AsArbacDbController } from '@aooth/arbac-moost'
import { DbAction, DbActionID, DbActionIDs, DbRowActions, InputForm, perRow, TableController } from '@atscript/moost-db'
import { Post } from '@moostjs/event-http'

import { Product, RestockForm } from '../../models/catalog.as'

/**
 * Serves the products: reading, filtering, sorting, searching, adding, changing and removing them come
 * with `AsArbacDbController`. What a user may do of all that is in accounts/roles.ts.
 */
@ArbacResource('Product')
@TableController(Product)
@DbRowActions({ open: { label: 'Open', processor: 'navigate', value: '/products/$1' } })
export class ProductsController extends AsArbacDbController<typeof Product> {
  /** A button of the table, with a form of its own. The form has been checked when this runs. */
  @Post('actions/restock')
  @DbAction('restock', { label: 'Restock' })
  async restock(@DbActionID() { id }: { id: number }, @InputForm(RestockForm) form: RestockForm) {
    await this.table.updateOne({ id, stock: { $inc: form.quantity } } as never)
  }

  /** A button for several rows at once. The button of a row that cannot have it is off, and shows why. */
  @Post('actions/withdraw')
  @DbAction<typeof Product, ['active']>('withdraw', {
    label: 'Stop selling',
    promptText: ['Stop selling product $1?', 'Stop selling $N products?'],
    requiredFields: ['active'],
    disabled: perRow(product => (product.active ? false : 'Is not for sale any more')),
  })
  async withdraw(@DbActionIDs() ids: { id: number }[]) {
    await this.table.updateMany({ id: { $in: ids.map(one => one.id) } }, { active: false } as never)
  }
}
