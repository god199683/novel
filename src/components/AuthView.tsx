import { useState, type FormEvent } from 'react';
import { BookOpen, Eye, EyeOff, Lock, User, AlertCircle, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { validatePassword, validateUsername } from '../lib/auth';

type AuthMode = 'login' | 'signup';

export function AuthView() {
  const { signIn, signUp } = useAuth();
  const [mode, setMode] = useState<AuthMode>('login');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [passwordConfirm, setPasswordConfirm] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const switchMode = (nextMode: AuthMode) => {
    setMode(nextMode);
    setError(null);
    setNotice(null);
    setPasswordConfirm('');
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setNotice(null);

    const usernameError = validateUsername(username);
    if (usernameError) {
      setError(usernameError);
      return;
    }

    const passwordError = validatePassword(password);
    if (passwordError) {
      setError(passwordError);
      return;
    }

    if (mode === 'signup' && password !== passwordConfirm) {
      setError('비밀번호가 서로 일치하지 않습니다.');
      return;
    }

    setSubmitting(true);
    try {
      if (mode === 'login') {
        const res = await signIn(username, password);
        if (res.error) {
          setError(res.error);
        }
      } else {
        const res = await signUp(username, password);
        if (res.error) {
          setError(res.error);
        } else if (res.needsEmailConfirmation) {
          setNotice(
            '계정이 생성되었지만 Supabase에서 이메일 인증(Confirm email)이 켜져 있습니다. Supabase 대시보드 → Authentication → Providers → Email에서 "Confirm email"을 끄면 아이디/비밀번호만으로 바로 로그인할 수 있습니다.'
          );
        }
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-shell">
        <aside className="auth-showcase" aria-hidden="true">
          <div className="auth-brand-badge">
            <BookOpen size={18} strokeWidth={1.8} />
            <span>서재 · Novel Archive</span>
          </div>
          <h1 className="auth-showcase-title">
            소설의 모든 자료가
            <br />
            한눈에 모이는 서재
          </h1>
          <p className="auth-showcase-desc">
            작품마다 독립된 공간을 만들고, 설정·인물·플롯 자료를 차분하게 정리하세요.
            어느 작품으로든 한 번에 이동할 수 있습니다.
          </p>

          <div className="auth-preview-shelf">
            <div className="shelf-mini-card">
              <span className="shelf-spine" style={{ backgroundColor: '#3D5A80' }} />
              <div>
                <div className="shelf-mini-title">겨울 성채의 연대기</div>
                <div className="shelf-mini-meta">판타지 · 집필 중</div>
              </div>
            </div>
            <div className="shelf-mini-card">
              <span className="shelf-spine" style={{ backgroundColor: '#2F6F5E' }} />
              <div>
                <div className="shelf-mini-title">오후 네 시의 식물원</div>
                <div className="shelf-mini-meta">현대 · 구상 중</div>
              </div>
            </div>
            <div className="shelf-mini-card">
              <span className="shelf-spine" style={{ backgroundColor: '#B45B3E' }} />
              <div>
                <div className="shelf-mini-title">붉은 항구의 기록자</div>
                <div className="shelf-mini-meta">미스터리 · 완결</div>
              </div>
            </div>
          </div>
        </aside>

        <main className="auth-card">
          <div className="auth-card-mobile-brand">
            <BookOpen size={18} strokeWidth={1.8} />
            <span>서재 · Novel Archive</span>
          </div>

          <div className="auth-tabs" role="tablist" aria-label="로그인 및 회원가입">
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'login'}
              className={`auth-tab ${mode === 'login' ? 'is-active' : ''}`}
              onClick={() => switchMode('login')}
            >
              로그인
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'signup'}
              className={`auth-tab ${mode === 'signup' ? 'is-active' : ''}`}
              onClick={() => switchMode('signup')}
            >
              새 계정 만들기
            </button>
          </div>

          <div className="auth-card-head">
            <h2>{mode === 'login' ? '내 서재로 들어가기' : '작가 계정 만들기'}</h2>
            <p>
              {mode === 'login'
                ? '아이디와 비밀번호를 입력해 로그인하세요.'
                : '아이디와 비밀번호만으로 나만의 소설 공간을 시작할 수 있습니다.'}
            </p>
          </div>

          <form className="auth-form" onSubmit={handleSubmit} noValidate>
            <div className="field">
              <label htmlFor="auth-username">아이디</label>
              <div className="input-wrap">
                <User size={16} className="input-icon" />
                <input
                  id="auth-username"
                  type="text"
                  autoComplete="username"
                  placeholder="예: writer01"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  disabled={submitting}
                  autoFocus
                />
              </div>
              {mode === 'signup' && (
                <span className="field-hint">영문 소문자, 숫자, _, -, . 조합 (3~24자)</span>
              )}
            </div>

            <div className="field">
              <label htmlFor="auth-password">비밀번호</label>
              <div className="input-wrap">
                <Lock size={16} className="input-icon" />
                <input
                  id="auth-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                  placeholder="비밀번호 입력 (6자 이상)"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={submitting}
                />
                <button
                  type="button"
                  className="input-trailing-btn"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? '비밀번호 숨기기' : '비밀번호 보기'}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            {mode === 'signup' && (
              <div className="field">
                <label htmlFor="auth-password-confirm">비밀번호 확인</label>
                <div className="input-wrap">
                  <Lock size={16} className="input-icon" />
                  <input
                    id="auth-password-confirm"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    placeholder="비밀번호를 한 번 더 입력"
                    value={passwordConfirm}
                    onChange={(e) => setPasswordConfirm(e.target.value)}
                    disabled={submitting}
                  />
                </div>
              </div>
            )}

            {error && (
              <div className="alert alert-error" role="alert">
                <AlertCircle size={16} />
                <span>{error}</span>
              </div>
            )}

            {notice && (
              <div className="alert alert-info" role="status">
                <CheckCircle2 size={16} />
                <span>{notice}</span>
              </div>
            )}

            <button type="submit" className="btn btn-primary btn-full" disabled={submitting}>
              {submitting
                ? mode === 'login'
                  ? '로그인 중...'
                  : '계정 생성 중...'
                : mode === 'login'
                  ? '로그인'
                  : '계정 만들고 시작하기'}
            </button>
          </form>
        </main>
      </div>
    </div>
  );
}
