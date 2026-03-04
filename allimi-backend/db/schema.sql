-- Chika Chika (치카치카) Database Schema

CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  provider TEXT NOT NULL,
  provider_id TEXT NOT NULL,
  name TEXT NOT NULL DEFAULT '',
  email TEXT DEFAULT '',
  profile_image TEXT,
  profile_emoji TEXT DEFAULT '😊',
  phone TEXT DEFAULT '',
  birth_date TEXT DEFAULT '',
  gender TEXT DEFAULT '',
  created_at TEXT DEFAULT (datetime('now')),
  UNIQUE(provider, provider_id)
);

CREATE TABLE IF NOT EXISTS survey_responses (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL UNIQUE,
  last_checkup TEXT,
  brushing_frequency TEXT,
  flossing TEXT,
  sensitivity TEXT,
  bleeding TEXT,
  pain_level INTEGER DEFAULT 0,
  pain_location TEXT DEFAULT '',
  brushing_duration TEXT,
  brushing_technique TEXT,
  mouthwash_use TEXT,
  sugar_intake TEXT,
  smoking TEXT,
  dental_history TEXT DEFAULT '[]',
  completed_at TEXT DEFAULT (datetime('now')),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS alarms (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  time TEXT NOT NULL,
  label TEXT NOT NULL,
  enabled INTEGER DEFAULT 1,
  is_recommended INTEGER DEFAULT 0,
  reason TEXT DEFAULT '',
  verified INTEGER DEFAULT 0,
  sub_items TEXT DEFAULT '[]',
  created_at TEXT DEFAULT (datetime('now')),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS brushing_logs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  date TEXT NOT NULL,
  verifications INTEGER DEFAULT 0,
  total_alarms INTEGER DEFAULT 0,
  sub_items_completed TEXT DEFAULT '[]',
  photo_path TEXT,
  timestamp TEXT DEFAULT (datetime('now')),
  UNIQUE(user_id, date),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS appointments (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  clinic_id INTEGER,
  clinic_name TEXT NOT NULL,
  clinic_address TEXT DEFAULT '',
  selected_teeth TEXT DEFAULT '[]',
  tooth_symptoms TEXT DEFAULT '{}',
  date TEXT NOT NULL,
  time TEXT NOT NULL,
  status TEXT DEFAULT 'confirmed',
  created_at TEXT DEFAULT (datetime('now')),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS reward_points (
  user_id INTEGER PRIMARY KEY,
  total_points INTEGER DEFAULT 0,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS points_history (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  action TEXT NOT NULL,
  points INTEGER NOT NULL,
  description TEXT DEFAULT '',
  created_at TEXT DEFAULT (datetime('now')),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS achievements (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  achievement_type TEXT NOT NULL,
  unlocked INTEGER DEFAULT 0,
  unlocked_at TEXT,
  UNIQUE(user_id, achievement_type),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS user_posts (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  image TEXT DEFAULT '',
  caption TEXT DEFAULT '',
  likes INTEGER DEFAULT 0,
  comments INTEGER DEFAULT 0,
  points INTEGER DEFAULT 0,
  created_at TEXT DEFAULT (datetime('now')),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS user_settings (
  user_id INTEGER PRIMARY KEY,
  notifications INTEGER DEFAULT 1,
  sound INTEGER DEFAULT 1,
  vibration INTEGER DEFAULT 1,
  theme TEXT DEFAULT 'light',
  auto_backup INTEGER DEFAULT 1,
  photo_quality TEXT DEFAULT 'high',
  language TEXT DEFAULT 'ko',
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS clinics (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  address TEXT DEFAULT '',
  location TEXT DEFAULT '',
  distance TEXT DEFAULT '',
  rating REAL DEFAULT 0,
  reviews INTEGER DEFAULT 0,
  is_ad INTEGER DEFAULT 0,
  is_nearby INTEGER DEFAULT 1
);

CREATE TABLE IF NOT EXISTS products (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  price INTEGER NOT NULL,
  image TEXT DEFAULT '',
  category TEXT DEFAULT '',
  rating REAL DEFAULT 0,
  reviews INTEGER DEFAULT 0
);

CREATE TABLE IF NOT EXISTS social_feed (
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
);

CREATE TABLE IF NOT EXISTS social_watch_history (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  feed_id INTEGER NOT NULL,
  watched_at TEXT DEFAULT (datetime('now')),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (feed_id) REFERENCES social_feed(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS dental_tips (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  tip_text TEXT NOT NULL,
  source TEXT DEFAULT '',
  source_url TEXT DEFAULT '',
  language TEXT DEFAULT 'ko',
  fetched_at TEXT DEFAULT (datetime('now')),
  expires_at TEXT DEFAULT (datetime('now', '+30 minutes'))
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_alarms_user ON alarms(user_id);
CREATE INDEX IF NOT EXISTS idx_brushing_logs_user_date ON brushing_logs(user_id, date);
CREATE INDEX IF NOT EXISTS idx_appointments_user ON appointments(user_id);
CREATE INDEX IF NOT EXISTS idx_points_history_user ON points_history(user_id);
CREATE INDEX IF NOT EXISTS idx_achievements_user ON achievements(user_id);
CREATE INDEX IF NOT EXISTS idx_user_posts_user ON user_posts(user_id);
CREATE INDEX IF NOT EXISTS idx_social_feed_platform ON social_feed(platform);
CREATE INDEX IF NOT EXISTS idx_social_feed_expires ON social_feed(expires_at);
CREATE INDEX IF NOT EXISTS idx_social_watch_history_user ON social_watch_history(user_id);
CREATE INDEX IF NOT EXISTS idx_dental_tips_expires ON dental_tips(expires_at);
