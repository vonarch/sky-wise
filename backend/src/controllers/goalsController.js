const pool = require('../config/db');

exports.getAll = async (req, res) => {
  try {
    const [rows] = await pool.query(
      'SELECT * FROM goals WHERE user_id = ? ORDER BY created_at DESC',
      [req.user.id]
    );
    res.json(rows);
  } catch (err) { res.status(500).json({ message: 'Server error' }); }
};

exports.create = async (req, res) => {
  try {
    const { title, icon, target_amount, saved_amount, deadline, color } = req.body;
    if (!title || !target_amount) return res.status(400).json({ message: 'title and target_amount required' });
    const [result] = await pool.query(
      'INSERT INTO goals (user_id, title, icon, target_amount, saved_amount, deadline, color) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [req.user.id, title, icon || '🎯', parseFloat(target_amount), parseFloat(saved_amount || 0), deadline || null, color || '#6366F1']
    );
    const [rows] = await pool.query('SELECT * FROM goals WHERE id = ?', [result.insertId]);
    res.status(201).json(rows[0]);
  } catch (err) { console.error(err); res.status(500).json({ message: 'Server error' }); }
};

exports.update = async (req, res) => {
  try {
    const { title, icon, target_amount, saved_amount, deadline, color } = req.body;
    const [check] = await pool.query('SELECT id FROM goals WHERE id=? AND user_id=?', [req.params.id, req.user.id]);
    if (check.length === 0) return res.status(404).json({ message: 'Not found' });
    await pool.query(
      'UPDATE goals SET title=?, icon=?, target_amount=?, saved_amount=?, deadline=?, color=? WHERE id=?',
      [title, icon, parseFloat(target_amount), parseFloat(saved_amount), deadline || null, color, req.params.id]
    );
    const [rows] = await pool.query('SELECT * FROM goals WHERE id=?', [req.params.id]);
    res.json(rows[0]);
  } catch (err) { res.status(500).json({ message: 'Server error' }); }
};

// Add savings to a goal
exports.addSavings = async (req, res) => {
  try {
    const { amount } = req.body;
    const [check] = await pool.query('SELECT * FROM goals WHERE id=? AND user_id=?', [req.params.id, req.user.id]);
    if (check.length === 0) return res.status(404).json({ message: 'Not found' });
    const goal = check[0];
    const newSaved = Math.min(parseFloat(goal.saved_amount) + parseFloat(amount), parseFloat(goal.target_amount));
    await pool.query('UPDATE goals SET saved_amount=? WHERE id=?', [newSaved, req.params.id]);
    const [rows] = await pool.query('SELECT * FROM goals WHERE id=?', [req.params.id]);
    res.json(rows[0]);
  } catch (err) { res.status(500).json({ message: 'Server error' }); }
};

exports.remove = async (req, res) => {
  try {
    const [check] = await pool.query('SELECT id FROM goals WHERE id=? AND user_id=?', [req.params.id, req.user.id]);
    if (check.length === 0) return res.status(404).json({ message: 'Not found' });
    await pool.query('DELETE FROM goals WHERE id=?', [req.params.id]);
    res.json({ message: 'Deleted' });
  } catch (err) { res.status(500).json({ message: 'Server error' }); }
};
