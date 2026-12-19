'use strict';
const { send, getUser } = require('./_lib/req');

module.exports = async (req, res) => {
  const user = await getUser(req);
  if (!user) return send(res, 401, { error: 'Sign in required.' });
  return send(res, 200, { user });
};