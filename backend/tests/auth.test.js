const request = require('supertest');
const express = require('express');
const jwt = require('jsonwebtoken');
require('dotenv').config();
const authRoutes = require('../routes/auth');
const authMiddleware = require('../middleware/authMiddleware');
const db = require('../db');

const app = express();
app.use(express.json());
app.use('/api/auth', authRoutes);

// Test middleware endpoint
app.get('/api/test-protected', authMiddleware, (req, res) => {
  res.json({ user: req.user });
});

describe('Auth Middleware', () => {
  test('should reject request without authorization header', async () => {
    const res = await request(app).get('/api/test-protected');
    expect(res.statusCode).toBe(401);
    expect(res.body.error).toBe('Authorization header missing');
  });

  test('should reject request with malformed authorization header', async () => {
    const res = await request(app)
      .get('/api/test-protected')
      .set('Authorization', 'InvalidFormat');
    expect(res.statusCode).toBe(401);
    expect(res.body.error).toBe('Token missing in header');
  });

  test('should reject request with invalid token', async () => {
    const res = await request(app)
      .get('/api/test-protected')
      .set('Authorization', 'Bearer invalid-token');
    expect(res.statusCode).toBe(401);
    expect(res.body.error).toBe('Invalid or expired token');
  });

  test('should accept request with valid token', async () => {
    const testUser = { id: 1, email: 'test@example.com' };
    const token = jwt.sign(testUser, process.env.JWT_SECRET, { expiresIn: '15m' });
    
    const res = await request(app)
      .get('/api/test-protected')
      .set('Authorization', `Bearer ${token}`);
    
    expect(res.statusCode).toBe(200);
    expect(res.body.user.id).toBe(testUser.id);
    expect(res.body.user.email).toBe(testUser.email);
    // JWT adds iat and exp fields, so we check the important ones
  });

  test('should reject request with expired token', async () => {
    const testUser = { id: 1, email: 'test@example.com' };
    const token = jwt.sign(testUser, process.env.JWT_SECRET, { expiresIn: '-1h' });
    
    const res = await request(app)
      .get('/api/test-protected')
      .set('Authorization', `Bearer ${token}`);
    
    expect(res.statusCode).toBe(401);
    expect(res.body.error).toBe('Invalid or expired token');
  });

  test('should handle missing JWT_SECRET', async () => {
    const originalSecret = process.env.JWT_SECRET;
    process.env.JWT_SECRET = '';
    
    const res = await request(app)
      .get('/api/test-protected')
      .set('Authorization', 'Bearer some-token');
    
    expect(res.statusCode).toBe(500);
    expect(res.body.error).toBe('Server configuration error: missing JWT_SECRET');
    
    // Restore original secret
    process.env.JWT_SECRET = originalSecret;
  });
});

describe('Auth endpoints', () => {
  const email = 'testuser' + Date.now();
  const password = 'pass1234';

  test('register -> returns token and user', async () => {
    const res = await request(app).post('/api/auth/register').send({ email, password });
    expect(res.statusCode).toBe(201);
    expect(res.body.token).toBeDefined();
    expect(res.body.user.email).toBe(email);
    expect(res.body.user.id).toBeDefined();
    expect(res.body.message).toBe('User registered successfully');
  });

  test('login -> returns token', async () => {
    const res = await request(app).post('/api/auth/login').send({ email, password });
    expect(res.statusCode).toBe(200);
    expect(res.body.token).toBeDefined();
    expect(res.body.user.email).toBe(email);
    expect(res.body.message).toBe('Login successful');
  });

  test('register with missing email -> returns 400', async () => {
    const res = await request(app).post('/api/auth/register').send({ password });
    expect(res.statusCode).toBe(400);
    expect(res.body.error).toBe('Email and password are required');
  });

  test('register with missing password -> returns 400', async () => {
    const res = await request(app).post('/api/auth/register').send({ email });
    expect(res.statusCode).toBe(400);
    expect(res.body.error).toBe('Email and password are required');
  });

  test('login with missing email -> returns 400', async () => {
    const res = await request(app).post('/api/auth/login').send({ password });
    expect(res.statusCode).toBe(400);
    expect(res.body.error).toBe('Email and password are required');
  });

  test('login with missing password -> returns 400', async () => {
    const res = await request(app).post('/api/auth/login').send({ email });
    expect(res.statusCode).toBe(400);
    expect(res.body.error).toBe('Email and password are required');
  });

  test('register with short password -> returns 400', async () => {
    const res = await request(app).post('/api/auth/register').send({ 
      email: 'test@example.com', 
      password: '123' 
    });
    expect(res.statusCode).toBe(400);
    expect(res.body.error).toBe('Password must be at least 8 characters long');
  });

  test('register duplicate user -> returns 400', async () => {
    const res = await request(app).post('/api/auth/register').send({ email, password });
    expect(res.statusCode).toBe(400);
    expect(res.body.error).toBe('Email already registered');
  });

  test('login with wrong password -> returns 401', async () => {
    const res = await request(app).post('/api/auth/login').send({ email, password: 'wrongpass' });
    expect(res.statusCode).toBe(401);
    expect(res.body.error).toBe('Invalid credentials');
  });

  test('login with non-existent user -> returns 401', async () => {
    const res = await request(app).post('/api/auth/login').send({ 
      email: 'nonexistent@example.com', 
      password 
    });
    expect(res.statusCode).toBe(401);
    expect(res.body.error).toBe('Invalid credentials');
  });

  test('register with empty email -> returns 400', async () => {
    const res = await request(app).post('/api/auth/register').send({ 
      email: '', 
      password: 'validpass123' 
    });
    expect(res.statusCode).toBe(400);
    expect(res.body.error).toBe('Email and password are required');
  });

  test('register with empty password -> returns 400', async () => {
    const res = await request(app).post('/api/auth/register').send({ 
      email: 'test@example.com', 
      password: '' 
    });
    expect(res.statusCode).toBe(400);
    expect(res.body.error).toBe('Email and password are required');
  });

  test('login with empty email -> returns 400', async () => {
    const res = await request(app).post('/api/auth/login').send({ 
      email: '', 
      password: 'validpass123' 
    });
    expect(res.statusCode).toBe(400);
    expect(res.body.error).toBe('Email and password are required');
  });

  test('login with empty password -> returns 400', async () => {
    const res = await request(app).post('/api/auth/login').send({ 
      email: 'test@example.com', 
      password: '' 
    });
    expect(res.statusCode).toBe(400);
    expect(res.body.error).toBe('Email and password are required');
  });
});
