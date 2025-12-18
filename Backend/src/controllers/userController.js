import { pool } from '../db/pool.js';

// Get all users
export const getAllUsers = async (req, res) => {
  const startTime = Date.now();
  console.log("Function GetAllUsers start Time", startTime);
  try {
    const result = await pool.query('SELECT id, name, email, role, created_at FROM users ORDER BY created_at DESC');
    const endTime = Date.now();
    console.log("Function GetAllUsers End Time", endTime);
    console.log("Function GetAllUsers Total Time Taken", endTime - startTime);
    
    res.json({ 
      users: result.rows,
      count: result.rows.length 
    });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

// Get user by ID
export const getUserById = async (req, res) => {
  const startTime = Date.now();
  console.log("Function GetUserById start Time", startTime);
  const { id } = req.params;

  try {
    const result = await pool.query('SELECT id, name, email, role, created_at FROM users WHERE id=$1', [id]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    const endTime = Date.now();
    console.log("Function GetUserById End Time", endTime);
    console.log("Function GetUserById Total Time Taken", endTime - startTime);
    
    res.json({ user: result.rows[0] });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

// Update user
export const updateUser = async (req, res) => {
  const startTime = Date.now();
  console.log("Function UpdateUser start Time", startTime);
  const { id } = req.params;
  const { name, email, role } = req.body;

  try {
    const result = await pool.query(
      'UPDATE users SET name=$1, email=$2, role=$3 WHERE id=$4 RETURNING id, name, email, role',
      [name, email, role, id]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    const endTime = Date.now();
    console.log("Function UpdateUser End Time", endTime);
    console.log("Function UpdateUser Total Time Taken", endTime - startTime);
    
    res.json({ message: 'User updated', user: result.rows[0] });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

// Delete user
export const deleteUser = async (req, res) => {
  const startTime = Date.now();
  console.log("Function DeleteUser start Time", startTime);
  const { id } = req.params;

  try {
    const result = await pool.query('DELETE FROM users WHERE id=$1 RETURNING id', [id]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    const endTime = Date.now();
    console.log("Function DeleteUser End Time", endTime);
    console.log("Function DeleteUser Total Time Taken", endTime - startTime);
    
    res.json({ message: `User ${id} deleted successfully` });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};
