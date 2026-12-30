import handler from './.open-next/worker.js';

const DEFAULT_RETENTION_SECONDS = 86400;

const getRetentionSeconds = async (db) => {
  const row = await db
    .prepare("SELECT value FROM kv_store WHERE id = 'settings:retention'")
    .first();
  let settings = row ? JSON.parse(row.value) : null;
  if (typeof settings === 'string') settings = JSON.parse(settings);
  return Number(settings?.seconds) || DEFAULT_RETENTION_SECONDS;
};

const cleanupExpired = async (db) => {
  const now = Date.now();
  const threshold = now - (await getRetentionSeconds(db)) * 1000;
  const results = await db.batch([
    db.prepare('DELETE FROM list_items WHERE created_at < ?').bind(threshold),
    db.prepare('DELETE FROM list_items WHERE key IN (SELECT id FROM list_meta WHERE expires_at <= ?)').bind(now),
    db.prepare('DELETE FROM list_meta WHERE expires_at <= ? OR id NOT IN (SELECT key FROM list_items)').bind(now),
    db.prepare('DELETE FROM kv_store WHERE expires_at <= ?').bind(now),
  ]);
  console.log('cleanup', results.map((result) => result.meta.changes));
};

const worker = {
  fetch: handler.fetch,
  async scheduled(_controller, env) {
    await cleanupExpired(env.DB);
  },
};

export default worker;
