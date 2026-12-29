-- Migration 0006: Multi-vendor Pharmacies (Seller Center)

CREATE TABLE IF NOT EXISTS pharmacies (
  id TEXT PRIMARY KEY,
  owner_user_id TEXT UNIQUE NOT NULL REFERENCES users(id),
  name TEXT NOT NULL,
  license_number TEXT NOT NULL,
  phone TEXT,
  location TEXT,
  description TEXT,
  verified INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

ALTER TABLE medicines ADD COLUMN pharmacy_id TEXT REFERENCES pharmacies(id);
CREATE INDEX IF NOT EXISTS idx_medicines_pharmacy ON medicines(pharmacy_id);
CREATE INDEX IF NOT EXISTS idx_pharmacies_owner ON pharmacies(owner_user_id);
