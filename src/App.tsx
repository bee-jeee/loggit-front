import { useCallback, useState } from 'react';
import { tokenStorage } from './api/client';
import LoginPage from './pages/LoginPage';
import SignupPage from './pages/SignupPage';
import MainPage from './pages/MainPage';

type Page = 'login' | 'signup' | 'main';

export default function App() {
  // 토큰이 있으면 메인부터
  const [page, setPage] = useState<Page>(() => (tokenStorage.get() ? 'main' : 'login'));
  const [notice, setNotice] = useState<string | null>(null);

  const handleLogout = useCallback(() => {
    tokenStorage.clear();
    setPage('login');
  }, []);

  if (page === 'main') {
    return <MainPage onLogout={handleLogout} />;
  }

  if (page === 'signup') {
    return (
      <SignupPage
        onSignedUp={() => {
          setNotice('가입이 완료됐어요. 로그인해 주세요.');
          setPage('login');
        }}
        onGoLogin={() => setPage('login')}
      />
    );
  }

  return (
    <LoginPage
      notice={notice}
      onLogin={() => {
        setNotice(null);
        setPage('main');
      }}
      onGoSignup={() => setPage('signup')}
    />
  );
}