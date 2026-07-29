"use strict";

// ─── Auth Middleware — التحقق من JWT الصادر من Supabase ───
const jwt = require('jsonwebtoken');
const { SUPABASE_JWT_SECRET, SUPABASE_URL, isConfigured } = require('./supabase.cjs');

/**
 * يتحقق من صحة JWT ويعيد user_id
 * التوكن يكون في Header: Authorization: Bearer <token>
 */
function verifyToken(token) {
  if (!token) return null;
  
  // في وضع التطوير (Supabase غير مكوّن) — نسمح بدخول محدود
  if (!isConfigured) {
    // نسمح بتوكن تجريبي "dev-mode" للتطوير المحلي
    if (token === 'dev-mode') return 'dev-user-id';
    return null;
  }

  try {
    // Supabase JWT موقّع بـ JWT_SECRET (مشترك مع Supabase)
    const decoded = jwt.verify(token, SUPABASE_JWT_SECRET, {
      algorithms: ['HS256'],
    });
    return decoded.sub || decoded.id || null; // user_id
  } catch {
    return null;
  }
}

/**
 * Middleware — يمنع الدخول بدون توكن صالح
 * يُضاف req.userId بعد التحقق
 */
function requireAuth(req, res, next) {
  // السماح بطلبات OPTIONS (CORS preflight)
  if (req.method === 'OPTIONS') return next();

  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: '❌ صلاحية الدخول مطلوبة — سجّل الدخول أولاً' });
  }

  const token = authHeader.split(' ')[1];
  const userId = verifyToken(token);

  if (!userId) {
    return res.status(401).json({ error: '❌ صلاحية الدخول غير صالحة أو منتهية' });
  }

  req.userId = userId;
  next();
}

module.exports = { requireAuth, verifyToken };
