import type { DbSpace } from '@atscript/db'
import { syncSchema } from '@atscript/db/sync'
import { AsPresetEntry } from '@atscript/moost-ui-presets'

import { atscriptModels } from '../models/tables.gen'

const url = process.env.DATABASE_URL ?? 'teahouse.db'

// (nothing else in the server knows which database it is)
const { createAdapter } = url.startsWith('postgres') ? await import('@atscript/db-postgres') : await import('@atscript/db-sqlite')

export const db: DbSpace = createAdapter(url)

/** Creates the tables, or changes them after a change of the models. */
export const syncTables = () => syncSchema(db, [...atscriptModels, AsPresetEntry])

/** All of it is stored, or nothing. */
export const transaction = <T>(work: () => Promise<T>): Promise<T> => db.getAdapter(atscriptModels[0]).withTransaction(work)
