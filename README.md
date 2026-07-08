# Job Application Management System (MEVN Stack)

A production-ready job application tracker built with MongoDB, Express, Vue 3, and Node.js.

## Features

- JWT authentication (register/login/logout) with bcrypt password hashing
- Dashboard with live stats, monthly chart, upcoming interviews, weekly/monthly goal tracking
- Full job application CRUD with all fields from the spec (career type, job source, salary, recruiter info, resume/cover-letter uploads, etc.)
- Search, filter (career/status/source/priority/job type/date), and sort
- Drag-and-drop Kanban board synced to application status
- Calendar showing interviews, deadlines, and follow-up tasks
- Task manager (pending/completed)
- Markdown notes editor with live preview
- Portfolio project tracker
- Statistics page (success/offer/interview/rejection rates, breakdowns)
- Reminders/notifications for upcoming interviews & deadlines
- CSV export/import
- Resume version history
- Dark mode / light mode, glassmorphism UI, fully responsive

## Project Structure

```
/backend   → Express REST API (MVC), MongoDB via Mongoose
/frontend  → Vue 3 + Vite + Tailwind + Pinia SPA
```

## Local Setup

### 1. Backend

```bash
cd backend
npm install
cp .env.example .env
# Edit .env: set MONGO_URI (Atlas or local) and a strong JWT_SECRET
npm run dev
```
API runs on `http://localhost:5000`.

### 2. Frontend

```bash
cd frontend
npm install
npm run dev
```
App runs on `http://localhost:5173` (Vite dev server proxies `/api` and `/uploads` to the backend).

### 3. Create an account

Open `http://localhost:5173/register` and sign up. That's it — everything else is available immediately.

---

## Deployment

### A. MongoDB Atlas

1. Create a free cluster at https://cloud.mongodb.com
2. Database Access → add a user with a strong password
3. Network Access → add `0.0.0.0/0` (or Render's static IPs if you prefer tighter security)
4. Get your connection string (Connect → Drivers), it looks like:
   `mongodb+srv://<user>:<password>@cluster0.xxxxx.mongodb.net/job-tracker?retryWrites=true&w=majority`
5. Use this as `MONGO_URI` in your backend's environment variables.

### B. Backend on Render

1. Push this repo to GitHub.
2. On Render.com → New → Web Service → connect your repo, root directory `backend`.
3. Build command: `npm install`
4. Start command: `npm start`
5. Add environment variables (same keys as `.env.example`):
   - `MONGO_URI` (from Atlas)
   - `JWT_SECRET` (generate a long random string)
   - `JWT_EXPIRES_IN=7d`
   - `NODE_ENV=production`
   - `CLIENT_URL` = your deployed Vercel frontend URL (set after step C)
6. Deploy. Note the resulting URL, e.g. `https://job-tracker-api.onrender.com`.
7. **Important:** Render's free tier has an ephemeral filesystem — uploaded PDFs (`/uploads`) will be wiped on redeploy/restart. For production file storage, swap the `multer` disk storage in `backend/src/middleware/upload.js` for a cloud storage adapter (e.g. Cloudinary or AWS S3/multer-s3).

### C. Frontend on Vercel

1. On vercel.com → New Project → import the same repo, root directory `frontend`.
2. Framework preset: Vite. Build command: `npm run build`. Output directory: `dist`.
3. Add an environment variable so the built app calls your live API instead of the dev proxy — the cleanest way is to add a `.env.production` file in `/frontend`:
   ```
   VITE_API_URL=https://job-tracker-api.onrender.com/api
   ```
   Then update `frontend/src/api/axios.js` to use `baseURL: import.meta.env.VITE_API_URL || '/api'`.
4. Deploy. Copy the resulting Vercel URL and set it as `CLIENT_URL` back in Render's backend env vars (step B.5) so CORS allows it, then redeploy the backend.

### D. Post-deploy checklist

- [ ] Register a test account on the live URL
- [ ] Create an application, confirm it appears on the dashboard and Kanban board
- [ ] Upload a resume PDF and confirm the link opens
- [ ] Confirm dark mode toggle persists on reload

---

## Tech Stack

**Backend:** Express, Mongoose, JWT, bcryptjs, multer, express-validator, helmet, express-rate-limit, express-mongo-sanitize, json2csv

**Frontend:** Vue 3 (Composition API), Vite, Pinia, Vue Router, Tailwind CSS, Chart.js (vue-chartjs), vuedraggable, marked, lucide-vue-next, axios
