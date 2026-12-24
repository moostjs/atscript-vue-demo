import { ArbacResource, AsArbacDbController } from '@aooth/arbac-moost'
import { TableController } from '@atscript/moost-db'

import { Category } from '../../models/catalog.as'

/** This is all a table needs. Forms with a category find their list of choices here too. */
@ArbacResource('Category')
@TableController(Category)
export class CategoriesController extends AsArbacDbController<typeof Category> {}
