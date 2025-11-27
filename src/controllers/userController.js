import { pool } from '../db/pool.js';

export const deleteUser = async (req, res) => {
  const { id } = req.params;

  try {
    await pool.query('DELETE FROM users WHERE id=$1', [id]);
    res.json({ message: `User ${id} deleted` });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};
