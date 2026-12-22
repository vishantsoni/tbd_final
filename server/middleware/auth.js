import crypto from 'crypto';
import jwt from 'jsonwebtoken';

const JWT_EXPIRES_IN = '24h';
export const ADMIN_COOKIE_NAME = 'tbd_admin_session';

// In-memory ephemeral fallback if JWT_SECRET is unset (never hardcoded, invalidated on restart)
let ephemeralSecret = null;

function getJwtSecret() {
  const secret = String(process.env.JWT_SECRET || '').trim();
  if (secret) return secret;
  if (!ephemeralSecret) {
    ephemeralSecret = crypto.randomBytes(32).toString('hex');
  }
  return ephemeralSecret;
}

function parseCookies(header) {
  const out = {};
  if (!header) return out;
  for (const part of String(header).split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    if (key) out[key] = decodeURIComponent(val);
  }
  return out;
}

export function setAdminSessionCookie(res, token, remember = true) {
  const maxAge = remember ? 60 * 60 * 24 : undefined;
  const attrs = [
    `${ADMIN_COOKIE_NAME}=${encodeURIComponent(token)}`,
    'Path=/',
    'HttpOnly',
    'Secure',
    'SameSite=None',
    'Partitioned',
  ];
  if (maxAge) attrs.push(`Max-Age=${maxAge}`);
  res.setHeader('Set-Cookie', attrs.join('; '));
}

export function clearAdminSessionCookie(res) {
  res.setHeader(
    'Set-Cookie',
    `${ADMIN_COOKIE_NAME}=; Path=/; HttpOnly; Secure; SameSite=None; Partitioned; Max-Age=0`
  );
}

export function signAdminToken(admin) {
  return jwt.sign(
    {
      sub: admin.id,
      email: admin.email,
      role: admin.role_key || 'super_admin',
      name: admin.full_name || 'Executive Admin',
    },
    getJwtSecret(),
    { expiresIn: JWT_EXPIRES_IN }
  );
}

function isSameOriginMutation(req) {
  const method = String(req.method || 'GET').toUpperCase();
  if (method === 'GET' || method === 'HEAD' || method === 'OPTIONS') return true;
  if (req.headers['x-requested-with']) return true;
  const origin = req.headers.origin;
  if (!origin) return true;
  try {
    const originHost = new URL(origin).host;
    const forwardedHost = String(req.headers['x-forwarded-host'] || '').split(',')[0].trim();
    const host = String(req.headers.host || '').trim();
    return Boolean(originHost && (originHost === forwardedHost || originHost === host));
  } catch {
    return false;
  }
}

export function requireAdminAuth(req, res, next) {
  const authHeader = String(req.headers.authorization || '');
  let token = '';
  let usedCookie = false;

  if (authHeader.startsWith('Bearer ')) {
    token = authHeader.slice(7).trim();
  } else {
    const cookies = parseCookies(req.headers.cookie);
    if (cookies[ADMIN_COOKIE_NAME]) {
      token = cookies[ADMIN_COOKIE_NAME];
      usedCookie = true;
    }
  }

  if (!token) {
    return res.status(401).json({ error: 'Authentication token required' });
  }
  if (usedCookie && !isSameOriginMutation(req)) {
    return res.status(403).json({ error: 'Cross-origin request rejected' });
  }

  try {
    const decoded = jwt.verify(token, getJwtSecret());
    req.admin = decoded;
    return next();
  } catch {
    return res.status(401).json({ error: 'Invalid or expired admin token' });
  }
}
