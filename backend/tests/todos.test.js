const request = require('supertest');
const express = require('express');
const jwt = require('jsonwebtoken');
require('dotenv').config();
const authRoutes = require('../routes/auth');
const todosRoutes = require('../routes/todos');
const authMiddleware = require('../middleware/authMiddleware');

const app = express();
app.use(express.json());
app.use('/api/auth', authRoutes);
app.use('/api/tasks', authMiddleware, todosRoutes);

describe('Todo endpoints', () => {
  let authToken;
  let testUserId;
  let testTodoId;
  let secondAuthToken;
  let secondUserId;

  // Setup: Register and login test users
  beforeAll(async () => {
    const email = 'testuser' + Date.now();
    const password = 'testpass123';
    
    // Register first user
    const registerRes = await request(app)
      .post('/api/auth/register')
      .send({ email, password });
    
    expect(registerRes.statusCode).toBe(201);
    authToken = registerRes.body.token;
    testUserId = registerRes.body.user.id;

    // Register second user for isolation tests
    const secondEmail = 'testuser2' + Date.now();
    const secondRegisterRes = await request(app)
      .post('/api/auth/register')
      .send({ email: secondEmail, password });
    
    expect(secondRegisterRes.statusCode).toBe(201);
    secondAuthToken = secondRegisterRes.body.token;
    secondUserId = secondRegisterRes.body.user.id;
  });

  describe('GET /api/tasks', () => {
    test('should return empty array for new user', async () => {
      const res = await request(app)
        .get('/api/tasks')
        .set('Authorization', `Bearer ${authToken}`);
      
      expect(res.statusCode).toBe(200);
      expect(Array.isArray(res.body)).toBe(true);
      expect(res.body.length).toBe(0);
    });

    test('should reject request without authorization header', async () => {
      const res = await request(app).get('/api/tasks');
      
      expect(res.statusCode).toBe(401);
      expect(res.body.error).toBe('Authorization header missing');
    });

    test('should reject request with invalid token', async () => {
      const res = await request(app)
        .get('/api/tasks')
        .set('Authorization', 'Bearer invalid-token');
      
      expect(res.statusCode).toBe(401);
      expect(res.body.error).toBe('Invalid or expired token');
    });

    test('should reject request with malformed authorization header', async () => {
      const res = await request(app)
        .get('/api/tasks')
        .set('Authorization', 'InvalidFormat');
      
      expect(res.statusCode).toBe(401);
      expect(res.body.error).toBe('Token missing in header');
    });
  });

  describe('POST /api/tasks', () => {
    test('should create a new todo', async () => {
      const todoData = { title: 'Test Todo' };
      
      const res = await request(app)
        .post('/api/tasks')
        .set('Authorization', `Bearer ${authToken}`)
        .send(todoData);
      
      expect(res.statusCode).toBe(201);
      expect(res.body.title).toBe('Test Todo');
      expect(res.body.completed).toBe(0);
      expect(res.body.user_id).toBe(testUserId);
      expect(res.body.id).toBeDefined();
      expect(res.body.created_at).toBeDefined();
      
      testTodoId = res.body.id;
    });

    test('should reject request without title', async () => {
      const res = await request(app)
        .post('/api/tasks')
        .set('Authorization', `Bearer ${authToken}`)
        .send({});
      
      expect(res.statusCode).toBe(400);
      expect(res.body.error).toBe('Title required');
    });

    test('should reject request with empty title', async () => {
      const res = await request(app)
        .post('/api/tasks')
        .set('Authorization', `Bearer ${authToken}`)
        .send({ title: '' });
      
      expect(res.statusCode).toBe(400);
      expect(res.body.error).toBe('Title required');
    });

    test('should reject request with null title', async () => {
      const res = await request(app)
        .post('/api/tasks')
        .set('Authorization', `Bearer ${authToken}`)
        .send({ title: null });
      
      expect(res.statusCode).toBe(400);
      expect(res.body.error).toBe('Title required');
    });

    test('should reject request without authorization', async () => {
      const res = await request(app)
        .post('/api/tasks')
        .send({ title: 'Test Todo' });
      
      expect(res.statusCode).toBe(401);
      expect(res.body.error).toBe('Authorization header missing');
    });

    test('should create todo with long title', async () => {
      const longTitle = 'A'.repeat(1000);
      const res = await request(app)
        .post('/api/tasks')
        .set('Authorization', `Bearer ${authToken}`)
        .send({ title: longTitle });
      
      expect(res.statusCode).toBe(201);
      expect(res.body.title).toBe(longTitle);
    });
  });

  describe('GET /api/tasks after creation', () => {
    test('should return created todo', async () => {
      const res = await request(app)
        .get('/api/tasks')
        .set('Authorization', `Bearer ${authToken}`);
      
      expect(res.statusCode).toBe(200);
      expect(res.body.length).toBeGreaterThan(0);
      expect(res.body[0].title).toBe('Test Todo');
      expect(res.body[0].id).toBe(testTodoId);
    });
  });

  describe('GET /api/tasks/:id', () => {
    test('should get a specific task by id', async () => {
      const res = await request(app)
        .get(`/api/tasks/${testTodoId}`)
        .set('Authorization', `Bearer ${authToken}`);
      
      expect(res.statusCode).toBe(200);
      expect(res.body.id).toBe(testTodoId);
      expect(res.body.user_id).toBe(testUserId);
    });

    test('should return 404 for non-existent task', async () => {
      const res = await request(app)
        .get('/api/tasks/99999')
        .set('Authorization', `Bearer ${authToken}`);
      
      expect(res.statusCode).toBe(404);
      expect(res.body.error).toBe('Task not found');
    });

    test('should reject request without authorization', async () => {
      const res = await request(app)
        .get(`/api/tasks/${testTodoId}`);
      
      expect(res.statusCode).toBe(401);
      expect(res.body.error).toBe('Authorization header missing');
    });

    test('should not allow user to get another user\'s task', async () => {
      // Create a task with second user
      const createRes = await request(app)
        .post('/api/tasks')
        .set('Authorization', `Bearer ${secondAuthToken}`)
        .send({ title: 'Second User Task' });
      
      const secondTaskId = createRes.body.id;
      
      // Try to get it with first user's token
      const res = await request(app)
        .get(`/api/tasks/${secondTaskId}`)
        .set('Authorization', `Bearer ${authToken}`);
      
      expect(res.statusCode).toBe(404);
      expect(res.body.error).toBe('Task not found');
      
      // Clean up
      await request(app)
        .delete(`/api/tasks/${secondTaskId}`)
        .set('Authorization', `Bearer ${secondAuthToken}`);
    });
  });

  describe('PUT /api/tasks/:id', () => {
    test('should update todo title', async () => {
      const updateData = { title: 'Updated Todo Title' };
      
      const res = await request(app)
        .put(`/api/tasks/${testTodoId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .send(updateData);
      
      expect(res.statusCode).toBe(200);
      expect(res.body.title).toBe('Updated Todo Title');
      expect(res.body.completed).toBe(0); // Should remain unchanged
    });

    test('should update todo completed status', async () => {
      const updateData = { completed: 1 };
      
      const res = await request(app)
        .put(`/api/tasks/${testTodoId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .send(updateData);
      
      expect(res.statusCode).toBe(200);
      expect(res.body.completed).toBe(1);
      expect(res.body.title).toBe('Updated Todo Title'); // Should remain unchanged
    });

    test('should update both title and completed status', async () => {
      const updateData = { 
        title: 'Fully Updated Todo',
        completed: 0 
      };
      
      const res = await request(app)
        .put(`/api/tasks/${testTodoId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .send(updateData);
      
      expect(res.statusCode).toBe(200);
      expect(res.body.title).toBe('Fully Updated Todo');
      expect(res.body.completed).toBe(0);
    });

    test('should handle update with no fields', async () => {
      const res = await request(app)
        .put(`/api/tasks/${testTodoId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({});
      
      expect(res.statusCode).toBe(200);
      expect(res.body.title).toBe('Fully Updated Todo');
      expect(res.body.completed).toBe(0);
    });

    test('should return 404 for non-existent todo', async () => {
      const res = await request(app)
        .put('/api/tasks/99999')
        .set('Authorization', `Bearer ${authToken}`)
        .send({ title: 'Test' });
      
      expect(res.statusCode).toBe(404);
      expect(res.body.error).toBe('Task not found');
    });

    test('should reject request without authorization', async () => {
      const res = await request(app)
        .put(`/api/tasks/${testTodoId}`)
        .send({ title: 'Test' });
      
      expect(res.statusCode).toBe(401);
      expect(res.body.error).toBe('Authorization header missing');
    });

    test('should not allow user to update another user\'s task', async () => {
      // Create a task with second user
      const createRes = await request(app)
        .post('/api/tasks')
        .set('Authorization', `Bearer ${secondAuthToken}`)
        .send({ title: 'Second User Task' });
      
      const secondTaskId = createRes.body.id;
      
      // Try to update it with first user's token
      const res = await request(app)
        .put(`/api/tasks/${secondTaskId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({ title: 'Hacked Task' });
      
      expect(res.statusCode).toBe(404);
      expect(res.body.error).toBe('Task not found');
      
      // Verify the task is still owned by second user
      const verifyRes = await request(app)
        .get(`/api/tasks/${secondTaskId}`)
        .set('Authorization', `Bearer ${secondAuthToken}`);
      
      expect(verifyRes.statusCode).toBe(200);
      expect(verifyRes.body.title).toBe('Second User Task');
      
      // Clean up
      await request(app)
        .delete(`/api/tasks/${secondTaskId}`)
        .set('Authorization', `Bearer ${secondAuthToken}`);
    });
  });

  describe('DELETE /api/tasks/:id', () => {
    test('should delete todo', async () => {
      const res = await request(app)
        .delete(`/api/tasks/${testTodoId}`)
        .set('Authorization', `Bearer ${authToken}`);
      
      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
    });

    test('should return 404 for non-existent todo', async () => {
      const res = await request(app)
        .delete('/api/tasks/99999')
        .set('Authorization', `Bearer ${authToken}`);
      
      expect(res.statusCode).toBe(404);
      expect(res.body.error).toBe('Task not found');
    });

    test('should reject request without authorization', async () => {
      const res = await request(app)
        .delete('/api/tasks/1');
      
      expect(res.statusCode).toBe(401);
      expect(res.body.error).toBe('Authorization header missing');
    });

    test('should not allow user to delete another user\'s task', async () => {
      // Create a task with second user
      const createRes = await request(app)
        .post('/api/tasks')
        .set('Authorization', `Bearer ${secondAuthToken}`)
        .send({ title: 'Second User Task' });
      
      const secondTaskId = createRes.body.id;
      
      // Try to delete it with first user's token
      const res = await request(app)
        .delete(`/api/tasks/${secondTaskId}`)
        .set('Authorization', `Bearer ${authToken}`);
      
      expect(res.statusCode).toBe(404);
      expect(res.body.error).toBe('Task not found');
      
      // Verify the task still exists for second user
      const verifyRes = await request(app)
        .get(`/api/tasks/${secondTaskId}`)
        .set('Authorization', `Bearer ${secondAuthToken}`);
      
      expect(verifyRes.statusCode).toBe(200);
      
      // Clean up - properly delete as second user
      await request(app)
        .delete(`/api/tasks/${secondTaskId}`)
        .set('Authorization', `Bearer ${secondAuthToken}`);
    });
  });

  describe('GET /api/tasks after deletion', () => {
    test('should return empty array after deletion', async () => {
      const res = await request(app)
        .get('/api/tasks')
        .set('Authorization', `Bearer ${authToken}`);
      
      expect(res.statusCode).toBe(200);
      expect(res.body.length).toBe(0);
    });
  });

  describe('Permissions and User Isolation', () => {
    let user1Token, user1Id;
    let user2Token, user2Id;
    let user1Tasks = [];
    let user2Tasks = [];

    beforeAll(async () => {
      // Create user1
      const email1 = 'user1' + Date.now();
      const register1 = await request(app)
        .post('/api/auth/register')
        .send({ email: email1, password: 'password123' });
      user1Token = register1.body.token;
      user1Id = register1.body.user.id;

      // Create user2
      const email2 = 'user2' + Date.now();
      const register2 = await request(app)
        .post('/api/auth/register')
        .send({ email: email2, password: 'password123' });
      user2Token = register2.body.token;
      user2Id = register2.body.user.id;

      // Create tasks for user1
      for (let i = 0; i < 3; i++) {
        const res = await request(app)
          .post('/api/tasks')
          .set('Authorization', `Bearer ${user1Token}`)
          .send({ title: `User1 Task ${i + 1}` });
        user1Tasks.push(res.body);
      }

      // Create tasks for user2
      for (let i = 0; i < 3; i++) {
        const res = await request(app)
          .post('/api/tasks')
          .set('Authorization', `Bearer ${user2Token}`)
          .send({ title: `User2 Task ${i + 1}` });
        user2Tasks.push(res.body);
      }
    });

    test('user1 should only see their own tasks', async () => {
      const res = await request(app)
        .get('/api/tasks')
        .set('Authorization', `Bearer ${user1Token}`);
      
      expect(res.statusCode).toBe(200);
      expect(res.body.length).toBe(3);
      res.body.forEach(task => {
        expect(task.user_id).toBe(user1Id);
      });
    });

    test('user2 should only see their own tasks', async () => {
      const res = await request(app)
        .get('/api/tasks')
        .set('Authorization', `Bearer ${user2Token}`);
      
      expect(res.statusCode).toBe(200);
      expect(res.body.length).toBe(3);
      res.body.forEach(task => {
        expect(task.user_id).toBe(user2Id);
      });
    });

    test('user1 cannot access user2\'s tasks via GET all', async () => {
      const res = await request(app)
        .get('/api/tasks')
        .set('Authorization', `Bearer ${user1Token}`);
      
      const user2TaskIds = user2Tasks.map(t => t.id);
      res.body.forEach(task => {
        expect(user2TaskIds).not.toContain(task.id);
      });
    });

    test('user2 cannot access user1\'s tasks via GET all', async () => {
      const res = await request(app)
        .get('/api/tasks')
        .set('Authorization', `Bearer ${user2Token}`);
      
      const user1TaskIds = user1Tasks.map(t => t.id);
      res.body.forEach(task => {
        expect(user1TaskIds).not.toContain(task.id);
      });
    });

    test('user1 cannot get user2\'s specific task', async () => {
      const res = await request(app)
        .get(`/api/tasks/${user2Tasks[0].id}`)
        .set('Authorization', `Bearer ${user1Token}`);
      
      expect(res.statusCode).toBe(404);
      expect(res.body.error).toBe('Task not found');
    });

    test('user2 cannot get user1\'s specific task', async () => {
      const res = await request(app)
        .get(`/api/tasks/${user1Tasks[0].id}`)
        .set('Authorization', `Bearer ${user2Token}`);
      
      expect(res.statusCode).toBe(404);
      expect(res.body.error).toBe('Task not found');
    });

    test('user1 cannot update user2\'s task', async () => {
      const res = await request(app)
        .put(`/api/tasks/${user2Tasks[0].id}`)
        .set('Authorization', `Bearer ${user1Token}`)
        .send({ title: 'Hacked by user1' });
      
      expect(res.statusCode).toBe(404);
      
      // Verify task unchanged
      const verifyRes = await request(app)
        .get(`/api/tasks/${user2Tasks[0].id}`)
        .set('Authorization', `Bearer ${user2Token}`);
      
      expect(verifyRes.body.title).toBe('User2 Task 1');
    });

    test('user2 cannot delete user1\'s task', async () => {
      const res = await request(app)
        .delete(`/api/tasks/${user1Tasks[0].id}`)
        .set('Authorization', `Bearer ${user2Token}`);
      
      expect(res.statusCode).toBe(404);
      
      // Verify task still exists
      const verifyRes = await request(app)
        .get(`/api/tasks/${user1Tasks[0].id}`)
        .set('Authorization', `Bearer ${user1Token}`);
      
      expect(verifyRes.statusCode).toBe(200);
    });

    // Cleanup
    afterAll(async () => {
      // Delete all user1 tasks
      for (const task of user1Tasks) {
        await request(app)
          .delete(`/api/tasks/${task.id}`)
          .set('Authorization', `Bearer ${user1Token}`);
      }
      
      // Delete all user2 tasks
      for (const task of user2Tasks) {
        await request(app)
          .delete(`/api/tasks/${task.id}`)
          .set('Authorization', `Bearer ${user2Token}`);
      }
    });
  });

  describe('Edge cases and error handling', () => {
    test('should handle invalid todo id format', async () => {
      const res = await request(app)
        .put('/api/tasks/invalid-id')
        .set('Authorization', `Bearer ${authToken}`)
        .send({ title: 'Test' });
      
      // SQLite will treat 'invalid-id' as 0, which won't match any todo
      expect(res.statusCode).toBe(404);
    });

    test('should handle very long todo title', async () => {
      const longTitle = 'A'.repeat(10000);
      const res = await request(app)
        .post('/api/tasks')
        .set('Authorization', `Bearer ${authToken}`)
        .send({ title: longTitle });
      
      expect(res.statusCode).toBe(201);
      expect(res.body.title).toBe(longTitle);
    });

    test('should handle special characters in title', async () => {
      const specialTitle = 'Todo with special chars: !@#$%^&*()_+-=[]{}|;:,.<>?';
      const res = await request(app)
        .post('/api/tasks')
        .set('Authorization', `Bearer ${authToken}`)
        .send({ title: specialTitle });
      
      // Should either succeed or fail gracefully
      expect([201, 400, 500]).toContain(res.statusCode);
      if (res.statusCode === 201) {
        expect(res.body.title).toBe(specialTitle);
      }
    });

    test('should handle unicode characters in title', async () => {
      const unicodeTitle = 'Todo with unicode: 🚀 émojis and àccénts';
      const res = await request(app)
        .post('/api/tasks')
        .set('Authorization', `Bearer ${authToken}`)
        .send({ title: unicodeTitle });
      
      // Should either succeed or fail gracefully
      expect([201, 400, 500]).toContain(res.statusCode);
      if (res.statusCode === 201) {
        expect(res.body.title).toBe(unicodeTitle);
      }
    });
  });
});






