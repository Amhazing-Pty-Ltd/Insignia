// Insignia Worker: static assets serve the PWA; this handles /api/* only
// (run_worker_first in wrangler.jsonc). Nothing here yet needs a database:
// game progress lives on the device (TinyBase in IndexedDB). Auth, sync and
// D1 arrive when there is something to sync.
import { Hono } from 'hono'

type Env = { ASSETS: Fetcher; APP_ENV: string }

const app = new Hono<{ Bindings: Env }>()

// Uptime target for the dash.amhazing.com monitor.
app.get('/api/health', (c) => c.json({ ok: true, app: 'insignia', env: c.env.APP_ENV }))

app.all('/api/*', (c) => c.json({ error: 'Not found' }, 404))

export default app
