# Nodirbek Portfolio — Full-stack portfolio

Professional portfolio built with **HTML, CSS, Flexbox/Grid, responsive design, vanilla JavaScript (ES6+), Node.js, Express, REST API, JWT, PostgreSQL and Prisma**.

## Requirements
- Node.js 20+
- PostgreSQL 14+
- npm

## 1. Create database
Install/start PostgreSQL, then create a database and user (example in `psql`):

```sql
CREATE USER portfolio_user WITH PASSWORD 'portfolio_password';
CREATE DATABASE portfolio_db OWNER portfolio_user;
```

The project uses PostgreSQL database `portfolio_db`. Update `backend/.env` if your credentials differ.

## 2. Install dependencies
Open a terminal in the project folder:

```bash
cd backend
cp .env.example .env
npm install
npx prisma generate
npx prisma migrate dev --name init
npm run seed
```

Windows PowerShell alternative for copying env:
```powershell
Copy-Item .env.example .env
```

## 3. Start backend (Terminal 1)
```bash
cd backend
npm run dev
```
API runs at `http://localhost:5000`; health check: `http://localhost:5000/api/health`.

## 4. Start frontend (Terminal 2)
Open a second terminal:
```bash
cd frontend
npm install
npm run dev
```
Open the URL printed by Vite (usually `http://localhost:5173`).

## Admin login
Seed creates an admin account:
- Email: `admin@example.com`
- Password: `ChangeMe123!`

**Immediately change this password** by updating `ADMIN_EMAIL` and `ADMIN_PASSWORD` in `.env` before running the seed on a real deployment. Do not deploy with sample credentials. The seed will upsert the admin.

## What is included
- Public home, projects, resume and contact sections (four navigation destinations)
- Uzbek, Russian and English language switch
- Light, dark and deep-blue themes
- Responsive layout, mobile navigation, reveal animations and accessible focus states
- Public projects and resume API
- Contact form stored in PostgreSQL
- JWT-protected admin sign-in and project CRUD
- Prisma schema, migration workflow and seed script

## Add your real resume
Edit `backend/prisma/seed.js` and replace the sample profile, skills, experience, education and project data with your own. Run `npm run seed` again. You can also manage projects after signing in at `/admin`.

## API overview
- `GET /api/portfolio` — public portfolio data
- `GET /api/projects` — public projects
- `GET /api/projects/:id` — project detail
- `POST /api/contact` — save contact message
- `POST /api/auth/login` — admin login
- `GET /api/admin/projects` — protected project list
- `POST /api/admin/projects` — protected create
- `PUT /api/admin/projects/:id` — protected update
- `DELETE /api/admin/projects/:id` — protected delete

## Security / production notes
- Keep `.env` private; never commit it.
- Set a long random `JWT_SECRET`, a strong admin password, and a production `FRONTEND_URL`.
- Use HTTPS in production and configure PostgreSQL backups.
- This starter stores contact messages; add rate limiting, email notifications and spam protection before public production use.
- For deployment, host the frontend and backend separately (or serve the built frontend through a reverse proxy), provision PostgreSQL, set environment variables, then run `npx prisma migrate deploy`.
