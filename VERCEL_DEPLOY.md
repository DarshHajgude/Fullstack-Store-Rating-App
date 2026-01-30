# Deploying to Vercel 🚀

This project can be deployed to Vercel as two separate projects: **frontend** and **backend**. The backend is prepared to run as Vercel Serverless Functions (wrapped with `serverless-http`). Follow these steps.

## Backend (recommended: separate Vercel project)
1. In Vercel, create a **new project** and import this repository. Set the **Root Directory** to `backend`.
2. Vercel detection: choose "Other" or Node.js. No build command is required for the serverless function (Vercel will install dependencies).
3. Environment variables (set in Project Settings -> Environment Variables):
   - `DATABASE_URL` — your Postgres/Neon connection string
   - `JWT_SECRET` — your JWT secret
   - (Any other env used by your app)
4. Node version: ensure Project Settings -> Environment -> Node is set to `18.x` (we added `"engines": { "node": "18.x" }` to `backend/package.json`).
5. Deploy. The backend's API entrypoint is `api/index.js` and Vercel will expose endpoints under `https://<your-backend>.vercel.app/api/...`.

## Frontend
1. In Vercel, create a second project (or use the same repo but set Root Directory to `frontend`).
2. Build command: `npm run build` (it runs `vite build`). Output directory: `dist`.
3. Create an environment variable for production API URL: `VITE_API_URL` = `https://<your-backend>.vercel.app/api` (replace with your backend project's URL).
4. Deploy. Your site will be available at `https://<your-frontend>.vercel.app`.

## Alternate: single-project (optional)
- You can host both frontend and API in one Vercel project by moving the `backend/api` folder into `frontend/api` and updating `VITE_API_URL` to `/api`. That requires more restructuring; I chose separate projects for clarity.

## Local / Dev notes
- To run backend locally: from `backend/` run `npm install` and `npm run dev`.
- To test serverless locally, use `vercel dev` after installing the Vercel CLI.

## What I changed in the repo
- `backend/server.js`: refactored so it only listens when run directly (so it can be required by a serverless wrapper).
- `backend/api/index.js`: added serverless wrapper to export a Vercel-compatible handler.
- `backend/package.json`: added `serverless-http` dependency and `engines.node` setting.
- `VERCEL_DEPLOY.md`: this deployment guide.

---

If you want, I can:
- Add a GitHub Action to automatically deploy to Vercel on push
- Create a single-project setup that places the API under `frontend/api`
- Help you add required environment variables to your Vercel projects (I will need access or you can provide the values)

---

## 🔁 Automatic deploys with GitHub Actions (added)
I added two GitHub Action workflows: `.github/workflows/deploy-backend.yml` and `.github/workflows/deploy-frontend.yml`. They deploy on pushes to `main` and will publish each project to Vercel using a Vercel token and project IDs stored as repository secrets.

### Required repository secrets
Add the following **GitHub repository secrets** (Repository Settings → Secrets → Actions):
- `VERCEL_TOKEN` — create this from Vercel Dashboard → Settings → Tokens
- `VERCEL_ORG_ID` — your Vercel Organization ID (from Vercel Dashboard or `vercel projects ls`)
- `VERCEL_PROJECT_ID_BACKEND` — backend project ID in Vercel
- `VERCEL_PROJECT_ID_FRONTEND` — frontend project ID in Vercel

You can get project IDs with the Vercel CLI:

```
npm i -g vercel
vercel login
vercel projects ls
vercel projects inspect <project-name>
```

> Tip: Alternatively, use Vercel's native Git integration to get automatic deploys without setting tokens or adding workflows.

Which would you like me to do next? I can (pick one):
1. Create a branch, commit these changes and push it (you'll still need to add secrets and merge).
2. Prepare the single-project layout (API under `frontend/api`) and a single workflow.
3. Provide step-by-step commands and screenshots to generate the Vercel token and add GitHub secrets.

