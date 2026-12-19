'use strict';
const { send, readBody, getPool, ensureSchema } = require('./_lib/req');
const { verifyPassword, newSessionToken } = require('./_lib/auth');

// Student sign-in: pick a profile, enter its PIN (profiles without a PIN need no code).
module.exports = async (req, res) => {
  if (req.method !== 'POST') return send(res, 405, { error: 'Method not allowed' });
  try {
    await ensureSchema();
    const { profileId, pin } = await readBody(req);
    const { rows } = await poolQuery(String(profileId || ''));
    const profile = rows[0];
    if (!profile) return send(res, 404, { error: 'Profile not found.' });

    if (profile.pin_hash) {
      if (!verifyPassword(String(pin || ''), profile.pin_hash)) {
        return send(res, 401, { error: 'That PIN is not correct.' });
      }
    }
    const token = newSessionToken({ uid: profile.account_id, role: 'student', pid: profile.id });
    return send(res, 200, {
      token,
      profile: { id: profile.id, name: profile.name, grade: profile.grade, color: profile.color },
    });
  } catch (err) {
    console.error('pin:', err.message);
    return send(res, 500, { error: 'Server error — please try again.' });
  }
};

async function poolQuery(profileId) {
  const pool = getPool();
  return pool.query(
    `SELECT p.id, p.account_id, p.name, p.grade, p.color, p.pin_hash
     FROM ms_profiles p WHERE p.id = $1`,
    [profileId]
  );
}