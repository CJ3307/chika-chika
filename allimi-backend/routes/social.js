const express = require('express');
const { getDb, addPoints, unlockAchievement, checkAchievements } = require('../db/database');
const { isAuthenticated } = require('../middleware/auth');
const { fetchAllContent, searchContent } = require('../services/contentFetcher');

const router = express.Router();

// Get educational content feed (with caching)
router.get('/feed', async (req, res) => {
  const db = getDb();
  const { platform, language, page, limit: limitParam } = req.query;
  const lang = language || 'ko';
  const pageNum = parseInt(page) || 1;
  const limit = parseInt(limitParam) || 20;
  const offset = (pageNum - 1) * limit;

  try {
    // Check for non-expired cached content
    const cachedCount = db.prepare(
      "SELECT COUNT(*) as count FROM social_feed WHERE expires_at > datetime('now')"
    ).get().count;

    // If no cached content or all expired, fetch fresh
    if (cachedCount === 0) {
      const content = await fetchAllContent(lang);
      if (content.length > 0) {
        // Clear expired content
        db.prepare("DELETE FROM social_feed WHERE expires_at <= datetime('now')").run();

        const insert = db.prepare(`
          INSERT INTO social_feed (platform, external_id, title, thumbnail, description, author, views, duration, source_url, embed_url, search_query, language)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `);
        const insertMany = db.transaction((rows) => {
          for (const row of rows) {
            insert.run(
              row.platform, row.external_id, row.title, row.thumbnail,
              row.description, row.author, row.views, row.duration,
              row.source_url, row.embed_url, row.search_query, row.language
            );
          }
        });
        insertMany(content);
      }
    }

    // Build query with optional platform filter
    let query = "SELECT * FROM social_feed WHERE expires_at > datetime('now')";
    const params = [];

    if (platform && platform !== 'all') {
      query += ' AND platform = ?';
      params.push(platform);
    }

    query += ' ORDER BY id DESC LIMIT ? OFFSET ?';
    params.push(limit, offset);

    const feed = db.prepare(query).all(...params);

    const totalQuery = platform && platform !== 'all'
      ? db.prepare("SELECT COUNT(*) as count FROM social_feed WHERE expires_at > datetime('now') AND platform = ?").get(platform)
      : db.prepare("SELECT COUNT(*) as count FROM social_feed WHERE expires_at > datetime('now')").get();

    res.json({
      feed,
      pagination: {
        page: pageNum,
        limit,
        total: totalQuery.count,
        totalPages: Math.ceil(totalQuery.count / limit),
      },
    });
  } catch (err) {
    console.error('Feed error:', err.message);
    // Fallback: return whatever is in DB even if expired
    const feed = db.prepare('SELECT * FROM social_feed ORDER BY id DESC LIMIT ? OFFSET ?').all(limit, offset);
    res.json({ feed, pagination: { page: pageNum, limit, total: feed.length, totalPages: 1 } });
  }
});

// Search content across platforms
router.get('/search', async (req, res) => {
  const { q, platform } = req.query;
  if (!q) {
    return res.status(400).json({ error: 'Search query required' });
  }

  try {
    const results = await searchContent(q, platform || 'youtube', 10);
    res.json({ results });
  } catch (err) {
    console.error('Search error:', err.message);
    res.status(500).json({ error: 'Search failed' });
  }
});

// Force refresh cached content
router.post('/feed/refresh', async (req, res) => {
  const db = getDb();
  const { language } = req.body;
  const lang = language || 'ko';

  try {
    // Clear all cached content
    db.prepare('DELETE FROM social_feed').run();

    // Fetch fresh
    const content = await fetchAllContent(lang);
    if (content.length > 0) {
      const insert = db.prepare(`
        INSERT INTO social_feed (platform, external_id, title, thumbnail, description, author, views, duration, source_url, embed_url, search_query, language)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `);
      const insertMany = db.transaction((rows) => {
        for (const row of rows) {
          insert.run(
            row.platform, row.external_id, row.title, row.thumbnail,
            row.description, row.author, row.views, row.duration,
            row.source_url, row.embed_url, row.search_query, row.language
          );
        }
      });
      insertMany(content);
    }

    const feed = db.prepare('SELECT * FROM social_feed ORDER BY id DESC').all();
    res.json({ feed, refreshed: true });
  } catch (err) {
    console.error('Refresh error:', err.message);
    res.status(500).json({ error: 'Refresh failed' });
  }
});

// Get user posts
router.get('/posts', isAuthenticated, (req, res) => {
  const db = getDb();
  const posts = db.prepare(
    'SELECT * FROM user_posts WHERE user_id = ? ORDER BY created_at DESC'
  ).all(req.user.id);
  res.json({ posts });
});

// Create post
router.post('/posts', isAuthenticated, (req, res) => {
  const db = getDb();
  const userId = req.user.id;
  const { image, caption, language } = req.body;
  const lang = language || 'ko';

  const result = db.prepare(
    'INSERT INTO user_posts (user_id, image, caption, points) VALUES (?, ?, ?, 50)'
  ).run(userId, image || '', caption || '');

  addPoints(userId, 'post_shared', 50,
    lang === 'ko' ? '포스팅' : lang === 'en' ? 'Post shared' : '发布帖子'
  );

  unlockAchievement(userId, 'firstPost');
  checkAchievements(userId);

  const post = db.prepare('SELECT * FROM user_posts WHERE id = ?').get(result.lastInsertRowid);
  res.json({ post, points_awarded: 50 });
});

// Share post (awards points)
router.post('/posts/:id/share', isAuthenticated, (req, res) => {
  const db = getDb();
  const userId = req.user.id;
  const { language } = req.body;
  const lang = language || 'ko';

  const post = db.prepare('SELECT * FROM user_posts WHERE id = ? AND user_id = ?').get(req.params.id, userId);
  if (!post) {
    return res.status(404).json({ error: 'Post not found' });
  }

  addPoints(userId, 'post_shared', 50,
    lang === 'ko' ? '포스트 공유' : lang === 'en' ? 'Post shared' : '分享帖子'
  );

  res.json({ message: 'Post shared', points_awarded: 50 });
});

// Watch video (awards points)
router.post('/feed/:id/watch', isAuthenticated, (req, res) => {
  const db = getDb();
  const userId = req.user.id;
  const { language } = req.body;
  const lang = language || 'ko';

  const video = db.prepare('SELECT * FROM social_feed WHERE id = ?').get(req.params.id);
  if (!video) {
    return res.status(404).json({ error: 'Video not found' });
  }

  // Record watch history
  db.prepare('INSERT INTO social_watch_history (user_id, feed_id) VALUES (?, ?)').run(userId, video.id);

  addPoints(userId, 'video_watched', 2,
    lang === 'ko' ? '영상 시청' : lang === 'en' ? 'Video watched' : '观看视频'
  );

  res.json({ message: 'Video watched', points_awarded: 2 });
});

module.exports = router;
