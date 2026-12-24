/**
 * 1318내신닷컴 - 로그인/회원가입 (Supabase Auth)
 * 설정값(js/config.js)이 비어 있으면 '미설정 모드'로 동작하며 안내 메시지만 표시합니다.
 */
const authState = {
  client: null,
  user: null,
  profile: null,
  mode: 'login', // 'login' | 'register'
  role: 'student' // 'student' | 'teacher'
};

function isAuthConfigured() {
  const c = window.APP_CONFIG || {};
  return !!(c.SUPABASE_URL && c.SUPABASE_ANON_KEY);
}

function initAuth() {
  if (isAuthConfigured() && window.supabase) {
    authState.client = window.supabase.createClient(
      window.APP_CONFIG.SUPABASE_URL,
      window.APP_CONFIG.SUPABASE_ANON_KEY
    );
    authState.client.auth.onAuthStateChange((_event, session) => {
      // 콜백 안에서 바로 DB를 조회하면 응답이 막힐 수 있어 한 박자 뒤에 처리합니다.
      setTimeout(() => handleSession(session), 0);
    });
    authState.client.auth.getSession().then(({ data }) => handleSession(data.session));
  } else {
    renderAuthHeader();
  }
}

async function handleSession(session) {
  const prevUid = authState.user ? authState.user.id : null;
  const prevIsAdmin = !!(authState.profile && authState.profile.role === 'admin');
  authState.user = session ? session.user : null;
  authState.profile = null;
  if (authState.user && authState.client) {
    const { data, error } = await authState.client
      .from('profiles')
      .select('*')
      .eq('id', authState.user.id)
      .maybeSingle();
    if (error) console.error('프로필 조회 실패:', error.message);
    authState.profile = data || null;
  }
  const newUid = authState.user ? authState.user.id : null;
  const newIsAdmin = !!(authState.profile && authState.profile.role === 'admin');
  renderAuthHeader();

  // 관리자 폼이 열려 있는 동안 탭 전환/파일 선택 창 복귀로 토큰이 갱신될 때
  // renderApp()이 실행되면 입력값과 첨부한 PDF가 날아가므로 실제 계정/권한 변경 시에만 다시 그립니다.
  const identityChanged = (prevUid !== newUid) || (prevIsAdmin !== newIsAdmin);
  const formOpen = (typeof adminState !== 'undefined' && adminState.showForm) || (typeof qbAdminState !== 'undefined' && qbAdminState.modalOpen);
  if (typeof appState !== 'undefined' && appState.currentPage === 'admin' && typeof renderApp === 'function') {
    if (!formOpen || identityChanged) renderApp();
  }
  if (typeof appState !== 'undefined' && appState.currentPage === 'qbank' && identityChanged && typeof renderQuestionBank === 'function') {
    renderQuestionBank();
  }

  // 로그인 사용자가 바뀔 때만 자료를 다시 불러옵니다. (관리자는 비공개 자료도 보임)
  if (newUid !== authState.catalogUserId) {
    authState.catalogUserId = newUid;
    if (typeof loadCatalog === 'function') loadCatalog();
  }
}

function renderAuthHeader() {
  const out = document.getElementById('authLoggedOut');
  const inn = document.getElementById('authLoggedIn');
  const name = document.getElementById('authUserName');
  if (!out || !inn) return;
  if (authState.user) {
    out.classList.add('hidden');
    out.classList.remove('flex');
    inn.classList.remove('hidden');
    inn.classList.add('flex');
    const p = authState.profile;
    const meta = (authState.user.user_metadata || {});
    const label = (p && p.name) || meta.name || authState.user.email || '회원';
    const roleLabel = p && p.role === 'admin' ? ' (관리자)' : (p && p.role === 'teacher' ? ' 선생님' : '');
    if (name) name.textContent = label + roleLabel;
    const adminBtn = document.getElementById('adminMenuBtn');
    if (adminBtn) adminBtn.classList.toggle('hidden', !(p && p.role === 'admin'));
  } else {
    inn.classList.add('hidden');
    inn.classList.remove('flex');
    out.classList.remove('hidden');
    out.classList.add('flex');
  }
}

function toggleAuthModal(show, mode) {
  const modal = document.getElementById('authModal');
  if (!modal) return;
  if (show) {
    setAuthMode(mode === 'register' ? 'register' : 'login');
    setAuthMessage('');
    modal.classList.remove('hidden');
    const warn = document.getElementById('authNotConfigured');
    if (warn) warn.classList.toggle('hidden', isAuthConfigured());
  } else {
    modal.classList.add('hidden');
  }
}

function setAuthMode(mode) {
  authState.mode = mode;
  const isReg = mode === 'register';
  document.getElementById('authTitle').textContent = isReg ? '1318내신닷컴 회원가입' : '1318내신닷컴 로그인';
  document.getElementById('authRegisterFields').classList.toggle('hidden', !isReg);
  document.getElementById('authSubmitBtn').textContent = isReg ? '회원가입' : '로그인';
  document.getElementById('authSwitchText').textContent = isReg ? '이미 계정이 있나요?' : '아직 계정이 없나요?';
  document.getElementById('authSwitchBtn').textContent = isReg ? '로그인' : '회원가입';
  setAuthRole(authState.role);
}

function switchAuthMode() {
  setAuthMode(authState.mode === 'login' ? 'register' : 'login');
  setAuthMessage('');
}

function setAuthRole(role) {
  authState.role = role;
  const on = 'border-teal-600 bg-teal-50 text-teal-700';
  const off = 'border-slate-300 text-slate-500';
  const s = document.getElementById('roleStudentBtn');
  const t = document.getElementById('roleTeacherBtn');
  if (s) s.className = 'flex-1 py-2 rounded-lg border text-xs font-bold ' + (role === 'student' ? on : off);
  if (t) t.className = 'flex-1 py-2 rounded-lg border text-xs font-bold ' + (role === 'teacher' ? on : off);
}

function setAuthMessage(msg, isError) {
  const el = document.getElementById('authMessage');
  if (!el) return;
  el.textContent = msg || '';
  el.className = 'text-xs ' + (isError ? 'text-red-600' : 'text-teal-700');
}

async function submitAuth() {
  if (!authState.client) {
    setAuthMessage('로그인 서버(Supabase)가 아직 설정되지 않았습니다. js/config.js를 먼저 채워주세요.', true);
    return;
  }
  const email = document.getElementById('authEmailInput').value.trim();
  const password = document.getElementById('authPasswordInput').value;
  if (!email || !password) {
    setAuthMessage('이메일과 비밀번호를 입력해주세요.', true);
    return;
  }
  setAuthMessage('처리 중...');
  if (authState.mode === 'register') {
    const name = document.getElementById('authNameInput').value.trim();
    const phone = document.getElementById('authPhoneInput')?.value.trim() || '';
    if (!name) { setAuthMessage('이름을 입력해주세요.', true); return; }
    if (!phone) { setAuthMessage('전화번호를 입력해주세요.', true); return; }
    if (password.length < 8) { setAuthMessage('비밀번호는 8자 이상이어야 합니다.', true); return; }
    const { data, error } = await authState.client.auth.signUp({
      email,
      password,
      options: { data: { name, role: authState.role, phone } }
    });
    if (error) { setAuthMessage('가입 실패: ' + error.message, true); return; }
    if (data?.session) {
      toggleAuthModal(false);
      if (typeof showToast === 'function') showToast('회원가입 및 로그인되었습니다.', 'success');
    } else {
      setAuthMessage('가입 완료! 이메일로 온 인증 링크를 눌러 확인해주세요.');
    }
  } else {
    const { error } = await authState.client.auth.signInWithPassword({ email, password });
    if (error) { setAuthMessage('로그인 실패: ' + error.message, true); return; }
    toggleAuthModal(false);
    if (typeof showToast === 'function') showToast('로그인되었습니다.', 'success');
  }
}

async function signInWithKakao() {
  if (!authState.client) {
    setAuthMessage('로그인 서버(Supabase)가 아직 설정되지 않았습니다. js/config.js를 먼저 채워주세요.', true);
    return;
  }
  const { error } = await authState.client.auth.signInWithOAuth({
    provider: 'kakao',
    options: { redirectTo: window.location.origin + window.location.pathname }
  });
  if (error) setAuthMessage('카카오 로그인 실패: ' + error.message, true);
}

async function resetPassword() {
  if (!authState.client) return;
  const email = document.getElementById('authEmailInput').value.trim();
  if (!email) { setAuthMessage('이메일을 먼저 입력해주세요.', true); return; }
  const { error } = await authState.client.auth.resetPasswordForEmail(email, {
    redirectTo: window.location.origin + window.location.pathname
  });
  setAuthMessage(error ? '실패: ' + error.message : '비밀번호 재설정 메일을 보냈습니다.', !!error);
}

async function signOutUser() {
  if (authState.client) await authState.client.auth.signOut();
  authState.user = null;
  authState.profile = null;
  renderAuthHeader();
  if (typeof showToast === 'function') showToast('로그아웃되었습니다.', 'info');
}

document.addEventListener('DOMContentLoaded', initAuth);
