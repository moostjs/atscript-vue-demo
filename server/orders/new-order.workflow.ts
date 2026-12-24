import { mergeScopeFilters } from '@aooth/arbac'
import { ArbacAction, type ArbacDbScope, ArbacResource, useArbac } from '@aooth/arbac-moost'
import { abortWf, finishWf, useAtscriptWf } from '@atscript/moost-wf'
import { outletEmail, Step, StepTTL, swapStrategy, Workflow, WorkflowParam, WorkflowSchema } from '@moostjs/event-wf'
import { Controller } from 'moost'

import { Product } from '../../models/catalog.as'
import { Customer } from '../../models/customers.as'
import { ApprovalForm, ConfirmForm, CustomerForm, LinesForm } from '../../models/new-order.as'
import { users } from '../accounts/accounts'
import { db } from '../db'
import { euros, placeOrder, total, type Wanted } from './orders'

const LARGE = 500_00
const THREE_DAYS = 3 * 24 * 60 * 60_000
const APPROVER = process.env.APPROVER ?? 'ann@teahouse.example'

const customers = db.getTable(Customer)
const products = db.getTable(Product)

/** What is known so far. It is kept between the steps, also when the server is started again. */
interface Draft {
  step: number
  customerId: number
  customer: string
  lines: { productId: number; quantity: number }[]
  summary: string
  total: string
  confirmed: boolean
  needsApproval: boolean
  enteredBy: string
  asked: boolean
  approvedBy?: string
}

/**
 * A new order, asked for in steps. A large one waits until an admin has opened the link in an email and
 * approved it, today or in three days. The forms are in models/new-order.as.
 */
@Controller('orders')
@ArbacResource('NewOrder')
@ArbacAction('start')
export class NewOrder {
  @Workflow('new')
  @WorkflowSchema<Draft>([
    { id: 'customer' },
    { while: draft => !draft.confirmed, steps: [{ id: 'products' }, { id: 'confirm' }] },
    { condition: draft => draft.needsApproval, steps: [{ id: 'ask' }, { id: 'approve' }] },
    { id: 'place' },
  ])
  flow() {}

  @Step('customer')
  async customer(@WorkflowParam('context') draft: Draft) {
    draft.step = 1
    const form = useAtscriptWf(CustomerForm)
    const { customerId } = form.resolveInput()
    // only customers this user may see: others are unknown, whatever a request says
    const { scopes } = await useArbac().evaluateOrThrow<ArbacDbScope>({ resource: 'Customer', action: 'query' })
    const mine = mergeScopeFilters((scopes ?? []).map(scope => scope.filter ?? {})) ?? {}
    const customer = await customers.findOne({ filter: { $and: [mine, { id: customerId }] } as never })
    if (!customer) throw form.requireInput({ errors: { customerId: 'There is no such customer' } })
    draft.customerId = customer.id
    draft.customer = customer.name
    draft.enteredBy = await username()
  }

  @Step('products')
  async products(@WorkflowParam('context') draft: Draft) {
    draft.step = 2
    const form = useAtscriptWf(LinesForm)
    draft.lines = form.resolveInput().lines

    // what the model cannot know is checked here, and shown at the field it is about
    const errors: Record<string, string> = {}
    const wanted: Wanted[] = []
    for (const [i, { productId, quantity }] of draft.lines.entries()) {
      const product = await products.findOne({ filter: { id: productId, active: true } })
      if (!product) errors[`lines.${i}.productId`] = 'Is not for sale'
      else if (product.stock < quantity) errors[`lines.${i}.quantity`] = `There are only ${product.stock} in stock`
      else wanted.push({ product, quantity })
    }
    if (Object.keys(errors).length > 0) throw form.requireInput({ errors })

    const sum = total(wanted)
    draft.total = `€ ${euros(sum)}`
    draft.needsApproval = sum > LARGE
    draft.summary =
      `${wanted.map(one => `${one.quantity} × ${one.product.name}`).join(', ')}: ${draft.total}` +
      (draft.needsApproval ? `. An order over € ${LARGE / 100} has to be approved.` : '')
  }

  @Step('confirm')
  confirm(@WorkflowParam('context') draft: Draft) {
    draft.step = 3
    const form = useAtscriptWf(ConfirmForm)
    // the button "Change the products" goes round the loop once more
    draft.confirmed = form.resolveAction() !== 'back'
    if (!draft.confirmed) return
    form.resolveInput()
    // from here on the draft is in a table, and each request works once: no order is placed twice
    swapStrategy('store')
  }

  @Step('ask')
  @StepTTL(THREE_DAYS)
  ask(@WorkflowParam('context') draft: Draft) {
    if (draft.asked) return
    draft.asked = true
    const { customer, enteredBy, summary } = draft
    return outletEmail(APPROVER, 'approval', { customer, enteredBy, summary })
  }

  // the link alone is not enough
  @Step('approve')
  @StepTTL(THREE_DAYS)
  @ArbacResource('Order')
  @ArbacAction('approve')
  async approve(@WorkflowParam('context') draft: Draft) {
    const form = useAtscriptWf(ApprovalForm)
    if (form.resolveAction() === 'refuse') {
      return abortWf('refused', { message: { level: 'warn', text: 'The order was refused. Nothing is stored.' } })
    }
    form.resolveInput()
    draft.approvedBy = await username()
  }

  @Step('place')
  async place(@WorkflowParam('context') draft: Draft) {
    if (draft.needsApproval && !draft.approvedBy) return
    const wanted: Wanted[] = []
    for (const { productId, quantity } of draft.lines) {
      wanted.push({ product: (await products.findOne({ filter: { id: productId } }))!, quantity })
    }
    const id = await placeOrder(draft.customerId, wanted, draft.enteredBy, draft.approvedBy)
    finishWf({
      data: { id },
      message: { level: 'success', text: `Order ${id} for ${draft.customer} is placed.` },
      next: { trigger: 'immediate', action: { type: 'redirect', target: `/orders/${id}` } },
    })
  }
}

const username = async () => (await users.getUser((await useArbac().principal()).userId)).username
