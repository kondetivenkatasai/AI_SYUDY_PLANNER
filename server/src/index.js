import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import dotenv from 'dotenv';
import { initDb } from './db/index.js';

import authRoutes from './routes/authRoutes.js';
import subjectsRoutes from './routes/subjectsRoutes.js';
import studyPlansRoutes from './routes/studyPlansRoutes.js';
import aiTutorRoutes from './routes/aiTutorRoutes.js';
import analyticsRoutes from './routes/analyticsRoutes.js';
import settingsRoutes from './routes/settingsRoutes.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Security & Headers (allowing cross-origin resources for Render & Vercel)
app.use(helmet({
  crossOriginResourcePolicy: false,
  crossOriginEmbedderPolicy: false,
}));

// Permissive CORS to allow frontend communication anywhere (Vercel, Render, local dev)
app.use(
  cors({
    origin: (origin, callback) => {
      // Reflect origin so all requests (Vercel, mobile, local, Render) pass without CORS block
      callback(null, true);
    },
    credentials: true,
  })
);

app.use(express.json({ limit: '10mb' }));

// Global Rate Limiter
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 500, // High limit to prevent accidental rate-limiting during active study sessions
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many requests, please try again later.' }
});
app.use('/api', apiLimiter);

// Health Checks (Root & /health for Render automated health checks)
app.get('/', (req, res) => {
  res.json({
    status: 'ok',
    service: 'AI Study Planner API',
    environment: process.env.NODE_ENV || 'development',
    timestamp: new Date()
  });
});

app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date() });
});

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date(), service: 'AI Study Planner API' });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/subjects', subjectsRoutes);
app.use('/api/study-plans', studyPlansRoutes);
app.use('/api/ai-tutor', aiTutorRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/settings', settingsRoutes);

// Global Error Handler
app.use((err, req, res, next) => {
  console.error('Unhandled Error:', err);
  res.status(err.status || 500).json({
    error: err.message || 'Internal Server Error'
  });
});

// Initialize Database & Start Server
async function startServer() {
  try {
    await initDb();
  } catch (err) {
    console.error('Warning during DB initialization:', err.message);
  }

  // Bind to 0.0.0.0 so Render port scanner can detect the active listener
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`🚀 AI Study Planner server successfully running on 0.0.0.0:${PORT}`);
  });
}

startServer();
