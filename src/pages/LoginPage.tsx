import { useState, type FormEvent } from 'react';
import { ApiError, request, tokenStorage } from '../api/client';
import type { LoginResponse } from '../types';

interface Props {
  onLogin: () => void;
  onGoSignup: () => void;
  notice?: string | null;
}

export default function LoginPage({ onLogin, onGoSignup, notice }: Props) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await request<LoginResponse>(
        '/auth/login',
        { method: 'POST', body: JSON.stringify({ email, password }) },
        { withAuth: false },
      );
      tokenStorage.set(res.accessToken);
      onLogin();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : '서버에 연결할 수 없습니다.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h1>Loggit 로그인</h1>
      {notice && <p>{notice}</p>}
      <form onSubmit={handleSubmit}>
        <div>
          <input
            type="email"
            placeholder="이메일"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>
        <div>
          <input
            type="password"
            placeholder="비밀번호"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>
        {error && <p style={{ color: 'tomato' }}>{error}</p>}
        <button type="submit" disabled={loading}>
          {loading ? '로그인 중...' : '로그인'}
        </button>
      </form>
      <button type="button" onClick={onGoSignup}>
        회원가입
      </button>
    </div>
  );
}