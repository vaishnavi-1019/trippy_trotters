# GlobeTrotter AI Chatbot

A focused React chatbot frontend with an Express, PostgreSQL, and Gemini backend.

## Start the frontend

```powershell
cd AI_chatbot\client
npm install
npm run dev
```

Open `http://localhost:5173`.

## Start the backend

Open a second terminal:

```powershell
cd AI_chatbot\server
npm install
Copy-Item .env.example .env
```

Edit `.env` and set the real PostgreSQL password, `DATABASE_URL`, `JWT_SECRET`, and `GEMINI_API_KEY`. Then run:

```powershell
npm run migrate
npm run dev
```

The API runs at `http://localhost:4000`.

The chatbot supports Gemini travel questions, trip-aware context, persistent conversations, budget calculation, Google Maps routes, weather, JWT authorization, rate limiting, Markdown responses, quick actions, and responsive mobile layout.
