import sqlite3 from 'sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const sqlite3Verbose = sqlite3.verbose();
const dbPath = path.resolve(__dirname, 'exercises.db');
const db = new sqlite3Verbose.Database(dbPath, (err) => {
    if (err) {
        console.error('Could not connect to database', err);
    } else {
        console.log('Connected to SQLite database at ' + dbPath);
    }
});

function initDb() {
    db.serialize(() => {
        db.run(`
      CREATE TABLE IF NOT EXISTS days (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        date TEXT UNIQUE NOT NULL
      )
    `);

        db.run(`
      CREATE TABLE IF NOT EXISTS entries (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        day_id INTEGER,
        exercise_name TEXT NOT NULL,
        category TEXT,
        FOREIGN KEY (day_id) REFERENCES days(id)
      )
    `);
    });
}

export { db, initDb };
