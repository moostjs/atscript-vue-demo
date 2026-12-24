import { ArbacResource, AsArbacDbReadableController } from '@aooth/arbac-moost'
import { ReadableController } from '@atscript/moost-db'

import { Member } from '../../models/accounts.as'

/** The people who can sign in, through a view that has no password in it. Only admins may see them. */
@ArbacResource('Member')
@ReadableController(Member)
export class MembersController extends AsArbacDbReadableController<typeof Member> {}
