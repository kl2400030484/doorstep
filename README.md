# Doorstep: a neighbourhood help board (MERN)

**Problem:** People in a community often need small favours (groceries, a ladder, tutoring) and others are happy to help, but there is no lightweight place to match them. Doorstep is a simple board where neighbours post requests or offers, others respond, and posts move from open to done.

## Features / workflows
1. Post a request or offer (type, category, title, details, neighbourhood, name, contact).
2. Browse the board with search, type, category and status filters, plus pagination.
3. Click **I can help** / **I need this** to register interest (counter).
4. Update a post's status (Open, In progress, Done) or delete it.

## Structure
```
server/  src/{app.js, server.js, models/Post.js, routes/posts.js, middleware/error.js}, tests/
client/  src/{App.jsx, api.js, components/{PostForm,PostCard}.jsx, styles.css}
```

## Run it
```bash
# Terminal 1 (needs MongoDB running locally, or set MONGO_URI to an Atlas URI)
cd server && cp .env.example .env && npm install && npm run dev
# Terminal 2
cd client && npm install && npm run dev      # http://localhost:5173
# Tests (uses in-memory MongoDB, no local DB needed)
cd server && npm test
```

## API
| Method | Route | Purpose |
|---|---|---|
| GET | /api/posts?type&category&status&q&page&limit | List, filter, search, paginate |
| GET | /api/posts/:id | One post |
| POST | /api/posts | Create (validated) |
| PUT | /api/posts/:id | Edit |
| PATCH | /api/posts/:id/status | Set open / in_progress / done |
| POST | /api/posts/:id/help | Increment helper counter |
| DELETE | /api/posts/:id | Delete |

Errors return `{ error, details? }` with 400 (validation / bad id / bad JSON), 404, or 500.

## Validation and error handling
Mongoose schema validators (lengths, enums, email-or-phone regex) produce field-level messages, which the form shows inline. A central error middleware maps validation, cast (bad id), JSON-parse and unexpected errors to clean responses. The client shows a retry banner when the API is unreachable. Search input is regex-escaped.

## Tests
`server/tests/posts.test.js` (Jest + Supertest + mongodb-memory-server) covers create, validation failures, filter/search, status update, helper counter, bad id, 404 and delete.

## Known limitations
- No authentication: anyone can change or delete any post (a real version would add login and owner-only edit/delete).
- The helper counter is not deduplicated per person.
- Contact details are public on each post.
- Search uses regex, not full text; fine for small data, not for large collections.
- No client-side automated tests; the UI was checked manually.
- No rate limiting.

## Code0 development log
> Fill this in from your own VS Code sessions. Do not copy it unchanged. Template with suggested activities:

## AI-Assisted Development Activity Log

| # | Activity | What I Asked (Code) | How It Helped | What I Verified Myself | Outcome |
|---|---|---|---|---|---|
| 1 | Understanding / Planning | "Analyze the `doorstep` workspace structure and map how the Vite React client communicates with the Express backend." | Indexed both `client/` and `server/` folders, mapped the API endpoints in `src/api.js` to `server/src/routes/posts.js`, and outlined the complete data flow before making changes. | Checked `package.json` scripts, `.env.example` variables, and folder paths across `client/` and `server/` to confirm ports and dependencies matched. | Clear architecture plan with zero guesswork before coding. |
| 2 | API Creation (`routes/posts.js`) | "Create RESTful CRUD endpoints in `server/src/routes/posts.js` for creating, listing, updating, and deleting posts with proper HTTP status codes." | Generated `GET`, `POST`, `PUT`, and `DELETE` route handlers wired to the `Post` model and forwarded asynchronous errors to `next(err)`. | Tested each endpoint locally using Postman/cURL and confirmed JSON payloads and status codes (`200`, `201`, `400`, `404`) worked as expected. | Fully functional `/api/posts` REST API integrated with `app.js`. |
| 3 | Database Integration (`Post` Model, Validators) | "Design the Mongoose schema and field validators in `server/src/models/Post.js` to enforce required fields and clean input data." | Built the `Post` schema with `required` constraints, string trimming, length limits, and automatic `timestamps`. | Sent invalid and empty payloads to `POST /api/posts` and inspected the MongoDB collection to verify rejected requests and saved documents. | Consistent data validation enforced at the database layer. |
| 4 | Debugging (CORS / Proxy Issues) | "Why are requests from `PostForm.jsx` failing with CORS/network errors when calling `/api/posts` in development?" | Traced the mismatch between Vite's development server port and the Express port, then suggested configuring `server.proxy` in `client/vite.config.js` alongside CORS middleware in `app.js`. | Restarted both servers, submitted a new post through `PostForm.jsx`, and confirmed `201 Created` in the browser Network tab. | Seamless frontend-to-backend communication with no CORS errors. |
| 5 | Testing / Refactoring (Error Middleware) | "Extract repetitive `try/catch` error responses into `server/src/middleware/error.js` and verify with `server/tests/posts.test.js`." | Centralized validation, cast, and server error formatting into `error.js` and updated integration tests in `posts.test.js` to cover error cases. | Ran `npm test` inside `server/` and reviewed stack traces and HTTP responses for malformed IDs and missing fields. | Cleaner route handlers and all automated tests passing. |
<img width="1587" height="1047" alt="image" src="https://github.com/user-attachments/assets/cd045d19-9b6d-4a1d-9aaa-c6a9a44a647e" />
