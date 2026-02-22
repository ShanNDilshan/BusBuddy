/**
 * Database Migration Runner
 * ─────────────────────────
 * Creates the schema (tables + indexes) if they don't already exist.
 * Designed to be idempotent — safe to run multiple times.
 *
 * Usage:
 *   node src/database/migrate.js
 *
 * This script runs standalone and exits after completion.
 * All DDL is wrapped in a single transaction for atomicity.
 */

import pool from './pool.js';
import logger from '../config/logger.js';

const MIGRATION_SQL = `
  -- ──────────────────────────────────────────
  -- Schools table
  -- ──────────────────────────────────────────
  CREATE TABLE IF NOT EXISTS schools (
    id          SERIAL PRIMARY KEY,
    name        VARCHAR(255) NOT NULL,
    address     TEXT NOT NULL,
    latitude    DOUBLE PRECISION NOT NULL,
    longitude   DOUBLE PRECISION NOT NULL
  );

  -- ──────────────────────────────────────────
  -- Users table
  -- ──────────────────────────────────────────
  CREATE TABLE IF NOT EXISTS users (
    id          SERIAL PRIMARY KEY,
    full_name   VARCHAR(255) NOT NULL,
    email       VARCHAR(255) UNIQUE NOT NULL,
    password    VARCHAR(255) NOT NULL,
    role        VARCHAR(10) CHECK (role IN ('ADMIN', 'USER')) DEFAULT 'USER',
    school_id   INTEGER NOT NULL REFERENCES schools(id) ON DELETE CASCADE,
    created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP
  );

  -- ──────────────────────────────────────────
  -- Refresh tokens table
  -- ──────────────────────────────────────────
  CREATE TABLE IF NOT EXISTS refresh_tokens (
    id          SERIAL PRIMARY KEY,
    user_id     INTEGER REFERENCES users(id) ON DELETE CASCADE,
    token_hash  TEXT NOT NULL,
    expires_at  TIMESTAMP NOT NULL,
    created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    revoked     BOOLEAN DEFAULT FALSE
  );

  -- ──────────────────────────────────────────
  -- Performance indexes
  -- ──────────────────────────────────────────
  CREATE INDEX IF NOT EXISTS idx_users_email      ON users(email);
  CREATE INDEX IF NOT EXISTS idx_users_school_id  ON users(school_id);
  CREATE INDEX IF NOT EXISTS idx_refresh_tokens_user_id ON refresh_tokens(user_id);
`;

async function migrate() {
    const client = await pool.connect();
    try {
        logger.info('Starting database migration...');

        await client.query('BEGIN');
        await client.query(MIGRATION_SQL);
        await client.query('COMMIT');

        logger.info('✅ Database migration completed successfully');
    } catch (err) {
        await client.query('ROLLBACK');
        logger.error('❌ Database migration failed', { error: err.message, stack: err.stack });
        throw err;
    } finally {
        client.release();
    }
}

// Run migration and exit
migrate()
    .then(() => process.exit(0))
    .catch(() => process.exit(1));
