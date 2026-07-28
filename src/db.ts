import SQLite from 'react-native-sqlite-storage';
import {apiPost} from './api';

SQLite.enablePromise(true);

const DB_NAME = 'iias.db';
const DB_LOCATION = 'default';
let db: SQLite.SQLiteDatabase | null = null;

export async function initDB(): Promise<void> {
  db = await SQLite.openDatabase({name: DB_NAME, location: DB_LOCATION});

  await db.executeSql(`
    CREATE TABLE IF NOT EXISTS shopping_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      server_id INTEGER,
      name TEXT NOT NULL,
      image_path TEXT,
      price INTEGER,
      memo TEXT,
      status TEXT NOT NULL DEFAULT 'active',
      sort_order INTEGER DEFAULT 0,
      created_at TEXT,
      updated_at TEXT
    )
  `);

  await db.executeSql(`
    CREATE TABLE IF NOT EXISTS sync_queue (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      method TEXT NOT NULL,
      path TEXT NOT NULL,
      body TEXT,
      created_at TEXT
    )
  `);
}

export interface LocalShoppingItem {
  id: number;
  server_id: number | null;
  name: string;
  image_path: string | null;
  price: number | null;
  memo: string | null;
  status: 'active' | 'purchased' | 'archived';
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export async function saveServerShoppingItems(items: any[]): Promise<void> {
  if (!db) return;
  await db.executeSql('DELETE FROM shopping_items');
  for (const item of items) {
    await db.executeSql(
      `INSERT INTO shopping_items (server_id, name, image_path, price, memo, status, sort_order, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [item.id, item.name, item.image_path || null, item.price || null, item.memo || null, item.status || 'active', item.sort_order || 0, item.created_at, item.updated_at],
    );
  }
}

export async function getShoppingItems(status: string = 'active'): Promise<LocalShoppingItem[]> {
  if (!db) return [];
  const [results] = await db.executeSql(
    'SELECT * FROM shopping_items WHERE status = ? ORDER BY sort_order, id',
    [status],
  );
  const items: LocalShoppingItem[] = [];
  for (let i = 0; i < results.rows.length; i++) {
    items.push(results.rows.item(i));
  }
  return items;
}

export async function addLocalShoppingItem(item: Partial<LocalShoppingItem>): Promise<number> {
  if (!db) throw new Error('DB not initialized');
  const now = new Date().toISOString();
  const [results] = await db.executeSql(
    `INSERT INTO shopping_items (name, image_path, price, memo, status, sort_order, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [item.name, item.image_path || null, item.price || null, item.memo || null, item.status || 'active', item.sort_order || 0, now, now],
  );
  return results.insertId;
}

export async function updateLocalShoppingItemStatus(id: number, status: string): Promise<void> {
  if (!db) throw new Error('DB not initialized');
  const now = new Date().toISOString();
  await db.executeSql(
    'UPDATE shopping_items SET status = ?, updated_at = ? WHERE id = ?',
    [status, now, id],
  );
}

export async function updateLocalShoppingItemServerId(localId: number, serverId: number): Promise<void> {
  if (!db) throw new Error('DB not initialized');
  await db.executeSql(
    'UPDATE shopping_items SET server_id = ? WHERE id = ?',
    [serverId, localId],
  );
}

export async function deleteLocalShoppingItem(id: number): Promise<void> {
  if (!db) throw new Error('DB not initialized');
  await db.executeSql('DELETE FROM shopping_items WHERE id = ?', [id]);
}

export interface SyncQueueItem {
  id: number;
  method: string;
  path: string;
  body: string;
}

export async function addSyncQueue(method: string, path: string, body: any): Promise<void> {
  if (!db) throw new Error('DB not initialized');
  const now = new Date().toISOString();
  await db.executeSql(
    'INSERT INTO sync_queue (method, path, body, created_at) VALUES (?, ?, ?, ?)',
    [method, path, JSON.stringify(body), now],
  );
}

export async function getSyncQueue(): Promise<SyncQueueItem[]> {
  if (!db) return [];
  const [results] = await db.executeSql('SELECT * FROM sync_queue ORDER BY id');
  const items: SyncQueueItem[] = [];
  for (let i = 0; i < results.rows.length; i++) {
    items.push(results.rows.item(i));
  }
  return items;
}

export async function deleteSyncQueueItem(id: number): Promise<void> {
  if (!db) return;
  await db.executeSql('DELETE FROM sync_queue WHERE id = ?', [id]);
}

export async function processSyncQueue(): Promise<void> {
  const queue = await getSyncQueue();
  for (const item of queue) {
    try {
      const body = item.body ? JSON.parse(item.body) : undefined;
      await apiPost(item.path, body);
      await deleteSyncQueueItem(item.id);
    } catch (e) {
      break;
    }
  }
}
