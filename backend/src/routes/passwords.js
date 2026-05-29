const router = require('express').Router();
const auth = require('../middleware/auth');
const pool = require('../config/db');

router.get('/', auth, async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM passwords WHERE user_id = ? ORDER BY created_at DESC', [req.user.id]);
    res.json(rows);
  } catch (err) { res.status(500).json({ message: 'Server error' }); }
});

router.post('/', auth, async (req, res) => {
  res.status(201).json({ message: 'passwords route - POST coming soon' });
});

router.put('/:id', auth, async (req, res) => {
  res.json({ message: 'passwords route - PUT coming soon' });
});

router.delete('/:id', auth, async (req, res) => {
  res.json({ message: 'passwords route - DELETE coming soon' });
});

module.exports = router;
