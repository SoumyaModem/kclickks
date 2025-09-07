import sqlite3 from "sqlite3";
import { open } from "sqlite";
import path from "path";
import fs from "fs";

const DB_DIR = "./data";
const DB_FILE = path.join(DB_DIR, "app.sqlite");

if (!fs.existsSync(DB_DIR)) fs.mkdirSync(DB_DIR, { recursive: true });

export const db = await open({
  filename: DB_FILE,
  driver: sqlite3.Database
});

await db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );
`);

export async function getUserByEmail(email) {
  return db.get("SELECT * FROM users WHERE email = ?", email);
}

export async function getUserById(id) {
  return db.get("SELECT id, email, created_at FROM users WHERE id = ?", id);
}

export async function createUser(email, password_hash) {
  const result = await db.run("INSERT INTO users (email, password_hash) VALUES (?, ?)", email, password_hash);
  return { id: result.lastID, email };
}