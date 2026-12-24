import { ArbacResource, AsArbacDbController } from '@aooth/arbac-moost'
import { DbRowActions, TableController } from '@atscript/moost-db'

import { Customer } from '../../models/customers.as'

@ArbacResource('Customer')
@TableController(Customer)
@DbRowActions({ open: { label: 'Open', processor: 'navigate', value: '/customers/$1' } })
export class CustomersController extends AsArbacDbController<typeof Customer> {}
