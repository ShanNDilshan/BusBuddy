/**
 * PostgreSQL Connection Pool
 * ──────────────────────────
 * Creates a singleton pg Pool instance connected to Supabase PostgreSQL.
 *
 * Key design decisions:
 * - Pre-resolve hostname → Supabase DB hostnames may have IPv6-only DNS records.
 *   On Windows, Node's `dns.lookup()` can fail with ENOTFOUND for IPv6-only hosts.
 *   We pre-resolve the hostname and pass the IP directly to pg via the `host` option.
 *   This also handles the case where dns.resolve finds an IPv6 address but the
 *   network cannot route IPv6 traffic (ENETUNREACH).
 * - SSL with rejectUnauthorized: false — required for Supabase cloud connections
 * - Connection pooling (max 20) — prevents connection exhaustion under load
 * - Idle timeout of 30s — releases unused connections to free DB resources
 * - Connection timeout of 10s — allows time for connections over various networks
 * - Pool-level error handler — logs unexpected errors without crashing the process
 */

import dns from 'node:dns/promises';
import pg from 'pg';
import env from '../config/env.js';
import logger from '../config/logger.js';

const { Pool } = pg;

/**
 * Parse DB URL and attempt to resolve the hostname to a reachable IP.
 * Priority: OS lookup → IPv4 DNS → IPv6 DNS → fallback to hostname.
 *
 * Note: If your Supabase project's direct host (db.*.supabase.co) only has
 * IPv6 records AND your network doesn't support IPv6, use the session pooler
 * URL instead (*.pooler.supabase.com:6543) which has IPv4 records.
 */
async function buildPoolConfig(connectionString) {
    const url = new URL(connectionString);
    const hostname = url.hostname;
    let resolvedHost = hostname;

    try {
        const { address } = await dns.lookup(hostname);
        resolvedHost = address;
        logger.debug(`DNS: ${hostname} → ${address} (OS lookup)`);
    } catch {
        try {
            const [ipv4] = await dns.resolve4(hostname);
            resolvedHost = ipv4;
            logger.info(`DNS: ${hostname} → ${ipv4} (IPv4 resolve)`);
        } catch {
            try {
                const [ipv6] = await dns.resolve6(hostname);
                resolvedHost = ipv6;
                logger.info(`DNS: ${hostname} → ${ipv6} (IPv6 resolve)`);
            } catch (e) {
                logger.warn(`DNS: Could not resolve ${hostname} — using as-is: ${e.message}`);
            }
        }
    }

    return {
        host: resolvedHost,
        port: parseInt(url.port, 10) || 5432,
        user: decodeURIComponent(url.username),
        password: decodeURIComponent(url.password),
        database: url.pathname.replace('/', ''),
        max: 20,
        idleTimeoutMillis: 30_000,
        connectionTimeoutMillis: 10_000,
        ssl: { rejectUnauthorized: false },
    };
}

const poolConfig = await buildPoolConfig(env.DATABASE_URL);
const pool = new Pool(poolConfig);

pool.on('error', (err) => {
    logger.error('Unexpected database pool error', { error: err.message });
});

pool.on('connect', () => {
    logger.debug('New database connection established');
});

export default pool;
