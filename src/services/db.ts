import Database from '@tauri-apps/plugin-sql';

export interface PrepItem {
  name: string;
  qty: number;
  done: boolean;
}

export interface Order {
  id: number | string;
  customer: string;
  items: PrepItem[];
  expanded?: boolean;
}

interface OrderRow {
  id: string;
  customer: string;
  items: string; // JSON string
  date_key: string;
  is_synced: number;
  is_deleted: number;
  updated_at: string;
}

class DatabaseService {
  private localDb: Database | null = null;
  private remoteDb: Database | null = null;
  // In a real app, store this in an env variable. Do not commit credentials to git.
  private remoteUrl = 'postgres://postgres:postgres@localhost:5432/database';

  public isOnline = false;

  async init() {
    // 1. Load Local DB (SQLite)
    this.localDb = await Database.load('sqlite:database.db');

    // Ensure local table exists (assuming standard SQLite schema matches remote)
    await this.localDb.execute(`
      CREATE TABLE IF NOT EXISTS orders (
        id TEXT PRIMARY KEY,
        customer TEXT NOT NULL,
        items TEXT NOT NULL,
        date_key TEXT NOT NULL,
        is_synced INTEGER DEFAULT 0,
        is_deleted INTEGER DEFAULT 0,
        updated_at TEXT NOT NULL
      );
    `);

    // 2. Try Connecting to Remote DB
    try {
      this.remoteDb = await Database.load(this.remoteUrl);
      this.isOnline = true;
      console.log('Remote DB Connected');
      await this.ensureRemoteSchema();
      this.syncData();
    } catch (e) {
      console.warn('Offline Mode: Could not connect to remote DB', e);
      this.isOnline = false;
    }

    window.addEventListener('online', () => {
      this.isOnline = true;
      this.reconnectRemote();
    });
    window.addEventListener('offline', () => this.isOnline = false);
  }

  async reconnectRemote() {
    try {
      if (!this.remoteDb) this.remoteDb = await Database.load(this.remoteUrl);
      await this.ensureRemoteSchema();
      this.syncData();
    } catch (e) { console.error('Reconnection failed', e); }
  }

  private async ensureRemoteSchema() {
    if (!this.remoteDb) return;
    try {
      await this.remoteDb.execute(`
        CREATE TABLE IF NOT EXISTS orders (
          id TEXT PRIMARY KEY,
          customer TEXT NOT NULL,
          items TEXT NOT NULL,
          date_key TEXT NOT NULL,
          is_deleted INTEGER DEFAULT 0,
          updated_at TEXT NOT NULL
        );
      `);
      // Index for faster sync queries
      await this.remoteDb.execute(`
        CREATE INDEX IF NOT EXISTS idx_orders_updated_at ON orders(updated_at);
      `);
      console.log('Remote Schema Verified');
    } catch (e) {
      console.error('Failed to initialize remote schema:', e);
    }
  }

  // --- CRUD Operations ---

  async getOrders(dateKey: string): Promise<Order[]> {
    if (!this.localDb) throw new Error('DB not initialized');

    const query = `SELECT * FROM orders WHERE date_key = $1 AND is_deleted = 0 ORDER BY updated_at DESC`;
    const rows = await this.localDb.select<OrderRow[]>(query, [dateKey]);

    return rows.map(row => ({
      id: row.id,
      customer: row.customer,
      items: JSON.parse(row.items),
      expanded: false
    }));
  }

  async saveOrder(order: Order, dateKey: string): Promise<void> {
    if (!this.localDb) throw new Error('DB not initialized');

    const itemsJson = JSON.stringify(order.items);
    const now = new Date().toISOString();

    // UPSERT into Local DB
    const query = `
      INSERT INTO orders (id, customer, items, date_key, is_synced, is_deleted, updated_at)
      VALUES ($1, $2, $3, $4, 0, 0, $5)
      ON CONFLICT(id) DO UPDATE SET
        customer = excluded.customer,
        items = excluded.items,
        is_synced = 0,
        is_deleted = 0,
        updated_at = excluded.updated_at;
    `;

    await this.localDb.execute(query, [
      order.id.toString(),
      order.customer,
      itemsJson,
      dateKey,
      now
    ]);

    // Attempt sync immediately
    this.syncData();
  }

  async deleteOrder(orderId: number | string): Promise<void> {
    if (!this.localDb) throw new Error('DB not initialized');

    const now = new Date().toISOString();

    // Soft delete locally
    await this.localDb.execute(
      'UPDATE orders SET is_deleted = 1, is_synced = 0, updated_at = $1 WHERE id = $2',
      [now, orderId.toString()]
    );

    this.syncData();
  }

  // --- Synchronization Logic ---

  public async syncData() {
    if (!this.isOnline || !this.localDb || !this.remoteDb) {
      console.log('Sync skipped: offline or DB not ready', { isOnline: this.isOnline, local: !!this.localDb, remote: !!this.remoteDb });
      return;
    }

    try {
      console.log('--- Sync Session Started ---');
      // 1. Push first (Local is Source of Truth)
      await this.pushLocalChanges();
      // 2. Pull second (Fetch changes from others)
      await this.pullRemoteChanges();
      console.log('--- Sync Session Completed ---');
    } catch (error) {
      console.error('Sync session failed:', error);
    }
  }

  private async pushLocalChanges() {
    if (!this.localDb || !this.remoteDb) return;

    const dirtyRows = await this.localDb.select<OrderRow[]>(
      'SELECT * FROM orders WHERE is_synced = 0'
    );

    if (dirtyRows.length > 0) {
      console.log(`Pushing ${dirtyRows.length} dirty rows to remote...`);
    }

    for (const row of dirtyRows) {
      try {
        if (row.is_deleted) {
          console.log(`Pushing deletion for ${row.id}`);
          // Sync deletion to remote
          await this.remoteDb.execute(
            `INSERT INTO orders (id, customer, items, date_key, updated_at, is_deleted)
             VALUES ($1, $2, $3, $4, $5, 1)
             ON CONFLICT (id) DO UPDATE SET
               is_deleted = 1,
               updated_at = EXCLUDED.updated_at`,
            [row.id, row.customer, row.items, row.date_key, row.updated_at]
          );
        } else {
          console.log(`Pushing update for ${row.id} (${row.customer})`);
          // Push update/insert to remote
          // NOTE: We do NOT check updated_at timestamps here.
          // Since Local is Source of Truth, we force the remote to accept local data.
          await this.remoteDb.execute(
            `INSERT INTO orders (id, customer, items, date_key, updated_at, is_deleted)
             VALUES ($1, $2, $3, $4, $5, 0)
             ON CONFLICT (id) DO UPDATE SET
               customer = EXCLUDED.customer,
               items = EXCLUDED.items,
               date_key = EXCLUDED.date_key,
               updated_at = EXCLUDED.updated_at,
               is_deleted = 0`,
            [row.id, row.customer, row.items, row.date_key, row.updated_at]
          );
        }

        // Mark local as synced
        await this.localDb.execute(
          'UPDATE orders SET is_synced = 1 WHERE id = $1',
          [row.id]
        );
      } catch (e) {
        console.error(`Failed to push row ${row.id}:`, e);
      }
    }
  }

  private async pullRemoteChanges() {
    if (!this.localDb || !this.remoteDb) return;

    // We only want to pull changes that occurred AFTER the last time we successfully synced.
    // We calculate this based on 'is_synced = 1' rows to avoid contamination from our own dirty (unsynced) rows.
    const lastLocalUpdate = await this.localDb.select<{ max_upd: string }[]>(
      'SELECT MAX(updated_at) as max_upd FROM orders WHERE is_synced = 1'
    );
    const lastSyncTime = lastLocalUpdate[0]?.max_upd || '1970-01-01T00:00:00Z';

    // Fetch changes from remote newer than our watermark
    const remoteChanges = await this.remoteDb.select<OrderRow[]>(
      'SELECT * FROM orders WHERE updated_at > $1',
      [lastSyncTime]
    );

    if (remoteChanges.length === 0) {
      console.log('No new changes from remote');
      return;
    }

    console.log(`Pulling ${remoteChanges.length} changes from remote (since ${lastSyncTime})...`);

    for (const row of remoteChanges) {
      console.log(`Applying remote change for ${row.id} (${row.customer})`);
      // UPSERT into local DB
      // CRITICAL: We only update the local row IF it is currently clean (is_synced = 1).
      // If the local row is dirty (is_synced = 0), we preserve the local state (Source of Truth).
      const query = `
        INSERT INTO orders (id, customer, items, date_key, updated_at, is_deleted, is_synced)
        VALUES ($1, $2, $3, $4, $5, $6, 1)
        ON CONFLICT(id) DO UPDATE SET
          customer = EXCLUDED.customer,
          items = EXCLUDED.items,
          date_key = EXCLUDED.date_key,
          updated_at = EXCLUDED.updated_at,
          is_deleted = EXCLUDED.is_deleted,
          is_synced = 1
        WHERE orders.is_synced = 1
      `;

      await this.localDb.execute(query, [
        row.id,
        row.customer,
        row.items,
        row.date_key,
        row.updated_at,
        row.is_deleted
      ]);
    }
  }
}

export const dbService = new DatabaseService();