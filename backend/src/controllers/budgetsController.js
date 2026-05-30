const pool = require('../config/db');

exports.getAll = async (req, res) => {
  try {
    const now = new Date();
    const month = req.query.month || (now.getMonth() + 1);
    const year = req.query.year || now.getFullYear();

    const [budgets] = await pool.query(
      'SELECT * FROM budgets WHERE user_id = ? AND month = ? AND year = ?',
      [req.user.id, month, year]
    );

    // Attach actual spending per category
    const [spending] = await pool.query(
      `SELECT category, SUM(amount) AS spent
       FROM transactions
       WHERE user_id = ? AND type='expense' AND MONTH(date)=? AND YEAR(date)=?
       GROUP BY category`,
      [req.user.id, month, year]
    );

    const spendMap = {};
    spending.forEach(s => { spendMap[s.category] = parseFloat(s.spent); });

    const result = budgets.map(b => ({
      ...b,
      spent: spendMap[b.category] || 0,
    }));

    res.json(result);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.create = async (req, res) => {
  try {
    const { category, limit, month, year } = req.body;
    if (!category || !limit) return res.status(400).json({ message: 'category and limit are required' });

    const now = new Date();
    const m = month || (now.getMonth() + 1);
    const y = year || now.getFullYear();

    // Upsert — update if exists for same month/year/category
    const [existing] = await pool.query(
      'SELECT id FROM budgets WHERE user_id=? AND category=? AND month=? AND year=?',
      [req.user.id, category, m, y]
    );

    if (existing.length > 0) {
      await pool.query('UPDATE budgets SET `limit`=? WHERE id=?', [parseFloat(limit), existing[0].id]);
      const [rows] = await pool.query('SELECT * FROM budgets WHERE id=?', [existing[0].id]);
      return res.json(rows[0]);
    }

    const [result] = await pool.query(
      'INSERT INTO budgets (user_id, category, `limit`, month, year) VALUES (?, ?, ?, ?, ?)',
      [req.user.id, category, parseFloat(limit), m, y]
    );
    const [rows] = await pool.query('SELECT * FROM budgets WHERE id=?', [result.insertId]);
    res.status(201).json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.update = async (req, res) => {
  try {
    const { limit } = req.body;
    const [check] = await pool.query('SELECT id FROM budgets WHERE id=? AND user_id=?', [req.params.id, req.user.id]);
    if (check.length === 0) return res.status(404).json({ message: 'Not found' });

    await pool.query('UPDATE budgets SET `limit`=? WHERE id=?', [parseFloat(limit), req.params.id]);
    const [rows] = await pool.query('SELECT * FROM budgets WHERE id=?', [req.params.id]);
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};

exports.remove = async (req, res) => {
  try {
    const [check] = await pool.query('SELECT id FROM budgets WHERE id=? AND user_id=?', [req.params.id, req.user.id]);
    if (check.length === 0) return res.status(404).json({ message: 'Not found' });
    await pool.query('DELETE FROM budgets WHERE id=?', [req.params.id]);
    res.json({ message: 'Deleted' });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};
