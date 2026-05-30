const pool = require('../config/db');

// GET all transactions + optional filters
exports.getAll = async (req, res) => {
  try {
    const { type, category, month, year } = req.query;
    let query = 'SELECT * FROM transactions WHERE user_id = ?';
    const params = [req.user.id];

    if (type) { query += ' AND type = ?'; params.push(type); }
    if (category) { query += ' AND category = ?'; params.push(category); }
    if (month) { query += ' AND MONTH(date) = ?'; params.push(month); }
    if (year) { query += ' AND YEAR(date) = ?'; params.push(year); }

    query += ' ORDER BY date DESC, created_at DESC';
    const [rows] = await pool.query(query, params);
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

// GET single transaction
exports.getOne = async (req, res) => {
  try {
    const [rows] = await pool.query(
      'SELECT * FROM transactions WHERE id = ? AND user_id = ?',
      [req.params.id, req.user.id]
    );
    if (rows.length === 0) return res.status(404).json({ message: 'Not found' });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};

// GET summary stats (total income, expenses, balance for current month)
exports.getSummary = async (req, res) => {
  try {
    const now = new Date();
    const month = req.query.month || (now.getMonth() + 1);
    const year = req.query.year || now.getFullYear();

    const [rows] = await pool.query(
      `SELECT 
        SUM(CASE WHEN type='income' THEN amount ELSE 0 END) AS total_income,
        SUM(CASE WHEN type='expense' THEN amount ELSE 0 END) AS total_expenses,
        SUM(CASE WHEN type='income' THEN amount ELSE -amount END) AS balance
       FROM transactions
       WHERE user_id = ? AND MONTH(date) = ? AND YEAR(date) = ?`,
      [req.user.id, month, year]
    );

    const [categoryBreakdown] = await pool.query(
      `SELECT category, SUM(amount) AS total
       FROM transactions
       WHERE user_id = ? AND type='expense' AND MONTH(date) = ? AND YEAR(date) = ?
       GROUP BY category ORDER BY total DESC`,
      [req.user.id, month, year]
    );

    res.json({
      ...rows[0],
      categoryBreakdown,
      month: Number(month),
      year: Number(year),
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

// POST create transaction
exports.create = async (req, res) => {
  try {
    const { type, amount, category, description, date } = req.body;
    if (!type || !amount || !category || !date) {
      return res.status(400).json({ message: 'type, amount, category, and date are required' });
    }
    const [result] = await pool.query(
      'INSERT INTO transactions (user_id, type, amount, category, description, date) VALUES (?, ?, ?, ?, ?, ?)',
      [req.user.id, type, parseFloat(amount), category, description || '', date]
    );
    const [rows] = await pool.query('SELECT * FROM transactions WHERE id = ?', [result.insertId]);
    res.status(201).json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

// PUT update transaction
exports.update = async (req, res) => {
  try {
    const { type, amount, category, description, date } = req.body;
    const [check] = await pool.query(
      'SELECT id FROM transactions WHERE id = ? AND user_id = ?',
      [req.params.id, req.user.id]
    );
    if (check.length === 0) return res.status(404).json({ message: 'Not found' });

    await pool.query(
      'UPDATE transactions SET type=?, amount=?, category=?, description=?, date=? WHERE id=?',
      [type, parseFloat(amount), category, description || '', date, req.params.id]
    );
    const [rows] = await pool.query('SELECT * FROM transactions WHERE id = ?', [req.params.id]);
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};

// DELETE transaction
exports.remove = async (req, res) => {
  try {
    const [check] = await pool.query(
      'SELECT id FROM transactions WHERE id = ? AND user_id = ?',
      [req.params.id, req.user.id]
    );
    if (check.length === 0) return res.status(404).json({ message: 'Not found' });
    await pool.query('DELETE FROM transactions WHERE id = ?', [req.params.id]);
    res.json({ message: 'Deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};
