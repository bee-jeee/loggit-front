import { useState, type FormEvent } from 'react';
import { ApiError, request } from '../api/client';
import type { UserResponse } from '../types';

interface Props {
  onSignedUp: () => void;
  onGoLogin: () => void;
}

export default function SignupPage({ onSignedUp, onGoLogin }: Props) {
  const [email, setEmail] = useState('');
  const [nickname, setNickname] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setFieldErrors({});
    setLoading(true);
    try {
      await request<UserResponse>(
        '/users',
        { method: 'POST', body: JSON.stringify({ email, nickname, password }) },
        { withAuth: false },
      );
      onSignedUp();
    } catch (err) {
      if (err instanceof ApiError && err.body?.errors.length) {
        // 400 검증 실패: 입력칸별 메시지
        const map: Record<string, string> = {};
        err.body.errors.forEach((fe) => (map[fe.field] = fe.message));
        setFieldErrors(map);
      } else {
        setError(err instanceof ApiError ? err.message : '서버에 연결할 수 없습니다.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h1>회원가입</h1>
      <form onSubmit={handleSubmit}>
        <div>
          <input
            type="email"
            placeholder="이메일"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          {fieldErrors.email && <p style={{ color: 'tomato' }}>{fieldErrors.email}</p>}
        </div>
        <div>
          <input
            placeholder="닉네임"
            value={nickname}
            onChange={(e) => setNickname(e.target.value)}
          />
          {fieldErrors.nickname && <p style={{ color: 'tomato' }}>{fieldErrors.nickname}</p>}
        </div>
        <div>
          <input
            type="password"
            placeholder="비밀번호 (8~64자)"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          {fieldErrors.password && <p style={{ color: 'tomato' }}>{fieldErrors.password}</p>}
        </div>
        {error && <p style={{ color: 'tomato' }}>{error}</p>}
        <button type="submit" disabled={loading}>
          {loading ? '가입 중...' : '가입하기'}
        </button>
      </form>
      <button type="button" onClick={onGoLogin}>
        로그인으로 돌아가기
      </button>
    </div>
  );
}