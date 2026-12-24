import { createServer } from './server'

// Start reading with catalog/products.controller.ts, and with the models in models/
const server = await createServer()
await server.listen(Number(process.env.PORT ?? 8080))
