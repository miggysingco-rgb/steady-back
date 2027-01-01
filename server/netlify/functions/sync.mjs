import { getStore } from '@netlify/blobs';
import { handle } from '../../handler.mjs';

export default async req => {
  const origin = process.env.APP_ORIGIN || '', head = { 'access-control-allow-origin': origin, vary: 'origin', 'cache-control': 'no-store', 'content-type': 'application/json' };
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: { ...head, 'access-control-allow-methods': 'POST', 'access-control-allow-headers': 'content-type' } });
  if (req.method !== 'POST' || !origin || req.headers.get('origin') !== origin) return new Response('{"ok":false,"error":"bad"}', { status: 403, headers: head });
  if (+(req.headers.get('content-length') || 0) > 265000) return new Response('{"ok":false,"error":"too-big"}', { status: 413, headers: head });
  const s = getStore({ name: 'links', consistency: 'strong' });
  const store = {
    get: async k => { const r = await s.getWithMetadata(k, { type: 'json' }); return r ? { v: r.data, tag: r.etag } : null; },
    set: async (k, v, tag) => (await s.setJSON(k, v, tag ? { onlyIfMatch: tag } : tag === null ? { onlyIfNew: true } : {})).modified,
    del: k => s.delete(k), list: async () => (await s.list()).blobs.map(b => b.key)
  };
  const r = await handle(await req.text(), store, process.env);
  return new Response(JSON.stringify(r.body), { status: r.status, headers: head });
};
export const config = { path: '/sync', rateLimit: { windowLimit: 30, windowSize: 60, aggregateBy: ['ip', 'domain'] } };
