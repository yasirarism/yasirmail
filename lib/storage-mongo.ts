import { MongoClient } from 'mongodb';
import type { StorageAdapter, StoredValue } from '@/lib/storage-types';

const uri = process.env.MONGODB_URI || '';
const dbName = process.env.MONGODB_DB || 'vaultmail';

let clientPromise: Promise<MongoClient> | null = null;

const getClient = () => {
  if (!uri) {
    throw new Error('MONGODB_URI is not set');
  }
  if (!clientPromise) {
    const client = new MongoClient(uri);
    clientPromise = client.connect();
  }
  return clientPromise;
};

const getDb = async () => {
  const client = await getClient();
  return client.db(dbName);
};

type KeyValueDocument = {
  _id: string;
  value: StoredValue;
  expiresAt?: Date | null;
};

type ListMetaDocument = {
  _id: string;
  expiresAt?: Date | null;
  createdAt: Date;
  updatedAt: Date;
};

type ListItemDocument = {
  key: string;
  value: StoredValue;
  createdAt: Date;
};

const isExpired = (expiresAt?: Date | null) =>
  Boolean(expiresAt && expiresAt.getTime() <= Date.now());

const cleanupExpiredList = async (key: string) => {
  const db = await getDb();
  const listMeta = db.collection<ListMetaDocument>('list_meta');
  const listItems = db.collection<ListItemDocument>('list_items');
  const meta = await listMeta.findOne({ _id: key });
  if (meta && isExpired(meta.expiresAt)) {
    await Promise.all([
      listMeta.deleteOne({ _id: key }),
      listItems.deleteMany({ key })
    ]);
    return null;
  }
  return meta;
};

const cleanupEmptyListMeta = async (key: string) => {
  const db = await getDb();
  const listMeta = db.collection<ListMetaDocument>('list_meta');
  const listItems = db.collection<ListItemDocument>('list_items');
  const count = await listItems.countDocuments({ key }, { limit: 1 });
  if (count === 0) {
    await listMeta.deleteOne({ _id: key });
  }
};

const patternToRegex = (pattern: string) => {
  const escaped = pattern.replace(/[-/\\^$+?.()|[\]{}]/g, '\\$&');
  const regexBody = escaped.replace(/\*/g, '.*');
  return new RegExp(`^${regexBody}$`);
};

export const createMongoStorage = (): StorageAdapter => ({
  async get(key: string) {
    const db = await getDb();
    const kv = db.collection<KeyValueDocument>('kv_store');
    const doc = await kv.findOne({ _id: key });
    if (!doc) return null;
    if (isExpired(doc.expiresAt)) {
      await kv.deleteOne({ _id: key });
      return null;
    }
    return doc.value;
  },

  async set(key: string, value: StoredValue, options?: { ex?: number }) {
    const db = await getDb();
    const kv = db.collection<KeyValueDocument>('kv_store');
    const expiresAt = options?.ex
      ? new Date(Date.now() + options.ex * 1000)
      : null;
    await kv.updateOne(
      { _id: key },
      { $set: { value, expiresAt } },
      { upsert: true }
    );
  },

  async exists(key: string) {
    const db = await getDb();
    const kv = db.collection<KeyValueDocument>('kv_store');
    const doc = await kv.findOne({ _id: key }, { projection: { expiresAt: 1 } });
    if (!doc) return 0;
    if (isExpired(doc.expiresAt)) {
      await kv.deleteOne({ _id: key });
      return 0;
    }
    return 1;
  },

  async del(key: string) {
    const db = await getDb();
    const kv = db.collection<KeyValueDocument>('kv_store');
    await kv.deleteOne({ _id: key });
  },

  async expire(key: string, seconds: number) {
    const db = await getDb();
    const kv = db.collection<KeyValueDocument>('kv_store');
    const listMeta = db.collection<ListMetaDocument>('list_meta');
    const expiresAt = new Date(Date.now() + seconds * 1000);
    await Promise.all([
      kv.updateOne({ _id: key }, { $set: { expiresAt } }),
      listMeta.updateOne({ _id: key }, { $set: { expiresAt } })
    ]);
  },

  async lpush(key: string, value: StoredValue) {
    const db = await getDb();
    const listMeta = db.collection<ListMetaDocument>('list_meta');
    const listItems = db.collection<ListItemDocument>('list_items');
    await cleanupExpiredList(key);
    await listItems.insertOne({ key, value, createdAt: new Date() });
    const now = new Date();
    await listMeta.updateOne(
      { _id: key },
      {
        $set: { updatedAt: now },
        $setOnInsert: { createdAt: now, expiresAt: null }
      },
      { upsert: true }
    );
  },

  async lrange(key: string, start: number, end: number) {
    const db = await getDb();
    const listItems = db.collection<ListItemDocument>('list_items');
    const meta = await cleanupExpiredList(key);
    if (!meta) return [];
    const query = listItems.find({ key }).sort({ createdAt: -1, _id: -1 });
    const safeStart = Math.max(0, start);
    if (safeStart > 0) {
      query.skip(safeStart);
    }
    if (end >= 0) {
      const limit = Math.max(0, end - safeStart + 1);
      if (limit === 0) return [];
      query.limit(limit);
    }
    const docs = await query.toArray();
    return docs.map((doc) => doc.value);
  },

  async llen(key: string) {
    const db = await getDb();
    const listItems = db.collection<ListItemDocument>('list_items');
    const meta = await cleanupExpiredList(key);
    if (!meta) return 0;
    return listItems.countDocuments({ key });
  },

  async ldeleteByIds(key: string, ids: string[]) {
    if (ids.length === 0) return 0;
    const db = await getDb();
    const listItems = db.collection<ListItemDocument>('list_items');
    const result = await listItems.deleteMany({
      key,
      'value.id': { $in: ids }
    });
    await cleanupEmptyListMeta(key);
    return result.deletedCount ?? 0;
  },

  async ldeleteOlderThanIsoDate(
    key: string,
    isoDate: string,
    fieldPath = 'value.receivedAt'
  ) {
    const db = await getDb();
    const listItems = db.collection<ListItemDocument>('list_items');
    const result = await listItems.deleteMany({
      key,
      [fieldPath]: { $lt: isoDate }
    });
    await cleanupEmptyListMeta(key);
    return result.deletedCount ?? 0;
  },

  async lclear(key: string) {
    const db = await getDb();
    const listMeta = db.collection<ListMetaDocument>('list_meta');
    const listItems = db.collection<ListItemDocument>('list_items');
    const result = await listItems.deleteMany({ key });
    await listMeta.deleteOne({ _id: key });
    return result.deletedCount ?? 0;
  },

  async keys(pattern: string) {
    const db = await getDb();
    const listMeta = db.collection<ListMetaDocument>('list_meta');
    const listItems = db.collection<ListItemDocument>('list_items');
    const regex = patternToRegex(pattern);
    const metas = await listMeta.find({ _id: { $regex: regex } }).toArray();
    const now = Date.now();
    const validKeys: string[] = [];
    const expiredKeys: string[] = [];
    for (const meta of metas) {
      if (meta.expiresAt && meta.expiresAt.getTime() <= now) {
        expiredKeys.push(meta._id);
      } else {
        validKeys.push(meta._id);
      }
    }
    if (expiredKeys.length > 0) {
      await Promise.all([
        listMeta.deleteMany({ _id: { $in: expiredKeys } }),
        listItems.deleteMany({ key: { $in: expiredKeys } })
      ]);
    }
    return validKeys;
  },

  async listStats(pattern: string) {
    const db = await getDb();
    const metas = await db
      .collection<ListMetaDocument>('list_meta')
      .find({ _id: { $regex: patternToRegex(pattern) } })
      .toArray();
    const activeKeys = metas
      .filter((meta) => !isExpired(meta.expiresAt))
      .map((meta) => meta._id);
    const rows = await db
      .collection<ListItemDocument>('list_items')
      .aggregate<{ _id: string; count: number; latest: string | null }>([
        { $match: { key: { $in: activeKeys } } },
        { $group: { _id: '$key', count: { $sum: 1 }, latest: { $max: '$value.receivedAt' } } }
      ])
      .toArray();
    return rows.map((row) => ({
      key: row._id,
      count: row.count,
      latestReceivedAt: row.latest ?? null
    }));
  }
});
