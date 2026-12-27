// The files behind each page, for whoever wants to read on.
export const repository = 'https://github.com/moostjs/atscript-vue-demo'
export const apiDescription = '/api-docs/'

const catalog = 'models/catalog.as'
const orders = 'models/orders.as'
const roles = 'server/accounts/roles.ts'

export const files = {
  dashboard: ['web/src/pages/Dashboard.vue', orders, 'server/orders/order-lines.controller.ts', roles],
  sales: ['web/src/pages/Sales.vue', orders, 'server/orders/order-lines.controller.ts'],
  products: ['server/catalog/products.controller.ts', catalog, roles],
  product: ['server/catalog/products.controller.ts', catalog],
  categories: ['server/catalog/categories.controller.ts', catalog],
  customers: ['server/orders/customers.controller.ts', 'models/customers.as', roles],
  customer: ['server/orders/customers.controller.ts', 'models/customers.as'],
  orders: ['server/orders/orders.controller.ts', 'server/orders/orders.ts', orders],
  order: ['server/orders/orders.controller.ts', 'server/orders/order-lines.controller.ts', orders],
  newOrder: ['server/orders/new-order.workflow.ts', 'models/new-order.as'],
  team: ['server/accounts/members.controller.ts', 'server/accounts/sign-in.workflow.ts', roles, 'models/accounts.as'],
  outbox: ['server/web/outbox.ts'],
}

export type PageName = keyof typeof files
