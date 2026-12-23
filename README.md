# Movement Revival

Friends log their injuries and check in on each other, with an injury library (body map, rehab, red flags) as a reference.

An injury library for athletes: tap a body part to see its injuries, plus symptoms, rehab and prevention.
See [PLAN.md](PLAN.md) for the roadmap.

Built with Expo (React Native + Expo Router). The API routes (`src/app/api/*+api.ts`) use SQLite through Node's built-in `node:sqlite`.

## Run it

```bash
npm install
npm run web        # web app + API at http://localhost:8081
npm start          # scan the QR code with Expo Go on your phone
```

Settings go in `.env.local` (copy `.env.example`). Restart the server after changing it.

- `ADMIN_PASSWORD`: unlocks **Injuries → + Add** and **Edit this injury**.
- `EXPO_PUBLIC_API_URL`: only for phones, set to your computer's LAN IP, e.g. `http://192.168.x.x:8081`.

The database is created on first request at `data/movement-revival.db` (override with `DB_PATH`).
Body regions are seeded from `src/data/body-parts.ts`, and 5 starter injuries from `src/data/seed-injuries.ts` (only when the table is empty).

## API

- `GET /api/injuries?q=&bodyPart=`: injury summaries, A–Z
- `GET /api/injuries/:slug`: one injury
- `POST /api/injuries` (admin): create an injury
- `PUT /api/injuries/:slug` (admin): update an injury (its URL stays the same if renamed)

Admin routes need the `x-admin-password` header.

## Deploying

See [deploy/DEPLOY.md](deploy/DEPLOY.md) to put it on an Oracle Cloud VM and build the Android APK. Once set up, every push to `claude/v2-plan` deploys automatically through GitHub Actions, and a failed build rolls back.

Production build locally: `npm run build`, then `npm run serve` (http://127.0.0.1:3000).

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
