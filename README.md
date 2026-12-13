# JobTrack - Web

React + Vite front end for the JobTrack API. A funnel of your pipeline at the
top, filter by status / company / search, and a detail panel for each
application with an activity timeline, inline status changes, and notes.

- Live: https://job-tracker-web-fawn.vercel.app
- API (Laravel + Sanctum): [jelenProgramming/job-tracker](https://github.com/jelenProgramming/job-tracker)

Stack: React 18, Vite 5, plain CSS, ESLint + Prettier.

## Run locally

Start the [API](https://github.com/jelenProgramming/job-tracker) first
(`php artisan serve`, http://127.0.0.1:8000), then:

```bash
npm install
cp .env.example .env       # point VITE_API_URL at your API
npm run dev                # http://localhost:5173
```

## Deploy to Vercel

Push to GitHub, import on Vercel, framework preset **Vite**. Set `VITE_API_URL`
to your deployed API URL (no trailing slash). The API's domain also has to be in
`connect-src` in `vercel.json`, otherwise the browser blocks the requests.

## Notes

Auth token is stored in `localStorage`. Status colors are shared between the
funnel, the application cards, and the status badges.
