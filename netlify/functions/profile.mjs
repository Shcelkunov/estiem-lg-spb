import { getSessionSecret, verifySessionToken } from './auth-telegram.mjs';

export { verifySessionToken };

const MAX_BODY_BYTES = 80000;
const ALLOWED_COMMITTEES = new Set(['', 'cr', 'hr', 'media']);
const ALLOWED_ROLES = new Set(['candidate', 'member', 'board', 'alumni']);

function supabaseConfig() {
  const url = String(process.env.SUPABASE_URL || '').replace(/\/+$/, '');
  const key = String(process.env.SUPABASE_SERVICE_ROLE_KEY || '');
  if (!url || !key) return null;
  return { url, key };
}

function readBearer(req) {
  const auth = req.headers.get('authorization') || '';
  const m = auth.match(/^Bearer\s+([A-Za-z0-9._-]+)$/);
  return m ? m[1] : '';
}

function sanitizeProfileData(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
  const bio = raw.bio && typeof raw.bio === 'object' ? {
    displayName: String(raw.bio.displayName || '').slice(0, 60),
    committee: ALLOWED_COMMITTEES.has(raw.bio.committee) ? raw.bio.committee : '',
    role: ALLOWED_ROLES.has(raw.bio.role) ? raw.bio.role : 'member',
    year: Math.min(2035, Math.max(1993, parseInt(raw.bio.year, 10) || 2026)),
    faculty: String(raw.bio.faculty || '').slice(0, 80),
    avatarPreset: ['seal', 'photo', 'initials'].includes(raw.bio.avatarPreset) ? raw.bio.avatarPreset : 'photo'
  } : {};
  const docs = raw.docs && typeof raw.docs === 'object' ? {
    passportExp: /^\d{4}-\d{2}-\d{2}$/.test(String(raw.docs.passportExp || '')) ? raw.docs.passportExp : '',
    schengenExp: /^\d{4}-\d{2}-\d{2}$/.test(String(raw.docs.schengenExp || '')) ? raw.docs.schengenExp : ''
  } : {};
  const drafts = Array.isArray(raw.drafts)
    ? raw.drafts.slice(0, 20).map((d) => ({
      id: String(d?.id || '').slice(0, 64),
      eventId: String(d?.eventId || '').slice(0, 120),
      title: String(d?.title || '').slice(0, 120),
      text: String(d?.text || '').slice(0, 3000),
      updatedAt: String(d?.updatedAt || '').slice(0, 32)
    }))
    : [];
  const book = raw.book && typeof raw.book === 'object' && !Array.isArray(raw.book) ? {
    events: raw.book.events && typeof raw.book.events === 'object' ? raw.book.events : {},
    stamps: Array.isArray(raw.book.stamps) ? raw.book.stamps.filter((x) => typeof x === 'string').slice(0, 120) : [],
    compare: Array.isArray(raw.book.compare) ? raw.book.compare.filter((x) => typeof x === 'string').slice(0, 4) : [],
    history: raw.book.history && typeof raw.book.history === 'object' ? raw.book.history : {}
  } : null;
  const siteStamps = raw.siteStamps && typeof raw.siteStamps === 'object' && !Array.isArray(raw.siteStamps) ? raw.siteStamps : {};
  const checklists = raw.checklists && typeof raw.checklists === 'object' && !Array.isArray(raw.checklists) ? raw.checklists : {};
  return { bio, docs, drafts, book, siteStamps, checklists, shareTrips: !!raw.shareTrips };
}

export const config = { rateLimit: { windowLimit: 30, windowSize: 60, aggregateBy: ['ip'] } };

export default async function profileHandler(req) {
  const headers = { 'Cache-Control': 'no-store' };
  const sb = supabaseConfig();
  if (!sb) {
    return Response.json({ ok: false, cloudSync: false }, { status: 501, headers });
  }
  const sbHeaders = {
    apikey: sb.key,
    Authorization: `Bearer ${sb.key}`,
    'Content-Type': 'application/json'
  };
  const url = new URL(req.url);

  // Public opt-in companions list (only users who explicitly enabled share_trips)
  if (req.method === 'GET' && url.searchParams.get('companions') === '1') {
    try {
      const r = await fetch(`${sb.url}/rest/v1/estiem_profiles?share_trips=eq.true&select=first_name,username,committee,data`, {
        headers: sbHeaders,
        signal: AbortSignal.timeout(8000)
      });
      if (!r.ok) return Response.json({ ok: false }, { status: 502, headers });
      const rows = await r.json();
      const companionsByEvent = {};
      (Array.isArray(rows) ? rows : []).forEach((row) => {
        const events = row?.data?.book?.events || {};
        Object.keys(events).forEach((evId) => {
          const st = Number(events[evId]?.stage || 0);
          if (st >= 1) {
            if (!companionsByEvent[evId]) companionsByEvent[evId] = [];
            companionsByEvent[evId].push({
              firstName: String(row.first_name || '').slice(0, 40),
              username: String(row.username || '').slice(0, 40),
              committee: String(row.committee || '').slice(0, 12),
              stage: st
            });
          }
        });
      });
      return Response.json({ ok: true, companionsByEvent }, { headers });
    } catch {
      return Response.json({ ok: false }, { status: 502, headers });
    }
  }

  // Authenticated profile read/write
  const secret = getSessionSecret();
  const session = verifySessionToken(readBearer(req), secret);
  if (!session) {
    return Response.json({ ok: false, error: 'unauthorized' }, { status: 401, headers });
  }

  if (req.method === 'GET') {
    try {
      const r = await fetch(`${sb.url}/rest/v1/estiem_profiles?tg_id=eq.${encodeURIComponent(String(session.id))}&select=tg_id,username,first_name,committee,role,share_trips,data,updated_at`, {
        headers: sbHeaders,
        signal: AbortSignal.timeout(8000)
      });
      if (!r.ok) return Response.json({ ok: false }, { status: 502, headers });
      const rows = await r.json();
      const row = Array.isArray(rows) && rows[0] ? rows[0] : null;
      return Response.json({
        ok: true,
        cloudSync: true,
        profile: row ? row.data : null,
        updatedAt: row ? row.updated_at : null
      }, { headers });
    } catch {
      return Response.json({ ok: false }, { status: 502, headers });
    }
  }

  if (req.method === 'PUT') {
    if (!req.headers.get('content-type')?.startsWith('application/json')) {
      return new Response(null, { status: 415, headers });
    }
    if (+req.headers.get('content-length') > MAX_BODY_BYTES) {
      return new Response(null, { status: 413, headers });
    }
    let parsed;
    try {
      const raw = await req.text();
      if (Buffer.byteLength(raw) > MAX_BODY_BYTES) return new Response(null, { status: 413, headers });
      parsed = JSON.parse(raw);
    } catch {
      return Response.json({ ok: false, error: 'bad_json' }, { status: 400, headers });
    }
    const clean = sanitizeProfileData(parsed);
    const updatedAt = new Date().toISOString();
    const row = {
      tg_id: session.id,
      username: session.username || '',
      first_name: clean.bio?.displayName || session.first_name || '',
      committee: clean.bio?.committee || '',
      role: clean.bio?.role || 'member',
      share_trips: !!clean.shareTrips,
      data: clean,
      updated_at: updatedAt
    };
    try {
      const r = await fetch(`${sb.url}/rest/v1/estiem_profiles?on_conflict=tg_id`, {
        method: 'POST',
        headers: { ...sbHeaders, Prefer: 'resolution=merge-duplicates,return=minimal' },
        body: JSON.stringify(row),
        signal: AbortSignal.timeout(8000)
      });
      if (!r.ok) return Response.json({ ok: false }, { status: 502, headers });
      return Response.json({ ok: true, cloudSync: true, updatedAt }, { headers });
    } catch {
      return Response.json({ ok: false }, { status: 502, headers });
    }
  }

  return new Response(null, { status: 405, headers });
}
