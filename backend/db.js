// server/db.js
const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fs = require('fs');

const dbPath = path.resolve(process.env.DB_FILE || './data/todo.sqlite');
const dir = path.dirname(dbPath);
if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });

const db = new sqlite3.Database(dbPath, (err) => {
  if (err) return console.error('DB open error', err);
  console.log('Connected to SQLite at', dbPath);
});

// Helper: run SQL and return a Promise
function runAsync(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.run(sql, params, function (err) {
      if (err) return reject(err);
      resolve(this);
    });
  });
}

function allAsync(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.all(sql, params, (err, rows) => {
      if (err) return reject(err);
      resolve(rows);
    });
  });
}

db.serialize(async () => {
  try {
    // 1) Ensure todos table exists (same as before)
    await runAsync(`CREATE TABLE IF NOT EXISTS todos (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER,
      title TEXT,
      completed INTEGER DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(user_id) REFERENCES users(id)
    )`);

    console.log('Todos table ready');

    // 2) If users table does NOT exist, create it with email UNIQUE
    const tables = await allAsync(`SELECT name FROM sqlite_master WHERE type='table' AND name='users'`);
    if (tables.length === 0) {
      await runAsync(`CREATE TABLE users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        email TEXT UNIQUE,
        password TEXT NOT NULL
      )`);
      console.log('Users table created with email column (no username column).');
      return;
    }

    // 3) If users table exists, inspect its columns
    const cols = await allAsync(`PRAGMA table_info(users)`);
    const colNames = cols.map(c => c.name);
    // If email column missing -> add column and migrate if possible
    if (!colNames.includes('email')) {
      console.log('Users table exists but email column missing — adding column and migrating where possible...');
      await runAsync(`ALTER TABLE users ADD COLUMN email TEXT`);
      // Copy username -> email for rows where username looks like an email
      await runAsync(`UPDATE users SET email = username WHERE username LIKE '%@%'`);
      console.log('Copied username to email for rows where username looked like an email.');
    } else {
      console.log('Users table already has email column.');
    }

    // 4) Create UNIQUE index on email if not exists (safer than ALTER TABLE)
    // Note: CREATE UNIQUE INDEX IF NOT EXISTS works on modern SQLite
    await runAsync(`CREATE UNIQUE INDEX IF NOT EXISTS idx_users_email_unique ON users(email)`);
    console.log('Ensured unique index on users.email');

    // Remove username column if it exists (no longer needed)
    if (colNames.includes('username')) {
      console.log('Removing username column as it is no longer needed...');
      // SQLite doesn't support DROP COLUMN directly, so we need to recreate the table
      await runAsync(`CREATE TABLE users_new (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        email TEXT UNIQUE,
        password TEXT NOT NULL
      )`);
      
      // Copy data from old table to new table
      await runAsync(`INSERT INTO users_new (id, email, password) 
        SELECT id, email, password FROM users`);
      
      // Drop old table and rename new table
      await runAsync(`DROP TABLE users`);
      await runAsync(`ALTER TABLE users_new RENAME TO users`);
      
      // Recreate the unique index
      await runAsync(`CREATE UNIQUE INDEX IF NOT EXISTS idx_users_email_unique ON users(email)`);
      console.log('Username column removed successfully.');
    }
  } catch (err) {
    console.error('DB initialization/migration error:', err);
  }
});

module.exports = db;
