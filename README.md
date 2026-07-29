# بزنس ناو — Business Now 🚀

تطبيق شامل لريادة الأعمال والذكاء الاصطناعي — توليد أفكار، دراسات جدوى، استشارات، وتقارير.

## 📁 هيكل المشروع

```
business-now-build-test/
├── src/                           ★ كود التطبيق الأساسي
│   ├── App.jsx                    ← نقطة الدخول مع React.lazy + كود سبليتنج
│   ├── main.jsx                   ← ملف التشغيل الرئيسي
│   ├── pages/                     ← الصفحات (تحميل بطيء)
│   │   ├── HomePage.jsx           ← الصفحة الرئيسية
│   │   ├── IdeasPage.jsx          ← صفحة توليد الأفكار
│   │   ├── FeasibilityPage.jsx    ← صفحة دراسات الجدوى
│   │   ├── ConsultationPage.jsx   ← صفحة الاستشارات الذكية
│   │   ├── ReportingPage.jsx      ← لوحة التقارير والإحصائيات
│   │   └── ArchivePage.jsx        ← أرشيف دراسات الجدوى
│   ├── components/                ← المكونات المشتركة
│   │   ├── Header.jsx             ← الشريط العلوي والتنقل
│   │   ├── SettingsModal.jsx      ← نافذة الإعدادات
│   │   ├── Onboarding.jsx         ← شاشة الترحيب
│   │   ├── ErrorBoundary.jsx      ← معالجة الأخطاء
│   │   ├── ChartCard.jsx          ← بطاقة الرسم البياني
│   │   ├── Field.jsx              ← حقل الإدخال
│   │   ├── SourceNotice.jsx       ← إشعار المصادر
│   │   ├── InfoLine.jsx           ← سطر معلومات (React.memo)
│   │   ├── EmptyState.jsx         ← حالة فارغة (React.memo)
│   │   ├── PageTitle.jsx          ← عنوان الصفحة (React.memo)
│   │   ├── SkeletonBlock.jsx      ← تحميل وهمي (React.memo)
│   │   └── SkeletonGrid.jsx       ← شبكة تحميل وهمي (React.memo)
│   ├── lib/                       ← المكتبات والـ utils
│   │   ├── businessNowAi.js       ← محرك الذكاء الاصطناعي + نماذج
│   │   ├── businessNowStorage.js  ← التخزين المحلي مع Cache
│   │   ├── exportPdf.js           ← تصدير PDF (html2canvas + jsPDF)
│   │   ├── marketResearch.js      ← أبحاث السوق
│   │   ├── api.js                 ← طرق API مساعدة
│   │   └── format.js              ← تنسيق الأرقام والعملات
│   ├── hooks/
│   │   └── useStreamAI.js         ← Hook للبث المباشر AI
│   └── styles/
│       └── index.css              ← التنسيقات الأساسية + طابع RTL
│
├── server/                        ★ خادم الخلفية (Express + Socket.IO)
│   ├── index.js                   ← نقطة دخول الخادم
│   ├── routes/                    ← مسارات API
│   │   ├── ai.js                  ← مسارات الذكاء الاصطناعي
│   │   ├── market.js              ← مسارات السوق
│   │   ├── models.js              ← مسارات النماذج
│   │   ├── research.js            ← مسارات الأبحاث
│   │   ├── sources.js             ← مسارات المصادر
│   │   └── transcribe.js          ← مسارات التفريغ الصوتي
│   └── services/
│       └── aiService.js           ← خدمات الذكاء الاصطناعي
│
├── public/                        ★ الملفات الثابتة
│   ├── favicon.svg                ← أيقونة المتصفح SVG
│   └── metadata.json              ← بيانات التطبيق الوصفية
│
├── archive/                       ★ أرشيف النسخ والوثائق السابقة
│   ├── one-drive-backup/          ← ملفات OneDrive الأصلية
│   ├── mvp-docs/                  ← وثائق MVP الأولى
│   ├── antig-mvp-docs/            ← وثائق Antig MVP
│   ├── speckit-specs/             ← مواصفات Speckit للمشروع
│   ├── old-ts-version/            ← إصدار TypeScript القديم
│   ├── feasibility-pdfs/          ← دراسات جدوى PDF سابقة
│   ├── env-backups/               ← نسخ احتياطية للإعدادات
│   └── other-documents/           ← وثائق إضافية
│
├── exports/                       ★ ملفات التصدير السابقة
│   ├── business-now-report.json   ─ تصدير تقرير سابق
│   ├── business-now-report.pdf    ─ تصدير PDF سابق
│   ├── business-now-data.json     ─ تصدير بيانات سابق
│   ├── business-now.jsx           ─ كود سابق
│   └── business_now_analysis.html ─ تحليل سابق
│
├── dist/                          ★ مخرجات البناء (Vite build)
├── index.html                     ★ قالب HTML الرئيسي
├── vite.config.js                 ★ إعدادات Vite
├── tailwind.config.js             ★ إعدادات Tailwind CSS
├── postcss.config.js              ★ إعدادات PostCSS
├── package.json                   ★ إدارة الحزم (React, recharts, jsPDF...)
├── PROJECT_PROGRESS.md            ★ سجل تطور المشروع
├── snap.txt                       ★ لقطة تحليل سابقة
└── screen_initial.png             ★ لقطة شاشة أولية
```

## 🛠️ التقنيات المستخدمة

| التقنية | الغرض |
|---------|-------|
| **React 19** | واجهات المستخدم الديناميكية |
| **Vite 6** | بناء سريع مع HMR |
| **Tailwind CSS 3** | تنسيق احترافي |
| **Framer Motion** | حركات سلسة |
| **Recharts** | رسوم بيانية تفاعلية |
| **html2canvas + jsPDF** | تصدير PDF مع دعم العربية |
| **Lucide React** | أيقونات متطورة |
| **marked** | معالجة Markdown |
| **react-hot-toast** | إشعارات سطحية |
| **Socket.IO** | اتصال مباشر (اختياري) |

## 📊 تحسينات الأداء المُطبقة

- ✅ **Code Splitting**: كل صفحة تُحمّل عند زيارتها فقط
- ✅ **React.memo**: 5 مكونات نقية لا يُعاد تصييرها دون داعٍ
- ✅ **In-memory Cache**: تجنب قراءة localStorage المتكررة
- ✅ **useCallback**: استقرار مراجع الدوال لتقليل re-renders
- ✅ **useMemo**: تجنب حسابات مكررة في الأرشيف والتقارير
- ✅ **Remove dead code**: إزالة استيرادات وأكواد غير مستخدمة
- ✅ **Index.html**: Preconnect لخطوط Google Fonts

## 🚀 التشغيل

```bash
# تثبيت الاعتماديات
npm install

# تشغيل بيئة التطوير
npm run dev

# بناء للإنتاج
npm run build

# تشغيل الخادم (اختياري)
cd server && npm install && node index.js
```

## 📦 توزيع الحزم

| الحزمة | الحجم (gzip) | وقت التحميل |
|--------|-------------|-------------|
| الأساسية | ~100 kB | فوراً 🟢 |
| الصفحات (6) | 3–31 kB لكلٍّ | عند الزيارة 🟡 |
| Recharts | ~109 kB | فقط في التقارير 🔴 |
| html2canvas | ~288 kB | فقط عند تصدير PDF |

## 🗂️ أرشيف الملفات — المصادر

تم جمع جميع ملفات المشروع من المصادر التالية:

| # | المصدر | الموقع الأصلي | عدد الملفات |
|---|--------|--------------|-------------|
| 1 | **النسخة العاملة** | `business-now-build-test` | 60+ ملف |
| 2 | **OneDrive Backup** | `OneDrive\Desktop\Business Now` | 5 ملفات |
| 3 | **وثائق MVP** | `C:\Users\malkh\Business Now MVP` | 12 ملف |
| 4 | **وثائق Antig MVP** | `Downloads\Business Now Antig MVP` | 8 ملفات |
| 5 | **مواصفات Speckit** | `Downloads\business-now-speckit` | 10 ملفات |
| 6 | **إصدار TypeScript قديم** | `Downloads\copy-of-copy-of-businessee` | 24 ملف |
| 7 | **دراسات جدوى PDF** | داخل `.hermes/desktop-attachments` | 2 PDF |
| 8 | **تصديرات سابقة** | `Downloads` | 5 ملفات |
| 9 | **وثائق أخرى** | `Documents\New project\Business Now` | 1 ملف |

**إجمالي الملفات في المشروع (باستثناء node_modules/dist): 124**
