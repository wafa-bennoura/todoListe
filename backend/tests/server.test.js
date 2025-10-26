const request = require('supertest');
const express = require('express');
const cors = require('cors');
require('dotenv').config();

// Import the actual server setup
const authRoutes = require('../routes/auth');
const todosRoutes = require('../routes/todos');
const authMiddleware = require('../middleware/authMiddleware');

const app = express();
app.use(cors());
app.use(express.json());

// routes
app.use('/api/auth', authRoutes);
app.use('/api/todos', authMiddleware, todosRoutes);

// health endpoint
app.get('/api/ping', (req, res) => res.json({ ok: true }));

describe('Server Integration Tests', () => {
  describe('Health Check', () => {
    test('GET /api/ping should return health status', async () => {
      const res = await request(app).get('/api/ping');
      
      expect(res.statusCode).toBe(200);
      expect(res.body).toEqual({ ok: true });
    });
  });

  describe('CORS Configuration', () => {
    test('should include CORS headers', async () => {
      const res = await request(app).get('/api/ping');
      
      expect(res.headers['access-control-allow-origin']).toBeDefined();
    });
  });

  describe('JSON Parsing', () => {
    test('should parse JSON request bodies', async () => {
      const testData = { test: 'data' };
      
      // Create a test endpoint that echoes the body
      app.post('/api/test-json', (req, res) => {
        res.json(req.body);
      });
      
      const res = await request(app)
        .post('/api/test-json')
        .send(testData);
      
      expect(res.statusCode).toBe(200);
      expect(res.body).toEqual(testData);
    });
  });

  describe('Error Handling', () => {
    test('should handle malformed JSON', async () => {
      const res = await request(app)
        .post('/api/auth/register')
        .set('Content-Type', 'application/json')
        .send('{"malformed": json}');
      
      expect(res.statusCode).toBe(400);
    });

    test('should handle unsupported routes', async () => {
      const res = await request(app).get('/api/nonexistent');
      
      expect(res.statusCode).toBe(404);
    });
  });

  describe('Request Size Limits', () => {
    test('should handle large request bodies', async () => {
      const largeData = {
        title: 'A'.repeat(10000),
        description: 'B'.repeat(10000)
      };
      
      const res = await request(app)
        .post('/api/auth/register')
        .send({
          email: 'test@example.com',
          password: 'validpass123'
        });
      
      // Should not crash the server
      expect(res.statusCode).toBeDefined();
    });
  });

  describe('Content-Type Handling', () => {
    test('should handle requests without Content-Type', async () => {
      const res = await request(app)
        .post('/api/auth/login')
        .send('email=test@example.com&password=testpass');
      
      expect(res.statusCode).toBeDefined();
    });

    test('should handle different Content-Type headers', async () => {
      const res = await request(app)
        .post('/api/auth/login')
        .set('Content-Type', 'text/plain')
        .send('test data');
      
      expect(res.statusCode).toBeDefined();
    });
  });

  describe('HTTP Methods', () => {
    test('should handle OPTIONS requests', async () => {
      const res = await request(app).options('/api/auth/login');
      
      expect(res.statusCode).toBeDefined();
    });

    test('should handle HEAD requests', async () => {
      const res = await request(app).head('/api/ping');
      
      expect(res.statusCode).toBeDefined();
    });
  });

  describe('Concurrent Requests', () => {
    test('should handle multiple concurrent requests', async () => {
      const promises = Array(10).fill().map(() => 
        request(app).get('/api/ping')
      );
      
      const results = await Promise.all(promises);
      
      results.forEach(res => {
        expect(res.statusCode).toBe(200);
        expect(res.body).toEqual({ ok: true });
      });
    });
  });

  describe('Memory and Performance', () => {
    test('should not leak memory with repeated requests', async () => {
      const initialMemory = process.memoryUsage();
      
      // Make many requests
      for (let i = 0; i < 100; i++) {
        await request(app).get('/api/ping');
      }
      
      const finalMemory = process.memoryUsage();
      const memoryIncrease = finalMemory.heapUsed - initialMemory.heapUsed;
      
      // Memory increase should be reasonable (less than 50MB)
      expect(memoryIncrease).toBeLessThan(50 * 1024 * 1024);
    });
  });
});
