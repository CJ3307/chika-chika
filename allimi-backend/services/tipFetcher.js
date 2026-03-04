const Parser = require('rss-parser');
const { getDb } = require('../db/database');

const rssParser = new Parser({
  timeout: 8000,
  headers: { 'User-Agent': 'Mozilla/5.0 (compatible; ChikaChika/1.0)' },
});

const TIP_RSS_FEEDS = [
  { url: 'https://www.dentistrytoday.com/feed/', name: 'Dentistry Today' },
  { url: 'https://blog.therabreath.com/feed/', name: 'TheraBreath Blog' },
];

// Curated dental health tips per language
const CURATED_TIPS = {
  ko: [
    '칫솔은 3개월마다 교체하세요. 모가 벌어진 칫솔은 세정력이 떨어집니다.',
    '하루 2회, 최소 2분간 양치하세요. 부드러운 원형 동작으로 잇몸을 보호하세요.',
    '치실은 양치 전에 사용하면 치약 성분이 치아 사이까지 도달합니다.',
    '양치 후 30분간은 음식 섭취를 피하세요. 치약의 불소가 작용할 시간이 필요합니다.',
    '혀도 닦아주세요! 혀 표면의 세균이 구취의 주요 원인입니다.',
    '탄산음료를 마신 후 바로 양치하지 마세요. 산성이 에나멜을 약화시킨 상태입니다.',
    '전동칫솔은 수동 칫솔보다 플라크 제거 효과가 21% 높습니다.',
    '잇몸에서 피가 나면 양치를 멈추지 마세요. 부드럽게 계속 닦아 잇몸을 건강하게 만드세요.',
    '불소 치약을 사용하면 충치 발생률을 최대 40%까지 줄일 수 있습니다.',
    '취침 전 양치가 가장 중요합니다. 수면 중 타액 분비가 줄어 세균이 번식하기 쉽습니다.',
    '양치 시 잇몸에서 치아 방향으로 쓸어내리듯 닦으세요.',
    '구강청결제는 양치를 대체할 수 없습니다. 보조 수단으로만 사용하세요.',
    '치과 정기검진은 6개월에 한 번 받는 것이 좋습니다.',
    '단 음식을 먹은 후에는 물로 입을 헹구세요. 산성 환경을 중화시킵니다.',
    '치아 미백 후에는 색소가 진한 음식을 48시간 동안 피하세요.',
    '스트레스는 이갈이의 주요 원인입니다. 취침 전 턱 근육을 이완시켜 주세요.',
    '칼슘과 비타민D가 풍부한 음식은 치아 건강에 도움이 됩니다.',
    '양치할 때 너무 세게 닦으면 잇몸이 후퇴할 수 있습니다. 부드럽게 닦으세요.',
    '물을 자주 마시면 구강 건조를 예방하고 세균 번식을 억제합니다.',
    '치실 사용 시 치아를 감싸듯 C자 모양으로 사용하세요.',
    '교정 중에는 치간칫솔을 사용하여 장치 주변을 깨끗이 하세요.',
    '임신 중 잇몸 질환이 악화될 수 있으므로 구강 관리에 더 신경 쓰세요.',
    '커피와 차는 치아 착색을 유발합니다. 빨대를 사용하면 접촉을 줄일 수 있습니다.',
    '아이의 첫 치과 방문은 첫 번째 이가 나온 후 6개월 이내가 좋습니다.',
    '잇몸이 붓거나 아프면 따뜻한 소금물로 가글하세요.',
    '양치 순서를 바꿔보세요. 항상 같은 곳부터 시작하면 마지막 부분이 소홀해집니다.',
    '음식을 꼭꼭 씹어 먹으면 타액 분비가 촉진되어 자연 세정 효과가 있습니다.',
    '스포츠 활동 시 마우스가드를 착용하면 치아 부상을 예방할 수 있습니다.',
    '당뇨병 환자는 잇몸 질환 위험이 높으므로 구강 관리가 더욱 중요합니다.',
    '밤에 이를 가는 습관이 있다면 치과에서 나이트가드를 맞추세요.',
  ],
  en: [
    'Replace your toothbrush every 3 months. Worn bristles are less effective at cleaning.',
    'Brush twice daily for at least 2 minutes. Use gentle circular motions to protect your gums.',
    'Floss before brushing so toothpaste can reach between your teeth more effectively.',
    'Wait 30 minutes after brushing before eating. Fluoride needs time to work on your teeth.',
    'Don\'t forget to brush your tongue! Bacteria on the tongue surface is a leading cause of bad breath.',
    'Don\'t brush immediately after drinking soda. The acid weakens your enamel temporarily.',
    'Electric toothbrushes remove 21% more plaque than manual toothbrushes.',
    'If your gums bleed when brushing, don\'t stop. Continue brushing gently to improve gum health.',
    'Fluoride toothpaste can reduce cavities by up to 40%.',
    'Brushing before bed is the most important. Saliva production decreases during sleep, letting bacteria thrive.',
    'Brush from the gumline toward the teeth in a sweeping motion.',
    'Mouthwash cannot replace brushing. Use it only as a supplement.',
    'Visit your dentist for a checkup every 6 months.',
    'Rinse your mouth with water after eating sweets to neutralize acid.',
    'After teeth whitening, avoid dark-colored foods for 48 hours.',
    'Stress is a major cause of teeth grinding. Relax your jaw muscles before bed.',
    'Foods rich in calcium and vitamin D support dental health.',
    'Brushing too hard can cause gum recession. Use gentle pressure.',
    'Drinking water frequently prevents dry mouth and inhibits bacterial growth.',
    'When flossing, use a C-shaped motion to wrap around each tooth.',
    'During orthodontic treatment, use interdental brushes to clean around brackets.',
    'Pregnancy can worsen gum disease, so pay extra attention to oral care.',
    'Coffee and tea stain teeth. Using a straw can minimize contact.',
    'A child\'s first dental visit should be within 6 months of their first tooth appearing.',
    'If gums are swollen or sore, gargle with warm salt water.',
    'Change your brushing order. Starting at the same spot every time may leave some areas underserved.',
    'Chewing food thoroughly stimulates saliva production, which naturally cleans teeth.',
    'Wearing a mouthguard during sports can prevent dental injuries.',
    'People with diabetes have a higher risk of gum disease and should prioritize oral care.',
    'If you grind your teeth at night, ask your dentist about a night guard.',
  ],
  cn: [
    '每3个月更换一次牙刷。磨损的刷毛清洁效果会降低。',
    '每天刷两次，至少刷2分钟。用温和的圆形动作保护牙龈。',
    '先用牙线再刷牙，这样牙膏成分能更好地到达牙齿之间。',
    '刷牙后30分钟内避免进食。氟化物需要时间在牙齿上发挥作用。',
    '别忘了刷舌头！舌面上的细菌是口臭的主要原因。',
    '喝碳酸饮料后不要马上刷牙。酸性会暂时削弱牙釉质。',
    '电动牙刷比手动牙刷多去除21%的牙菌斑。',
    '如果刷牙时牙龈出血，不要停止。继续轻轻刷以改善牙龈健康。',
    '含氟牙膏可以将蛀牙减少高达40%。',
    '睡前刷牙最重要。睡眠时唾液分泌减少，细菌容易繁殖。',
    '从牙龈线向牙齿方向以扫刷动作刷牙。',
    '漱口水不能替代刷牙，只能作为补充使用。',
    '每6个月进行一次牙科检查。',
    '吃甜食后用水漱口以中和酸性环境。',
    '牙齿美白后48小时内避免深色食物。',
    '压力是磨牙的主要原因。睡前放松下颌肌肉。',
    '富含钙和维生素D的食物有助于牙齿健康。',
    '刷牙太用力会导致牙龈退缩。请轻柔刷牙。',
    '经常喝水可以防止口干并抑制细菌生长。',
    '使用牙线时，用C形动作包裹每颗牙齿。',
    '正畸治疗期间，使用牙间刷清洁托槽周围。',
    '怀孕期间牙龈疾病可能加重，要格外注意口腔护理。',
    '咖啡和茶会导致牙齿着色。使用吸管可以减少接触。',
    '孩子的第一次牙科就诊应在第一颗牙齿萌出后6个月内进行。',
    '如果牙龈肿胀或疼痛，用温盐水漱口。',
    '改变刷牙顺序。每次从同一位置开始可能会忽略某些区域。',
    '充分咀嚼食物可以促进唾液分泌，具有自然清洁效果。',
    '运动时佩戴护齿器可以防止牙齿受伤。',
    '糖尿病患者牙龈疾病风险更高，应更加重视口腔护理。',
    '如果晚上磨牙，请咨询牙医配制夜间护齿器。',
  ],
};

// Fetch a tip from RSS feeds
async function fetchTipFromRSS() {
  for (const feed of TIP_RSS_FEEDS) {
    try {
      const parsed = await rssParser.parseURL(feed.url);
      const items = parsed.items || [];
      if (items.length === 0) continue;

      // Pick a random article
      const item = items[Math.floor(Math.random() * items.length)];
      const snippet = (item.contentSnippet || item.content || '')
        .replace(/<[^>]*>/g, '')
        .trim()
        .slice(0, 200);

      if (snippet.length > 30) {
        return {
          text: snippet,
          source: feed.name,
          source_url: item.link || '',
        };
      }
    } catch (err) {
      console.error(`Tip RSS fetch error for ${feed.name}:`, err.message);
    }
  }
  return null;
}

// Get the current active tip (from DB cache or fresh fetch)
async function getCurrentTip(language = 'ko') {
  const db = getDb();

  // Check for unexpired tip
  const cached = db.prepare(
    "SELECT * FROM dental_tips WHERE language = ? AND expires_at > datetime('now') ORDER BY fetched_at DESC LIMIT 1"
  ).get(language);

  if (cached) {
    return { text: cached.tip_text, source: cached.source, source_url: cached.source_url };
  }

  // Try RSS for English tips (RSS feeds are in English)
  let tip = null;
  if (language === 'en') {
    tip = await fetchTipFromRSS();
  }

  // Fallback to curated tips
  if (!tip) {
    const tips = CURATED_TIPS[language] || CURATED_TIPS.ko;
    // Pick based on current 30-min slot to ensure consistency within the window
    const slotIndex = Math.floor(Date.now() / (30 * 60 * 1000)) % tips.length;
    tip = { text: tips[slotIndex], source: '', source_url: '' };
  }

  // Cache in DB
  db.prepare(
    "INSERT INTO dental_tips (tip_text, source, source_url, language) VALUES (?, ?, ?, ?)"
  ).run(tip.text, tip.source, tip.source_url, language);

  return tip;
}

module.exports = { getCurrentTip };
