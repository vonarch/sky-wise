const pool = require('../config/db');

exports.getAll = async (req, res) => {
  try {
    const [habits] = await pool.query(
      'SELECT * FROM habits WHERE user_id = ? ORDER BY created_at DESC',
      [req.user.id]
    );
    // Attach completed dates
    for (const habit of habits) {
      const [completions] = await pool.query(
        'SELECT completed_date FROM habit_completions WHERE habit_id = ? ORDER BY completed_date DESC LIMIT 90',
        [habit.id]
      );
      habit.completedDates = completions.map(c => c.completed_date);
    }
    res.json(habits);
  } catch (err) { console.error(err); res.status(500).json({ message: 'Server error' }); }
};

exports.create = async (req, res) => {
  try {
    const { title, icon, color, frequency } = req.body;
    if (!title) return res.status(400).json({ message: 'title is required' });
    const [result] = await pool.query(
      'INSERT INTO habits (user_id, title, icon, color, frequency) VALUES (?, ?, ?, ?, ?)',
      [req.user.id, title, icon || '💪', color || '#6366F1', frequency || 'daily']
    );
    const [rows] = await pool.query('SELECT * FROM habits WHERE id=?', [result.insertId]);
    res.status(201).json({ ...rows[0], completedDates: [] });
  } catch (err) { res.status(500).json({ message: 'Server error' }); }
};

// Mark/unmark a habit as complete for today
exports.toggleComplete = async (req, res) => {
  try {
    const date = req.body.date || new Date().toISOString().split('T')[0];
    const [check] = await pool.query('SELECT id FROM habits WHERE id=? AND user_id=?', [req.params.id, req.user.id]);
    if (check.length === 0) return res.status(404).json({ message: 'Not found' });

    const [existing] = await pool.query(
      'SELECT id FROM habit_completions WHERE habit_id=? AND completed_date=?',
      [req.params.id, date]
    );

    if (existing.length > 0) {
      await pool.query('DELETE FROM habit_completions WHERE habit_id=? AND completed_date=?', [req.params.id, date]);
    } else {
      await pool.query('INSERT INTO habit_completions (habit_id, completed_date) VALUES (?, ?)', [req.params.id, date]);
    }

    // Recalculate streak
    const [completions] = await pool.query(
      'SELECT completed_date FROM habit_completions WHERE habit_id=? ORDER BY completed_date DESC',
      [req.params.id]
    );
    let streak = 0;
    const today = new Date();
    for (let i = 0; i < completions.length; i++) {
      const d = new Date(completions[i].completed_date);
      const expected = new Date(today);
      expected.setDate(today.getDate() - i);
      if (d.toDateString() === expected.toDateString()) streak++;
      else break;
    }
    await pool.query('UPDATE habits SET streak=? WHERE id=?', [streak, req.params.id]);

    res.json({ completed: existing.length === 0, streak, date });
  } catch (err) { console.error(err); res.status(500).json({ message: 'Server error' }); }
};

exports.update = async (req, res) => {
  try {
    const { title, icon, color, frequency } = req.body;
    const [check] = await pool.query('SELECT id FROM habits WHERE id=? AND user_id=?', [req.params.id, req.user.id]);
    if (check.length === 0) return res.status(404).json({ message: 'Not found' });
    await pool.query('UPDATE habits SET title=?, icon=?, color=?, frequency=? WHERE id=?', [title, icon, color, frequency, req.params.id]);
    const [rows] = await pool.query('SELECT * FROM habits WHERE id=?', [req.params.id]);
    res.json(rows[0]);
  } catch (err) { res.status(500).json({ message: 'Server error' }); }
};

exports.remove = async (req, res) => {
  try {
    const [check] = await pool.query('SELECT id FROM habits WHERE id=? AND user_id=?', [req.params.id, req.user.id]);
    if (check.length === 0) return res.status(404).json({ message: 'Not found' });
    await pool.query('DELETE FROM habits WHERE id=?', [req.params.id]);
    res.json({ message: 'Deleted' });
  } catch (err) { res.status(500).json({ message: 'Server error' }); }
};
