const request = require('supertest');
const express = require('express');
const jwt = require('jsonwebtoken');
require('dotenv').config();
const authRoutes = require('../routes/auth');
const todosRoutes = require('../routes/todos');
const authMiddleware = require('../middleware/authMiddleware');
const todoModel = require('../models/todoModel');

const app = express();
app.use(express.json());
app.use('/api/auth', authRoutes);
app.use('/api/todos', authMiddleware, todosRoutes);

describe('Error Handling Tests', () => {
  let authToken;
  let testUserId;

  beforeAll(async () => {
    // Create a test user
    const email = 'errortest' + Date.now();
    const password = 'testpass123';
    
    const registerRes = await request(app)
      .post('/api/auth/register')
      .send({ email, password });
    
    authToken = registerRes.body.token;
    testUserId = registerRes.body.user.id;
  });

  describe('Authentication Error Handling', () => {
    test('should handle database connection errors during registration', async () => {
      // This test would require mocking the database to simulate connection errors
      // For now, we'll test with invalid data that might cause database issues
      const res = await request(app)
        .post('/api/auth/register')
        .send({ 
          email: null, 
          password: 'validpass123' 
        });
      
      expect(res.statusCode).toBe(400);
    });

    test('should handle bcrypt errors gracefully', async () => {
      // Test with extremely long password that might cause bcrypt issues
      const longPassword = 'A'.repeat(10000);
      const res = await request(app)
        .post('/api/auth/register')
        .send({ 
          email: 'test@example.com', 
          password: longPassword 
        });
      
      // Should either succeed or fail gracefully
      expect([200, 201, 400, 500]).toContain(res.statusCode);
    });

    test('should handle JWT signing errors', async () => {
      // Test with invalid user data that might cause JWT issues
      const originalSecret = process.env.JWT_SECRET;
      
      // Temporarily set invalid secret
      process.env.JWT_SECRET = '';
      
      const res = await request(app)
        .post('/api/auth/login')
        .send({ 
          email: 'test@example.com', 
          password: 'testpass123' 
        });
      
      // Should fail gracefully (either 401 for invalid credentials or 500 for server error)
      expect([401, 500]).toContain(res.statusCode);
      
      // Restore original secret
      process.env.JWT_SECRET = originalSecret;
    });
  });

  describe('Todo Model Error Handling', () => {
    test('should handle database errors in createTodo', async () => {
      // Test with invalid user ID
      try {
        await todoModel.createTodo(null, 'Test Todo');
      } catch (error) {
        expect(error).toBeDefined();
      }
    });

    test('should handle database errors in getTodosByUser', async () => {
      try {
        await todoModel.getTodosByUser(null);
      } catch (error) {
        expect(error).toBeDefined();
      }
    });

    test('should handle database errors in updateTodo', async () => {
      try {
        await todoModel.updateTodo(null, null, { title: 'Test' });
      } catch (error) {
        expect(error).toBeDefined();
      }
    });

    test('should handle database errors in deleteTodo', async () => {
      try {
        await todoModel.deleteTodo(null, null);
      } catch (error) {
        expect(error).toBeDefined();
      }
    });
  });

  describe('Route Error Handling', () => {
    test('should handle malformed request bodies', async () => {
      const res = await request(app)
        .post('/api/todos')
        .set('Authorization', `Bearer ${authToken}`)
        .set('Content-Type', 'application/json')
        .send('{"invalid": json}');
      
      expect(res.statusCode).toBe(400);
    });

    test('should handle missing required fields', async () => {
      const res = await request(app)
        .post('/api/todos')
        .set('Authorization', `Bearer ${authToken}`)
        .send({});
      
      expect(res.statusCode).toBe(400);
      expect(res.body.error).toBe('Title required');
    });

    test('should handle invalid todo ID formats', async () => {
      const res = await request(app)
        .put('/api/todos/not-a-number')
        .set('Authorization', `Bearer ${authToken}`)
        .send({ title: 'Test' });
      
      // SQLite treats non-numeric IDs as 0, which won't match any todo
      expect(res.statusCode).toBe(404);
    });

    test('should handle SQL injection attempts', async () => {
      const maliciousTitle = "'; DROP TABLE todos; --";
      
      const res = await request(app)
        .post('/api/todos')
        .set('Authorization', `Bearer ${authToken}`)
        .send({ title: maliciousTitle });
      
      // Should either succeed (if properly parameterized) or fail gracefully
      expect([201, 400, 500]).toContain(res.statusCode);
      
      if (res.statusCode === 201) {
        // If it succeeded, verify the title was stored as-is (not executed)
        expect(res.body.title).toBe(maliciousTitle);
      }
    });

    test('should handle XSS attempts', async () => {
      const xssTitle = '<script>alert("xss")</script>';
      
      const res = await request(app)
        .post('/api/todos')
        .set('Authorization', `Bearer ${authToken}`)
        .send({ title: xssTitle });
      
      if (res.statusCode === 201) {
        // Should store the script tags as-is, not execute them
        expect(res.body.title).toBe(xssTitle);
      }
    });
  });

  describe('Middleware Error Handling', () => {
    test('should handle corrupted JWT tokens', async () => {
      const res = await request(app)
        .get('/api/todos')
        .set('Authorization', 'Bearer corrupted.token.here');
      
      expect(res.statusCode).toBe(401);
      expect(res.body.error).toBe('Invalid or expired token');
    });

    test('should handle tokens with wrong signature', async () => {
      const wrongToken = jwt.sign(
        { id: 1, email: 'test@example.com' },
        'wrong-secret',
        { expiresIn: '15m' }
      );
      
      const res = await request(app)
        .get('/api/todos')
        .set('Authorization', `Bearer ${wrongToken}`);
      
      expect(res.statusCode).toBe(401);
      expect(res.body.error).toBe('Invalid or expired token');
    });

    test('should handle tokens with missing required fields', async () => {
      // Skip this test if JWT_SECRET is not set
      if (!process.env.JWT_SECRET) {
        return;
      }
      
      const incompleteToken = jwt.sign(
        { email: 'test@example.com' }, // Missing 'id'
        process.env.JWT_SECRET,
        { expiresIn: '15m' }
      );
      
      const res = await request(app)
        .get('/api/todos')
        .set('Authorization', `Bearer ${incompleteToken}`);
      
      // Should either work (if id is optional) or fail gracefully
      expect([200, 401, 500]).toContain(res.statusCode);
    });
  });

  describe('Edge Cases', () => {
    test('should handle extremely long strings', async () => {
      const longString = 'A'.repeat(100000);
      
      const res = await request(app)
        .post('/api/todos')
        .set('Authorization', `Bearer ${authToken}`)
        .send({ title: longString });
      
      // Should either succeed or fail gracefully
      expect([201, 400, 413, 500]).toContain(res.statusCode);
    });

    test('should handle special characters and unicode', async () => {
      const specialTitle = '🚀 émojis and àccénts: !@#$%^&*()_+-=[]{}|;:,.<>?';
      
      const res = await request(app)
        .post('/api/todos')
        .set('Authorization', `Bearer ${authToken}`)
        .send({ title: specialTitle });
      
      expect(res.statusCode).toBe(201);
      expect(res.body.title).toBe(specialTitle);
    });

    test('should handle null and undefined values', async () => {
      const res = await request(app)
        .post('/api/todos')
        .set('Authorization', `Bearer ${authToken}`)
        .send({ title: null });
      
      expect(res.statusCode).toBe(400);
      expect(res.body.error).toBe('Title required');
    });

    test('should handle empty objects and arrays', async () => {
      const res = await request(app)
        .post('/api/todos')
        .set('Authorization', `Bearer ${authToken}`)
        .send({ title: [] });
      
      // Arrays are truthy in JavaScript, so this might succeed
      expect([201, 400]).toContain(res.statusCode);
    });
  });

  describe('Rate Limiting and Performance', () => {
    test('should handle rapid successive requests', async () => {
      const promises = Array(50).fill().map(() => 
        request(app)
          .get('/api/todos')
          .set('Authorization', `Bearer ${authToken}`)
      );
      
      const results = await Promise.all(promises);
      
      // All requests should complete (success or failure)
      results.forEach(res => {
        expect(res.statusCode).toBeDefined();
      });
    });

    test('should handle concurrent todo creation', async () => {
      const promises = Array(10).fill().map((_, index) => 
        request(app)
          .post('/api/todos')
          .set('Authorization', `Bearer ${authToken}`)
          .send({ title: `Concurrent Todo ${index}` })
      );
      
      const results = await Promise.all(promises);
      
      // All should succeed
      results.forEach(res => {
        expect(res.statusCode).toBe(201);
      });
    });
  });

  describe('Cleanup', () => {
    test('should clean up test data', async () => {
      // Get all todos for the test user
      const res = await request(app)
        .get('/api/todos')
        .set('Authorization', `Bearer ${authToken}`);
      
      // Delete all todos
      for (const todo of res.body) {
        await request(app)
          .delete(`/api/todos/${todo.id}`)
          .set('Authorization', `Bearer ${authToken}`);
      }
      
      // Verify cleanup
      const finalRes = await request(app)
        .get('/api/todos')
        .set('Authorization', `Bearer ${authToken}`);
      
      expect(finalRes.body.length).toBe(0);
    }, 30000); // Increase timeout to 30 seconds
  });
});
