import { useState, useEffect, useCallback } from 'react';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './lib/AuthContext.jsx';
import Header from './components/Header';
import HomePage from './pages/HomePage';
import IdeasPage from './pages/IdeasPage';
import FeasibilityPage from './pages/FeasibilityPage';
import ConsultationPage from './pages/ConsultationPage';
import BusinessPlanPage from './pages/BusinessPlanPage';
import ArchivePage from './pages/ArchivePage';
import ReportingPage from './pages/ReportingPage';
import LoginPage from './pages/LoginPage';
import SettingsModal from './components/SettingsModal';
import { storage } from './lib/businessNowStorage.js';
import { Loader2 } from 'lucide-react';

function AppContent() {
  const { user, loading: authLoading } = useAuth();
  const [view, setView] = useState('home');
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [draft, setDraft] = useState(null);
  const [studies, setStudies] = useState([]);
  const [refreshKey, setRefreshKey] = useState(0);

  const refreshStudies = useCallback(() => {
    setRefreshKey((k) => k + 1);
  }, []);

  useEffect(() => {
    if (user) {
      setStudies(storage.getStudies());
    }
  }, [refreshKey, user]);

  // شاشة التحميل أثناء التحقق من المصادقة
  if (authLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-[#0d1f14] via-[#1a5632] to-[#0d1f14]">
        <div className="text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-[#d4a24c] to-[#c3943c] shadow-2xl">
            <span className="font-['Cairo'] text-2xl font-black text-[#0d0d14]">BN</span>
          </div>
          <Loader2 size={28} className="mx-auto animate-spin text-[#C9A84C]" />
          <p className="mt-3 font-['Tajawal'] text-sm text-white/50">جاري التحقق...</p>
        </div>
      </div>
    );
  }

  // إذا ما في مستخدم → شاشة الدخول
  if (!user) {
    return <LoginPage />;
  }

  // المستخدم مسجل ← التطبيق الرئيسي
  const openSettings = () => setSettingsOpen(true);
  const closeSettings = () => setSettingsOpen(false);

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#f8faf8] via-[#f0f5f0] to-[#f5f3f0]">
      <Toaster
        position="top-center"
        toastOptions={{
          duration: 3000,
          style: {
            background: '#1a5632',
            color: '#fff',
            fontFamily: 'Tajawal, sans-serif',
            direction: 'rtl',
          },
        }}
      />
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-4">
        <Header
          view={view}
          setView={setView}
          openSettings={openSettings}
        />
        <main className="mt-5">
          {view === 'home' && <HomePage setView={setView} studies={studies} />}
          {view === 'ideas' && <IdeasPage openSettings={openSettings} setView={setView} setProjectDraft={setDraft} />}
          {view === 'feasibility' && <FeasibilityPage draft={draft} setView={setView} refreshStudies={refreshStudies} />}
          {view === 'consultation' && <ConsultationPage />}
          {view === 'businessplan' && <BusinessPlanPage draft={draft} setView={setView} />}
          {view === 'archive' && <ArchivePage studies={studies} refreshStudies={refreshStudies} setProjectDraft={setDraft} setView={setView} />}
          {view === 'reports' && <ReportingPage studies={studies} />}
        </main>
      </div>
      {settingsOpen && (
        <SettingsModal onClose={closeSettings} />
      )}
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}
