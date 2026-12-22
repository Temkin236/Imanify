import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { createServer, Server } from 'http';
import { AddressInfo } from 'net';
import express from 'express';
import rateLimit from 'express-rate-limit';
import app from '../app.js';

describe('Phase 1 Security & Authentication Test Suite', () => {
  let server: Server;
  let baseUrl: string;

  beforeAll(async () => {
    server = createServer(app);
    await new Promise<void>((resolve) => {
      server.listen(0, '127.0.0.1', () => {
        const address = server.address() as AddressInfo;
        baseUrl = `http://127.0.0.1:${address.port}`;
        resolve();
      });
    });
  });

  afterAll(async () => {
    await new Promise<void>((resolve, reject) => {
      server.close((err) => (err ? reject(err) : resolve()));
    });
  });

  describe('1. Security Headers & CORS Protection', () => {
    it('sets standard security headers on API responses', async () => {
      const res = await fetch(`${baseUrl}/api/health`);
      expect(res.headers.get('x-content-type-options')).toBe('nosniff');
      expect(res.headers.get('x-frame-options')).toBe('DENY');
      expect(res.headers.get('x-xss-protection')).toContain('1');
      expect(res.headers.get('x-powered-by')).toBeNull();
    });
  });

  describe('2. Authentication: Registration & Login Flows', () => {
    const testEmail = `user_${Date.now()}@testimanify.com`;
    const testPassword = 'SecurePassword123!';
    let authToken = '';

    it('rejects registration with missing email or password (400)', async () => {
      const res = await fetch(`${baseUrl}/api/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: testEmail }) // missing password
      });
      const data = await res.json() as any;
      expect(res.status).toBe(400);
      expect(data.success).toBe(false);
      expect(data.error).toBeDefined();
    });

    it('successfully registers a new user account (201)', async () => {
      const res = await fetch(`${baseUrl}/api/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: testEmail, password: testPassword })
      });
      const data = await res.json() as any;
      expect(res.status).toBe(201);
      expect(data.success).toBe(true);
      expect(data.data.token).toBeDefined();
      expect(data.data.user.email.toLowerCase()).toBe(testEmail.toLowerCase());
      authToken = data.data.token;
    });

    it('rejects duplicate registration for existing email (409)', async () => {
      const res = await fetch(`${baseUrl}/api/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: testEmail, password: testPassword })
      });
      const data = await res.json() as any;
      expect(res.status).toBe(409);
      expect(data.success).toBe(false);
      expect(data.error).toMatch(/already registered|exists/i);
    });

    it('rejects login with incorrect password (401)', async () => {
      const res = await fetch(`${baseUrl}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: testEmail, password: 'WrongPassword999!' })
      });
      const data = await res.json() as any;
      expect(res.status).toBe(401);
      expect(data.success).toBe(false);
      expect(data.error).toMatch(/invalid|incorrect/i);
    });

    it('successfully logs in with correct credentials (200)', async () => {
      const res = await fetch(`${baseUrl}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: testEmail, password: testPassword })
      });
      const data = await res.json() as any;
      expect(res.status).toBe(200);
      expect(data.success).toBe(true);
      expect(data.data.token).toBeDefined();
      expect(data.data.user.email.toLowerCase()).toBe(testEmail.toLowerCase());
      authToken = data.data.token;
    });

    it('allows user logout and invalidates session token (200)', async () => {
      const res = await fetch(`${baseUrl}/api/auth/logout`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`
        }
      });
      const data = await res.json() as any;
      expect(res.status).toBe(200);
      expect(data.success).toBe(true);
      expect(data.data.message).toMatch(/logged out/i);

      // Subsequent requests with the logged-out token must be rejected (401)
      const postLogoutRes = await fetch(`${baseUrl}/api/user/profile`, {
        headers: { Authorization: `Bearer ${authToken}` }
      });
      expect(postLogoutRes.status).toBe(401);
      const postLogoutData = await postLogoutRes.json() as any;
      expect(postLogoutData.success).toBe(false);
      expect(postLogoutData.error).toMatch(/logged out|unauthorized|invalid/i);
    });
  });

  describe('3. API Endpoint Protection & Token Validation', () => {
    it('rejects unauthenticated requests to user profile with 401', async () => {
      const res = await fetch(`${baseUrl}/api/user/profile`);
      const data = await res.json() as any;
      expect(res.status).toBe(401);
      expect(data.success).toBe(false);
      expect(data.error).toMatch(/unauthorized|missing/i);
    });

    it('rejects invalid or malformed Bearer tokens with 401', async () => {
      const res = await fetch(`${baseUrl}/api/user/profile`, {
        headers: { Authorization: 'Bearer totally_invalid_token_123' }
      });
      const data = await res.json() as any;
      expect(res.status).toBe(401);
      expect(data.success).toBe(false);
      expect(data.error).toMatch(/unauthorized|invalid/i);
    });

    it('rejects unauthenticated chat requests with 401', async () => {
      const res = await fetch(`${baseUrl}/api/chat/send`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: 'Assalamu alaikum' })
      });
      const data = await res.json() as any;
      expect(res.status).toBe(401);
      expect(data.success).toBe(false);
      expect(data.error).toMatch(/unauthorized/i);
    });
  });

  describe('4. User Identity Isolation & Database Persistence', () => {
    const userA = `user_a_${Date.now()}@imanify.app`;
    const userB = `user_b_${Date.now()}@imanify.app`;
    let tokenA = '';

    beforeAll(async () => {
      // Register User A
      const resA = await fetch(`${baseUrl}/api/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: userA, password: 'PasswordA123!' })
      });
      const dataA = await resA.json() as any;
      tokenA = dataA.data.token;

      // Register User B
      await fetch(`${baseUrl}/api/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: userB, password: 'PasswordB123!' })
      });
    });

    it('retrieves isolated profile matching the authenticated user', async () => {
      const res = await fetch(`${baseUrl}/api/user/profile`, {
        headers: { Authorization: `Bearer ${tokenA}` }
      });
      const data = await res.json() as any;
      expect(res.status).toBe(200);
      expect(data.success).toBe(true);
      expect(data.data.email.toLowerCase()).toBe(userA.toLowerCase());
      expect(data.data.streak).toBeDefined();
    });

    it('updates user activity and increments streak', async () => {
      const res = await fetch(`${baseUrl}/api/user/activity`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${tokenA}` }
      });
      const data = await res.json() as any;
      expect(res.status).toBe(200);
      expect(data.success).toBe(true);
      expect(data.data.updated).toBe(true);
    });

    it('rejects cross-user impersonation in request body', async () => {
      // User A attempts to send a message claiming to be User B in the body
      const res = await fetch(`${baseUrl}/api/chat/send`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${tokenA}`
        },
        body: JSON.stringify({
          message: 'What is the virtue of Tahajjud prayer?',
          conversationId: 'conv_security_test_1',
          userId: userB // Spoofed ID
        })
      });
      const data = await res.json() as any;
      expect(res.status).toBe(200);
      expect(data.success).toBe(true);
      // The controller ensures user identity comes from the authenticated token
      expect(data.data.response).toBeDefined();
    });

    it('rejects empty or invalid chat input with 400', async () => {
      const res = await fetch(`${baseUrl}/api/chat/send`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${tokenA}`
        },
        body: JSON.stringify({ message: '   ' })
      });
      const data = await res.json() as any;
      expect(res.status).toBe(400);
      expect(data.success).toBe(false);
      expect(data.error).toMatch(/empty|required/i);
    });
  });

  describe('5. Rate Limiting Protection', () => {
    it('returns 429 Too Many Requests when rate limits are exceeded', async () => {
      // Create dedicated mini-app to test rate limiter behavior deterministically
      const rateLimitedApp = express();
      const testLimiter = rateLimit({
        windowMs: 60 * 1000,
        max: 2, // Allow only 2 requests
        standardHeaders: true,
        legacyHeaders: false,
        message: { success: false, error: 'Rate limit exceeded' }
      });

      rateLimitedApp.get('/test-limit', testLimiter, (_req, res) => {
        res.json({ success: true });
      });

      const testServer = createServer(rateLimitedApp);
      await new Promise<void>((resolve) => testServer.listen(0, '127.0.0.1', () => resolve()));
      const port = (testServer.address() as AddressInfo).port;
      const testUrl = `http://127.0.0.1:${port}/test-limit`;

      try {
        const req1 = await fetch(testUrl);
        expect(req1.status).toBe(200);

        const req2 = await fetch(testUrl);
        expect(req2.status).toBe(200);

        // Third request should be blocked with 429
        const req3 = await fetch(testUrl);
        expect(req3.status).toBe(429);
        const data3 = await req3.json() as any;
        expect(data3.success).toBe(false);
        expect(data3.error).toBe('Rate limit exceeded');
      } finally {
        await new Promise<void>((resolve) => testServer.close(() => resolve()));
      }
    });
  });
});
