import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { DatabaseSync } from 'node:sqlite';
import { serve } from '@hono/node-server';
import apiApp from './backend/src/index';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = fs.existsSync(path.join(__dirname, 'backend', 'migrations'))
  ? __dirname
  : path.resolve(__dirname, '..');

// ---------------------------------------------------------------------------
// In-memory SQLite (node:sqlite) wrapped with a Cloudflare D1-compatible API
// ---------------------------------------------------------------------------
const sqlite = new DatabaseSync(':memory:');
sqlite.exec('PRAGMA foreign_keys = ON;');

const migrationsDir = path.join(rootDir, 'backend', 'migrations');
const migrationFiles = fs
  .readdirSync(migrationsDir)
  .filter((f) => f.endsWith('.sql'))
  .sort();

for (const file of migrationFiles) {
  let sql = fs.readFileSync(path.join(migrationsDir, file), 'utf-8');
  // 0003_more_prescriptions.sql repeats IDs already seeded in 0002_seed.sql
  if (file === '0003_more_prescriptions.sql') {
    sql = sql.replace(/INSERT INTO/gi, 'INSERT OR IGNORE INTO');
  }
  sqlite.exec(sql);
}

function normalizeParam(value: any): string | number | bigint | Uint8Array | null {
  if (value === undefined || value === null) return null;
  if (typeof value === 'boolean') return value ? 1 : 0;
  return value;
}

function toPlainRow<T>(row: any): T {
  return (row ? { ...row } : null) as T;
}

const d1Adapter = {
  prepare(query: string) {
    let bound: any[] = [];
    const stmt = {
      bind(...values: any[]) {
        bound = values.map(normalizeParam);
        return stmt;
      },
      async all<T = any>() {
        const prepared = sqlite.prepare(query);
        const rows = prepared.all(...bound);
        return { results: rows.map((r) => toPlainRow<T>(r)) };
      },
      async first<T = any>(colName?: string) {
        const prepared = sqlite.prepare(query);
        const row = prepared.get(...bound) as Record<string, any> | undefined;
        if (!row) return null;
        if (colName) return (row[colName] ?? null) as T | null;
        return toPlainRow<T>(row);
      },
      async run() {
        const prepared = sqlite.prepare(query);
        const info = prepared.run(...bound);
        return {
          success: true,
          meta: {
            changes: Number(info.changes),
            last_row_id: Number(info.lastInsertRowid),
          },
        };
      },
    };
    return stmt;
  },
};

// ---------------------------------------------------------------------------
// In-memory R2-compatible stub for uploaded prescription files
// ---------------------------------------------------------------------------
const prescriptionStore = new Map<string, { data: ArrayBuffer; contentType?: string }>();
const r2Adapter = {
  async put(key: string, value: ArrayBuffer | Uint8Array | string, options?: any) {
    const buffer =
      typeof value === 'string'
        ? new TextEncoder().encode(value).buffer
        : value instanceof Uint8Array
          ? value.buffer.slice(value.byteOffset, value.byteOffset + value.byteLength)
          : value;
    prescriptionStore.set(key, {
      data: buffer as ArrayBuffer,
      contentType: options?.httpMetadata?.contentType,
    });
    return { key };
  },
  async get(key: string) {
    const entry = prescriptionStore.get(key);
    if (!entry) return null;
    return {
      key,
      httpMetadata: { contentType: entry.contentType },
      arrayBuffer: async () => entry.data,
    };
  },
  async delete(key: string) {
    prescriptionStore.delete(key);
  },
};

// Ephemeral fallback JWT secret for local dev when JWT_SECRET is not set
const env = {
  DB: d1Adapter,
  PRESCRIPTIONS: r2Adapter,
  JWT_SECRET: process.env.JWT_SECRET || crypto.randomBytes(32).toString('hex'),
  ENVIRONMENT: process.env.ENVIRONMENT || 'development',
  CORS_ORIGIN: process.env.CORS_ORIGIN || '*',
};

// ---------------------------------------------------------------------------
// Static file serving for the built Vite frontend (frontend/dist)
// ---------------------------------------------------------------------------
const distDir = path.join(rootDir, 'frontend', 'dist');
const indexHtmlPath = path.join(distDir, 'index.html');

const MIME_TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8',
};

function serveStatic(req: Request): Response | null {
  if (req.method !== 'GET' && req.method !== 'HEAD') return null;
  const url = new URL(req.url);
  if (url.pathname.startsWith('/api')) return null;

  let decodedPath: string;
  try {
    decodedPath = decodeURIComponent(url.pathname);
  } catch {
    return new Response('Bad Request', { status: 400 });
  }

  const relativePath = decodedPath === '/' ? 'index.html' : decodedPath.replace(/^\/+/, '');
  const resolved = path.resolve(distDir, relativePath);

  if (resolved.startsWith(distDir + path.sep) && fs.existsSync(resolved) && fs.statSync(resolved).isFile()) {
    const ext = path.extname(resolved).toLowerCase();
    const contentType = MIME_TYPES[ext] || 'application/octet-stream';
    const body = fs.readFileSync(resolved);
    return new Response(req.method === 'HEAD' ? null : body, {
      status: 200,
      headers: { 'Content-Type': contentType },
    });
  }

  // SPA fallback for client-side routes
  if (fs.existsSync(indexHtmlPath)) {
    const body = fs.readFileSync(indexHtmlPath);
    return new Response(req.method === 'HEAD' ? null : body, {
      status: 200,
      headers: { 'Content-Type': 'text/html; charset=utf-8' },
    });
  }

  return new Response('Frontend build not found. Run npm run build.', { status: 404 });
}

const port = Number(process.env.PORT) || 3000;
const hostname = '0.0.0.0';

serve(
  {
    fetch: async (req) => {
      try {
        const staticRes = serveStatic(req);
        if (staticRes) return staticRes;
        return await apiApp.fetch(req, env);
      } catch (err) {
        console.error('Server error:', err);
        return new Response(JSON.stringify({ error: 'Internal server error' }), {
          status: 500,
          headers: { 'Content-Type': 'application/json' },
        });
      }
    },
    port,
    hostname,
  },
  (info) => {
    console.log(`PharmaCare running on http://${hostname}:${info.port}`);
  }
);
