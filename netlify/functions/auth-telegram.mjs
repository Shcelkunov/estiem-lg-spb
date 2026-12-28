import crypto from 'node:crypto';

const MAX_AUTH_AGE_SEC = 86400; // 24 hours
const SESSION_TTL_SEC = 30 * 86400; // 30 days

function b64url(buf) {
  return Buffer.from(buf).toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

export function getSessionSecret(env = process.env) {
  if (env.SESSION_SECRET && String(env.SESSION_SECRET).length >= 16) return String(env.SESSION_SECRET);
  if (env.TELEGRAM_BOT_TOKEN) {
    return crypto.createHash('sha256').update('estiem-spb-session:' + env.TELEGRAM_BOT_TOKEN).digest('hex');
  }
  return '';
}

export function verifyTelegramPayload(payload, botToken, nowSec = Math.floor(Date.now() / 1000)) {
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    return { ok: false, error: 'invalid_payload' };
  }
  if (!botToken || typeof botToken !== 'string') {
    return { ok: false, error: 'missing_token' };
  }
  const { hash, ...rest } = payload;
  if (typeof hash !== 'string' || !/^[a-f0-9]{64}$/i.test(hash)) {
    return { ok: false, error: 'invalid_hash' };
  }
  const authDate = Number(rest.auth_date);
  if (!Number.isFinite(authDate) || authDate <= 0) {
    return { ok: false, error: 'invalid_auth_date' };
  }
  if (nowSec - authDate > MAX_AUTH_AGE_SEC || authDate - nowSec > 300) {
    return { ok: false, error: 'expired_auth_date' };
  }
  const userId = Number(rest.id);
  if (!Number.isInteger(userId) || userId <= 0) {
    return { ok: false, error: 'invalid_user_id' };
  }

  const checkString = Object.keys(rest)
    .filter((k) => rest[k] !== undefined && rest[k] !== null && rest[k] !== '')
    .sort()
    .map((k) => `${k}=${String(rest[k])}`)
    .join('\n');

  const secretKey = crypto.createHash('sha256').update(botToken).digest();
  const expectedHex = crypto.createHmac('sha256', secretKey).update(checkString).digest('hex');
  const expectedBuf = Buffer.from(expectedHex, 'hex');
  const actualBuf = Buffer.from(hash.toLowerCase(), 'hex');
  if (expectedBuf.length !== actualBuf.length || !crypto.timingSafeEqual(expectedBuf, actualBuf)) {
    return { ok: false, error: 'bad_signature' };
  }

  const safePhoto = typeof rest.photo_url === 'string' && /^https:\/\//.test(rest.photo_url)
    ? rest.photo_url.slice(0, 400)
    : '';
  return {
    ok: true,
    user: {
      id: userId,
      first_name: String(rest.first_name || '').slice(0, 80),
      last_name: String(rest.last_name || '').slice(0, 80),
      username: String(rest.username || '').replace(/^@+/, '').slice(0, 40),
      photo_url: safePhoto,
      auth_date: authDate
    }
  };
}

export function signSessionToken(user, secret, nowSec = Math.floor(Date.now() / 1000)) {
  const payload = {
    id: Number(user.id),
    first_name: String(user.first_name || '').slice(0, 80),
    username: String(user.username || '').replace(/^@+/, '').slice(0, 40),
    photo_url: String(user.photo_url || '').slice(0, 400),
    exp: nowSec + SESSION_TTL_SEC
  };
  const body = b64url(JSON.stringify(payload));
  const sig = b64url(crypto.createHmac('sha256', secret).update(body).digest());
  return `${body}.${sig}`;
}

export function verifySessionToken(token, secret, nowSec = Math.floor(Date.now() / 1000)) {
  if (!token || typeof token !== 'string' || !secret) return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [body, sig] = parts;
  if (!body || !sig) return null;
  const expected = b64url(crypto.createHmac('sha256', secret).update(body).digest());
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try {
    const parsed = JSON.parse(Buffer.from(body.replace(/-/g, '+').replace(/_/g, '/'), 'base64').toString('utf8'));
    if (!parsed || !Number.isInteger(parsed.id) || !Number.isFinite(parsed.exp) || parsed.exp < nowSec) return null;
    return parsed;
  } catch {
    return null;
  }
}

function allowedOrigin(req) {
  const sec = req.headers.get('sec-fetch-site');
  if (sec === 'cross-site') return false;
  const host = new URL(req.url).origin;
  const origin = req.headers.get('origin');
  if (origin && origin !== host) return false;
  if (sec === 'same-origin' || origin === host) return true;
  const ref = req.headers.get('referer');
  if (ref) {
    try { return new URL(ref).origin === host; } catch { return false; }
  }
  return false;
}

export const config = { rateLimit: { windowLimit: 20, windowSize: 60, aggregateBy: ['ip'] } };

export default async function authTelegram(req) {
  const headers = { 'Cache-Control': 'no-store' };
  const botToken = process.env.TELEGRAM_BOT_TOKEN || '';
  const botUsername = String(process.env.TELEGRAM_BOT_USERNAME || '').replace(/^@+/, '');
  const cloudSync = !!(process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY);

  if (req.method === 'GET') {
    return Response.json({
      configured: !!(botToken && botUsername),
      botUsername: botUsername || '',
      cloudSync
    }, { headers });
  }

  if (req.method !== 'POST' || !req.headers.get('content-type')?.startsWith('application/json')) {
    return new Response(null, { status: 403, headers });
  }
  if (!allowedOrigin(req)) {
    return new Response(null, { status: 403, headers });
  }
  if (!botToken) {
    return Response.json({ ok: false, error: 'not_configured' }, { status: 503, headers });
  }
  if (+req.headers.get('content-length') > 8000) {
    return new Response(null, { status: 413, headers });
  }

  let body;
  try {
    const raw = await req.text();
    if (Buffer.byteLength(raw) > 8000) return new Response(null, { status: 413, headers });
    body = JSON.parse(raw);
  } catch {
    return Response.json({ ok: false, error: 'bad_json' }, { status: 400, headers });
  }

  const check = verifyTelegramPayload(body, botToken);
  if (!check.ok) {
    return Response.json({ ok: false, error: check.error }, { status: 401, headers });
  }
  const secret = getSessionSecret();
  const token = signSessionToken(check.user, secret);
  return Response.json({ ok: true, user: check.user, token, cloudSync }, { headers });
}
