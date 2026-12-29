-- Forward-only: existing automatic verified flags remain untrusted until independently reviewed.
-- Use the D1 migration ledger; never run ALTER TABLE migrations twice manually.
ALTER TABLE pharmacies ADD COLUMN verification_reviewed_at TEXT;
ALTER TABLE pharmacies ADD COLUMN verification_reviewed_by TEXT REFERENCES users(id);
ALTER TABLE pharmacies ADD COLUMN verification_note TEXT;
