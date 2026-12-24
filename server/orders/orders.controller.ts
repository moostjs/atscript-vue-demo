import { ArbacResource, AsArbacDbReadableController } from '@aooth/arbac-moost'
import { DbAction, DbActionID, DbRowActions, perRow, ReadableController } from '@atscript/moost-db'
import { Post } from '@moostjs/event-http'

import { OrderRow } from '../../models/orders.as'
import { cancelOrder, shipOrder } from './orders'

const onlyOpen = perRow((order: { status: string }) => (order.status === 'open' ? false : 'Only open orders can be shipped or cancelled'))

/**
 * The orders, read through a view that has the customer's name beside them. Nobody changes a row by
 * hand: new ones come from the workflow in new-order.workflow.ts, and these buttons do the rest.
 */
@ArbacResource('OrderRow')
@ReadableController(OrderRow)
@DbRowActions({ open: { label: 'Open', processor: 'navigate', value: '/orders/$1' } })
export class OrdersController extends AsArbacDbReadableController<typeof OrderRow> {
  @Post('actions/ship')
  @DbAction<typeof OrderRow, ['status']>('ship', {
    label: 'Ship',
    intent: 'positive',
    promptText: 'Ship order $1?',
    requiredFields: ['status'],
    disabled: onlyOpen,
  })
  async ship(@DbActionID() { id }: { id: number }) {
    await shipOrder(id)
  }

  @Post('actions/cancel')
  @DbAction<typeof OrderRow, ['status']>('cancel', {
    label: 'Cancel',
    intent: 'negative',
    promptText: 'Cancel order $1?',
    requiredFields: ['status'],
    disabled: onlyOpen,
  })
  async cancel(@DbActionID() { id }: { id: number }) {
    await cancelOrder(id)
  }
}
