const pool = require('../config/db');

exports.getAll = async (req, res) => {
  try {
    const [rows] = await pool.query(
      'SELECT * FROM notes WHERE user_id=? ORDER BY is_pinned DESC, updated_at DESC',
      [req.user.id]
    );
    res.json(rows);
  } catch (err) { res.status(500).json({ message: 'Server error' }); }
};

exports.create = async (req, res) => {
  try {
    const { title, content, color } = req.body;
    if (!title) return res.status(400).json({ message: 'title is required' });
    const [result] = await pool.query(
      'INSERT INTO notes (user_id, title, content, color) VALUES (?, ?, ?, ?)',
      [req.user.id, title, content || '', color || '#1E293B']
    );
    const [rows] = await pool.query('SELECT * FROM notes WHERE id=?', [result.insertId]);
    res.status(201).json(rows[0]);
  } catch (err) { res.status(500).json({ message: 'Server error' }); }
};

exports.update = async (req, res) => {
  try {
    const { title, content, color } = req.body;
    const [check] = await pool.query('SELECT id FROM notes WHERE id=? AND user_id=?', [req.params.id, req.user.id]);
    if (check.length === 0) return res.status(404).json({ message: 'Not found' });
    await pool.query('UPDATE notes SET title=?, content=?, color=? WHERE id=?', [title, content, color, req.params.id]);
    const [rows] = await pool.query('SELECT * FROM notes WHERE id=?', [req.params.id]);
    res.json(rows[0]);
  } catch (err) { res.status(500).json({ message: 'Server error' }); }
};

exports.togglePin = async (req, res) => {
  try {
    const [check] = await pool.query('SELECT * FROM notes WHERE id=? AND user_id=?', [req.params.id, req.user.id]);
    if (check.length === 0) return res.status(404).json({ message: 'Not found' });
    const newPinned = !check[0].is_pinned;
    await pool.query('UPDATE notes SET is_pinned=? WHERE id=?', [newPinned, req.params.id]);
    res.json({ is_pinned: newPinned });
  } catch (err) { res.status(500).json({ message: 'Server error' }); }
};

exports.remove = async (req, res) => {
  try {
    const [check] = await pool.query('SELECT id FROM notes WHERE id=? AND user_id=?', [req.params.id, req.user.id]);
    if (check.length === 0) return res.status(404).json({ message: 'Not found' });
    await pool.query('DELETE FROM notes WHERE id=?', [req.params.id]);
    res.json({ message: 'Deleted' });
  } catch (err) { res.status(500).json({ message: 'Server error' }); }
};
