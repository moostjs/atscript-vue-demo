import { beforeEach, expect, it } from 'vitest'

import { Product } from '../models/catalog.as'
import { db, syncTables } from '../server/db'
import { fillEmptyDatabase } from '../server/demo-data'
import { cancelOrder, placeOrder, shipOrder } from '../server/orders/orders'

const products = db.getTable(Product)
const product = async (id: number) => (await products.findOne({ filter: { id } }))!

beforeEach(async () => {
  await syncTables()
  await fillEmptyDatabase()
  await products.updateMany({ id: { $in: [1, 2] } }, { stock: 10 } as never)
})

it('an order takes from the stock, and a cancelled one gives it back', async () => {
  const id = await placeOrder(1, [{ product: await product(1), quantity: 4 }], 'sam')
  expect((await product(1)).stock).toBe(6)
  await cancelOrder(id)
  expect((await product(1)).stock).toBe(10)
  await expect(shipOrder(id)).rejects.toThrow('is not open any more')
})

it('an order is stored as a whole or not at all', async () => {
  const tooMuch = [{ product: await product(1), quantity: 4 }, { product: await product(2), quantity: 11 }]
  await expect(placeOrder(1, tooMuch, 'sam')).rejects.toThrow('There is not enough')
  expect((await product(1)).stock).toBe(10)
})
