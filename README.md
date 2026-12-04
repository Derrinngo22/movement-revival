# Movement Revival

An injury library for athletes: tap a body part to see its injuries, plus symptoms, rehab and prevention.
See [PLAN.md](PLAN.md) for the roadmap.

Built with Expo (React Native + Expo Router). The API routes (`src/app/api/*+api.ts`) use SQLite through Node's built-in `node:sqlite`.

## Run it

```bash
npm install
npm run web        # web app + API at http://localhost:8081
npm start          # scan the QR code with Expo Go on your phone
```

On a phone, the app needs to know where the API is. Create `.env.local` with your computer's LAN IP:

```
EXPO_PUBLIC_API_URL=http://192.168.x.x:8081
```

The database is created on first request at `data/movement-revival.db` (override with `DB_PATH`).
Body regions are seeded from `src/data/body-parts.ts`, and 5 starter injuries from `src/data/seed-injuries.ts` (only when the table is empty).

## API

- `GET /api/injuries?q=&bodyPart=`: injury summaries, A–Z
- `GET /api/injuries/:slug`: one injury

## Troubleshooting

If a change doesn't show up in the browser, restart the dev server with a cleared cache:

```bash
npx expo start --web --clear
```

## Checks

```bash
npm run typecheck
npm run lint
```

## Layout

- `src/app/`: screens (Expo Router) and API routes (`api/`)
- `src/server/`: server-only code (database)
- `src/data/`: static data (body regions, body map shapes, starter injuries)
- `src/lib/`: shared types and API helpers
