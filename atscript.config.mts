import arbac from '@aooth/arbac-moost/plugin'
import { defineConfig } from '@atscript/core'
import db from '@atscript/db/plugin'
import wf from '@atscript/moost-wf/plugin'
import ts from '@atscript/typescript'
import ui from '@atscript/ui/plugin'
import uiFns from '@atscript/ui-fns/plugin'

export default defineConfig({
  rootDir: 'models',
  format: 'dts',
  // the annotations the models use: @db.*, @ui.*, @wf.*, and @arbac.* with @aooth.*
  // (the manifest lists all tables: a new model needs no other line anywhere)
  plugins: [ts(), db({ manifest: 'tables.gen.ts' }), ui(), uiFns(), wf(), arbac()],
})
