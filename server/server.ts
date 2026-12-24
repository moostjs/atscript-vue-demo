import { ArbacUserProviderToken, arbacAuthorizeInterceptor, MoostArbac } from '@aooth/arbac-moost'
import { AuthCredential } from '@aooth/auth'
import { AuthController, authGuardInterceptor, ConsentStore, WfTriggerProvider } from '@aooth/auth-moost'
import { UserService } from '@aooth/user'
import { provideDbSpace } from '@atscript/moost-db'
import { validationErrorTransform, validatorPipe } from '@atscript/moost-validator'
import { MoostHttp } from '@moostjs/event-http'
import { MoostWf } from '@moostjs/event-wf'
import { SwaggerController } from '@moostjs/swagger'
import { createProvideRegistry, createReplaceRegistry, getMoostInfact, Moost } from 'moost'

import { credentials, users, Waiting } from './accounts/accounts'
import { MeController } from './accounts/me.controller'
import { MembersController } from './accounts/members.controller'
import { CurrentUser, roles, type User } from './accounts/roles'
import { SignIn } from './accounts/sign-in.workflow'
import { CategoriesController } from './catalog/categories.controller'
import { ProductsController } from './catalog/products.controller'
import { db, syncTables } from './db'
import { fillEmptyDatabase } from './demo-data'
import { CustomersController } from './orders/customers.controller'
import { NewOrder } from './orders/new-order.workflow'
import { OrderLinesController } from './orders/order-lines.controller'
import { OrdersController } from './orders/orders.controller'
import { WorkflowsController } from './orders/workflows.controller'
import { OutboxController } from './web/outbox'
import { PresetsController } from './web/presets.controller'

export async function createServer(): Promise<MoostHttp> {
  await syncTables()
  await fillEmptyDatabase()
  provideDbSpace(db)

  const app = new Moost()
  const http = new MoostHttp()
  app.adapter(http)
  app.adapter(new MoostWf())

  app.setProvideRegistry(
    createProvideRegistry(
      [UserService, () => users],
      [AuthCredential, () => credentials],
      [ConsentStore, () => new ConsentStore()],
      [SwaggerController, () => new SwaggerController({ title: 'Teahouse' })]
    )
  )
  app.setReplaceRegistry(createReplaceRegistry([ArbacUserProviderToken, CurrentUser], [WfTriggerProvider, Waiting]))

  // each request: who is it, may they do this, and is what they send right?
  app.applyGlobalInterceptors(
    authGuardInterceptor({ cookie: { secure: process.env.HTTPS === 'true' } }),
    arbacAuthorizeInterceptor,
    validationErrorTransform()
  )
  app.applyGlobalPipes(validatorPipe())

  app.registerControllers(
    ['api/products', ProductsController],
    ['api/categories', CategoriesController],
    ['api/customers', CustomersController],
    ['api/orders', OrdersController],
    ['api/order-lines', OrderLinesController],
    ['api/members', MembersController],
    ['api/presets', PresetsController],
    ['api/me', MeController],
    ['api/auth', AuthController],
    SignIn,
    ['api/workflows', WorkflowsController],
    NewOrder,
    ['api/outbox', OutboxController],
    SwaggerController
  )

  await app.init()
  const arbac = await getMoostInfact().get(MoostArbac<User, object>)
  for (const role of roles) arbac.registerRole(role)
  return http
}
