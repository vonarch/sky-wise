const pool = require('../config/db');

exports.getAll = async (req, res) => {
  try {
    const { completed } = req.query;
    let query = 'SELECT * FROM tasks WHERE user_id=?';
    const params = [req.user.id];
    if (completed !== undefined) { query += ' AND is_completed=?'; params.push(completed === 'true'); }
    query += ' ORDER BY is_completed ASC, FIELD(priority,"high","medium","low"), due_date ASC';
    const [rows] = await pool.query(query, params);
    res.json(rows);
  } catch (err) { res.status(500).json({ message: 'Server error' }); }
};

exports.create = async (req, res) => {
  try {
    const { title, description, priority, due_date } = req.body;
    if (!title) return res.status(400).json({ message: 'title is required' });
    const [result] = await pool.query(
      'INSERT INTO tasks (user_id, title, description, priority, due_date) VALUES (?, ?, ?, ?, ?)',
      [req.user.id, title, description || '', priority || 'medium', due_date || null]
    );
    const [rows] = await pool.query('SELECT * FROM tasks WHERE id=?', [result.insertId]);
    res.status(201).json(rows[0]);
  } catch (err) { res.status(500).json({ message: 'Server error' }); }
};

exports.toggleComplete = async (req, res) => {
  try {
    const [check] = await pool.query('SELECT * FROM tasks WHERE id=? AND user_id=?', [req.params.id, req.user.id]);
    if (check.length === 0) return res.status(404).json({ message: 'Not found' });
    const newCompleted = !check[0].is_completed;
    await pool.query('UPDATE tasks SET is_completed=? WHERE id=?', [newCompleted, req.params.id]);
    res.json({ is_completed: newCompleted });
  } catch (err) { res.status(500).json({ message: 'Server error' }); }
};

exports.update = async (req, res) => {
  try {
    const { title, description, priority, due_date } = req.body;
    const [check] = await pool.query('SELECT id FROM tasks WHERE id=? AND user_id=?', [req.params.id, req.user.id]);
    if (check.length === 0) return res.status(404).json({ message: 'Not found' });
    await pool.query(
      'UPDATE tasks SET title=?, description=?, priority=?, due_date=? WHERE id=?',
      [title, description, priority, due_date || null, req.params.id]
    );
    const [rows] = await pool.query('SELECT * FROM tasks WHERE id=?', [req.params.id]);
    res.json(rows[0]);
  } catch (err) { res.status(500).json({ message: 'Server error' }); }
};

exports.remove = async (req, res) => {
  try {
    const [check] = await pool.query('SELECT id FROM tasks WHERE id=? AND user_id=?', [req.params.id, req.user.id]);
    if (check.length === 0) return res.status(404).json({ message: 'Not found' });
    await pool.query('DELETE FROM tasks WHERE id=?', [req.params.id]);
    res.json({ message: 'Deleted' });
  } catch (err) { res.status(500).json({ message: 'Server error' }); }
};
