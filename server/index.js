import express from "express";
import session from "express-session";
import SQLiteStoreFactory from "connect-sqlite3";
import cookieParser from "cookie-parser";
import cors from "cors";
import helmet from "helmet";
import bcrypt from "bcrypt";
import * as dotenv from "dotenv";
import { db, getUserByEmail, getUserById, createUser } from "./src/db.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;
const FRONTEND_ORIGIN = process.env.FRONTEND_ORIGIN || "http://localhost:5173";
const SESSION_SECRET = process.env.SESSION_SECRET || "dev_secret_change_me";

// Middleware
app.use(helmet());
app.use(express.json());
app.use(cookieParser());
app.use(cors({
  origin: FRONTEND_ORIGIN,
  credentials: true
}));

const SQLiteStore = SQLiteStoreFactory(session);
app.use(session({
  store: new SQLiteStore({
    db: "sessions.sqlite",
    dir: "./data"
  }),
  secret: SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,
    sameSite: process.env.COOKIE_SAMESITE || "lax",
    secure: process.env.COOKIE_SECURE === "true" // set true when behind HTTPS in prod
  }
}));

// Health check
app.get("/api/health", (req, res) => {
  res.json({ ok: true, timestamp: new Date().toISOString() });
});

// Auth helpers
function requireAuth(req, res, next) {
  if (req.session && req.session.userId) return next();
  return res.status(401).json({ error: "Unauthorized" });
}


app.post("/api/auth/register", async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ error: "Email and password are required" });

    const existing = await getUserByEmail(email);
    if (existing) return res.status(409).json({ error: "Email already registered" });

    const hash = await bcrypt.hash(password, 10);
    const user = await createUser(email, hash);
    // Auto-login after register
    req.session.userId = user.id;
    res.status(201).json({ id: user.id, email: user.email });
    console.log('New user registered:',email);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

// Login
app.post("/api/auth/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ error: "Email and password are required" });

    const user = await getUserByEmail(email);
    if (!user) return res.status(401).json({ error: "Invalid email or password" });

    const ok = await bcrypt.compare(password, user.password_hash);
    if (!ok) return res.status(401).json({ error: "Invalid email or password" });

    req.session.userId = user.id;
    res.json({ id: user.id, email: user.email });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

// Me
app.get("/api/auth/me", async (req, res) => {
  try {
    if (!req.session || !req.session.userId) return res.status(401).json({ error: "Not logged in" });
    const user = await getUserById(req.session.userId);
    if (!user) return res.status(401).json({ error: "Not logged in" });
    res.json({ id: user.id, email: user.email });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

// Logout
app.post("/api/auth/logout", (req, res) => {
  if (!req.session) return res.json({ ok: true });
  req.session.destroy((err) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ error: "Failed to log out" });
    }
    res.clearCookie("connect.sid");
    res.json({ ok: true });
  });
});

// Optional protected route
app.get("/api/dashboard", requireAuth, (req, res) => {
  res.json({ message: "This is protected dashboard data", userId: req.session.userId });
});

app.listen(PORT, () => {
  console.log(`API listening on http://localhost:${PORT}`);
})