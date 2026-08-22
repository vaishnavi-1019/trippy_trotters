# GlobeTrotter AI Express API

## Setup

```powershell
cd AI_chatbot/server
npm install
Copy-Item .env.example .env
# Set DATABASE_URL, JWT_SECRET, and GEMINI_API_KEY in .env
npm run migrate
npm run dev
```

The server listens on `http://localhost:4000`. It expects the existing PostgreSQL application tables (`users`, `trips`, `trip_stops`, `cities`, `activities`, `stop_activities`, `expenses`) plus the AI migration tables.

## Endpoints

All `/api` endpoints require `Authorization: Bearer <JWT>` except `/health`.

- `POST /api/ai/chat` with `{ "message": "What is my budget?", "tripId": "uuid" }`
- `GET /api/ai/conversations`
- `POST /api/ai/conversations`
- `GET /api/ai/conversations/:id/messages`
- `DELETE /api/ai/conversations/:id`
- `POST /api/ai/clear`
- `GET /api/trips/:tripId/budget`
- `GET /api/maps/route?origin=Paris&destination=Rome`
- `GET /api/weather?latitude=27.72&longitude=75.86&startDate=2026-09-10&endDate=2026-09-12`

Gemini, Maps, and weather keys remain server-side. Gemini is used for personalized suggestions; final budgets are calculated from PostgreSQL expenses.

## Frontend

Install the client dependencies from `AI_chatbot/client`, set `VITE_API_URL`, store the app JWT in `localStorage` under `token`, and render `Chatbot` with the selected `tripId`:

```jsx
import { Chatbot } from './components/ai/Chatbot.jsx';
<Chatbot tripId={selectedTripId} />
```
