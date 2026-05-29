const router = require('express').Router();
const auth = require('../middleware/auth');
const pool = require('../config/db');

// GET all transactions
router.get('/', auth, async (req, res) => {
  try {
    const [rows] = await pool.query(
      'SELECT * FROM transactions WHERE user_id = ? ORDER BY date DESC',
      [req.user.id]
    );
    res.json(rows);
  } catch (err) { res.status(500).json({ message: 'Server error' }); }
});

// POST new transaction
router.post('/', auth, async (req, res) => {
  try {
    const { type, amount, category, description, date } = req.body;
    const [result] = await pool.query(
      'INSERT INTO transactions (user_id, type, amount, category, description, date) VALUES (?, ?, ?, ?, ?, ?)',
      [req.user.id, type, amount, category, description, date]
    );
    res.status(201).json({ id: result.insertId, ...req.body, userId: req.user.id });
  } catch (err) { res.status(500).json({ message: 'Server error' }); }
});

// PUT update transaction
router.put('/:id', auth, async (req, res) => {
  try {
    const { type, amount, category, description, date } = req.body;
    await pool.query(
      'UPDATE transactions SET type=?, amount=?, category=?, description=?, date=? WHERE id=? AND user_id=?',
      [type, amount, category, description, date, req.params.id, req.user.id]
    );
    res.json({ message: 'Updated' });
  } catch (err) { res.status(500).json({ message: 'Server error' }); }
});

// DELETE transaction
router.delete('/:id', auth, async (req, res) => {
  try {
    await pool.query('DELETE FROM transactions WHERE id=? AND user_id=?', [req.params.id, req.user.id]);
    res.json({ message: 'Deleted' });
  } catch (err) { res.status(500).json({ message: 'Server error' }); }
});

module.exports = router;
