interface D1PreparedStatement {
  bind(...values: unknown[]): D1PreparedStatement;
  all<T = Record<string, unknown>>(): Promise<{ results: T[] }>;
  first<T = Record<string, unknown>>(): Promise<T | null>;
  run(): Promise<{ success: boolean }>;
}

interface D1Database {
  prepare(query: string): D1PreparedStatement;
}

interface Env {
  DB: D1Database;
  IP_HASH_SALT?: string;
}

interface PagesContext {
  request: Request;
  env: Env;
}

interface PublicRow {
  id: string;
  nickname: string;
  site: string | null;
  mood: string;
  content: string;
  reply: string | null;
  created_at: string;
}

const ALLOWED_MOODS = new Set(['打个招呼', '返图/约拍', '交换友链', '碎碎念']);
const MAX_CONTENT_LENGTH = 500;
const MAX_NICKNAME_LENGTH = 24;

// Replace with your production domains (or leave same-origin requests handled automatically)
const ALLOWED_ORIGINS = new Set([
  'https://example.com',
  'https://www.example.com',
]);

function corsHeaders(request?: Request): Record<string, string> {
  const origin = request?.headers.get('Origin') || '';
  if (!ALLOWED_ORIGINS.has(origin)) return {};
  return {
    'Access-Control-Allow-Origin': origin,
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    Vary: 'Origin',
  };
}

function json(data: unknown, status = 200, request?: Request): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      ...corsHeaders(request),
    },
  });
}

export async function onRequestOptions(context: PagesContext): Promise<Response> {
  return new Response(null, { status: 204, headers: corsHeaders(context.request) });
}

function sanitizeUrl(raw: unknown): string | null {
  if (typeof raw !== 'string') return null;
  const trimmed = raw.trim().slice(0, 140);
  if (!trimmed) return null;
  try {
    const parsed = new URL(/^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.toString();
    }
  } catch {
    return null;
  }
  return null;
}

async function hashIp(ip: string, salt?: string): Promise<string> {
  const prefix = salt?.trim() ? `${salt.trim()}:` : 'cloud-prism-gb:';
  const data = new TextEncoder().encode(`${prefix}${ip}`);
  const digest = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(digest))
    .slice(0, 12)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export async function onRequestGet(context: PagesContext): Promise<Response> {
  try {
    if (!context.env.DB) {
      return json({ error: '留言板数据库尚未绑定。' }, 503, context.request);
    }

    const { results } = await context.env.DB.prepare(
      `SELECT id, nickname, site, mood, content, reply, created_at
       FROM guestbook_entries
       WHERE status = 'approved'
       ORDER BY created_at DESC
       LIMIT 100`
    ).all<PublicRow>();

    return json(
      {
        entries: results.map((row) => ({
          id: row.id,
          nickname: row.nickname,
          site: row.site || undefined,
          mood: row.mood,
          content: row.content,
          reply: row.reply || undefined,
          createdAt: row.created_at,
        })),
      },
      200,
      context.request
    );
  } catch {
    return json({ error: '读取留言失败，请稍后重试。' }, 500, context.request);
  }
}

export async function onRequestPost(context: PagesContext): Promise<Response> {
  try {
    if (!context.env.DB) {
      return json({ error: '留言板数据库尚未绑定。' }, 503, context.request);
    }

    let body: Record<string, unknown>;
    try {
      body = (await context.request.json()) as Record<string, unknown>;
    } catch {
      return json({ error: '请求格式不正确。' }, 400, context.request);
    }

    // Honeypot anti-spam trap: silently accept bots without storing
    if (typeof body.website_hp === 'string' && body.website_hp.trim().length > 0) {
      return json({ ok: true, pending: true, message: '留言已收到，等待站长审核后展示。' }, 201, context.request);
    }

    const nickname = typeof body.nickname === 'string' ? body.nickname.trim() : '';
    const content = typeof body.content === 'string' ? body.content.trim() : '';
    const rawMood = typeof body.mood === 'string' ? body.mood.trim() : '打个招呼';
    const mood = ALLOWED_MOODS.has(rawMood) ? rawMood : '打个招呼';
    const site = sanitizeUrl(body.site);

    if (!nickname) {
      return json({ error: '请先写个昵称吧。' }, 400, context.request);
    }
    if (nickname.length > MAX_NICKNAME_LENGTH) {
      return json({ error: `昵称请控制在 ${MAX_NICKNAME_LENGTH} 字以内。` }, 400, context.request);
    }
    if (!content) {
      return json({ error: '留言内容还空着呢。' }, 400, context.request);
    }
    if (content.length > MAX_CONTENT_LENGTH) {
      return json({ error: `留言请控制在 ${MAX_CONTENT_LENGTH} 字以内。` }, 400, context.request);
    }

    const clientIp =
      context.request.headers.get('CF-Connecting-IP') ||
      context.request.headers.get('X-Forwarded-For')?.split(',')[0]?.trim() ||
      'unknown';
    const ipHash = await hashIp(clientIp, context.env.IP_HASH_SALT);

    // Rate limit: max 3 submissions per IP in 10 minutes
    const tenMinutesAgo = new Date(Date.now() - 10 * 60 * 1000).toISOString();
    const recent = await context.env.DB.prepare(
      `SELECT COUNT(*) AS cnt FROM guestbook_entries WHERE ip_hash = ? AND created_at > ?`
    )
      .bind(ipHash, tenMinutesAgo)
      .first<{ cnt: number }>();

    if (recent && Number(recent.cnt) >= 3) {
      return json({ error: '提交太频繁啦，请过几分钟再留言吧。' }, 429, context.request);
    }

    const id = crypto.randomUUID();
    const createdAt = new Date().toISOString();

    await context.env.DB.prepare(
      `INSERT INTO guestbook_entries (id, nickname, site, mood, content, status, ip_hash, created_at)
       VALUES (?, ?, ?, ?, ?, 'pending', ?, ?)`
    )
      .bind(id, nickname, site, mood, content, ipHash, createdAt)
      .run();

    return json(
      {
        ok: true,
        pending: true,
        id,
        message: '留言已收到，会在站长审核通过后公开展示 ✦',
      },
      201,
      context.request
    );
  } catch {
    return json({ error: '提交留言失败，请稍后重试。' }, 500, context.request);
  }
}
