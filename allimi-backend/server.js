/**
 * Chika Chika (치카치카) - Smart Dental Health Backend
 * Full API server with SQLite persistence
 */

const express = require('express');
const session = require('express-session');
const passport = require('passport');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
require('dotenv').config();

// Ensure uploads directory exists (needed after fresh deploy on ephemeral filesystems)
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });

const { getDb } = require('./db/database');
const { router: authRouter, setupGoogleStrategy } = require('./routes/auth');
const usersRouter = require('./routes/users');
const surveyRouter = require('./routes/survey');
const alarmsRouter = require('./routes/alarms');
const statsRouter = require('./routes/stats');
const rewardsRouter = require('./routes/rewards');
const shopRouter = require('./routes/shop');
const appointmentsRouter = require('./routes/appointments');
const socialRouter = require('./routes/social');
const settingsRouter = require('./routes/settings');
const tipsRouter = require('./routes/tips');

const app = express();
const PORT = process.env.PORT || 3001;

// Initialize database
const db = getDb();

// Session store using SQLite
const SqliteStore = require('better-sqlite3-session-store')(session);

// Trust proxy in production (Render terminates TLS at its proxy)
if (process.env.NODE_ENV === 'production') {
  app.set('trust proxy', 1);
}

// Middleware
app.use(express.json());
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true
}));
app.use(session({
  store: new SqliteStore({
    client: db,
    expired: { clear: true, intervalMs: 900000 }
  }),
  secret: process.env.SESSION_SECRET || 'allimi-secret-change-this',
  resave: false,
  saveUninitialized: false,
  cookie: {
    secure: process.env.NODE_ENV === 'production',
    maxAge: 24 * 60 * 60 * 1000,
    httpOnly: true,
    sameSite: 'lax'
  }
}));
app.use(passport.initialize());
app.use(passport.session());

// Serve uploaded files
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Setup OAuth strategies
setupGoogleStrategy();

// Routes
app.use('/auth', authRouter);
app.use('/api/users', usersRouter);
app.use('/api/survey', surveyRouter);
app.use('/api/alarms', alarmsRouter);
app.use('/api/stats', statsRouter);
app.use('/api/rewards', rewardsRouter);
app.use('/api/shop', shopRouter);
app.use('/api/appointments', appointmentsRouter);
app.use('/api/social', socialRouter);
app.use('/api/settings', settingsRouter);
app.use('/api/tips', tipsRouter);

// Health check
app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    google: !!process.env.GOOGLE_CLIENT_ID,
    kakao: !!process.env.KAKAO_CLIENT_ID,
    database: 'sqlite',
    uptime: process.uptime()
  });
});

// Production: serve frontend static files + SPA fallback
if (process.env.NODE_ENV === 'production') {
  const frontendDistPath = path.join(__dirname, '..', 'allimi-frontend', 'dist');
  app.use(express.static(frontendDistPath));
  app.get('*', (req, res) => {
    res.sendFile(path.join(frontendDistPath, 'index.html'));
  });
} else {
  // Development: API docs at root
  app.get('/', (req, res) => {
    res.json({
      name: 'Chika Chika API',
      version: '1.0.0',
      endpoints: {
        auth: ['GET /auth/google', 'GET /auth/kakao', 'GET /auth/me', 'POST /auth/logout'],
        users: ['GET /api/users/profile', 'PUT /api/users/profile', 'PUT /api/users/email'],
        survey: ['GET /api/survey', 'POST /api/survey', 'DELETE /api/survey'],
        alarms: ['GET /api/alarms', 'POST /api/alarms', 'PUT /api/alarms/:id', 'DELETE /api/alarms/:id', 'POST /api/alarms/:id/verify'],
        stats: ['GET /api/stats/dashboard', 'GET /api/stats/brushing-log'],
        rewards: ['GET /api/rewards', 'POST /api/rewards/redeem'],
        shop: ['GET /api/shop/products', 'POST /api/shop/purchase'],
        appointments: ['GET /api/appointments/clinics', 'GET /api/appointments', 'POST /api/appointments', 'PUT /api/appointments/:id', 'DELETE /api/appointments/:id'],
        social: ['GET /api/social/feed', 'GET /api/social/posts', 'POST /api/social/posts', 'POST /api/social/posts/:id/share', 'POST /api/social/feed/:id/watch'],
        settings: ['GET /api/settings', 'PUT /api/settings'],
        health: ['GET /health']
      }
    });
  });
}

// Start server
app.listen(PORT, () => {
  console.log(`\n  Chika Chika Backend running on port ${PORT}`);
  console.log(`  Health:     http://localhost:${PORT}/health`);
  console.log(`  API docs:   http://localhost:${PORT}/`);
  console.log(`  Google:     http://localhost:${PORT}/auth/google`);
  console.log(`  Kakao:      http://localhost:${PORT}/auth/kakao\n`);
});
