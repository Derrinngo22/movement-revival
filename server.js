/**
 * Production server: serves the exported web app (dist/client) and the API routes (dist/server).
 * Build first with `npm run build`, then `npm run serve`.
 *
 * Env: PORT (default 3000), HOST (default 127.0.0.1: put Caddy/HTTPS in front),
 *      DB_PATH (SQLite file), ADMIN_PASSWORD (enables add/edit).
 */
const path = require('node:path');
const express = require('express');
const { createRequestHandler } = require('expo-server/adapter/express');

const CLIENT_DIR = path.join(__dirname, 'dist', 'client');
const SERVER_DIR = path.join(__dirname, 'dist', 'server');
const PORT = Number(process.env.PORT ?? 3000);
const HOST = process.env.HOST ?? '127.0.0.1';

const app = express();
app.disable('x-powered-by');

// Static assets. Hashed bundles under /_expo can be cached for a long time.
app.use('/_expo', express.static(path.join(CLIENT_DIR, '_expo'), { maxAge: '1y', immutable: true }));
app.use(express.static(CLIENT_DIR, { maxAge: '1h', index: false }));

// Everything else: pages (server-rendered) and /api routes.
app.use(createRequestHandler({ build: SERVER_DIR }));

app.listen(PORT, HOST, () => {
  console.log(`Movement Revival listening on http://${HOST}:${PORT}`);
  if (!process.env.ADMIN_PASSWORD) console.warn('ADMIN_PASSWORD is not set: adding/editing injuries is disabled.');
});
