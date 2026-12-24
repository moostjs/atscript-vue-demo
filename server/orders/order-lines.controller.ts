import { ArbacResource, AsArbacDbReadableController } from '@aooth/arbac-moost'
import { ReadableController } from '@atscript/moost-db'

import { OrderLineRow } from '../../models/orders.as'

/**
 * What is in the orders. The page of an order asks for its lines, the dashboard for totals:
 * `/api/order-lines/query?$groupBy=category&$select=category,sum(amount):total`.
 */
@ArbacResource('OrderLineRow')
@ReadableController(OrderLineRow)
export class OrderLinesController extends AsArbacDbReadableController<typeof OrderLineRow> {}
