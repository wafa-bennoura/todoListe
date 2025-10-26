const db = require('../db');
const todoModel = require('../models/todoModel');

describe('Database operations', () => {
  let testUserId = 1;
  let createdTodoIds = [];

  beforeAll(async () => {
    // Clean up any existing test data
    await new Promise((resolve) => {
      db.run('DELETE FROM todos WHERE user_id = ?', [testUserId], () => {
        resolve();
      });
    });
  });

  afterAll(async () => {
    // Clean up test data
    await new Promise((resolve) => {
      db.run('DELETE FROM todos WHERE user_id = ?', [testUserId], () => {
        resolve();
      });
    });
  });

  describe('Todo Model Functions', () => {
    test('should create a todo', async () => {
      const todo = await todoModel.createTodo(testUserId, 'Test Todo');
      
      expect(todo).toBeDefined();
      expect(todo.title).toBe('Test Todo');
      expect(todo.user_id).toBe(testUserId);
      expect(todo.completed).toBe(0);
      expect(todo.id).toBeDefined();
      expect(todo.created_at).toBeDefined();
      
      createdTodoIds.push(todo.id);
    });

    test('should create a todo with completed status', async () => {
      const todo = await todoModel.createTodo(testUserId, 'Completed Todo', 1);
      
      expect(todo).toBeDefined();
      expect(todo.title).toBe('Completed Todo');
      expect(todo.user_id).toBe(testUserId);
      expect(todo.completed).toBe(1);
      expect(todo.id).toBeDefined();
      
      createdTodoIds.push(todo.id);
    });

    test('should get todos by user', async () => {
      const todos = await todoModel.getTodosByUser(testUserId);
      
      expect(Array.isArray(todos)).toBe(true);
      expect(todos.length).toBeGreaterThan(0);
      expect(todos[0].user_id).toBe(testUserId);
      expect(todos[0].title).toBeDefined();
      expect(todos[0].created_at).toBeDefined();
    });

    test('should get empty array for non-existent user', async () => {
      const todos = await todoModel.getTodosByUser(99999);
      
      expect(Array.isArray(todos)).toBe(true);
      expect(todos.length).toBe(0);
    });

    test('should get todo by id', async () => {
      const todos = await todoModel.getTodosByUser(testUserId);
      const todoId = todos[0].id;
      
      const todo = await todoModel.getTodoById(todoId);
      
      expect(todo).toBeDefined();
      expect(todo.id).toBe(todoId);
      expect(todo.user_id).toBe(testUserId);
    });

    test('should return null for non-existent todo id', async () => {
      const todo = await todoModel.getTodoById(99999);
      
      expect(todo).toBeNull();
    });

    test('should update todo title', async () => {
      const todos = await todoModel.getTodosByUser(testUserId);
      const todoId = todos[0].id;
      
      const updatedTodo = await todoModel.updateTodo(todoId, testUserId, {
        title: 'Updated Todo Title'
      });
      
      expect(updatedTodo).toBeDefined();
      expect(updatedTodo.title).toBe('Updated Todo Title');
      expect(updatedTodo.id).toBe(todoId);
    });

    test('should update todo completed status', async () => {
      const todos = await todoModel.getTodosByUser(testUserId);
      const todoId = todos[0].id;
      
      const updatedTodo = await todoModel.updateTodo(todoId, testUserId, {
        completed: 1
      });
      
      expect(updatedTodo).toBeDefined();
      expect(updatedTodo.completed).toBe(1);
      expect(updatedTodo.id).toBe(todoId);
    });

    test('should update both title and completed status', async () => {
      const todos = await todoModel.getTodosByUser(testUserId);
      const todoId = todos[0].id;
      
      const updatedTodo = await todoModel.updateTodo(todoId, testUserId, {
        title: 'Fully Updated Todo',
        completed: 0
      });
      
      expect(updatedTodo).toBeDefined();
      expect(updatedTodo.title).toBe('Fully Updated Todo');
      expect(updatedTodo.completed).toBe(0);
      expect(updatedTodo.id).toBe(todoId);
    });

    test('should return existing todo when no fields to update', async () => {
      const todos = await todoModel.getTodosByUser(testUserId);
      const todoId = todos[0].id;
      
      const result = await todoModel.updateTodo(todoId, testUserId, {});
      
      expect(result).toBeDefined();
      expect(result.id).toBe(todoId);
    });

    test('should not update todo for wrong user', async () => {
      const todos = await todoModel.getTodosByUser(testUserId);
      const todoId = todos[0].id;
      const wrongUserId = 999;
      
      const result = await todoModel.updateTodo(todoId, wrongUserId, {
        title: 'Should not update'
      });
      
      expect(result).toBeNull();
    });

    test('should not update non-existent todo', async () => {
      const result = await todoModel.updateTodo(99999, testUserId, {
        title: 'Should not update'
      });
      
      expect(result).toBeNull();
    });

    test('should delete todo', async () => {
      const todos = await todoModel.getTodosByUser(testUserId);
      const todoId = todos[0].id;
      
      const deleted = await todoModel.deleteTodo(todoId, testUserId);
      
      expect(deleted).toBe(true);
      
      // Verify todo is actually deleted
      const todo = await todoModel.getTodoById(todoId);
      expect(todo).toBeNull();
    });

    test('should not delete todo for wrong user', async () => {
      // Create a todo first
      const todo = await todoModel.createTodo(testUserId, 'Test Delete Todo');
      const todoId = todo.id;
      
      const deleted = await todoModel.deleteTodo(todoId, 999);
      
      expect(deleted).toBe(false);
      
      // Verify todo still exists
      const existingTodo = await todoModel.getTodoById(todoId);
      expect(existingTodo).toBeDefined();
      
      // Clean up
      await todoModel.deleteTodo(todoId, testUserId);
    });

    test('should not delete non-existent todo', async () => {
      const deleted = await todoModel.deleteTodo(99999, testUserId);
      
      expect(deleted).toBe(false);
    });
  });

  describe('Database Connection', () => {
    test('should connect to database', () => {
      expect(db).toBeDefined();
    });

    test('should execute simple query', async () => {
      return new Promise((resolve, reject) => {
        db.get('SELECT 1 as test', [], (err, row) => {
          if (err) reject(err);
          expect(row.test).toBe(1);
          resolve();
        });
      });
    });

    test('should handle database errors gracefully', async () => {
      return new Promise((resolve, reject) => {
        db.get('SELECT * FROM non_existent_table', [], (err, row) => {
          expect(err).toBeDefined();
          expect(row).toBeUndefined();
          resolve();
        });
      });
    });
  });
});






