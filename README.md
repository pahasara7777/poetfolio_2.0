# Pahasara Lekamge — Portfolio (MERN)

A modern personal portfolio built on the **MERN stack**:

- **MongoDB** — stores projects, profile content and contact-form messages
- **Express + Node** — REST API with admin login (JWT), rate limiting and validation
- **React (Vite)** — animated site with Framer Motion, dark/light mode, project filters and modals

```
pahasara-portfolio/
├── client/                 React app (Vite)
│   ├── public/cv/          Your CV (served at /cv/Pahasara_Lekamge_CV.pdf)
│   ├── public/images/      Put profile.jpg here
│   └── src/
│       ├── components/     Hero, About, Projects, Journey, Skills, Services, Contact…
│       ├── admin/          Admin dashboard at /admin
│       └── data/content.json  Fallback content (site works even if the API is down)
└── server/                 Express API
    ├── models/             Project, Profile, Message
    ├── routes/             public.js (site + contact form), admin.js (dashboard)
    └── data/               content.json + seed.js
```

## 1. Run it on your computer

You need **Node.js 20.12+** and a free **MongoDB Atlas** database (https://www.mongodb.com/atlas).

```bash
# install everything
npm run install-all

# configure the API
cp server/.env.example server/.env
# → open server/.env and fill in MONGODB_URI, ADMIN_PASSWORD, JWT_SECRET

# load your projects & profile into MongoDB (one time)
npm run seed

# start API (port 5000) + React (port 5173) together
npm run dev
```

Open http://localhost:5173 for the site and http://localhost:5173/admin for the dashboard.

## 2. Add your photo

Save a portrait as `client/public/images/profile.jpg` (4:5 ratio looks best, e.g. 1000×1250).
Until then, the site shows a styled "PL" monogram.

## 3. Admin dashboard (`/admin`)

Sign in with your `ADMIN_PASSWORD` to:

- **Messages** — read, reply to and delete contact-form messages
- **Projects** — add, edit, reorder, feature or delete projects (add a cover image URL or live demo link any time)
- **Profile** — edit your bio, stats, journey, skills and services

## 4. Deploy (free)

**Option A — one service on Render (simplest)**

1. Push this folder to a GitHub repo.
2. On https://render.com → New → Web Service → pick the repo.
3. Build command: `npm run build` Start command: `npm start`
4. Environment variables: `MONGODB_URI`, `ADMIN_PASSWORD`, `JWT_SECRET`, `CLIENT_URL` (your Render URL), `NODE_VERSION=20`
5. In MongoDB Atlas → Network Access, allow `0.0.0.0/0`.

Express serves the built React app, so the site and API live on one URL.

**Option B — React on Vercel, API on Render**

- Deploy `server/` on Render (root dir `server`, start `npm start`), set the same env vars, with `CLIENT_URL=https://your-site.vercel.app`.
- Deploy `client/` on Vercel (root dir `client`, framework Vite) with `VITE_API_URL=https://your-api.onrender.com`.
- Add a `client/vercel.json` with `{ "rewrites": [{ "source": "/(.*)", "destination": "/" }] }` so `/admin` works on refresh.

## Editing content without the dashboard

Edit `server/data/content.json`, then run `npm run seed -- --force` to replace what's in MongoDB.
Copy the same file to `client/src/data/content.json` so the offline fallback matches.
