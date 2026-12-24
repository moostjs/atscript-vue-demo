import { HttpError } from '@moostjs/event-http'

import { Product } from '../../models/catalog.as'
import { Order } from '../../models/orders.as'
import { db, transaction } from '../db'

// What happens with orders: ordinary functions, with tables in place of a repository.

const orders = db.getTable(Order)
const products = db.getTable(Product)

/** Someone wants so much of a product. */
export interface Wanted {
  product: Pick<Product, 'id' | 'name' | 'price'>
  quantity: number
}

// A `decimal` is a text, as "12.50" is no exact number. Sums are made in cents.
export const cents = (amount: string) => Math.round(Number(amount) * 100)
export const euros = (amount: number) => (amount / 100).toFixed(2)

export const total = (wanted: Wanted[]) => wanted.reduce((sum, one) => sum + cents(one.product.price) * one.quantity, 0)

/** Stores an order with its lines, and takes the products out of the stock. */
export function placeOrder(customerId: number, wanted: Wanted[], enteredBy: string, approvedBy?: string): Promise<number> {
  return transaction(async () => {
    for (const { product, quantity } of wanted) {
      // (found only if there still is enough: two orders cannot take the same tea)
      const taken = await products.updateMany({ id: product.id, stock: { $gte: quantity } }, { stock: { $dec: quantity } } as never)
      if (taken.matchedCount === 0) throw new HttpError(409, `There is not enough ${product.name} any more`)
    }
    const { insertedId } = await orders.insertOne({
      customerId,
      total: euros(total(wanted)),
      enteredBy,
      approvedBy,
      // the lines are stored with the order they are in
      lines: wanted.map(({ product, quantity }) => ({
        productId: product.id,
        quantity,
        price: product.price,
        amount: euros(cents(product.price) * quantity),
      })),
    } as never)
    return insertedId as number
  })
}

export const shipOrder = (id: number) => leave(id, 'shipped')

export function cancelOrder(id: number): Promise<void> {
  return transaction(async () => {
    await leave(id, 'cancelled')
    const order = await orders.findOne({ filter: { id }, controls: { $with: [{ name: 'lines' }] } })
    for (const line of order!.lines!) {
      await products.updateOne({ id: line.productId, stock: { $inc: line.quantity } } as never)
    }
  })
}

/** Only an open order can become something else, also when two people press a button at once. */
async function leave(id: number, status: 'shipped' | 'cancelled') {
  const { matchedCount } = await orders.updateMany({ id, status: 'open' }, { status })
  if (matchedCount === 0) throw new HttpError(409, `Order ${id} is not open any more`)
}
