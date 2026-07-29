"use strict";

// ─── Supabase Client — يتم إنشاؤه عند توفر المتغيرات فقط ───
const { createClient } = require('@supabase/supabase-js');

const SUPABASE_URL = process.env.SUPABASE_URL || '';
const SUPABASE_SERVICE_KEY = process.env.SUPABASE_SERVICE_KEY || '';
const SUPABASE_JWT_SECRET = process.env.SUPABASE_JWT_SECRET || '';

/** هل Supabase متاح (متغيرات البيئة موجودة)؟ */
const isConfigured = !!(SUPABASE_URL && SUPABASE_SERVICE_KEY);

/** supabase client — يرمي خطأ إذا لم يكن مكوّناً */
function getClient() {
  if (!isConfigured) {
    throw new Error('⚠️ Supabase غير مكوّن — اضبط SUPABASE_URL و SUPABASE_SERVICE_KEY');
  }
  return createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}

module.exports = { getClient, isConfigured, SUPABASE_URL, SUPABASE_SERVICE_KEY, SUPABASE_JWT_SECRET };
