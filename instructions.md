# DCIT323 Lab 5: Building an API with Node.js

| | |
| --- | --- |
| Due | Released Wednesday · Due Monday 11:59pm, Resubmission · Tuesday 00:59am |
| Late | Tuesday 4:59am, 20% Penalty |
| Work | Individual |

## Overview

In Lab 5 you turn the Lab 4 expense tracker into a web API. You build it twice: first by hand with `node:http`, then again with Express. Then you add a second resource, budgets, and write automated tests that send real requests.

This is the last backend lab. In Week 10 your React app will call an API like this one, so the routes, status codes and CORS settings you write here are the ones you will use then.

By the end of this lab you can:

- explain a request and a response: method, path, query string, headers, body and status code
- build an API with `node:http`: `createServer`, `req`, `res`, routing on the method and the path
- read a JSON request body, validate every field, and answer 400 with a message that says what is wrong
- choose the right status code: 200, 201, 204, 400, 404, 405 and 500
- keep data between restarts in a JSON file
- allow a browser app on another origin with CORS, and answer the OPTIONS preflight
- rebuild the same API with Express 5: `express.json()`, routers, route parameters, middleware and an error handler
- keep the rules in pure functions and the HTTP code thin, so both servers share them
- test an API with `fetch` and `node --test`, starting and stopping the server from the test
- (bonus) store the data in MongoDB with Mongoose

| Part | Task | Branch |
| --- | --- | --- |
| Setup | Create the project with npm, Express and TypeScript | `main` |
| 1 | The Expense API with `node:http` | `part1-http` |
| 2 | The same API with Express | `part2-express` |
| 3 | A second resource: budgets | `part3-budgets` |
| 4 | Your own API tests | `part4-tests` |
| Bonus | MongoDB with Mongoose | `bonus-mongo` |
| Reflection and Git | A handwritten reflection, branches and pull requests | Paper and Git |

### Read and watch as you reach each topic

| Before | Read | Watch |
| --- | --- | --- |
| Part 1 | [An overview of HTTP (MDN)](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Overview), [HTTP response status codes (MDN)](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status) | [HTTP Crash Course & Exploration](https://www.youtube.com/watch?v=iYM2zFP3Zn0) (Traversy Media) |
| Part 1 | [Anatomy of an HTTP transaction (Node.js)](https://nodejs.org/en/learn/http/anatomy-of-an-http-transaction) | [Vanilla Node.js REST API, no framework](https://www.youtube.com/watch?v=_1xa8Bsho6A) (Traversy Media) and the HTTP part of the [Node.js Crash Course](https://www.youtube.com/watch?v=32M1al-Y6Ag) (Traversy Media) |
| Part 1 | [Cross-Origin Resource Sharing (MDN)](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CORS) | [CORS in 100 Seconds](https://www.youtube.com/watch?v=4KHiSt0oLJ0) (Fireship) |
| Part 2 | [Express: Routing](https://expressjs.com/en/guide/routing.html), [Using middleware](https://expressjs.com/en/guide/using-middleware.html), [Error handling](https://expressjs.com/en/guide/error-handling.html) | [RESTful APIs in 100 Seconds, then build one with Express](https://www.youtube.com/watch?v=-MTSQjw5DrM) (Fireship) and [Express Crash Course](https://www.youtube.com/watch?v=CnH3kAXSrmU) (Traversy Media) |
| Part 4 | [Test runner (Node.js docs)](https://nodejs.org/api/test.html) | |
| Bonus | [Mongoose: Getting started](https://mongoosejs.com/docs/index.html) | [MongoDB in 100 Seconds](https://www.youtube.com/watch?v=-bt_y4Loofg) (Fireship) and [Mongoose Crash Course](https://www.youtube.com/watch?v=DZBGEVgL2eE) (Web Dev Simplified) |

Some videos use older Express versions or `require` instead of `import`. The ideas are the same; where the code differs, follow this document and the lecture.

## What you are given

Accept the Lab 5 assignment on LabClassroom. It creates a repository for you that already contains these starter files.

| File | What it is | Do you edit it? |
| --- | --- | --- |
| `src/types.ts` | Every type for this lab, including the new `Result`, `Budget`, `BudgetStatus` and `AppOptions` | No |
| `src/logic.ts` | The Lab 4 pure functions, working: `addExpense`, `removeExpense`, `filterByMonth`, `summarize` and the rest | No |
| `src/store.ts` | Saving and loading expenses, working. Three budget stubs at the bottom. | Yes: Part 3 only |
| `src/validate.ts` | The exact error messages, and stubs for checking request bodies and filters | Yes: Parts 1 and 3 |
| `src/expenses.ts` | Stubs for finding, updating and filtering expenses | Yes: Part 1 |
| `src/http.ts` | Stubs for `sendJson`, `readBody` and `addCors` | Yes: Part 1 |
| `src/http-server.ts` | One stub: the `node:http` API | Yes: Part 1 |
| `src/express-app.ts`, `src/middleware.ts`, `src/routes/expenses.ts` | Stubs for the Express API | Yes: Part 2 |
| `src/budgets.ts`, `src/routes/budgets.ts` | Stubs for budgets | Yes: Part 3 |
| `README.md` | The headings you fill in | Yes |
| `instructions.md` | This file | No |

`logic.ts` and `store.ts` are a working version of Lab 4, so everyone starts from the same place. Read them before you start: you will call them from every route.

There is no `package.json`, `tsconfig.json` or `.gitignore` yet. You create them in Setup.

## Rules for every part

- This is individual work. You may use an AI tool to help you understand the assignment or a concept, for example to explain an error message or a page of the Express docs. You must write your own code and your own written answers, and you must be able to explain every line you submit.
- The only packages your code may use are `express` and `cors` (and `mongoose` for the bonus). Do not install body parsers, validators, routers or test libraries: Node and Express already do what you need.
- Keep the names. Do not rename the files, functions, types, exports, routes or messages given in this document: your work is marked against these exact names, status codes and messages.
- Write everything in TypeScript in `src/`. No `any`, `@ts-ignore`, `@ts-expect-error` or `@ts-nocheck`.
- Keep the rules out of the servers. Checking input, finding, filtering and totalling belong in pure functions (`validate.ts`, `expenses.ts`, `budgets.ts`, `logic.ts`) that both servers call. Route code reads the request, calls a function and sends the result.
- Use one branch per part: `part1-http`, `part2-express`, `part3-budgets`, `part4-tests`, and `bonus-mongo` if you do the bonus. Create each branch from `main` after the previous part has been merged. Apart from the Setup commit, do not commit straight to `main`.
- Work through the parts in order. When you finish a part, or move on to the next one, open a pull request for its branch on GitHub and merge it into `main` there.
- Commit regularly, at least four times per part, with messages that say what changed, for example `Answer 405 for unknown methods on /expenses`.
- Do not change `tsconfig.json` after Setup: it must keep exactly the options below.
- Push every branch. Your last push before the deadline is marked. Your branches, pull requests and commit history are part of your submission.

## Setup (do this first)

You need Node.js 22.18 or newer. Check with `node -v`. Do every step from the root of your repository, on `main`.

1. **Ignore what should never be committed.** Create `.gitignore` with these lines:

   ```
   node_modules/
   data/
   .env
   .DS_Store
   *.log
   ```

   `data/` is where the API saves your expenses and budgets. `.env` will hold your MongoDB password if you do the bonus.

2. **Create the project.** Run `npm init -y`, then `npm pkg set type=module`.

3. **Install the packages,** at these major versions:

   ```
   npm install express@5 cors@2
   npm install -D typescript@7 @types/node@26 @types/express@5 @types/cors@2
   ```

   Express and cors are dependencies: the running server needs them. The `@types` packages only describe them to TypeScript, so they are dev dependencies.

4. **Add the scripts.** Run:

   ```
   npm pkg set scripts.start="node src/index.ts"
   npm pkg set scripts.dev="node --watch src/index.ts"
   npm pkg set scripts.start:http="node src/index-http.ts"
   npm pkg set scripts.dev:http="node --watch src/index-http.ts"
   npm pkg set scripts.typecheck="tsc --noEmit"
   npm pkg set scripts.test="node --test"
   ```

   | Command | What it does |
   | --- | --- |
   | `npm run dev:http` | Runs the `node:http` API from Part 1, restarting on every save |
   | `npm run dev` | Runs the Express API from Parts 2 and 3, restarting on every save |
   | `npm start`, `npm run start:http` | The same, without restarting |
   | `npm run typecheck` | Checks your types in strict mode |
   | `npm test` | Runs every `*.test.ts` file |

   Both servers listen on `process.env.PORT`, or 3000. Run one at a time, or give one another port.

5. **Create `tsconfig.json`** at the root with exactly this content (the same as Lab 4):

   ```json
   {
     "compilerOptions": {
       "target": "esnext",
       "module": "nodenext",
       "noEmit": true,
       "allowImportingTsExtensions": true,
       "verbatimModuleSyntax": true,
       "erasableSyntaxOnly": true,
       "strict": true,
       "types": ["node"]
     },
     "include": ["src"]
   }
   ```

6. **Check it works.** Run `npm run typecheck`. It must report no errors: the stubs are already typed.

7. **Commit on `main`.** `git status` must not list `node_modules/`. Commit `.gitignore`, `package.json`, `package-lock.json` and `tsconfig.json` with the message `Set up npm, Express and TypeScript`, and push.

## The API

Both servers answer exactly the same requests in exactly the same way. This section is the contract: the routes, the status codes and the messages. Parts 1 and 2 both build it; Part 3 adds `/budgets` to the Express one.

An expense is the Lab 4 `Expense`: `{ "id": 1, "amount": 25, "category": "food", "note": "Waakye", "date": "2026-12-02" }`.

### Routes

| Method and path | Success | Failures |
| --- | --- | --- |
| `GET /health` | 200 `{ "ok": true }` | |
| `GET /expenses` | 200, the array of expenses | 400 for a bad filter |
| `GET /expenses?category=food&month=2026-12` | 200, only the expenses that match every filter given. Either filter may be left out. | 400 `MESSAGES.category` or `MESSAGES.month` |
| `GET /expenses/:id` | 200, that expense | 404 `Expense not found` |
| `POST /expenses` | **201**, the new expense, after saving it | 400 (see Validation) |
| `PATCH /expenses/:id` | 200, the updated expense, after saving it | 404 `Expense not found` first, then 400 (see Validation) |
| `DELETE /expenses/:id` | **204** with no body, after saving | 404 `Expense not found` |
| `GET /summary` | 200, `summarize` of every expense | |
| `GET /summary?month=2026-12` | 200, `summarize` of that month | 400 `MESSAGES.month` |
| Any other method on one of these paths, such as `PUT /expenses` | | 405 `Method not allowed` |
| Any other path, such as `/`, `/nope` or `/expenses/1/extra` | | 404 `Route not found` |
| Any method, any path: `OPTIONS` | 204 with the CORS headers (the preflight) | |
| Anything that throws unexpectedly | | 500 `Something went wrong` |

Every error is JSON in the shape `{ "error": "<message>" }`, for example `{ "error": "Expense not found" }`. Every body you send is JSON with the header `Content-Type: application/json; charset=utf-8`, except 204, which has no body.

The id in `/expenses/:id` comes from the URL as text. Only digits match an expense: `/expenses/abc` and `/expenses/2.0` give 404 `Expense not found`.

### Validation

Never trust a request body. `MESSAGES` in `validate.ts` holds every message; send them exactly.

| Problem | Message |
| --- | --- |
| The body is not valid JSON, or is empty | `Body must be valid JSON` |
| The body is valid JSON but not an object (for example an array) | `MESSAGES.notObject` |
| `amount` is missing, not a number, 0 or less, or has more than 2 decimal places | `MESSAGES.amount` |
| `category` is missing or not one of the five | `MESSAGES.category` |
| `note` is given but is not a string, or is longer than 100 characters after trimming | `MESSAGES.note` |
| `date` is given but is not a real `YYYY-MM-DD` date | `MESSAGES.date` |
| A PATCH body has none of `amount`, `category`, `note` or `date` | `MESSAGES.emptyPatch` |

For POST, check the fields in the order of the table and send the first problem. `note` defaults to `""` and is trimmed; `date` defaults to today. Other fields in the body, `id` included, are ignored: the server chooses the id with `addExpense`. Nothing is saved when the answer is 400.

For PATCH, check only the fields the body contains, the same way. `id` can never change.

### CORS

The React app in Week 10 runs on `http://localhost:5173`, a different origin from the API. Every response carries these headers:

| Header | Value |
| --- | --- |
| `Access-Control-Allow-Origin` | `http://localhost:5173` (the `ALLOWED_ORIGIN` in `http.ts`), never `*` |
| `Access-Control-Allow-Methods` | `GET, POST, PUT, PATCH, DELETE` |
| `Access-Control-Allow-Headers` | `Content-Type` |

Before a POST, PUT or PATCH with JSON, a browser first sends an `OPTIONS` request, the preflight. Answer every `OPTIONS` request with 204 and the headers above, before any routing.

### Saving

Expenses are saved with `saveExpenses` and loaded with `loadExpenses` from `store.ts`, in the file `options.expensesFile`, or `dataFile()` when it is not given. After every POST, PATCH and DELETE, the file must hold the new list. The simplest correct way is to load at the start of each request that needs the data and save after each change. If the file does not exist yet, the API starts with no expenses.

### Trying it by hand

Start a server, then send requests from a second terminal. In Windows PowerShell, type `curl.exe`, not `curl`.

```
curl -i http://localhost:3000/expenses
curl -i -X POST http://localhost:3000/expenses -H "Content-Type: application/json" -d '{"amount": 25, "category": "food", "note": "Waakye"}'
curl -i -X PATCH http://localhost:3000/expenses/1 -H "Content-Type: application/json" -d '{"amount": 30}'
curl -i -X DELETE http://localhost:3000/expenses/1
curl -i "http://localhost:3000/summary?month=2026-12"
```

In PowerShell, quoting JSON is awkward. Put the body in a file and send it with `curl.exe ... -d "@body.json"`, or use the Thunder Client extension in VS Code.

## Part 1: The Expense API with node:http

Work on the `part1-http` branch. No Express in this part.

### Pure functions first

Write these, and try them with a scratch file before you touch HTTP. Delete the scratch file before you merge.

| Function | File | Behaviour |
| --- | --- | --- |
| `isMoney(value)` | `validate.ts` | A number (not a string) above 0 with at most 2 decimal places. `12.35` is fine, `1.234` is not. Watch out: `12.35 * 100` is not exactly `1235` in JavaScript. |
| `isRealDate(value)` | `validate.ts` | A `"YYYY-MM-DD"` string that is a real date. `"2026-02-30"` is not; `"2028-02-29"` is. |
| `isMonth(value)` | `validate.ts` | A `"YYYY-MM"` string with a month from 01 to 12 |
| `validateDraft(body, today)` | `validate.ts` | Checks a POST body by the Validation table. `{ ok: true, value: draft }` or `{ ok: false, error: message }`. |
| `validatePatch(body)` | `validate.ts` | Checks a PATCH body. The `value` holds only the fields that were given. |
| `findExpense(expenses, idText)` | `expenses.ts` | The expense for an id written as digits, or `undefined` |
| `updateExpense(expenses, id, patch)` | `expenses.ts` | A new array with the patch applied; the id never changes |
| `filterExpenses(expenses, filters)` | `expenses.ts` | Only the expenses that match every filter given |

### The server

| Function | File | Behaviour |
| --- | --- | --- |
| `sendJson(res, status, data)` | `http.ts` | Sets the status and the JSON header with `res.writeHead`, then `res.end(JSON.stringify(data))` |
| `readBody(req)` | `http.ts` | Collects the body with `for await (const chunk of req)`, then parses it. Throws on broken or empty JSON. |
| `addCors(res)` | `http.ts` | Sets the three CORS headers with `res.setHeader` |
| `createHttpApp(options)` | `http-server.ts` | Returns `createServer(...)` answering the whole contract. Does not call `listen()`. |

Then create `src/index-http.ts`, which calls `createHttpApp()` and listens on `process.env.PORT` or 3000, logging the address. `npm run dev:http` runs it.

How to structure `createHttpApp`, as in the lecture:

- The request handler is `async`, because it awaits the body and the file. Put all the routing in one `async function handle(req, res, file)` and call it inside `try`/`catch` in the handler. In the `catch`, answer 400 `Body must be valid JSON` if the error came from `readBody`, and otherwise log the error with `console.error` and answer 500. Never send the error itself to the client.
- First call `addCors(res)`, and answer `OPTIONS` with 204.
- Parse the URL with `new URL(req.url ?? "/", "http://localhost")`. Split `url.pathname` into its parts with `.split("/").filter(Boolean)`. Read filters with `url.searchParams.get(...)`, which gives `null` when they are missing.
- Match the path first, then the method, so a known path with the wrong method gives 405 and an unknown path gives 404.
- Every branch must end in exactly one response. A branch that never calls `res.end` (through `sendJson`) leaves the request hanging.
- To send 204, use `res.writeHead(204)` and `res.end()` with no body.

**Done when** every row of the contract works with `curl` on the `node:http` server, the server keeps running after broken JSON and after a 500, the data survives a restart, and `npm run typecheck` reports no errors.

When you finish, open a pull request for `part1-http` and merge it into `main`.

## Part 2: The same API with Express

Work on the `part2-express` branch. Build the same contract again with Express 5. Do not change `http-server.ts`, and do not import it: the two servers share only the pure functions, `store.ts` and `ALLOWED_ORIGIN`.

| File | What you write |
| --- | --- |
| `middleware.ts` | `logRequests`, `methodNotAllowed`, `notFound` and `handleErrors`, as described in the file |
| `routes/expenses.ts` | `expensesRouter(file)`: an Express `Router` that answers `/` and `/:id` |
| `express-app.ts` | `createExpressApp(options)`: builds and returns the app. Does not call `listen()`. |
| `index.ts` | Create it: calls `createExpressApp()` and listens on `process.env.PORT` or 3000. `npm run dev` runs it. |

Build the app in this order, because Express runs middleware and routes in the order you add them:

1. `cors({ origin: ALLOWED_ORIGIN })` from the cors package. It sets the CORS headers and answers the OPTIONS preflight with 204, replacing `addCors`.
2. Your `logRequests` middleware. It logs each request when its response finishes, such as `GET /expenses?month=2026-12 200 4ms`.
3. `express.json()`, which parses JSON bodies into `req.body`. It does not validate them: call `validateDraft` and `validatePatch` exactly as in Part 1.
4. The `/health` and `/summary` routes.
5. `app.use("/expenses", expensesRouter(file))`.
6. `notFound`, for anything no route answered.
7. `handleErrors`, last. An error handler takes four arguments. When `express.json()` meets broken JSON, it passes an error whose `type` is `"entity.parse.failed"` to this handler: answer 400 `Body must be valid JSON`. Everything else is a 500.

Inside the router, use `router.route("/:id").get(...).patch(...).delete(...).all(methodNotAllowed)`, so every path answers 405 for the methods it does not support. Read the id from `req.params.id` and the filters from `req.query`. Both are text, or missing, exactly like in Part 1. Send responses with `res.status(...).json(...)` and `res.sendStatus(204)`. Handlers can be `async`: in Express 5, an error thrown in an async handler goes to your error handler.

**Done when** the Express server passes every row of the contract exactly as the `node:http` server does: the same status codes, the same bodies, the same headers. Compare the two with the same `curl` commands. Express code should be clearly shorter than Part 1.

When you finish, open a pull request for `part2-express` and merge it into `main`.

## Part 3: A second resource: budgets

Work on the `part3-budgets` branch, in the Express app only. A budget is a monthly spending limit for one category: `{ "category": "food", "limit": 300 }`. There is at most one budget per category, and they are saved in `options.budgetsFile`, or `budgetsFile()` when it is not given.

### Functions

| Function | File | Behaviour |
| --- | --- | --- |
| `isBudget(value)` | `store.ts` | Type guard for `unknown`: a valid `category` and a `limit` above 0 |
| `loadBudgets(file?)` | `store.ts` | The valid budgets, or `[]` when the file is missing, broken or not an array |
| `saveBudgets(budgets, file?)` | `store.ts` | Saves them as JSON indented by 2 spaces |
| `validateLimit(body)` | `validate.ts` | `{ "limit": <money> }`, checked with `isMoney`. `MESSAGES.notObject` or `MESSAGES.limit`. |
| `parseCategory(value)` | `validate.ts` | A category from the path, or `MESSAGES.category` |
| `upsertBudget(budgets, budget)` | `budgets.ts` | Adds the budget, or replaces the one for the same category. Sorted in the order of `CATEGORIES`. |
| `removeBudget(budgets, category)` | `budgets.ts` | Without that category's budget |
| `budgetStatus(expenses, budgets, month)` | `budgets.ts` | One `BudgetStatus` per budget, in the order of `CATEGORIES`. `spent` is that category's total in that month; `remaining` is `limit - spent`, rounded to 2 decimal places, and can be negative; `overBudget` is `spent > limit`. |

Read `logic.ts` first: `totalByCategory` and `filterByMonth` do most of `budgetStatus` for you.

### Routes

Write `budgetsRouter(expensesFile, budgetsFile)` in `routes/budgets.ts` and mount it at `/budgets`.

| Method and path | Success | Failures |
| --- | --- | --- |
| `GET /budgets` | 200, the array of budgets | |
| `GET /budgets/status?month=2026-12` | 200, `budgetStatus` for that month. Without `?month=`, the current month. | 400 `MESSAGES.month` |
| `GET /budgets/:category` | 200, that budget | 404 `Budget not found` |
| `PUT /budgets/:category` | 200, the budget, after saving. Creates it, or replaces the limit if it exists. | 400 `MESSAGES.category` for the path, then 400 for the body |
| `DELETE /budgets/:category` | 204, after saving | 404 `Budget not found` |
| Other methods on these paths | | 405 `Method not allowed` |

PUT replaces the whole resource at a path you already know, which is why it is PUT and not POST. It can be sent many times with the same result.

Register `/status` before `/:category`. Express tries routes in order, and `:category` would otherwise match the word `status`.

**Done when** every budget route works with `curl`, `/budgets/status` gives the right numbers for a month with and without spending, and `npm run typecheck` reports no errors.

When you finish, open a pull request for `part3-budgets` and merge it into `main`.

## Part 4: Your own API tests

Work on the `part4-tests` branch. Create `src/api.test.ts` that tests the Express app with `fetch` and `node:test`. `npm test` must run it and pass.

- Start the app in `before` on port 0, which lets the system pick a free port, and close it in `after`. `createExpressApp(...).listen(0)` returns a server; `server.address()` tells you the port.
- Give the app temporary files, so the tests never touch `data/`. Make a folder with `mkdtemp` from `node:fs/promises` and `tmpdir` from `node:os`, pass `{ expensesFile, budgetsFile }` inside it, and delete it with `rm` in `after`. Reset the files in `beforeEach` so each test starts from the same data.
- Write at least 12 tests. Give each a name that says what it checks.
- Test every expense route and every budget route: the success case, and at least one failure (a 400, 404 or 405) for each.
- Check the status code first, then the body. For POST, PATCH and DELETE, also read the file to check the change was saved.
- Include the CORS preflight: an `OPTIONS` request with an `Origin` header gives 204 and `Access-Control-Allow-Origin: http://localhost:5173`.

**Done when** `npm test` passes, runs at least 12 tests, and fails if you break a route on purpose (try it, then undo it).

When you finish, open a pull request for `part4-tests` and merge it into `main`.

## Bonus: MongoDB with Mongoose

Work on the `bonus-mongo` branch. This part is optional and marked by hand. It replaces the JSON file with a MongoDB database for the `/expenses` routes, while the routes and the validation stay the same.

1. Create a free cluster on [MongoDB Atlas](https://www.mongodb.com/cloud/atlas/register), a database user, and allow your IP address. Copy the connection string.
2. Run `npm install mongoose@9`. Add the script `npm pkg set scripts.start:mongo="node --env-file=.env src/index-mongo.ts"`.
3. Create `.env` with `MONGODB_URI=<your connection string>`. It is in `.gitignore`: never commit it. Commit a `.env.example` with `MONGODB_URI=` and no value.
4. In `src/mongo.ts`, define a Mongoose schema and model for an expense (`amount`, `category`, `note`, `date`), and export `createMongoApp()`: an Express app with the same middleware and the five `/expenses` routes, using `Expense.find`, `findById`, `create`, `findByIdAndUpdate` and `findByIdAndDelete`. Validate bodies with `validateDraft` and `validatePatch` before you touch the database.
5. In `src/index-mongo.ts`, exit with a clear message if `MONGODB_URI` is missing, otherwise `await mongoose.connect(...)` and listen.

MongoDB gives each document an `_id` string such as `"6755f0c2a1b2c3d4e5f60789"` instead of our numeric `id`, and that is fine for this part. An id that is not a valid ObjectId must give 404 `Expense not found`, not a 500: check it with `mongoose.isValidObjectId` first.

To be marked, add to your README a screenshot of the collection in Atlas showing at least three expenses you created through your API, and the `curl` commands and responses for one POST, one PATCH and one DELETE. Your tests from Part 4 do not need to cover MongoDB.

## Reflection

When you finish, answer the four questions below by hand, on paper: two to four sentences each, on one or two pages. Write your name, student ID and the date at the top of each page, and number the answers. Photograph or scan each page, save them in a `reflection/` folder in your repository as `page1`, `page2` (`.jpg` or `.png`), and link them from your README.

We read for honesty and specifics, not length. "I did not understand X" is a good answer.

1. Follow one `POST /expenses` request through your Express app, step by step, from the moment it arrives until the response is sent. Name every middleware and function it passes through.
2. Compare one route in your `node:http` server and the same route in Express. What did Express do for you, and what did you still have to do yourself?
3. Choose one test from Part 4 that failed while you were writing the code. What did it catch, and how did you fix it?
4. Where did you stop in this lab, and what slowed you down?

The reflection is checked against your code. Pages that are typed instead of handwritten, or that are not about your own work, get no marks.

## Submission

Push all your branches to your assignment repository before the deadline: whatever is on GitHub at the deadline is what gets marked. Work pushed up to 5 hours after the deadline is still accepted, with 20% of the marks taken off.

Your repository must contain a filled-in `README.md` (your name and student ID, what works, where you stopped, links to your reflection pages, the help and tools you used, and the plagiarism pledge) and the photos of your handwritten reflection in `reflection/`. It must not contain `node_modules/`, `data/` or `.env`.

You may be asked to explain any part of your code in a short check during the online tutorial. Your marks may be reduced if you cannot explain work you submitted.
