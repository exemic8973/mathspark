'use strict';
const { Pool } = require('pg');

let pool = null;
let schemaPromise = null;

function getPool() {
  if (!pool) {
    // Strip channel_binding: node-postgres doesn't need it and some pools reject it.
    const url = String(process.env.DATABASE_URL || '').replace('&channel_binding=require', '');
    if (!url) throw new Error('DATABASE_URL not set');
    pool = new Pool({ connectionString: url, max: 3, ssl: { rejectUnauthorized: false } });
  }
  return pool;
}

const SCHEMA = `
CREATE TABLE IF NOT EXISTS ms_accounts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'parent',
  name TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS ms_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  account_id UUID NOT NULL REFERENCES ms_accounts(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  grade INT NOT NULL,
  pin_hash TEXT,
  color TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS ms_progress (
  profile_id UUID PRIMARY KEY REFERENCES ms_profiles(id) ON DELETE CASCADE,
  data JSONB NOT NULL DEFAULT '{}'::jsonb,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS ms_profiles_account_idx ON ms_profiles(account_id);
`;

function ensureSchema() {
  if (!schemaPromise) {
    schemaPromise = getPool().query(SCHEMA).catch((err) => {
      schemaPromise = null;
      throw err;
    });
  }
  return schemaPromise;
}

module.exports = { getPool, ensureSchema };