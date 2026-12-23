import { HashRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { AuthView } from './components/AuthView';
import { HomeView } from './components/HomeView';
import { NovelSpaceView } from './components/NovelSpaceView';
import { CategorySpaceView } from './components/CategorySpaceView';
import { isSupabaseConfigured } from './lib/supabase';

function AppRoutes() {
  const { user, loading } = useAuth();

  if (!isSupabaseConfigured) {
    return (
      <div className="center-loading">
        Supabase 환경 변수(VITE_SUPABASE_URL, VITE_SUPABASE_PUBLISHABLE_KEY)가 설정되지 않았습니다.
      </div>
    );
  }

  if (loading) {
    return <div className="center-loading">서재를 불러오는 중...</div>;
  }

  if (!user) {
    return <AuthView />;
  }

  return (
    <Routes>
      <Route path="/" element={<HomeView />} />
      <Route path="/space/:id" element={<NovelSpaceView />} />
      <Route path="/space/:id/:category" element={<CategorySpaceView />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <HashRouter>
        <AppRoutes />
      </HashRouter>
    </AuthProvider>
  );
}
