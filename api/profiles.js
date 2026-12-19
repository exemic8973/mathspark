'use strict';
const { send, readBody, getUser, getPool, ensureSchema } = require('./_lib/req');
const { hashPassword } = require('./_lib/auth');

function cleanPin(pin) {
  if (pin === null || pin === undefined || pin === '') return null;
  const s = String(pin).trim();
  if (!/^\d{4,6}$/.test(s)) throw Object.assign(new Error('PIN must be 4-6 digits.'), { code: 400 });
  return s;
}

module.exports = async (req, res) => {
  try {
    await ensureSchema();
    const user = await getUser(req);
    if (!user) return send(res, 401, { error: 'Sign in required.' });
    const pool = getPool();

    if (req.method === 'GET') {
      const { rows } = await pool.query(
        `SELECT p.id, p.name, p.grade, p.color, (p.pin_hash IS NOT NULL) AS has_pin,
                (SELECT COUNT(*) FROM ms_progress g WHERE g.profile_id = p.id) AS has_progress
         FROM ms_profiles p WHERE p.account_id = $1 ORDER BY p.created_at`,
        [user.id]
      );
      return send(res, 200, { profiles: rows });
    }

    if (user.role !== 'parent') return send(res, 403, { error: 'Only a parent account can manage profiles.' });
    const body = await readBody(req);

    if (req.method === 'POST') {
      const name = String(body.name || '').trim().slice(0, 40);
      const grade = Number(body.grade);
      if (!name) return send(res, 400, { error: 'Profile needs a name.' });
      if (!Number.isInteger(grade) || grade < 0 || grade > 6) {
        return send(res, 400, { error: 'Grade must be 0 (Kindergarten) through 6.' });
      }
      let pinHash = null;
      try {
        const pin = cleanPin(body.pin);
        if (pin) pinHash = hashPassword(pin);
      } catch (e) { return send(res, e.code || 400, { error: e.message }); }
      const color = String(body.color || '').slice(0, 20);
      const { rows } = await pool.query(
        `INSERT INTO ms_profiles (account_id, name, grade, pin_hash, color)
         VALUES ($1, $2, $3, $4, $5)
         RETURNING id, name, grade, color, (pin_hash IS NOT NULL) AS has_pin`,
        [user.id, name, grade, pinHash, color]
      );
      return send(res, 200, { profile: rows[0] });
    }

    if (req.method === 'PUT') {
      const id = String(body.id || '');
      const found = await pool.query('SELECT id FROM ms_profiles WHERE id = $1 AND account_id = $2', [id, user.id]);
      if (!found.rows.length) return send(res, 404, { error: 'Profile not found.' });
      const sets = [];
      const vals = [];
      let i = 1;
      if (body.name !== undefined) {
        const name = String(body.name).trim().slice(0, 40);
        if (!name) return send(res, 400, { error: 'Profile needs a name.' });
        sets.push(`name = $${i++}`); vals.push(name);
      }
      if (body.grade !== undefined) {
        const grade = Number(body.grade);
        if (!Number.isInteger(grade) || grade < 0 || grade > 6) return send(res, 400, { error: 'Grade must be 0-6.' });
        sets.push(`grade = $${i++}`); vals.push(grade);
      }
      if (body.color !== undefined) {
        sets.push(`color = $${i++}`); vals.push(String(body.color).slice(0, 20));
      }
      if (body.pin !== undefined) {
        let pinHash = null;
        try {
          const pin = cleanPin(body.pin);
          if (pin) pinHash = hashPassword(pin);
        } catch (e) { return send(res, e.code || 400, { error: e.message }); }
        sets.push(`pin_hash = $${i++}`); vals.push(pinHash);
      }
      if (!sets.length) return send(res, 400, { error: 'Nothing to update.' });
      vals.push(id, user.id);
      const { rows } = await pool.query(
        `UPDATE ms_profiles SET ${sets.join(', ')}
         WHERE id = $${i} AND account_id = $${i + 1}
         RETURNING id, name, grade, color, (pin_hash IS NOT NULL) AS has_pin`,
        vals
      );
      return send(res, 200, { profile: rows[0] });
    }

    if (req.method === 'DELETE') {
      const id = String(body.id || '');
      const { rowCount } = await pool.query('DELETE FROM ms_profiles WHERE id = $1 AND account_id = $2', [id, user.id]);
      if (!rowCount) return send(res, 404, { error: 'Profile not found.' });
      return send(res, 200, { ok: true });
    }

    return send(res, 405, { error: 'Method not allowed' });
  } catch (err) {
    console.error('profiles:', err.message);
    return send(res, 500, { error: 'Server error — please try again.' });
  }
};