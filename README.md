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

| # | Activity | What I asked Code0 | How it helped | What I verified myself | Outcome |
|---|---|---|---|---|---|
| 1 | Understanding / planning | | | | |
| 2 | API creation (routes/posts.js) | | | | |
| 3 | Database integration (Post model, validators) | | | | |
| 4 | Debugging (e.g. a failing test or CORS/proxy issue) | | | | |
| 5 | Testing or refactoring (e.g. extracting error middleware) | | | | |
"# doorstep" 
<img width="1587" height="1047" alt="image" src="https://github.com/user-attachments/assets/cd045d19-9b6d-4a1d-9aaa-c6a9a44a647e" />
