import { moostVite } from '@moostjs/vite'
import vue from '@vitejs/plugin-vue'
import UnoCSS from 'unocss/vite'
import atscript from 'unplugin-atscript/vite'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  server: { port: 8080 },
  publicDir: 'web/public',
  build: { chunkSizeWarningLimit: 2000 },
  ssr: {
    // these packages bring .as files, which Vite has to compile; the rest stays in node_modules
    noExternal: [/^@aooth\//, /^@atscript\//],
    external: ['moost', 'wooks', '@wooksjs/event-core', '@wooksjs/event-http', '@wooksjs/event-wf', '@wooksjs/http-body'],
  },
  // (each test file has a database of its own, in memory)
  test: { include: ['test/**/*.spec.ts'], env: { DATABASE_URL: ':memory:' }, server: { deps: { inline: [/@aooth/, /@atscript/] } } },
  plugins: [
    atscript(),
    UnoCSS({ configFile: `${import.meta.dirname}/web/uno.config.ts` }),
    vue(),
    // one server for both: /api is Moost, everything else the web page
    ...(process.env.VITEST ? [] : [moostVite({ entry: '/server/main.ts', middleware: true, prefix: ['/api', '/api-docs'] })]),
  ],
})
