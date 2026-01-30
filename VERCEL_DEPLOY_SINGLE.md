# Deploying to Vercel 🚀

This project is now set up for **single-project deployment** on Vercel. The backend API is integrated into the frontend under `frontend/api/`, and Vercel will deploy both the frontend and serverless API functions together.

---

## Single-Project Setup ✅

**Structure:**
- `frontend/` → React app built by Vite, outputs to `dist/`
- `frontend/api/` → Express backend wrapped with `serverless-http`, deployed as Vercel Serverless Functions
- Frontend routes: `https://your-domain.vercel.app/*`
- API routes: `https://your-domain.vercel.app/api/*`

---

## Deploy Steps

### 1. Create a Vercel Project
1. Go to [vercel.com](https://vercel.com) and log in.
2. Click **Add New Project** and import your GitHub repository.
3. Set **Root Directory** to `frontend` (critical!).
4. Click **Deploy**.

### 2. Configure Environment Variables
After deployment, set environment variables in Vercel:
- **Project Settings** → **Environment Variables**
- Add:
  - `DATABASE_URL` — your Postgres/Neon connection string (required)
  - `JWT_SECRET` — your JWT secret (required)
  - `VITE_API_URL` — optional; defaults to `/api` (relative path)

> **Note:** The backend code in `frontend/api/backend/` will automatically use these env vars.

### 3. Verify Deployment
- Frontend: `https://your-domain.vercel.app`
- API health: `https://your-domain.vercel.app/api/health` → should return `{ "status": "ok" }`

---

## What Changed in the Repo

1. **Copied backend to frontend:**
   - `frontend/api/backend/server.js` — Express app (refactored to work as serverless)
   - `frontend/api/backend/routes/*`, `models/*`, `middleware/*`, `utils/*` — backend modules
   - `frontend/api/index.js` — Vercel serverless handler wrapping the Express app

2. **Updated frontend:**
   - `frontend/package.json` — added backend dependencies (express, sequelize, etc.)
   - `frontend/src/services/api.ts` — changed API base URL to `/api` (uses relative path by default)

3. **Updated GitHub Actions:**
   - `.github/workflows/deploy-frontend.yml` — deploys the entire `frontend` project (includes `/api`)
   - `.github/workflows/deploy-backend.yml` — now disabled (not needed for single-project setup)

---

## Automatic Deploys (GitHub Actions)

Every push to `main` triggers the GitHub Action workflow. Required secrets (add in Repository → Settings → Secrets → Actions):

- `VERCEL_TOKEN` — Vercel personal token (create at [vercel.com/account/tokens](https://vercel.com/account/tokens))
- `VERCEL_ORG_ID` — Your Vercel Organization ID
- `VERCEL_PROJECT_ID_FRONTEND` — The frontend project ID (from Vercel Dashboard)

To find these:
```bash
npm i -g vercel
vercel login
vercel projects ls
vercel projects inspect <project-name>
```

---

## Pros & Cons

✅ **Pros:**
- One project, one domain, simpler management
- No CORS issues (same origin)
- Faster initial load (one fewer network hop)

❌ **Cons:**
- Backend dependencies bundled with frontend
- Slower cold starts (more dependencies to initialize)
- Harder to scale API independently

---

## Switching Back to Separate Projects

If you want to revert to **separate frontend + backend projects**, you can:
1. Delete `frontend/api/` and `frontend/api/backend/`
2. Re-enable `.github/workflows/deploy-backend.yml`
3. Create a second Vercel project with root `backend`
4. Update `VITE_API_URL` to `https://<backend-domain>.vercel.app/api`

Let me know if you hit any issues! 🚀
