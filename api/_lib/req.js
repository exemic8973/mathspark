'use strict';
const { verifyToken } = require('./auth');
const { getPool, ensureSchema } = require('./store');

function send(res, code, obj) {
  res.statusCode = code;
  res.setHeader('Content-Type', 'application/json');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(obj));
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let data = '';
    req.on('data', (c) => {
      data += c;
      if (data.length > 2 * 1024 * 1024) req.destroy();
    });
    req.on('end', () => {
      try { resolve(data ? JSON.parse(data) : {}); } catch { resolve({}); }
    });
    req.on('error', reject);
  });
}

function bearer(req) {
  const h = req.headers.authorization || '';
  return h.startsWith('Bearer ') ? h.slice(7).trim() : null;
}

// Returns the account row for the bearer token, or null if missing/invalid.
// A student token is scoped: role becomes 'student' and profileId is set,
// so role checks (e.g. profiles.js) correctly deny student tokens.
async function getUser(req) {
  const payload = verifyToken(bearer(req));
  if (!payload) return null;
  await ensureSchema();
  const { rows } = await getPool().query(
    'SELECT id, email, role, name FROM ms_accounts WHERE id = $1',
    [payload.uid]
  );
  const user = rows[0];
  if (!user) return null;
  if (payload.role === 'student') {
    user.role = 'student';
    user.profileId = payload.pid || null;
  }
  return user;
}

// Resolve a profile by id and check the token may access it.
// Returns { profile, payload } or throws { code, error }.
async function profileFor(req, profileId) {
  const payload = verifyToken(bearer(req));
  if (!payload) { const e = new Error('Sign in required.'); e.code = 401; throw e; }
  await ensureSchema();
  const { rows } = await getPool().query(
    'SELECT id, account_id, name, grade, color, (pin_hash IS NOT NULL) AS has_pin FROM ms_profiles WHERE id = $1',
    [profileId]
  );
  const profile = rows[0];
  if (!profile) { const e = new Error('Profile not found.'); e.code = 404; throw e; }
  if (payload.role === 'student') {
    if (payload.pid !== profile.id) { const e = new Error('This profile belongs to another student session.'); e.code = 403; throw e; }
  } else if (payload.role === 'parent') {
    if (profile.account_id !== payload.uid) { const e = new Error('Not your profile.'); e.code = 403; throw e; }
  } else {
    const e = new Error('Forbidden.'); e.code = 403; throw e;
  }
  return { profile, payload };
}

module.exports = { send, readBody, bearer, getUser, profileFor, getPool, ensureSchema };