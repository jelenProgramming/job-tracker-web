# JobTrack - Web

React + Vite frontend for JobTrack, a job application tracker. A funnel of
your pipeline at the top, filters by status / company / search, and a detail
panel for every application with its activity timeline, inline status changes
and notes.

- Live app: https://job-tracker-web-fawn.vercel.app
- API (Laravel + Sanctum): [jelenProgramming/job-tracker](https://github.com/jelenProgramming/job-tracker)

## Stack

React 18, Vite 5, plain CSS, ESLint + Prettier. No router or state library,
the app has two tabs and the state lives in the components.

## Run locally

Start the [API](https://github.com/jelenProgramming/job-tracker) first
(`php artisan serve` on http://127.0.0.1:8000), then:

```bash
npm install
cp .env.example .env       # VITE_API_URL=http://127.0.0.1:8000
npm run dev                # http://localhost:5173
```

Other scripts: `npm run build`, `npm run lint`, `npm run format`.

## How it works

- `src/api.js` has every request to the API in one place. The token from
  login/register is kept in `localStorage`, so a refresh keeps you logged in.
- `Applications` loads the list, the stats and the filters; `Detail` shows one
  application and its timeline; `Companies` is the second tab.
- Status colors come from CSS variables in `src/index.css` and are shared by the
  funnel, the cards and the badges.

## Deploy

Vercel with the **Vite** preset. Set `VITE_API_URL` to the deployed API URL
(no trailing slash). `vercel.json` sets the security headers; its
`connect-src` has to include the API's domain or the browser blocks the requests.
