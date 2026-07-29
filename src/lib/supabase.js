// ─── Supabase Client (الواجهة الأمامية) ───
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

if (!supabaseUrl || !supabaseAnonKey) {
  console.warn('⚠️ VITE_SUPABASE_URL أو VITE_SUPABASE_ANON_KEY غير معرّفة. auth لن يعمل.');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

/**
 * يحضر التوكن الحالي من Supabase session
 * لإرساله مع طلبات API كـ Bearer token
 */
export async function getAuthToken() {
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
