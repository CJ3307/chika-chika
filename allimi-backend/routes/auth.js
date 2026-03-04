const express = require('express');
const passport = require('passport');
const GoogleStrategy = require('passport-google-oauth20').Strategy;
const axios = require('axios');
const { getDb, initializeUserData } = require('../db/database');

const router = express.Router();

const KAKAO_AUTH_URL = 'https://kauth.kakao.com/oauth/authorize';
const KAKAO_TOKEN_URL = 'https://kauth.kakao.com/oauth/token';
const KAKAO_USER_URL = 'https://kapi.kakao.com/v2/user/me';

// Find or create user in DB
function findOrCreateUser(provider, profile) {
  const db = getDb();
  let user = db.prepare('SELECT * FROM users WHERE provider = ? AND provider_id = ?').get(provider, profile.id);

  if (!user) {
    const result = db.prepare(
      'INSERT INTO users (provider, provider_id, name, email, profile_image) VALUES (?, ?, ?, ?, ?)'
    ).run(provider, profile.id, profile.name, profile.email || '', profile.profileImage || null);

    user = db.prepare('SELECT * FROM users WHERE id = ?').get(result.lastInsertRowid);
    initializeUserData(user.id);
  }

  return user;
}

// Passport serialization
passport.serializeUser((user, done) => {
  done(null, user.id);
});

passport.deserializeUser((id, done) => {
  const db = getDb();
  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(id);
  done(null, user || null);
});

// Google OAuth Strategy
function setupGoogleStrategy() {
  if (process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET) {
    passport.use(new GoogleStrategy({
      clientID: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      callbackURL: `${process.env.SERVER_URL || 'http://localhost:3001'}/auth/google/callback`
    }, (accessToken, refreshToken, profile, done) => {
      const user = findOrCreateUser('google', {
        id: profile.id,
        name: profile.displayName,
        email: profile.emails?.[0]?.value || '',
        profileImage: profile.photos?.[0]?.value || null
      });
      done(null, user);
    }));
    console.log('  Google OAuth configured');
  } else {
    console.log('  Google OAuth not configured (missing credentials)');
  }
}

// Routes
router.get('/google', passport.authenticate('google', { scope: ['profile', 'email'] }));

router.get('/google/callback',
  passport.authenticate('google', { failureRedirect: '/auth/failure' }),
  (req, res) => {
    const frontendURL = process.env.FRONTEND_URL || 'http://localhost:3000';
    res.redirect(`${frontendURL}/auth/success?provider=google`);
  }
);

router.get('/kakao', (req, res) => {
  const kakaoClientId = process.env.KAKAO_CLIENT_ID;
  if (!kakaoClientId) {
    return res.status(500).json({ error: 'Kakao OAuth not configured' });
  }
  const redirectUri = `${process.env.SERVER_URL || 'http://localhost:3001'}/auth/kakao/callback`;
  const authUrl = `${KAKAO_AUTH_URL}?client_id=${kakaoClientId}&redirect_uri=${encodeURIComponent(redirectUri)}&response_type=code`;
  res.redirect(authUrl);
});

router.get('/kakao/callback', async (req, res) => {
  const { code } = req.query;
  const frontendURL = process.env.FRONTEND_URL || 'http://localhost:3000';

  if (!code) {
    return res.redirect(`${frontendURL}/auth/failure?error=no_code`);
  }

  try {
    const tokenResponse = await axios.post(KAKAO_TOKEN_URL, null, {
      params: {
        grant_type: 'authorization_code',
        client_id: process.env.KAKAO_CLIENT_ID,
        client_secret: process.env.KAKAO_CLIENT_SECRET,
        redirect_uri: `${process.env.SERVER_URL || 'http://localhost:3001'}/auth/kakao/callback`,
        code
      },
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
    });

    const { access_token } = tokenResponse.data;

    const userResponse = await axios.get(KAKAO_USER_URL, {
      headers: { Authorization: `Bearer ${access_token}` }
    });

    const kakaoUser = userResponse.data;
    const kakaoAccount = kakaoUser.kakao_account || {};
    const kakaoProfile = kakaoAccount.profile || {};

    const user = findOrCreateUser('kakao', {
      id: kakaoUser.id.toString(),
      name: kakaoProfile.nickname || '사용자',
      email: kakaoAccount.email || '',
      profileImage: kakaoProfile.profile_image_url || null
    });

    req.login(user, (err) => {
      if (err) {
        return res.redirect(`${frontendURL}/auth/failure?error=session`);
      }
      res.redirect(`${frontendURL}/auth/success?provider=kakao`);
    });
  } catch (error) {
    console.error('Kakao auth error:', error.response?.data || error.message);
    res.redirect(`${frontendURL}/auth/failure?error=kakao_auth`);
  }
});

// Get current user
router.get('/me', (req, res) => {
  if (!req.isAuthenticated()) {
    return res.status(401).json({ error: 'Not authenticated' });
  }
  const { provider_id, ...safeUser } = req.user;
  res.json({ user: safeUser });
});

// Logout
router.post('/logout', (req, res) => {
  req.logout((err) => {
    if (err) {
      return res.status(500).json({ error: 'Logout failed' });
    }
    req.session.destroy();
    res.json({ message: 'Logged out' });
  });
});

// Demo login (for development — creates a test user without OAuth)
router.post('/demo', (req, res) => {
  const { provider, name, email } = req.body;
  const demoProvider = provider || 'kakao';
  const demoName = name || (demoProvider === 'kakao' ? '김민수' : 'Minsu Kim');
  const demoEmail = email || (demoProvider === 'kakao' ? 'minsu.kim@kakao.com' : 'minsu.kim@gmail.com');

  const user = findOrCreateUser(demoProvider, {
    id: `demo_${demoProvider}_${Date.now()}`,
    name: demoName,
    email: demoEmail,
    profileImage: null
  });

  req.login(user, (err) => {
    if (err) {
      return res.status(500).json({ error: 'Login failed' });
    }
    const { provider_id, ...safeUser } = user;
    res.json({ user: safeUser });
  });
});

// Auth failure
router.get('/failure', (req, res) => {
  res.status(401).json({ error: 'Authentication failed' });
});

module.exports = { router, setupGoogleStrategy };
