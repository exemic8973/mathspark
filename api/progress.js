'use strict';
const { send, readBody, profileFor } = require('./_lib/req');
const { getPool } = require('./_lib/store');

// GET  ?profileId=... -> { data, updatedAt }   (student: own profile; parent: any of theirs)
// PUT  ?profileId=... body {data} -> upsert     (same access rules)
module.exports = async (req, res) => {
  try {
    const profileId = String((req.query && (req.query.profileId || req.query.profile_id)) || '');
    if (!profileId) return send(res, 400, { error: 'profileId is required.' });
    const { profile } = await profileFor(req, profileId);
    const pool = getPool();

    if (req.method === 'GET') {
      const { rows } = await pool.query(
        'SELECT data, updated_at FROM ms_progress WHERE profile_id = $1',
        [profile.id]
      );
      if (!rows.length) return send(res, 200, { data: null, updatedAt: null });
      return send(res, 200, { data: rows[0].data, updatedAt: rows[0].updated_at });
    }

    if (req.method === 'PUT') {
      const body = await readBody(req);
      const data = body && typeof body.data === 'object' && body.data !== null ? body.data : null;
      if (!data) return send(res, 400, { error: 'Body must be { data: {...} }.' });
      const json = JSON.stringify(data);
      if (json.length > 300 * 1024) return send(res, 413, { error: 'Progress payload too large.' });
      const { rows } = await pool.query(
        `INSERT INTO ms_progress (profile_id, data)
         VALUES ($1, $2::jsonb)
         ON CONFLICT (profile_id) DO UPDATE
           SET data = EXCLUDED.data, updated_at = now()
         RETURNING updated_at`,
        [profile.id, json]
      );
      return send(res, 200, { ok: true, updatedAt: rows[0].updated_at });
    }

    return send(res, 405, { error: 'Method not allowed' });
  } catch (err) {
    if (err && err.code) return send(res, err.code, { error: err.message });
    console.error('progress:', err.message);
    return send(res, 500, { error: 'Server error — please try again.' });
  }
};