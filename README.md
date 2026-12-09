# Swiss Station Timetable

Live departure and arrival boards for every public transport stop in Switzerland – trains, trams, buses, boats and cable cars.
This is the web app; data comes from [my API](https://github.com/tomihbk/cff-departure-arrival-dashboard-api) over Switzerland's Open Journey Planner (OJP 2.0).

- live stop search, departures or arrivals at any date and time
- real-time delays, platform changes, cancellations and route changes
- disruption notices and occupancy forecast (1st / 2nd class)
- station map, light and dark theme, auto-refresh for live boards
- shareable URLs: `/trips?stop=8507000&type=departure&limit=20`

Stack: React 19, Vite, Tailwind CSS 4, React Router, Leaflet, Vitest.

## Development

Requires Node.js 22+ and the API running locally (default `http://localhost:3010`).

```sh
npm install
npm run dev        # http://localhost:5173 – /api is proxied to the API
npm test
npm run build      # typecheck + production build in dist/
```

Optional `.env` (see `.env.example`):

| Variable          | Default   |                                                               |
| ----------------- | --------- | ------------------------------------------------------------- |
| `VITE_API_URL`    | `/api/v1` | API base URL baked into the build                             |
| `VITE_JAWG_TOKEN` | empty     | Jawg Maps token for nicer tiles (OpenStreetMap tiles otherwise) |
| `DEV_API_TARGET`  | `http://localhost:3010` | where the dev server proxies `/api`             |

## Deployment

The Docker image serves the build with Caddy, proxies `/api/*` to the API container and handles HTTPS.
The full stack (API + web) is defined in the API repo's `deploy/docker-compose.yml`.
GitHub Actions tests every push and, on the default branch, publishes `ghcr.io/tomihbk/cff-sbb-arrival-departure-timetable` and redeploys the `web` service over SSH (same secrets as the API repo; optional repository variable `VITE_JAWG_TOKEN`).

## Screenshots

| Home | Departure board |
| ---- | --------------- |
| ![Home](docs/home.png) | ![Bern departures](docs/board.png) |
