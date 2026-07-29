// ─── Supabase Client — اختياري، يعمل فقط عند توفر المتغيرات ───
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

/** هل Supabase مكوّن (متغيرات البيئة موجودة)؟ */
export const isSupabaseConfigured = !!(supabaseUrl && supabaseAnonKey);

/** عميل Supabase — يُنشأ فقط عند التهيئة */
export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null;

if (!isSupabaseConfigured) {
  console.info('💡 وضع التطوير المحلي: Supabase غير مكوّن، يعمل بدون مصادقة');
}

/**
 * يحضر التوكن الحالي من Supabase session
 * في وضع التطوير يعيد 'dev-mode'
 */
export async function getAuthToken() {
  if (!isSupabaseConfigured) return 'dev-mode';
  const { data } = await supabase.auth.getSession();
  return data?.session?.access_token || null;
}

/**
 * يجلب الهيدرات اللازمة لكل طلب API
 */
export async function authHeaders() {
  const token = await getAuthToken();
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}
