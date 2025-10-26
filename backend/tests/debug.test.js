const request = require('supertest');
const express = require('express');
require('dotenv').config();
const authRoutes = require('../routes/auth');
const todosRoutes = require('../routes/todos');
const authMiddleware = require('../middleware/authMiddleware');

const app = express();
app.use(express.json());
app.use('/api/auth', authRoutes);
app.use('/api/todos', authMiddleware, todosRoutes);

describe('Todo Creation Debug', () => {
  let authToken;
  let testUserId;

  beforeAll(async () => {
    // Create a test user
    const email = 'debugtest' + Date.now();
    const password = 'testpass123';
    
    const registerRes = await request(app)
      .post('/api/auth/register')
      .send({ email, password });
    
    console.log('Register response:', registerRes.statusCode, registerRes.body);
    
    authToken = registerRes.body.token;
    testUserId = registerRes.body.user.id;
  });

  test('should create a simple todo', async () => {
    console.log('Auth token:', authToken);
    console.log('Test user ID:', testUserId);
    
    const todoData = { title: 'Simple Test Todo' };
    
    const res = await request(app)
      .post('/api/todos')
      .set('Authorization', `Bearer ${authToken}`)
      .send(todoData);
    
    console.log('Todo creation response:', res.statusCode, res.body);
    
    expect(res.statusCode).toBe(201);
    expect(res.body.title).toBe('Simple Test Todo');
    expect(res.body.user_id).toBe(testUserId);
  });
});
