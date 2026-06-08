const Database = require('better-sqlite3');
const path = require('path');

const dbPath = path.join(__dirname, 'database.sqlite');
const db = new Database(dbPath);

// Create employees table if it doesn't exist
db.exec("CREATE TABLE IF NOT EXISTS employees (id TEXT PRIMARY KEY, email TEXT UNIQUE NOT NULL, username TEXT NOT NULL, role TEXT NOT NULL, passwordHash TEXT NOT NULL)");

module.exports = db;
