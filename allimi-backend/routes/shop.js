const express = require('express');
const { getDb, addPoints } = require('../db/database');
const { isAuthenticated } = require('../middleware/auth');

const router = express.Router();

// List products
router.get('/products', (req, res) => {
  const db = getDb();
  const category = req.query.category;

  let products;
  if (category) {
    products = db.prepare('SELECT * FROM products WHERE category = ?').all(category);
  } else {
    products = db.prepare('SELECT * FROM products').all();
  }

  res.json({ products });
});

// Purchase with points
router.post('/purchase', isAuthenticated, (req, res) => {
  const db = getDb();
  const userId = req.user.id;
  const { product_id, use_points, language } = req.body;
  const lang = language || 'ko';

  const product = db.prepare('SELECT * FROM products WHERE id = ?').get(product_id);
  if (!product) {
    return res.status(404).json({ error: 'Product not found' });
  }

  if (use_points) {
    const current = db.prepare('SELECT total_points FROM reward_points WHERE user_id = ?').get(userId);
    const pointsNeeded = Math.floor(product.price / 10); // 10원 = 1 point

    if (!current || current.total_points < pointsNeeded) {
      return res.status(400).json({ error: 'Insufficient points', points_needed: pointsNeeded });
    }

    db.prepare('UPDATE reward_points SET total_points = total_points - ? WHERE user_id = ?').run(pointsNeeded, userId);
    db.prepare(
      'INSERT INTO points_history (user_id, action, points, description) VALUES (?, ?, ?, ?)'
    ).run(userId, 'purchase', -pointsNeeded,
      lang === 'ko' ? `${product.name} 구매` : `Purchased ${product.name}`
    );
  }

  res.json({
    message: lang === 'ko' ? '주문 완료!' : lang === 'en' ? 'Order placed!' : '订单已下！',
    product: product.name,
    use_points
  });
});

module.exports = router;
