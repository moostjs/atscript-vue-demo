import { ArbacResource } from '@aooth/arbac-moost'
import { useAuth } from '@aooth/auth-moost'
import { TableController } from '@atscript/moost-db'
import { AsPresetEntry, AsPresetsController } from '@atscript/moost-ui-presets'

/** Columns, filters and sorting that users save under a name, for themselves or for everyone. */
@ArbacResource('TablePreset')
@TableController(AsPresetEntry)
export class PresetsController extends AsPresetsController {
  protected async getCurrentUser() {
    return useAuth().getUserId()
  }
}
