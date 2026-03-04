const ytsr = require('ytsr');
const Parser = require('rss-parser');
const axios = require('axios');

const rssParser = new Parser({
  timeout: 8000,
  headers: { 'User-Agent': 'Mozilla/5.0 (compatible; ChikaChika/1.0)' },
});

// Search queries by language
const SEARCH_QUERIES = {
  ko: ['올바른 칫솔질 방법', '치아 건강 관리', '치과 치료 후기'],
  en: ['proper brushing technique', 'dental care tips', 'flossing tutorial'],
  cn: ['正确刷牙方法', '牙齿健康', '口腔护理技巧'],
};

// TikTok search queries — we search YouTube for "tiktok dental" to find reposts
const TIKTOK_SEARCH_QUERIES = {
  ko: ['틱톡 치과 shorts', '치과의사 틱톡'],
  en: ['tiktok dentist viral shorts', 'dental tiktok compilation'],
  cn: ['牙医 tiktok'],
};

// RSS feeds for dental health articles (working feeds)
const RSS_FEEDS = [
  { url: 'https://www.ada.org/en/publications/ada-news/rss', name: 'ADA News' },
  { url: 'https://www.dentistrytoday.com/feed/', name: 'Dentistry Today' },
  { url: 'https://blog.therabreath.com/feed/', name: 'TheraBreath Blog' },
];

function formatViewCount(count) {
  if (!count && count !== 0) return '';
  const n = typeof count === 'string' ? parseInt(count.replace(/,/g, ''), 10) : count;
  if (isNaN(n)) return count.toString();
  if (n >= 1000000) return `${(n / 1000000).toFixed(1)}M`;
  if (n >= 1000) return `${(n / 1000).toFixed(1)}K`;
  return n.toString();
}

// Fetch YouTube videos using ytsr (no API key needed)
async function fetchYouTube(query, limit = 6) {
  try {
    const filters = await ytsr.getFilters(query);
    const videoFilter = filters.get('Type')?.get('Video');
    const results = await ytsr(videoFilter?.url || query, { limit: limit + 4 });

    return results.items
      .filter(item => item.type === 'video' && item.title)
      .slice(0, limit)
      .map(item => ({
        platform: 'youtube',
        external_id: item.id || '',
        title: item.title || '',
        thumbnail: item.bestThumbnail?.url || (item.id ? `https://img.youtube.com/vi/${item.id}/mqdefault.jpg` : ''),
        description: item.description || '',
        author: item.author?.name || '',
        views: formatViewCount(item.views),
        duration: item.duration || '',
        source_url: item.url || '',
        embed_url: item.id ? `https://www.youtube.com/embed/${item.id}` : '',
        search_query: query,
      }));
  } catch (err) {
    console.error(`YouTube fetch error for "${query}":`, err.message);
    return [];
  }
}

// Fetch TikTok-style content by searching YouTube for TikTok dental compilations/reposts
async function fetchTikTokContent(language = 'ko') {
  const queries = TIKTOK_SEARCH_QUERIES[language] || TIKTOK_SEARCH_QUERIES.en;
  const results = [];

  for (const query of queries.slice(0, 1)) {
    try {
      const videos = await fetchYouTube(query, 4);
      results.push(...videos.map(v => ({ ...v, platform: 'tiktok' })));
    } catch (err) {
      console.error(`TikTok content fetch error:`, err.message);
    }
  }

  return results;
}

// Fetch dental health articles via RSS
async function fetchArticles(limit = 5) {
  const allArticles = [];

  for (const feed of RSS_FEEDS) {
    try {
      const parsed = await rssParser.parseURL(feed.url);
      const articles = (parsed.items || []).slice(0, limit).map(item => ({
        platform: 'article',
        external_id: item.guid || item.link || '',
        title: item.title || '',
        thumbnail: item.enclosure?.url || '',
        description: (item.contentSnippet || item.content || '').replace(/<[^>]*>/g, '').slice(0, 200),
        author: item.creator || feed.name,
        views: '',
        duration: '',
        source_url: item.link || '',
        embed_url: item.link || '',
        search_query: 'dental health articles',
      }));
      allArticles.push(...articles);
    } catch (err) {
      console.error(`RSS fetch error for ${feed.name}:`, err.message);
    }
  }

  return allArticles;
}

// Main fetch function — gets content from all platforms
async function fetchAllContent(language = 'ko') {
  const queries = SEARCH_QUERIES[language] || SEARCH_QUERIES.ko;

  // Fetch YouTube, TikTok-style, and articles in parallel
  const youtubePromises = queries.map(q => fetchYouTube(q, 4));
  const [youtubeResults, tiktokResults, articleResults] = await Promise.all([
    Promise.all(youtubePromises),
    fetchTikTokContent(language),
    fetchArticles(5),
  ]);

  const youtube = youtubeResults.flat();

  // Deduplicate by external_id
  const seen = new Set();
  const allContent = [];

  for (const item of [...youtube, ...tiktokResults, ...articleResults]) {
    const key = `${item.platform}:${item.external_id}`;
    if (!seen.has(key) && item.title) {
      seen.add(key);
      allContent.push({ ...item, language });
    }
  }

  return allContent;
}

// Search a specific query on YouTube
async function searchContent(query, platform = 'youtube', limit = 10) {
  if (platform === 'youtube' || platform === 'all') {
    return fetchYouTube(query, limit);
  }
  if (platform === 'tiktok') {
    const results = await fetchYouTube(`${query} tiktok shorts`, limit);
    return results.map(v => ({ ...v, platform: 'tiktok' }));
  }
  return [];
}

module.exports = {
  fetchAllContent,
  searchContent,
  fetchYouTube,
  fetchTikTokContent,
  fetchArticles,
};
