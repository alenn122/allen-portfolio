# alenn portfolio

Jonathan Allen Mina’s personal portfolio. The React frontend and Express API are written in TypeScript. Vite builds the frontend, and the API runs on Node.js and stores contact messages in MongoDB.

## Run locally

Use Node.js 24 LTS and a running MongoDB instance.

In PowerShell, start the API:

```powershell
cd backend
npm install
if (!(Test-Path .env)) { Copy-Item .env.example .env }
npm run dev
```

Set `MONGODB_URI` in `backend/.env` if using a different database. Vite forwards API calls to port 4000 by default; if you change the backend port, update `frontend/vite.config.ts` too.

In another terminal, start the frontend:

```powershell
cd frontend
npm install
npm run dev
```

Open the URL Vite prints, usually `http://localhost:5173`. The portfolio can be previewed without MongoDB. The standalone `/api/contact` endpoint still needs MongoDB to accept and store messages.

## Personalize

Copy `frontend/.env.example` to `frontend/.env.local` and fill in `VITE_GITHUB_URL`, `VITE_LINKEDIN_URL`, and `VITE_FACEBOOK_URL` for the profiles you want to show in the footer. Restart Vite after changing them. Update the hero title in `frontend/src/Hero.tsx` and the About copy in `frontend/src/App.tsx`.

The hero profile uses `frontend/src/assets/hero.jpg` by default. To override it, put a photo in `frontend/public/` and set `VITE_PROFILE_IMAGE_URL` in `frontend/.env.local`, for example `/profile.jpg`. The modal’s **View CV** button uses a built-in Google Docs link; set `VITE_CV_URL` in the same file to override it.

To update the Projects gallery, add screenshots to `frontend/src/assets/` and update the `projects` entries in `frontend/src/ProjectsGallery.tsx` with each image’s `src`, `alt`, `width`, and `height`. You can add `demoUrl` and `githubUrl` to a project to show those links in its modal.

## Serve the production build

Run `npm run build` in `frontend`, then `npm start` in `backend`. Express serves the built site and the contact API from the same origin.

Run `npm run typecheck` in either directory to check its TypeScript. The frontend build runs this check automatically.
