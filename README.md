# React + Node.js + SQLite — Session Auth (Login/Logout)

A minimal full‑stack example showing **Register, Login, Stay logged in (sessions/cookies), and Logout** using:
- **Frontend:** React + Vite + React Router
- **Backend:** Node.js + Express + express-session + connect-sqlite3
- **Database:** SQLite
- **Security:** bcrypt password hashing, basic validation, duplicate email handling
- **Optional:** Protected `/dashboard` route

---

## Quick Start (Local)

### 1) Clone or unzip
```bash
# if you downloaded the zip
unzip react-node-sqlite-auth.zip && cd react-node-sqlite-auth
```

### 2) Start the backend (port 4000)
```bash
cd server
cp .env.example .env   # optional: edit FRONTEND_ORIGIN, SESSION_SECRET
npm install
npm run dev            # or: npm start
```

### 3) Start the frontend (port 5173)
```bash
cd ../client
npm install
npm run dev
```
Open http://localhost:5173

> The frontend will call the API at `http://localhost:4000` and send cookies with `credentials: 'include'`.

---

## API Overview

- `POST /api/auth/register` — `{ email, password }` → creates user (hashed) and logs in
- `POST /api/auth/login` — `{ email, password }` → logs in if valid
- `GET  /api/auth/me` — returns current session user if logged in
- `POST /api/auth/logout` — clears the session
- `GET  /api/dashboard` — sample protected route (requires session)

Sessions are stored using `connect-sqlite3` in `server/data/sessions.sqlite`.
User table auto-creates in `server/data/app.sqlite`.

---

## Database Schema

See `server/schema.sql` (the server also ensures the table exists):
```sql
CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

---

## Notes & Validation

- Emails are unique; duplicate registration returns `409`.
- Passwords are hashed with **bcrypt** (salt rounds 10).
- Cookies are **httpOnly** and **SameSite=Lax** by default (good for local dev).
- In production behind HTTPS, set:
  - `COOKIE_SECURE=true`
  - `COOKIE_SAMESITE=None`
  - Update `FRONTEND_ORIGIN` to your deployed URL.

---

## Deployment Tips

### Backend (e.g., Render):
- Start command: `npm start`
- Expose port `4000`
- Environment:
  - `SESSION_SECRET` to a strong random value
  - `FRONTEND_ORIGIN` to your frontend URL (e.g., `https://yourapp.netlify.app`)
  - `COOKIE_SECURE=true`
  - `COOKIE_SAMESITE=None`
- Persist `server/data` if possible (or use a managed SQLite/DB).

### Frontend (e.g., Netlify/Vercel):
- Add env var `VITE_API_BASE` pointing to your backend (e.g., `https://your-api.onrender.com`)
- Rebuild and redeploy.
- Make sure your backend CORS allows the deployed origin and `credentials: true`.

---

## Screen Recording (what to show)
1. Register a new email → redirected to Dashboard.
2. Refresh the page → still logged in (session cookie works).
3. Click Logout → cookies cleared.
4. Try opening `/dashboard` when logged out → redirected to login.

---

## Project Structure

```
react-node-sqlite-auth/
├── client/
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   └── src/
│       ├── App.jsx
│       ├── AuthContext.jsx
│       ├── ProtectedRoute.jsx
│       ├── api.js
│       ├── components/
│       │   └── NavBar.jsx
│       └── pages/
│           ├── Dashboard.jsx
│           ├── Home.jsx
│           ├── Login.jsx
│           └── Register.jsx
└── server/
    ├── .env.example
    ├── index.js
    ├── package.json
    ├── schema.sql
    └── src/
        └── db.js
```

---

## License
MIT