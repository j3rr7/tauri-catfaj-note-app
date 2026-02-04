# Database Schema

## Introductions

Say hi from tauri and vue for android

## SQLite 

```sql
CREATE TABLE IF NOT EXISTS orders (
  id TEXT PRIMARY KEY,
  customer TEXT NOT NULL,
  items TEXT NOT NULL,       -- Stores JSON string
  date_key TEXT NOT NULL,
  is_synced INTEGER DEFAULT 0, -- 0 = false, 1 = true
  is_deleted INTEGER DEFAULT 0, -- 0 = false, 1 = true
  updated_at TEXT NOT NULL   -- Stores ISO Date String
);

-- Optional: Index for faster lookups by date (used in getOrders)
CREATE INDEX IF NOT EXISTS idx_orders_date_key ON orders(date_key);
```

## Postgresql

```sql
CREATE TABLE IF NOT EXISTS orders (
  id TEXT PRIMARY KEY,
  customer TEXT NOT NULL,
  items TEXT NOT NULL,       -- Using TEXT ensures exact fidelity with SQLite JSON strings
  date_key TEXT NOT NULL,
  is_deleted INTEGER DEFAULT 0, -- Using INTEGER to match the 0/1 logic in your TS code
  updated_at TEXT NOT NULL   -- Using TEXT to ensure ISO string comparison works identically to SQLite
);

-- Optional: Index for faster sync pulling
CREATE INDEX IF NOT EXISTS idx_orders_updated_at ON orders(updated_at);
```