// server/models/todoModel.js
const db = require('../db');

/**
 * Helper wrappers to use sqlite3 with async/await (promises)
 */
function runAsync(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.run(sql, params, function (err) {
      if (err) return reject(err);
      // resolve with the statement context so caller can use this.lastID / this.changes
      resolve(this);
    });
  });
}

function getAsync(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.get(sql, params, (err, row) => {
      if (err) return reject(err);
      resolve(row);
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

/**
 * Model functions
 */
async function getTodosByUser(userId) {
  const sql = `SELECT * FROM todos WHERE user_id = ? ORDER BY created_at DESC`;
  return await allAsync(sql, [userId]);
}

async function getTodoById(id) {
  const sql = `SELECT * FROM todos WHERE id = ?`;
  return await getAsync(sql, [id]);
}

async function createTodo(userId, title, completed = 0) {
  const sql = `INSERT INTO todos (user_id, title, completed) VALUES (?, ?, ?)`;
  const stmt = await runAsync(sql, [userId, title, completed]);
  // get inserted row
  const newRow = await getTodoById(stmt.lastID);
  return newRow;
}

async function updateTodo(id, userId, fields = {}) {
  // Build dynamic set clause but keep parameters safe
  const allowed = ['title', 'completed'];
  const sets = [];
  const params = [];

  for (const key of allowed) {
    if (Object.prototype.hasOwnProperty.call(fields, key)) {
      sets.push(`${key} = ?`);
      params.push(fields[key]);
    }
  }

  if (sets.length === 0) {
    // Nothing to update, return existing row
    return await getTodoById(id);
  }

  // Add where params
  params.push(id, userId);

  const sql = `UPDATE todos SET ${sets.join(', ')} WHERE id = ? AND user_id = ?`;
  const stmt = await runAsync(sql, params);

  if (stmt.changes === 0) return null; // not found or not owned by user
  return await getTodoById(id);
}

async function deleteTodo(id, userId) {
  const sql = `DELETE FROM todos WHERE id = ? AND user_id = ?`;
  const stmt = await runAsync(sql, [id, userId]);
  return stmt.changes > 0;
}

module.exports = {
  getTodosByUser,
  getTodoById,
  createTodo,
  updateTodo,
  deleteTodo,
};
