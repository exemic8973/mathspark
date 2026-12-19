'use strict';
const { send, readBody } = require('./_lib/req');
const { hashPassword, newSessionToken } = require('./_lib/auth');
const { getPool, ensureSchema } = require('./_lib/store');

module.exports = async (req, res) => {
  if (req.method !== 'POST') return send(res, 405, { error: 'Method not allowed' });
  try {
    await ensureSchema();
    const { email, password, name } = await readBody(req);
    const e = String(email || '').trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e)) {
      return send(res, 400, { error: 'Please enter a valid email address.' });
    }
    if (String(password || '').length < 8) {
      return send(res, 400, { error: 'Password must be at least 8 characters.' });
    }
    const pool = getPool();
    const exists = await pool.query('SELECT id FROM ms_accounts WHERE email = $1', [e]);
    if (exists.rows.length) {
      return send(res, 409, { error: 'An account with that email already exists — try logging in.' });
    }
    const { rows } = await pool.query(
      `INSERT INTO ms_accounts (email, password_hash, role, name)
       VALUES ($1, $2, 'parent', $3)
       RETURNING id, email, role, name`,
      [e, hashPassword(String(password)), String(name || '').trim().slice(0, 80)]
    );
    const user = rows[0];
    const token = newSessionToken({ uid: user.id, role: user.role });
    return send(res, 200, { token, user });
  } catch (err) {
    console.error('signup:', err.message);
    return send(res, 500, { error: 'Server error — please try again.' });
  }
};