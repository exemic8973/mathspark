'use strict';
const { send, readBody } = require('./_lib/req');
const { verifyPassword, newSessionToken } = require('./_lib/auth');
const { getPool, ensureSchema } = require('./_lib/store');

module.exports = async (req, res) => {
  if (req.method !== 'POST') return send(res, 405, { error: 'Method not allowed' });
  try {
    await ensureSchema();
    const { email, password } = await readBody(req);
    const e = String(email || '').trim().toLowerCase();
    if (!e || !password) return send(res, 400, { error: 'Enter your email and password.' });
    const { rows } = await getPool().query(
      'SELECT id, email, role, name, password_hash FROM ms_accounts WHERE email = $1',
      [e]
    );
    const user = rows[0];
    if (!user || !verifyPassword(String(password), user.password_hash)) {
      return send(res, 401, { error: 'Email or password is not correct.' });
    }
    const token = newSessionToken({ uid: user.id, role: user.role });
    return send(res, 200, { token, user: { id: user.id, email: user.email, role: user.role, name: user.name } });
  } catch (err) {
    console.error('login:', err.message);
    return send(res, 500, { error: 'Server error — please try again.' });
  }
};