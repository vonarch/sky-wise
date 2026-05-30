const pool = require('../config/db');

exports.getAll = async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM bills WHERE user_id=? ORDER BY due_day ASC', [req.user.id]);
    res.json(rows);
  } catch (err) { res.status(500).json({ message: 'Server error' }); }
};

exports.create = async (req, res) => {
  try {
    const { name, amount, due_day, category, is_recurring } = req.body;
    if (!name || !amount || !due_day) return res.status(400).json({ message: 'name, amount, due_day required' });

    const now = new Date();
    let nextDue = new Date(now.getFullYear(), now.getMonth(), parseInt(due_day));
    if (nextDue < now) nextDue.setMonth(nextDue.getMonth() + 1);
    const nextDueStr = nextDue.toISOString().split('T')[0];

    const [result] = await pool.query(
      'INSERT INTO bills (user_id, name, amount, due_day, category, is_recurring, next_due_date) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [req.user.id, name, parseFloat(amount), parseInt(due_day), category || 'General', is_recurring !== false, nextDueStr]
    );
    const [rows] = await pool.query('SELECT * FROM bills WHERE id=?', [result.insertId]);
    res.status(201).json(rows[0]);
  } catch (err) { console.error(err); res.status(500).json({ message: 'Server error' }); }
};

exports.markPaid = async (req, res) => {
  try {
    const [check] = await pool.query('SELECT * FROM bills WHERE id=? AND user_id=?', [req.params.id, req.user.id]);
    if (check.length === 0) return res.status(404).json({ message: 'Not found' });
    const bill = check[0];

    // If recurring, advance next due date by 1 month
    let nextDue = new Date(bill.next_due_date);
    if (bill.is_recurring) nextDue.setMonth(nextDue.getMonth() + 1);
    const nextDueStr = nextDue.toISOString().split('T')[0];

    await pool.query('UPDATE bills SET is_paid=1, next_due_date=? WHERE id=?', [nextDueStr, req.params.id]);
    const [rows] = await pool.query('SELECT * FROM bills WHERE id=?', [req.params.id]);
    res.json(rows[0]);
  } catch (err) { res.status(500).json({ message: 'Server error' }); }
};

exports.update = async (req, res) => {
  try {
    const { name, amount, due_day, category, is_recurring } = req.body;
    const [check] = await pool.query('SELECT id FROM bills WHERE id=? AND user_id=?', [req.params.id, req.user.id]);
    if (check.length === 0) return res.status(404).json({ message: 'Not found' });
    await pool.query(
      'UPDATE bills SET name=?, amount=?, due_day=?, category=?, is_recurring=? WHERE id=?',
      [name, parseFloat(amount), parseInt(due_day), category, is_recurring, req.params.id]
    );
    const [rows] = await pool.query('SELECT * FROM bills WHERE id=?', [req.params.id]);
    res.json(rows[0]);
  } catch (err) { res.status(500).json({ message: 'Server error' }); }
};

exports.remove = async (req, res) => {
  try {
    const [check] = await pool.query('SELECT id FROM bills WHERE id=? AND user_id=?', [req.params.id, req.user.id]);
    if (check.length === 0) return res.status(404).json({ message: 'Not found' });
    await pool.query('DELETE FROM bills WHERE id=?', [req.params.id]);
    res.json({ message: 'Deleted' });
  } catch (err) { res.status(500).json({ message: 'Server error' }); }
};
