import { pool } from '../db/pool.js';
import { DEMO_ACCOUNTS, ensureDbReady, seedDemoData } from '../db/initDb.js';
import {
  generateTokens,
  getTokenExpiries,
  saveTokensToDB,
} from '../services/tokenService.js';

export const getDemoAccounts = async (_req, res) => {
  try {
    await ensureDbReady();
    res.json({
      demoEnabled: process.env.DEMO_MODE !== 'false',
      accounts: DEMO_ACCOUNTS.map(({ role, name, email, password, title, description }) => ({
        role,
        name,
        email,
        password,
        title,
        description,
      })),
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to load demo accounts: ' + err.message });
  }
};

export const demoLogin = async (req, res) => {
  try {
    if (process.env.DEMO_MODE === 'false') {
      return res.status(403).json({ error: 'Demo mode is disabled' });
    }

    await ensureDbReady();

    const { role } = req.body;
    const targetAccount = DEMO_ACCOUNTS.find((a) => a.role === role);
    if (!targetAccount) {
      return res.status(400).json({ error: 'Invalid demo role. Choose "admin" or "user".' });
    }

    const { rows } = await pool.query(
      'SELECT id, name, email, role FROM users WHERE email = $1',
      [targetAccount.email]
    );

    let user = rows[0];
    if (!user) {
      await seedDemoData(false);
      const retry = await pool.query(
        'SELECT id, name, email, role FROM users WHERE email = $1',
        [targetAccount.email]
      );
      user = retry.rows[0];
    }

    const { accessToken, refreshToken } = generateTokens({
      id: user.id,
      role: user.role,
    });
    const { accessExpiresAt, refreshExpiresAt } = getTokenExpiries();
    await saveTokensToDB(user.id, accessToken, refreshToken, accessExpiresAt, refreshExpiresAt);

    res.json({
      message: `Signed in as Demo ${user.role.toUpperCase()}`,
      isDemo: true,
      accessToken,
      refreshToken,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (err) {
    console.error('DEMO LOGIN ERROR:', err.message);
    res.status(500).json({ error: 'Demo login failed: ' + err.message });
  }
};

export const resetDemo = async (_req, res) => {
  try {
    if (process.env.DEMO_MODE === 'false') {
      return res.status(403).json({ error: 'Demo mode is disabled' });
    }

    await seedDemoData(true);
    res.json({
      message: 'Demo data reset to initial portfolio state',
      success: true,
    });
  } catch (err) {
    console.error('DEMO RESET ERROR:', err.message);
    res.status(500).json({ error: 'Failed to reset demo data: ' + err.message });
  }
};
