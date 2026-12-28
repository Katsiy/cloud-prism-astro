interface D1PreparedStatement {
  bind(...values: unknown[]): D1PreparedStatement;
  all<T = Record<string, unknown>>(): Promise<{ results: T[] }>;
  run(): Promise<{ success: boolean }>;
}

interface D1Database {
  prepare(query: string): D1PreparedStatement;
}

interface Env {
  DB: D1Database;
  GUESTBOOK_ADMIN_TOKEN?: string;
}

const MAX_AUTH_FAILURES = 8;
const AUTH_WINDOW_MS = 10 * 60 * 1000;
const authFailures = new Map<string, { count: number; resetAt: number }>();

function getClientIp(request: Request): string {
  return (
    request.headers.get('CF-Connecting-IP') ||
    request.headers.get('X-Forwarded-For')?.split(',')[0]?.trim() ||
    'unknown'
  );
}

function pruneAuthFailures(now: number): void {
  if (authFailures.size <= 256) return;
  for (const [key, entry] of authFailures) {
    if (entry.resetAt <= now) authFailures.delete(key);
  }
}

function getRetryAfterSeconds(ip: string, now: number): number {
  const entry = authFailures.get(ip);
  if (!entry) return 0;
  if (entry.resetAt <= now) {
    authFailures.delete(ip);
    return 0;
  }
  return entry.count >= MAX_AUTH_FAILURES ? Math.max(1, Math.ceil((entry.resetAt - now) / 1000)) : 0;
}

function recordAuthFailure(ip: string, now: number): void {
  pruneAuthFailures(now);
  const existing = authFailures.get(ip);
  if (!existing || existing.resetAt <= now) {
    authFailures.set(ip, { count: 1, resetAt: now + AUTH_WINDOW_MS });
  } else {
    existing.count += 1;
  }
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

interface PagesContext {
  request: Request;
  env: Env;
}

interface AdminRow {
  id: string;
  nickname: string;
  site: string | null;
  mood: string;
  content: string;
  reply: string | null;
  status: 'pending' | 'approved';
  created_at: string;
}

// Replace with your production domains (same-origin requests work automatically)
const ALLOWED_ORIGINS = new Set([
  'https://example.com',
  'https://www.example.com',
]);

function corsHeaders(request?: Request): Record<string, string> {
  const origin = request?.headers.get('Origin') || '';
  if (!ALLOWED_ORIGINS.has(origin)) return {};
  return {
    'Access-Control-Allow-Origin': origin,
    'Access-Control-Allow-Methods': 'GET, PATCH, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    Vary: 'Origin',
  };
}

function json(
  data: unknown,
  status = 200,
  request?: Request,
  extraHeaders?: Record<string, string>
): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      ...corsHeaders(request),
      ...extraHeaders,
    },
  });
}

export async function onRequestOptions(context: PagesContext): Promise<Response> {
  return new Response(null, { status: 204, headers: corsHeaders(context.request) });
}

async function timingSafeEqual(a: string, b: string): Promise<boolean> {
  const enc = new TextEncoder();
  const [ah, bh] = await Promise.all([
    crypto.subtle.digest('SHA-256', enc.encode(a)),
    crypto.subtle.digest('SHA-256', enc.encode(b)),
  ]);
  const ab = new Uint8Array(ah);
  const bb = new Uint8Array(bh);
  let diff = 0;
  for (let i = 0; i < ab.length; i += 1) {
    diff |= ab[i] ^ bb[i];
  }
  return diff === 0;
}

async function requireAuth(request: Request, env: Env): Promise<Response | null> {
  const now = Date.now();
  const ip = getClientIp(request);
  const retryAfter = getRetryAfterSeconds(ip, now);
  if (retryAfter > 0) {
    return json(
      { error: '尝试次数过多，请稍后再试。' },
      429,
      request,
      { 'Retry-After': String(retryAfter) }
    );
  }

  const expected = env.GUESTBOOK_ADMIN_TOKEN?.trim();
  const auth = request.headers.get('Authorization') || '';
  const token = auth.startsWith('Bearer ') ? auth.slice(7).trim() : '';

  if (expected && token && (await timingSafeEqual(token, expected))) {
    authFailures.delete(ip);
    return null;
  }

  recordAuthFailure(ip, now);
  // Short jittered delay slows down automated token guessing
  await sleep(350 + Math.floor(Math.random() * 300));
  return json({ error: '口令不正确或未登录。' }, 401, request);
}

export async function onRequestGet(context: PagesContext): Promise<Response> {
  const authError = await requireAuth(context.request, context.env);
  if (authError) return authError;
  if (!context.env.DB) {
    return json({ error: '留言板数据库尚未绑定。' }, 503, context.request);
  }

  try {
    const { results } = await context.env.DB.prepare(
      `SELECT id, nickname, site, mood, content, reply, status, created_at
       FROM guestbook_entries
       ORDER BY CASE WHEN status = 'pending' THEN 0 ELSE 1 END, created_at DESC
       LIMIT 200`
    ).all<AdminRow>();

    return json(
      {
        entries: results.map((row) => ({
          id: row.id,
          nickname: row.nickname,
          site: row.site || undefined,
          mood: row.mood,
          content: row.content,
          reply: row.reply || undefined,
          status: row.status,
          createdAt: row.created_at,
        })),
      },
      200,
      context.request
    );
  } catch {
    return json({ error: '获取审核列表失败。' }, 500, context.request);
  }
}

export async function onRequestPatch(context: PagesContext): Promise<Response> {
  const authError = await requireAuth(context.request, context.env);
  if (authError) return authError;
  if (!context.env.DB) {
    return json({ error: '留言板数据库尚未绑定。' }, 503, context.request);
  }

  try {
    const body = (await context.request.json()) as Record<string, unknown>;
    const id = typeof body.id === 'string' ? body.id.trim() : '';
    if (!id) return json({ error: '缺少留言 ID。' }, 400, context.request);

    const hasStatus = body.status === 'approved' || body.status === 'pending';
    const hasReply = typeof body.reply === 'string';

    if (hasStatus && hasReply) {
      const reply = (body.reply as string).trim().slice(0, 500) || null;
      await context.env.DB.prepare(`UPDATE guestbook_entries SET status = ?, reply = ? WHERE id = ?`)
        .bind(body.status, reply, id)
        .run();
    } else if (hasStatus) {
      await context.env.DB.prepare(`UPDATE guestbook_entries SET status = ? WHERE id = ?`)
        .bind(body.status, id)
        .run();
    } else if (hasReply) {
      const reply = (body.reply as string).trim().slice(0, 500) || null;
      await context.env.DB.prepare(`UPDATE guestbook_entries SET reply = ? WHERE id = ?`)
        .bind(reply, id)
        .run();
    } else {
      return json({ error: '没有可更新的字段。' }, 400, context.request);
    }

    return json({ ok: true }, 200, context.request);
  } catch {
    return json({ error: '更新失败，请重试。' }, 500, context.request);
  }
}

export async function onRequestDelete(context: PagesContext): Promise<Response> {
  const authError = await requireAuth(context.request, context.env);
  if (authError) return authError;
  if (!context.env.DB) {
    return json({ error: '留言板数据库尚未绑定。' }, 503, context.request);
  }

  try {
    const url = new URL(context.request.url);
    const id = url.searchParams.get('id')?.trim();
    if (!id) return json({ error: '缺少留言 ID。' }, 400, context.request);

    await context.env.DB.prepare(`DELETE FROM guestbook_entries WHERE id = ?`).bind(id).run();
    return json({ ok: true }, 200, context.request);
  } catch {
    return json({ error: '删除失败，请重试。' }, 500, context.request);
  }
}
