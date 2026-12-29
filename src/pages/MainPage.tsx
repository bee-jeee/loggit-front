import { useEffect, useState, type FormEvent } from 'react';
import { ApiError, request } from '../api/client';
import type { ProjectResponse, UserResponse } from '../types';

interface Props {
  onLogout: () => void;
}

export default function MainPage({ onLogout }: Props) {
  const [me, setMe] = useState<UserResponse | null>(null);
  const [projects, setProjects] = useState<ProjectResponse[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [repoUrl, setRepoUrl] = useState('');

  useEffect(() => {
    Promise.all([
      request<UserResponse>('/users/me'),
      request<ProjectResponse[]>('/projects'),
    ])
      .then(([meRes, projectsRes]) => {
        setMe(meRes);
        setProjects(projectsRes);
      })
      .catch((err) => {
        // 토큰 만료나 위조면 로그인으로
        if (err instanceof ApiError && err.status === 401) {
          onLogout();
          return;
        }
        setError('데이터를 불러오지 못했습니다.');
      });
  }, [onLogout]);

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      const created = await request<ProjectResponse>('/projects', {
        method: 'POST',
        body: JSON.stringify({ name, repoUrl }),
      });
      setProjects((prev) => [created, ...prev]); // 최신순 맨 앞
      setName('');
      setRepoUrl('');
    } catch (err) {
      setError(err instanceof ApiError ? err.message : '서버에 연결할 수 없습니다.');
    }
  };

  return (
    <div>
      <header>
        <h1>Loggit</h1>
        {me && <p>{me.nickname}님 안녕하세요</p>}
        <button type="button" onClick={onLogout}>
          로그아웃
        </button>
      </header>

      <section>
        <h2>새 프로젝트</h2>
        <form onSubmit={handleCreate}>
          <input
            placeholder="프로젝트 이름"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <input
            placeholder="레포 주소"
            value={repoUrl}
            onChange={(e) => setRepoUrl(e.target.value)}
          />
          <button type="submit">추가</button>
        </form>
      </section>

      {error && <p style={{ color: 'tomato' }}>{error}</p>}

      <section>
        <h2>내 프로젝트</h2>
        {projects.length === 0 ? (
          <p>아직 프로젝트가 없어요.</p>
        ) : (
          <ul>
            {projects.map((p) => (
              <li key={p.id}>
                <strong>{p.name}</strong> · {p.status === 'IN_PROGRESS' ? '진행 중' : '완료'}
                <br />
                <small>{p.repoUrl}</small>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}