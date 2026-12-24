import '@unocss/reset/tailwind.css'
import 'virtual:uno.css'
import { setDefaultClientFactory } from '@atscript/ui'
import { installDynamicResolver } from '@atscript/ui-fns'
import { AS_PRESETS_APP } from '@atscript/vue-table'
import { createApp } from 'vue'

import { clientFactory } from './api'
import App from './App.vue'
import { router } from './router'

// some forms have functions in them (@ui.form.fn.*), as the summary of an order
installDynamicResolver()
// lists to choose from, tables and forms all ask the server through this
setDefaultClientFactory(clientFactory)

createApp(App).use(router).provide(AS_PRESETS_APP, 'teahouse').mount('#app')
