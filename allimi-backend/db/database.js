const Database = require('better-sqlite3');
const path = require('path');
const fs = require('fs');

const DB_PATH = path.join(__dirname, '..', 'allimi.db');

let db;

function getDb() {
  if (!db) {
    db = new Database(DB_PATH);
    db.pragma('journal_mode = WAL');
    db.pragma('foreign_keys = ON');
    initializeSchema();
    seedData();
  }
  return db;
}

function initializeSchema() {
  // Run migration first to handle old schema before applying new schema with indexes
  migrateSchema();
  const schema = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8');
  db.exec(schema);
}

function migrateSchema() {
  // Migrate social_feed table if it has old schema (missing new columns)
  const columns = db.prepare("PRAGMA table_info(social_feed)").all().map(c => c.name);
  // If table doesn't exist yet (fresh DB), skip migration — schema.sql will create it
  if (columns.length === 0) return;
  if (!columns.includes('external_id')) {
    // Old schema detected — recreate social_feed with new columns
    db.exec('DROP TABLE IF EXISTS social_feed');
    db.exec(`CREATE TABLE social_feed (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      platform TEXT NOT NULL,
      external_id TEXT DEFAULT '',
      title TEXT NOT NULL,
      thumbnail TEXT DEFAULT '',
      description TEXT DEFAULT '',
      author TEXT DEFAULT '',
      views TEXT DEFAULT '',
      duration TEXT DEFAULT '',
      source_url TEXT DEFAULT '',
      embed_url TEXT DEFAULT '',
      search_query TEXT DEFAULT '',
      language TEXT DEFAULT 'ko',
      fetched_at TEXT DEFAULT (datetime('now')),
      expires_at TEXT DEFAULT (datetime('now', '+24 hours'))
    )`);
    db.exec(`CREATE TABLE IF NOT EXISTS social_watch_history (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      feed_id INTEGER NOT NULL,
      watched_at TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (feed_id) REFERENCES social_feed(id) ON DELETE CASCADE
    )`);
    db.exec('CREATE INDEX IF NOT EXISTS idx_social_feed_platform ON social_feed(platform)');
    db.exec('CREATE INDEX IF NOT EXISTS idx_social_feed_expires ON social_feed(expires_at)');
    db.exec('CREATE INDEX IF NOT EXISTS idx_social_watch_history_user ON social_watch_history(user_id)');
  }
}

function seedData() {
  // Seed clinics if empty
  const clinicCount = db.prepare('SELECT COUNT(*) as count FROM clinics').get().count;
  if (clinicCount === 0) {
    const insertClinic = db.prepare(
      'INSERT INTO clinics (name, address, location, distance, rating, reviews, is_ad, is_nearby) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
    );
    const clinics = [
      ['서울 스마일 치과', '강남구 역삼동 123-45', '', '0.3km', 4.9, 1234, 1, 1],
      ['강남 프리미엄 치과', '강남구 역삼동 678-90', '', '0.5km', 4.8, 987, 0, 1],
      ['역삼 덴탈 클리닉', '강남구 역삼동 234-56', '', '0.8km', 4.7, 654, 0, 1],
      ['서울대 치과병원', '', '서울 종로구', '', 4.9, 5432, 1, 0],
      ['연세 세브란스 치과', '', '서울 서대문구', '', 4.9, 4321, 0, 0],
      ['부산 화이트 치과', '', '부산 해운대구', '', 4.8, 2345, 0, 0],
      ['대구 튼튼 치과', '', '대구 수성구', '', 4.7, 1876, 1, 0],
    ];
    const insertMany = db.transaction((rows) => {
      for (const row of rows) insertClinic.run(...row);
    });
    insertMany(clinics);
  }

  // Seed products if empty
  const productCount = db.prepare('SELECT COUNT(*) as count FROM products').get().count;
  if (productCount === 0) {
    const insertProduct = db.prepare(
      'INSERT INTO products (name, price, image, category, rating, reviews) VALUES (?, ?, ?, ?, ?, ?)'
    );
    const products = [
      ['오랄비 프로 전동칫솔', 89000, '🪥', 'Toothbrush', 4.8, 2340],
      ['필립스 소닉케어', 125000, '🪥', 'Toothbrush', 4.9, 1890],
      ['센소다인 치약 (민감성)', 8500, '🧴', 'Toothpaste', 4.7, 3421],
      ['리스테린 구강청결제', 12000, '💧', 'Mouthwash', 4.6, 2156],
      ['워터픽 물치실', 78000, '💦', 'Flosser', 4.8, 1567],
      ['치실 (50m)', 4500, '🧵', 'Floss', 4.5, 4231],
      ['혀클리너', 6000, '👅', 'Accessories', 4.4, 892],
      ['미백 치약', 15000, '✨', 'Toothpaste', 4.7, 1234],
    ];
    const insertMany = db.transaction((rows) => {
      for (const row of rows) insertProduct.run(...row);
    });
    insertMany(products);
  }

  // Social feed is now fetched dynamically from YouTube/TikTok/RSS
  // No static seed data needed
}

// Helper: initialize user-related rows after user creation
function initializeUserData(userId) {
  db.prepare('INSERT OR IGNORE INTO reward_points (user_id, total_points) VALUES (?, 0)').run(userId);
  db.prepare('INSERT OR IGNORE INTO user_settings (user_id) VALUES (?)').run(userId);

  const achievementTypes = [
    'firstVerification', 'surveyComplete', 'sevenDayStreak',
    'thirtyDayGoal', 'tenVerifications', 'firstPost'
  ];
  const insertAchievement = db.prepare(
    'INSERT OR IGNORE INTO achievements (user_id, achievement_type, unlocked) VALUES (?, ?, 0)'
  );
  for (const type of achievementTypes) {
    insertAchievement.run(userId, type);
  }
}

// Helper: add points
function addPoints(userId, action, points, description) {
  db.prepare('UPDATE reward_points SET total_points = total_points + ? WHERE user_id = ?').run(points, userId);
  db.prepare(
    'INSERT INTO points_history (user_id, action, points, description) VALUES (?, ?, ?, ?)'
  ).run(userId, action, points, description);
}

// Helper: calculate streak
function calculateStreak(userId) {
  const logs = db.prepare(
    'SELECT date, verifications FROM brushing_logs WHERE user_id = ? AND verifications > 0 ORDER BY date DESC'
  ).all(userId);

  if (logs.length === 0) return 0;

  let streak = 0;
  const today = new Date().toISOString().split('T')[0];
  let checkDate = new Date(today);

  for (let i = 0; i < 365; i++) {
    const dateStr = checkDate.toISOString().split('T')[0];
    const log = logs.find(l => l.date === dateStr);
    if (log) {
      streak++;
      checkDate.setDate(checkDate.getDate() - 1);
    } else {
      break;
    }
  }

  return streak;
}

// Helper: unlock achievement
function unlockAchievement(userId, type) {
  db.prepare(
    "UPDATE achievements SET unlocked = 1, unlocked_at = datetime('now') WHERE user_id = ? AND achievement_type = ? AND unlocked = 0"
  ).run(userId, type);
}

// Helper: check and update achievements
function checkAchievements(userId) {
  const totalVerifications = db.prepare(
    'SELECT COALESCE(SUM(verifications), 0) as total FROM brushing_logs WHERE user_id = ?'
  ).get(userId).total;

  const streak = calculateStreak(userId);
  const postCount = db.prepare('SELECT COUNT(*) as count FROM user_posts WHERE user_id = ?').get(userId).count;

  if (totalVerifications > 0) unlockAchievement(userId, 'firstVerification');
  if (totalVerifications >= 10) unlockAchievement(userId, 'tenVerifications');
  if (streak >= 7) unlockAchievement(userId, 'sevenDayStreak');
  if (streak >= 30) unlockAchievement(userId, 'thirtyDayGoal');
  if (postCount > 0) unlockAchievement(userId, 'firstPost');

  // Streak bonuses
  const milestones = [7, 14, 21, 28, 35, 42];
  const claimedBonuses = db.prepare(
    "SELECT action FROM points_history WHERE user_id = ? AND action LIKE 'streak_bonus_%'"
  ).all(userId).map(r => parseInt(r.action.replace('streak_bonus_', '')));

  for (const m of milestones) {
    if (streak >= m && !claimedBonuses.includes(m)) {
      addPoints(userId, `streak_bonus_${m}`, 20, `${m}-day streak bonus`);
    }
  }
}

module.exports = {
  getDb,
  initializeUserData,
  addPoints,
  calculateStreak,
  unlockAchievement,
  checkAchievements,
};
