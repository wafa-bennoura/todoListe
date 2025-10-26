const express = require('express');
const todoModel = require('../models/todoModel');
const router = express.Router();

// Get all tasks for logged user
router.get('/', async (req, res) => {
  try {
    const todos = await todoModel.getTodosByUser(req.user.id);
    res.json(todos);
  } catch (err) {
    res.status(500).json({ error: 'DB error' });
  }
});

// Get specific task by ID
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const todo = await todoModel.getTodoById(id);
    
    if (!todo) {
      return res.status(404).json({ error: 'Task not found' });
    }
    
    // Verify task belongs to the logged user
    if (todo.user_id !== req.user.id) {
      return res.status(404).json({ error: 'Task not found' });
    }
    
    res.json(todo);
  } catch (err) {
    res.status(500).json({ error: 'DB error' });
  }
});

// Create
router.post('/', async (req, res) => {
  const { title } = req.body;
  if (!title) return res.status(400).json({ error: 'Title required' });
  
  try {
    const todo = await todoModel.createTodo(req.user.id, title);
    res.status(201).json(todo);
  } catch (err) {
    res.status(500).json({ error: 'DB error' });
  }
});

// Update (toggle / edit)
router.put('/:id', async (req, res) => {
  const { id } = req.params;
  const { title, completed } = req.body;
  
  try {
    const fields = {};
    if (title !== undefined) fields.title = title;
    if (completed !== undefined) fields.completed = completed;
    
    const updatedTodo = await todoModel.updateTodo(id, req.user.id, fields);
    if (!updatedTodo) return res.status(404).json({ error: 'Task not found' });
    res.json(updatedTodo);
  } catch (err) {
    res.status(500).json({ error: 'DB error' });
  }
});

// Delete
router.delete('/:id', async (req, res) => {
  const { id } = req.params;
  
  try {
    const deleted = await todoModel.deleteTodo(id, req.user.id);
    if (!deleted) return res.status(404).json({ error: 'Task not found' });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'DB error' });
  }
});

module.exports = router;
