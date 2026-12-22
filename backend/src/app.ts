import express, { Express, Request, Response, NextFunction } from 'express';
import cors from 'cors';
import rateLimit from 'express-rate-limit';
import quranRoutes from './routes/quranRoutes.js';
import azkarRoutes from './routes/azkarRoutes.js';
import prayerRoutes from './routes/prayerRoutes.js';
import qiblaRoutes from './routes/qiblaRoutes.js';
import chatRoutes from './routes/chatRoutes.js';
import authRoutes from './routes/authRoutes.js';
import userRoutes from './routes/userRoutes.js';
import { ApiResponse } from './types.js';
import { errorHandler } from './utils/errorHandler.js';
import { AppError } from './utils/errors.js';

const app: Express = express();

// Disable express identification
app.disable('x-powered-by');

// Render and Vercel sit one proxy in front of us. Without this, every visitor
// shares the proxy's IP address and therefore one rate limit.
app.set('trust proxy', 1);

// Security Headers Middleware
app.use((_req: Request, res: Response, next: NextFunction) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('X-XSS-Protection', '1; mode=block');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});

// Secure CORS configuration
const allowedOrigins = process.env.CORS_ORIGIN 
  ? process.env.CORS_ORIGIN.split(',').map(s => s.trim())
  : ['http://localhost:5173', 'http://localhost:3000', 'http://127.0.0.1:5173'];

app.use(cors({
  origin: (origin, callback) => {
    // Allow requests with no origin (like mobile apps, curl, server-to-server)
    if (!origin) return callback(null, true);
    if (allowedOrigins.indexOf(origin) !== -1 || process.env.NODE_ENV !== 'production') {
      return callback(null, true);
    }
    return callback(new AppError('Origin not allowed', 403));
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With']
}));

app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true, limit: '1mb' }));

// Rate limiters
const isTest = process.env.NODE_ENV === 'test';

export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: isTest ? 1000 : 30, // 30 attempts per 15 min
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    error: 'Too many authentication attempts, please try again later.'
  }
});

export const chatLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: isTest ? 1000 : 60, // 60 messages per minute
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    error: 'Too many chat requests, please slow down.'
  }
});

app.get('/', (_req: Request, res: Response) => {
  res.json({
    success: true,
    data: {
      service: 'Imanify Backend API',
      docs: '/api'
    },
    timestamp: new Date().toISOString()
  } as ApiResponse<object>);
});

app.get('/api', (_req: Request, res: Response) => {
  res.json({
    success: true,
    data: {
      status: 'OK',
      endpoints: {
        health: '/api/health',
        authLogin: 'POST /api/auth/login',
        authRegister: 'POST /api/auth/register',
        authRefresh: 'POST /api/auth/refresh',
        authLogout: 'POST /api/auth/logout',
        authForgotPassword: 'POST /api/auth/forgot-password',
        authResetPassword: 'POST /api/auth/reset-password',
        authChangePassword: 'POST /api/auth/change-password',
        authDeleteAccount: 'DELETE /api/auth/account',
        userProfile: 'GET /api/user/profile',
        userActivity: 'POST /api/user/activity',
        userPrayers: 'GET /api/user/prayers?from=YYYY-MM-DD&to=YYYY-MM-DD',
        userBookmarks: 'GET /api/user/bookmarks',
        userState: 'GET /api/user/state',
        userExport: 'GET /api/user/export',
        quranAyah: '/api/quran/:surah/:ayah',
        azkarAll: '/api/azkar',
        azkarCategory: '/api/azkar/:category',
        prayerByCity: '/api/prayer?city=Addis%20Ababa',
        qibla: '/api/qibla?lat=9.03&lon=38.74',
        chat: 'POST /api/chat/send',
        chatStream: 'POST /api/chat/stream',
        conversations: 'GET /api/chat/conversations'
      }
    },
    timestamp: new Date().toISOString()
  } as ApiResponse<object>);
});

// Routes with rate limiting
app.use('/api/auth', authLimiter, authRoutes);
app.use('/api/user', userRoutes);
app.use('/api/quran', quranRoutes);
app.use('/api/azkar', azkarRoutes);
app.use('/api/prayer', prayerRoutes);
app.use('/api/qibla', qiblaRoutes);
app.use('/api/chat', chatLimiter, chatRoutes);

// Health check
app.get('/api/health', (_req: Request, res: Response) => {
  res.json({
    success: true,
    data: {
      status: 'OK',
      message: 'Imanify Backend is running',
      version: '1.0.0',
      uptimeSeconds: Math.floor(process.uptime()),
      environment: process.env.NODE_ENV || 'development'
    },
    timestamp: new Date().toISOString()
  } as ApiResponse<object>);
});

// 404 handler
app.use((_req: Request, res: Response) => {
  res.status(404).json({
    success: false,
    error: 'Route not found',
    timestamp: new Date().toISOString()
  } as ApiResponse<null>);
});

app.use(errorHandler);

export default app;
