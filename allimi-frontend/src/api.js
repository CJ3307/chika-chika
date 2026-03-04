const BASE = '';

async function request(method, path, body) {
  const opts = {
    method,
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
  };
  if (body) opts.body = JSON.stringify(body);
  const res = await fetch(`${BASE}${path}`, opts);
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: res.statusText }));
    throw { status: res.status, ...err };
  }
  return res.json();
}

const api = {
  // Auth
  me: () => request('GET', '/auth/me'),
  demoLogin: (provider) => request('POST', '/auth/demo', { provider }),
  logout: () => request('POST', '/auth/logout'),

  // Profile
  getProfile: () => request('GET', '/api/users/profile'),
  updateProfile: (data) => request('PUT', '/api/users/profile', data),
  updateEmail: (email) => request('PUT', '/api/users/email', { email }),

  // Survey
  getSurvey: () => request('GET', '/api/survey'),
  submitSurvey: (data) => request('POST', '/api/survey', data),
  resetSurvey: () => request('DELETE', '/api/survey'),

  // Alarms
  getAlarms: () => request('GET', '/api/alarms'),
  addAlarm: (time, label) => request('POST', '/api/alarms', { time, label }),
  updateAlarm: (id, data) => request('PUT', `/api/alarms/${id}`, data),
  deleteAlarm: (id) => request('DELETE', `/api/alarms/${id}`),
  verifyAlarm: (id, language) => request('POST', `/api/alarms/${id}/verify`, { language }),
  resetVerifications: () => request('POST', '/api/alarms/reset-verification'),

  // Stats
  getDashboard: (language) => request('GET', `/api/stats/dashboard?language=${language || 'ko'}`),
  getBrushingLog: (limit, offset) => request('GET', `/api/stats/brushing-log?limit=${limit || 30}&offset=${offset || 0}`),

  // Rewards
  getRewards: () => request('GET', '/api/rewards'),
  redeemPoints: (points, description, language) => request('POST', '/api/rewards/redeem', { points, description, language }),

  // Shop
  getProducts: (category) => request('GET', `/api/shop/products${category ? `?category=${category}` : ''}`),
  purchase: (product_id, use_points, language) => request('POST', '/api/shop/purchase', { product_id, use_points, language }),

  // Appointments
  getClinics: (type) => request('GET', `/api/appointments/clinics${type ? `?type=${type}` : ''}`),
  getAppointments: () => request('GET', '/api/appointments'),
  bookAppointment: (data) => request('POST', '/api/appointments', data),
  cancelAppointment: (id) => request('DELETE', `/api/appointments/${id}`),

  // Social
  getFeed: (platform, language, page, limit) => request('GET', `/api/social/feed?platform=${platform || 'all'}&language=${language || 'ko'}&page=${page || 1}&limit=${limit || 20}`),
  searchContent: (query, platform) => request('GET', `/api/social/search?q=${encodeURIComponent(query)}&platform=${platform || 'youtube'}`),
  refreshFeed: (language) => request('POST', '/api/social/feed/refresh', { language }),
  getPosts: () => request('GET', '/api/social/posts'),
  createPost: (image, caption, language) => request('POST', '/api/social/posts', { image, caption, language }),
  sharePost: (id, language) => request('POST', `/api/social/posts/${id}/share`, { language }),
  watchVideo: (id, language) => request('POST', `/api/social/feed/${id}/watch`, { language }),

  // Tips
  getCurrentTip: (language) => request('GET', `/api/tips/current?language=${language || 'ko'}`),

  // Settings
  getSettings: () => request('GET', '/api/settings'),
  updateSettings: (data) => request('PUT', '/api/settings', data),
};

export default api;
