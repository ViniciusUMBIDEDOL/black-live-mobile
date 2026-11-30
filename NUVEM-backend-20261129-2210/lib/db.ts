import Database from "better-sqlite3";
import fs from "node:fs";
import path from "node:path";
import { migrarProduto } from "./migracao-produto";

const DIR = process.env.BLM_DATA_DIR || path.join(process.cwd(), "data");
fs.mkdirSync(DIR, { recursive: true });
const FILE = path.join(DIR, "blm.db");

let _db: Database.Database | null = null;

export function db(): Database.Database {
  if (_db) return _db;
  const d = new Database(FILE);
  d.pragma("journal_mode = WAL");
  d.pragma("foreign_keys = ON");
  migrate(d);
  _db = d;
  return d;
}

function migrate(d: Database.Database) {
  d.exec(`
    CREATE TABLE IF NOT EXISTS accounts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT UNIQUE NOT NULL,
      name TEXT NOT NULL,
      pass_hash TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'owner',
      created_at INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS orgs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      owner_id INTEGER NOT NULL REFERENCES accounts(id),
      name TEXT NOT NULL,
      plan TEXT,
      balance_cents INTEGER NOT NULL DEFAULT 0,
      created_at INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS devices (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      org_id INTEGER NOT NULL REFERENCES orgs(id) ON DELETE CASCADE,
      pad_code TEXT UNIQUE NOT NULL,
      label TEXT NOT NULL,
      model TEXT NOT NULL,
      android TEXT NOT NULL,
      region TEXT NOT NULL DEFAULT 'BR',
      proxy TEXT,
      status TEXT NOT NULL DEFAULT 'provisioning',
      created_at INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS device_groups (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      org_id INTEGER NOT NULL REFERENCES orgs(id) ON DELETE CASCADE,
      name TEXT NOT NULL,
      created_at INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS apps (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      org_id INTEGER NOT NULL REFERENCES orgs(id) ON DELETE CASCADE,
      package TEXT NOT NULL,
      name TEXT NOT NULL,
      version TEXT,
      created_at INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS proxies (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      org_id INTEGER NOT NULL REFERENCES orgs(id) ON DELETE CASCADE,
      country TEXT NOT NULL,
      kind TEXT NOT NULL DEFAULT 'static',
      host TEXT, port INTEGER, user TEXT, pass TEXT,
      expires_at INTEGER,
      created_at INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS videos (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      org_id INTEGER NOT NULL REFERENCES orgs(id) ON DELETE CASCADE,
      title TEXT NOT NULL,
      file TEXT NOT NULL,
      seconds INTEGER NOT NULL DEFAULT 0,
      created_at INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS members (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      org_id INTEGER NOT NULL REFERENCES orgs(id) ON DELETE CASCADE,
      email TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'viewer',
      status TEXT NOT NULL DEFAULT 'invited',
      created_at INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS sessoes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      org_id INTEGER NOT NULL REFERENCES orgs(id) ON DELETE CASCADE,
      ip TEXT,
      ua TEXT,
      criado_em INTEGER NOT NULL,
      ultimo_em INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS shares (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      org_id INTEGER NOT NULL REFERENCES orgs(id) ON DELETE CASCADE,
      device_id INTEGER REFERENCES devices(id) ON DELETE CASCADE,
      token TEXT UNIQUE NOT NULL,
      expires_at INTEGER,
      created_at INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS wallet_entries (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      org_id INTEGER NOT NULL REFERENCES orgs(id) ON DELETE CASCADE,
      kind TEXT NOT NULL,
      cents INTEGER NOT NULL,
      note TEXT,
      created_at INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS api_tokens (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      org_id INTEGER NOT NULL REFERENCES orgs(id) ON DELETE CASCADE,
      nome TEXT NOT NULL,
      token TEXT UNIQUE NOT NULL,
      escopo TEXT NOT NULL DEFAULT 'read',
      last_used_at INTEGER,
      created_at INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS device_videos (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      device_id INTEGER NOT NULL REFERENCES devices(id) ON DELETE CASCADE,
      video_id INTEGER NOT NULL REFERENCES videos(id) ON DELETE CASCADE,
      posicao INTEGER NOT NULL DEFAULT 0,
      tem_som INTEGER NOT NULL DEFAULT 1,
      created_at INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS orders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      org_id INTEGER NOT NULL REFERENCES orgs(id) ON DELETE CASCADE,
      tipo TEXT NOT NULL,
      cents INTEGER NOT NULL,
      status TEXT NOT NULL DEFAULT 'pendente',
      pix_code TEXT,
      provider TEXT,
      provider_id TEXT,
      device_id INTEGER,
      created_at INTEGER NOT NULL,
      paid_at INTEGER
    );
  `);

  // colunas adicionadas depois da v1 (idempotente)
  const colunas: [string, string, string][] = [
    ["devices", "fingerprint_json", "TEXT"],
    ["devices", "provider", "TEXT"],
    ["devices", "camera_state", "TEXT NOT NULL DEFAULT 'off'"],
    ["devices", "camera_video_id", "INTEGER"],
    ["devices", "camera_loop", "INTEGER NOT NULL DEFAULT 1"],
    ["devices", "camera_started_at", "INTEGER"],
    ["devices", "last_seen", "INTEGER"],
    ["videos", "tem_som", "INTEGER NOT NULL DEFAULT 1"],
    ["videos", "segundos", "INTEGER"],
    ["videos", "bytes", "INTEGER NOT NULL DEFAULT 0"],
  ];
  for (const [tabela, nome, tipo] of colunas) {
    const tem = d.prepare(`PRAGMA table_info(${tabela})`).all().some((c: any) => c.name === nome);
    if (!tem) d.exec(`ALTER TABLE ${tabela} ADD COLUMN ${nome} ${tipo}`);
  }

  migrarProduto(d);
}
