'use strict';
const { send } = require('./_lib/req');
const { getPool, ensureSchema } = require('./_lib/store');

module.exports = async (req, res) => {
  try {
    await ensureSchema();
    await getPool().query('SELECT 1');
    return send(res, 200, { ok: true, app: 'mathspark', db: true });
  } catch (err) {
    return send(res, 200, { ok: true, app: 'mathspark', db: false });
  }
};