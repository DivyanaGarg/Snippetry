# Snippetry

Save the terminal commands you keep forgetting, and find them again by searching.

**Live demo:** _add your Vercel link here_

## Features

- Save commands with a title, language/tool, notes and tags
- Instant search across titles, commands, notes and tags
- Star the ones you use most (starred snippets float to the top)
- Filter by language or tool, one-click copy
- Each visitor gets their own private list (no sign-up needed)

## Tech stack

React (Vite) · Node.js · Express · MongoDB Atlas (Mongoose)
Hosted on Vercel (frontend) and Render (backend)

## Run locally

You need Node.js 18+ and a free MongoDB Atlas connection string.

```bash
# 1. API
cd server
cp .env.example .env      # then edit .env and paste your MONGO_URI
npm install
npm run dev               # http://localhost:5000

# 2. Frontend (new terminal)
cd client
npm install
npm run dev               # http://localhost:5173
```

## API

All routes need an `x-owner-id` header (the frontend sets this automatically).

| Method | Route | Purpose |
|---|---|---|
| GET | `/api/snippets` | List your snippets |
| POST | `/api/snippets` | Create a snippet |
| PUT | `/api/snippets/:id` | Edit a snippet |
| PATCH | `/api/snippets/:id/star` | Star or unstar |
| DELETE | `/api/snippets/:id` | Delete |
| GET | `/api/health` | Health check |

## Notes

The free Render server sleeps when idle, so the first load after a quiet period can take up to a minute.

## License

MIT
