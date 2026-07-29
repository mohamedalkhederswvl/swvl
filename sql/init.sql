-- ============================================================
-- 🗄️ بزنس ناو — تهيئة قاعدة البيانات في Supabase
-- ============================================================
-- نفّذ هذا الملف في SQL Editor داخل Supabase Dashboard
-- (SQL Editor → New Query → لصق → Run)
-- ============================================================

-- ─── تصميم الجداول ───

-- 1. دراسات الجدوى
CREATE TABLE IF NOT EXISTS studies (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL DEFAULT '',
  summary TEXT DEFAULT '',
  project_type TEXT DEFAULT '',
  business_description TEXT DEFAULT '',
  sections JSONB DEFAULT '{}',
  chart_data JSONB DEFAULT '[]',
  roi TEXT DEFAULT '',
  status TEXT DEFAULT 'draft',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. سجل الاستشارات
CREATE TABLE IF NOT EXISTS consultations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT DEFAULT 'محادثة',
  messages JSONB DEFAULT '[]',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. الأفكار المؤرشفة
CREATE TABLE IF NOT EXISTS archived_ideas (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  idea JSONB NOT NULL,
  idea_name_ar TEXT DEFAULT '',
  archived_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. المحتوى التسويقي
CREATE TABLE IF NOT EXISTS marketing_content (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  bundle JSONB NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. المفضلة (مخزنة كـ JSONB للبساطة — مستخدم واحد)
CREATE TABLE IF NOT EXISTS favorites (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  items JSONB DEFAULT '[]',
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id)
);

-- 6. الأفكار المستخدمة (للحفاظ على الأسماء الفريدة)
CREATE TABLE IF NOT EXISTS used_ideas (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  names JSONB DEFAULT '[]',
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id)
);

-- ─── الفهارس للسرعة ───
CREATE INDEX IF NOT EXISTS idx_studies_user_id ON studies(user_id);
CREATE INDEX IF NOT EXISTS idx_consultations_user_id ON consultations(user_id);
CREATE INDEX IF NOT EXISTS idx_archived_ideas_user_id ON archived_ideas(user_id);
CREATE INDEX IF NOT EXISTS idx_marketing_user_id ON marketing_content(user_id);

-- ─── تفعيل Row Level Security (RLS) ───
ALTER TABLE studies ENABLE ROW LEVEL SECURITY;
ALTER TABLE consultations ENABLE ROW LEVEL SECURITY;
ALTER TABLE archived_ideas ENABLE ROW LEVEL SECURITY;
ALTER TABLE marketing_content ENABLE ROW LEVEL SECURITY;
ALTER TABLE favorites ENABLE ROW LEVEL SECURITY;
ALTER TABLE used_ideas ENABLE ROW LEVEL SECURITY;

-- ─── سياسات RLS — كل مستخدم يرى بياناته فقط ───
-- (يتم تفعيلها تلقائياً مع Supabase Auth)

CREATE POLICY "المستخدم يملك كل البيانات" ON studies
  FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "المستخدم يملك كل البيانات" ON consultations
  FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "المستخدم يملك كل البيانات" ON archived_ideas
  FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "المستخدم يملك كل البيانات" ON marketing_content
  FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "المستخدم يملك كل البيانات" ON favorites
  FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "المستخدم يملك كل البيانات" ON used_ideas
  FOR ALL USING (auth.uid() = user_id);

-- ─── تفعيل الامتدادات ───
CREATE EXTENSION IF NOT EXISTS "pgcrypto";
