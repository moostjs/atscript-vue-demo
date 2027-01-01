# Teahouse: a demo of Atscript with Node and Vue

The back office of a small tea trader, made with [Atscript](https://atscript.dev), [Moost](https://moost.org) and Vue. It has tables, forms, users, roles, and an order that waits for someone's approval. It is small enough to read in an evening, and it works like a real application.

![The products, as someone in the warehouse sees them](docs/products.png)

The idea: a file such as [`catalog.as`](models/catalog.as) says once what a product is. The TypeScript types, the checks, the database table, the REST endpoints, the table in the browser and its forms all follow from it.

Prefer React? The same application is in [atscript-react-demo](https://github.com/moostjs/atscript-react-demo). With a Java server it is in [atscript-java-demo](https://github.com/moostjs/atscript-java-demo).

## Run it

You need Node 22.18 or later. No database server: the data is in a file.

```sh
git clone https://github.com/moostjs/atscript-vue-demo.git
cd atscript-vue-demo
npm install
npm run dev
```

Open <http://localhost:8080> and sign in as one of three people. The password is `teahouse demo` for all of them:

| | Role | Sees |
| --- | --- | --- |
| `ann` | admin | everything, approves large orders, invites others; signs in with a code from an email as well |
| `sam` | sales | customers and orders of the north, and not what a product costs us |
| `wim` | warehouse | no prices at all; restocks and ships |

No email is sent: they are all in the **Outbox**, which also opens without signing in. That is where the code for `ann` is.

To begin again with fresh data, stop the server and delete `teahouse.db`.

## Try this

1. Sign in as `sam` and as `wim`, in two browsers. The pages are the same files; what is missing for one of them was never sent.
2. As `sam`, order 900 of something. The answer comes from the server, and is shown at the right field.
3. Order for more than € 500. The order now waits. Open the **Outbox**, where the emails of this demo are, sign in as `ann`, and follow the link.
4. As `ann`, open the same product in two tabs and save both. The second one is told that someone was faster.
5. Filter and sort a table, and save the view under a name.
6. Open **Sales** as `ann`, as `sam` and as `wim`. The totals are those of all orders, of the north, and packs without amounts. Click on a tile, on a bar and on a group, and export the page to Excel. Then choose another field at the title of the second chart, and save the page as a view of your own.
7. Change something: give `Product` in [`catalog.as`](models/catalog.as) a field, such as

   ```atscript
   @meta.label 'Best before'
   bestBefore?: string.date
   ```

   and start again. The type, the column in the database, the API, the table and the form have it.

![A new order: the server says that there is not enough in stock](docs/new-order.png)

![The sales of a year, in tiles, charts and groups](docs/sales.png)

## Where to look

Every page of the application names the files it is made of. The whole server is about 20 small files:

| To see | Read |
| --- | --- |
| a table in the smallest form | [`categories.controller.ts`](server/catalog/categories.controller.ts) |
| buttons that run methods, one with a form | [`products.controller.ts`](server/catalog/products.controller.ts) |
| who may see and do what | [`roles.ts`](server/accounts/roles.ts) |
| a table over several others | [`orders.as`](models/orders.as), [`order-lines.controller.ts`](server/orders/order-lines.controller.ts) |
| tiles, charts, and groups with totals | [`Sales.vue`](web/src/pages/Sales.vue), and `@db.column.dimension` and `.measure` in [`orders.as`](models/orders.as) |
| your own code with the database, in a transaction | [`orders.ts`](server/orders/orders.ts) |
| forms in several steps, and an approval by email | [`new-order.workflow.ts`](server/orders/new-order.workflow.ts), [`new-order.as`](models/new-order.as) |
| signing in, forgotten passwords, invitations | [`sign-in.workflow.ts`](server/accounts/sign-in.workflow.ts), [`accounts.ts`](server/accounts/accounts.ts) |
| how it is put together | [`server.ts`](server/server.ts) |
| tests | [`roles.spec.ts`](test/roles.spec.ts), [`orders.spec.ts`](test/orders.spec.ts) |
| the web page: one component for all tables, one for all forms | [`TablePage.vue`](web/src/components/TablePage.vue), [`RecordPage.vue`](web/src/components/RecordPage.vue) |

The API describes itself at `/api-docs/` once you are signed in.

```
models/    the models: start here
server/    the server (Moost)
web/       the web page (Vue)
test/      tests
```

## Work on it

| | |
| --- | --- |
| `npm run dev` | the application at port 8080, which shows changes at once |
| `npm run check` | checks the types |
| `npm test` | the tests, in a database of their own |
| `npm run build` | builds it into `dist/` |
| `npm start` | runs what was built |

To use PostgreSQL, set `DATABASE_URL=postgresql://…`. For MySQL and MongoDB see [the database docs](https://db.atscript.dev): only [`db.ts`](server/db.ts) changes.

## Before you make a real application of it

This is a demo. Three things in it must not go online:

- [`outbox.ts`](server/web/outbox.ts) shows all emails, with their links, to everyone. Send them instead.
- The secret in [`accounts.ts`](server/accounts/accounts.ts) is public. Set `SECRET`, and `HTTPS=true`, so that cookies are only sent over HTTPS.
- [`demo-data.ts`](server/demo-data.ts) makes users with a known password. Delete it.

## License

MIT
