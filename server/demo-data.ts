import { randomInt } from 'node:crypto'

import { Category, Product } from '../models/catalog.as'
import { Customer } from '../models/customers.as'
import { Order } from '../models/orders.as'
import { users } from './accounts/accounts'
import { db } from './db'
import { cents, euros } from './orders/orders'

const PASSWORD = 'teahouse demo'

const PRODUCTS = [
  ['Green', 'GR', 'Sencha', 'Japan', '6.50'], ['Green', 'GR', 'Gyokuro', 'Japan', '18.00'],
  ['Green', 'GR', 'Longjing', 'China', '12.80'], ['Green', 'GR', 'Gunpowder', 'China', '4.20'],
  ['Green', 'GR', 'Jasmine Pearls', 'China', '14.50'], ['Black', 'BL', 'Assam Second Flush', 'India', '5.90'],
  ['Black', 'BL', 'Darjeeling First Flush', 'India', '13.40'], ['Black', 'BL', 'Ceylon Uva', 'Sri Lanka', '5.20'],
  ['Black', 'BL', 'Keemun', 'China', '8.70'], ['Black', 'BL', 'Lapsang Souchong', 'China', '7.90'],
  ['Black', 'BL', 'Kenya Milima', 'Kenya', '4.60'], ['Oolong', 'OO', 'Tieguanyin', 'China', '11.30'],
  ['Oolong', 'OO', 'Dong Ding', 'Taiwan', '15.60'], ['Oolong', 'OO', 'Oriental Beauty', 'Taiwan', '21.50'],
  ['White', 'WH', 'Silver Needle', 'China', '19.80'], ['White', 'WH', 'Pai Mu Tan', 'China', '9.40'],
  ['Herbal', 'HE', 'Rooibos', 'South Africa', '3.80'], ['Herbal', 'HE', 'Peppermint', 'Morocco', '3.20'],
  ['Herbal', 'HE', 'Chamomile', 'Egypt', '3.60'], ['Herbal', 'HE', 'Hibiscus', 'Sudan', '2.90'],
] as const

const CUSTOMERS = [
  ['Harbour Café', 'north', 'Quay 12', 'Hamburg', 'Germany'], ['The Copper Kettle', 'north', 'Mill Lane 3', 'York', 'United Kingdom'],
  ['Café Nordlys', 'north', 'Storgata 41', 'Tromsø', 'Norway'], ['Lakeside Hotel', 'north', 'Strandvägen 8', 'Stockholm', 'Sweden'],
  ['Museum Shop', 'north', 'Museumplein 1', 'Amsterdam', 'Netherlands'], ['Casa do Chá', 'south', 'Rua Augusta 90', 'Lisbon', 'Portugal'],
  ['Tetería Azahar', 'south', 'Calle Sierpes 22', 'Seville', 'Spain'], ['Bottega Verde', 'south', 'Via Roma 5', 'Bologna', 'Italy'],
  ['Salon Mistral', 'south', 'Rue Paradis 17', 'Marseille', 'France'], ['Olive & Leaf', 'south', 'Ermou 30', 'Athens', 'Greece'],
] as const

const ORDERS = 600
const DAYS = 760

/** Fills an empty database, so that there is something to look at. */
export async function fillEmptyDatabase() {
  if (await users.findByHandle('ann')) return
  await user('ann', 'admin')
  await user('sam', 'sales', 'north')
  await user('wim', 'warehouse')

  const names = [...new Set(PRODUCTS.map(([category]) => category))]
  const { insertedIds } = await db.getTable(Category).insertMany(names.map(name => ({ name })) as never)
  await db.getTable(Product).insertMany(
    PRODUCTS.map(([category, letters, name, origin, price], i) => ({
      name,
      code: `${letters}-${String(i + 1).padStart(3, '0')}`,
      categoryId: insertedIds[names.indexOf(category)],
      origin,
      price,
      cost: euros(Math.round(cents(price) * 0.55)),
      stock: randomInt(20, 200),
    })) as never
  )
  await db.getTable(Customer).insertMany(
    CUSTOMERS.map(([name, region, street, city, country]) => ({
      name,
      email: `order@${name.toLowerCase().replace(/[^a-z]/g, '')}.example`,
      region,
      address: { street, city, country },
    })) as never
  )

  const products = await db.getTable(Product).findMany({ filter: {} })
  const customers = await db.getTable(Customer).findMany({ filter: {} })
  await db.getTable(Order).insertMany(
    Array.from({ length: ORDERS }, (_, i) => {
      // two years in which the shop grows, and sells more tea in winter
      const createdAt = Math.round(Date.now() - DAYS * (1 - (i / ORDERS) ** 0.8) * 86_400_000)
      const most = [9, 10, 11, 0].includes(new Date(createdAt).getMonth()) ? 16 : 11
      const lines = Array.from({ length: randomInt(1, 4) }, () => {
        const { id, price } = products[randomInt(products.length)]!
        const quantity = randomInt(1, most)
        return { productId: id, quantity, price, amount: euros(cents(price) * quantity) }
      })
      const customer = customers[randomInt(customers.length)]!
      return {
        customerId: customer.id,
        status: i >= ORDERS - 12 ? 'open' : i % 9 === 0 ? 'cancelled' : 'shipped',
        total: euros(lines.reduce((sum, line) => sum + cents(line.amount), 0)),
        enteredBy: customer.region === 'north' ? 'sam' : 'ann',
        createdAt,
        lines,
      }
    }) as never
  )
}

async function user(name: string, role: 'admin' | 'sales' | 'warehouse', region?: 'north' | 'south') {
  const email = `${name}@teahouse.example`
  const { id } = await users.createUser(name, PASSWORD, { email, roles: [role], region })
  await users.activateAccount(id)
  // (sign-in.workflow.ts wants a code of admins: it comes to this address, which is the outbox here)
  if (role === 'admin') await users.addMfaMethod(id, { name: 'email', confirmed: true, value: email })
}
