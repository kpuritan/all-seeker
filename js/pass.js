/**
 * 1318내신닷컴 - 이용권 구매 페이지
 * (결제 연동 전이라 '이용권결제'는 안내만 표시합니다. 가격은 아래 PASS_PRICES 에서 한 번에 수정하세요.)
 */

// ===== 가격표 (원) — 여기만 고치면 화면에 모두 반영됩니다 =====
const PASS_PRICES = {
  teacher: {
    '중등':            { m1: 119000, m6: 219000 },
    '고등':            { m1: 119000, m6: 219000 },
    '중·고등 수능통합': { m1: 169000, m6: 329000 }
  },
  student: {
    '중1':      { m1: 39000, m6: 69000 },
    '중2':      { m1: 39000, m6: 69000 },
    '중3':      { m1: 39000, m6: 69000 },
    '고1':      { m1: 39000, m6: 69000 },
    '고2~수능': { m1: 45000, m6: 79000 }
  },
  subject: {
    '국어': { m1: 25000, m6: 45000 },
    '영어': { m1: 25000, m6: 45000 },
    '수학': { m1: 25000, m6: 45000 },
    '과학': { m1: 25000, m6: 45000 },
    '사회': { m1: 25000, m6: 45000 }
  }
};

const CASH_OPTIONS = [
  { amount: 10000, bonus: 0 },
  { amount: 30000, bonus: 1000 },
  { amount: 50000, bonus: 2500 },
  { amount: 100000, bonus: 7000 }
];

const passState = {
  tab: 'teacher',           // 'teacher' | 'student' | 'subject' | 'cash'
  teacherLevel: '중등',
  studentLevel: '중1',
  subject: '국어',
  period: 'm1',             // 'm1' | 'm6'
  cashIndex: 1
};

function passWon(n) {
  return Number(n).toLocaleString() + '원';
}

function passCurrentPrice() {
  const t = passState.tab;
  const key = t === 'teacher' ? passState.teacherLevel
            : t === 'student' ? passState.studentLevel
            : passState.subject;
  const row = PASS_PRICES[t] && PASS_PRICES[t][key];
  return row ? row[passState.period] : 0;
}

function passSummaryText() {
  const t = passState.tab;
  const target = t === 'teacher' ? `선생님용 ${passState.teacherLevel}`
               : t === 'student' ? `학생용 ${passState.studentLevel}`
               : `과목별 ${passState.subject}`;
  return `${target} · ${passState.period === 'm1' ? '1개월' : '6개월'}`;
}

function setPassTab(tab) { passState.tab = tab; renderApp(); }
function setPassLevel(v) {
  if (passState.tab === 'teacher') passState.teacherLevel = v;
  else if (passState.tab === 'student') passState.studentLevel = v;
  else passState.subject = v;
  renderApp();
}
function setPassPeriod(p) { passState.period = p; renderApp(); }
function setCashIndex(i) { passState.cashIndex = i; renderApp(); }

function passOptionBtn(label, active, onclick) {
  return `<button type="button" onclick="${onclick}" class="px-4 py-2.5 rounded-lg border text-sm font-bold transition ${active ? 'bg-teal-600 border-teal-600 text-white shadow' : 'bg-white border-slate-300 text-slate-600 hover:border-teal-500 hover:text-teal-700'}">${label}</button>`;
}

function renderPassPage() {
  const tabs = [
    { id: 'teacher', icon: 'graduation-cap', label: '전과목 선생님용' },
    { id: 'student', icon: 'book-open', label: '전과목 학생용' },
    { id: 'subject', icon: 'layers', label: '과목별 이용권' },
    { id: 'cash', icon: 'coins', label: '캐시 충전' }
  ];

  return `
    <section class="bg-gradient-to-r from-[#1A365D] to-teal-700 text-white">
      <div class="max-w-5xl mx-auto px-4 sm:px-6 py-10 text-center">
        <p class="text-xs font-bold text-teal-200 mb-2">이용권</p>
        <h1 class="text-2xl sm:text-3xl font-black leading-snug">내신 준비, 한 번 결제로 끝내세요</h1>
        <p class="mt-2 text-sm text-teal-50">학년과 기간만 고르면 이용권이 준비됩니다. 필요한 만큼만 합리적으로 이용하세요.</p>
      </div>
    </section>

    <div class="max-w-5xl mx-auto px-4 sm:px-6 py-8">
      <div class="p-3 mb-5 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-800">
        이용권 결제는 <b>정식 오픈 후</b> 제공됩니다. 지금은 구성과 가격을 미리 확인하실 수 있습니다.
      </div>

      <div class="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div class="grid grid-cols-2 sm:grid-cols-4 border-b border-slate-200">
          ${tabs.map(t => `
            <button onclick="setPassTab('${t.id}')" class="flex items-center justify-center gap-2 py-4 text-sm font-bold transition ${passState.tab === t.id ? 'bg-[#1A365D] text-white' : 'bg-slate-50 text-slate-500 hover:text-slate-800'}">
              <i data-lucide="${t.icon}" class="w-4 h-4"></i>${t.label}
            </button>`).join('')}
        </div>

        <div class="p-5 sm:p-8">
          ${passState.tab === 'cash' ? renderCashTab() : renderPassTab()}
        </div>
      </div>

      <div class="grid sm:grid-cols-2 gap-5 mt-6">
        <div class="bg-white rounded-2xl border border-slate-200 p-5">
          <h3 class="font-extrabold text-slate-900 text-sm mb-3">이용권한 안내</h3>
          <ul class="space-y-2 text-xs text-slate-600 leading-relaxed list-disc pl-4">
            <li>선택한 학년·이용 기간 동안 해당 이용권 대상 자료를 다운로드할 수 있습니다.</li>
            <li>HWP, PDF 형태의 자료를 제공합니다. (자료별 제공 형식은 상세 페이지에서 확인)</li>
            <li>선생님용은 수업·출제 용도, 학생용은 개인 학습 용도로 이용할 수 있습니다.</li>
            <li>세금계산서와 현금영수증은 고객센터로 요청하시면 발급해 드립니다. (사업자 등록 후 제공)</li>
          </ul>
        </div>
        <div class="bg-white rounded-2xl border border-slate-200 p-5">
          <h3 class="font-extrabold text-slate-900 text-sm mb-3">결제 전 확인해주세요</h3>
          <ul class="space-y-2 text-xs text-slate-600 leading-relaxed list-disc pl-4">
            <li>이용 기간은 결제 완료 시점부터 계산됩니다.</li>
            <li>다운로드한 자료는 무단 복제·배포할 수 없습니다.</li>
            <li>환불과 취소는 <a href="javascript:void(0)" onclick="alert('취소/환불정책은 사업자 등록 후 정식 게시됩니다.')" class="text-teal-700 underline">취소/환불정책</a>을 따릅니다.</li>
            <li>궁금한 점은 고객센터로 문의해주세요.</li>
          </ul>
        </div>
      </div>
    </div>`;
}

function renderPassTab() {
  const t = passState.tab;
  const levels = t === 'student' ? Object.keys(PASS_PRICES.student)
               : t === 'teacher' ? Object.keys(PASS_PRICES.teacher)
               : Object.keys(PASS_PRICES.subject);
  const levelLabel = t === 'subject' ? '과목선택' : '학년선택';
  const currentLevel = t === 'teacher' ? passState.teacherLevel
                     : t === 'student' ? passState.studentLevel
                     : passState.subject;
  const desc = t === 'teacher'
    ? '수업 준비와 시험 출제에 필요한 자료를 선택한 학년군 범위에서 제한 없이 이용하세요.'
    : t === 'student'
      ? '선택한 학년의 내신 대비 자료를 이용 기간 동안 마음껏 내려받으세요.'
      : '한 과목만 집중해서 준비할 때 알맞은 이용권입니다.';

  const row = PASS_PRICES[t][currentLevel];
  const m1 = row.m1;
  const m6 = row.m6;
  const m6PerMonth = Math.round(m6 / 6 / 100) * 100;
  const saving = Math.round((1 - m6 / (m1 * 6)) * 100);
  const price = passCurrentPrice();

  return `
    <h2 class="text-xl font-black text-slate-900">${t === 'teacher' ? '전과목 선생님용 이용권' : t === 'student' ? '전과목 학생용 이용권' : '과목별 이용권'}</h2>
    <p class="text-sm text-slate-500 mt-1">${desc}</p>

    <div class="mt-6 border border-slate-200 rounded-xl divide-y divide-slate-200 overflow-hidden">
      <div class="grid sm:grid-cols-[140px_1fr]">
        <div class="bg-slate-50 px-4 py-4 text-sm font-bold text-slate-700">${levelLabel}</div>
        <div class="px-4 py-3 flex flex-wrap gap-2">
          ${levels.map(l => passOptionBtn(l, l === currentLevel, `setPassLevel('${l}')`)).join('')}
        </div>
      </div>
      <div class="grid sm:grid-cols-[140px_1fr]">
        <div class="bg-slate-50 px-4 py-4 text-sm font-bold text-slate-700">기간선택</div>
        <div class="px-4 py-3">
          <div class="flex flex-wrap gap-2">
            ${passOptionBtn(`1개월 · ${passWon(m1)}`, passState.period === 'm1', "setPassPeriod('m1')")}
            ${passOptionBtn(`6개월 · ${passWon(m6)}`, passState.period === 'm6', "setPassPeriod('m6')")}
          </div>
          <p class="mt-2 text-xs text-teal-700 font-semibold">6개월 선택 시 월 약 ${passWon(m6PerMonth)} (1개월 대비 ${saving}% 절약)</p>
        </div>
      </div>
    </div>

    <div class="mt-6 flex flex-wrap items-center justify-between gap-4 p-4 sm:p-5 rounded-xl bg-slate-50 border border-slate-200">
      <div>
        <div class="text-xs text-slate-500">${passSummaryText()}</div>
        <div class="text-sm font-bold text-slate-700 mt-1">결제금액 <span class="text-2xl font-black text-[#1A365D] ml-1">${passWon(price)}</span></div>
      </div>
      <button onclick="payPass()" class="px-8 py-3.5 bg-[#1A365D] hover:bg-slate-800 text-white rounded-xl text-sm font-extrabold shadow">이용권결제</button>
    </div>`;
}

function renderCashTab() {
  const sel = CASH_OPTIONS[passState.cashIndex];
  return `
    <h2 class="text-xl font-black text-slate-900">1318캐시 충전</h2>
    <p class="text-sm text-slate-500 mt-1">미리 충전해 두고 필요한 자료를 바로 구매하세요. 많이 충전할수록 보너스가 커집니다.</p>

    <div class="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-3">
      ${CASH_OPTIONS.map((o, i) => `
        <button onclick="setCashIndex(${i})" class="rounded-xl border p-4 text-left transition ${i === passState.cashIndex ? 'border-teal-600 bg-teal-50 ring-2 ring-teal-200' : 'border-slate-300 bg-white hover:border-teal-400'}">
          <div class="text-lg font-black text-slate-900">${passWon(o.amount)}</div>
          <div class="text-xs mt-1 ${o.bonus ? 'text-teal-700 font-bold' : 'text-slate-400'}">${o.bonus ? '+' + passWon(o.bonus) + ' 보너스' : '보너스 없음'}</div>
        </button>`).join('')}
    </div>

    <div class="mt-6 flex flex-wrap items-center justify-between gap-4 p-4 sm:p-5 rounded-xl bg-slate-50 border border-slate-200">
      <div>
        <div class="text-xs text-slate-500">충전 후 사용 가능 캐시</div>
        <div class="text-sm font-bold text-slate-700 mt-1">${passWon(sel.amount + sel.bonus)} <span class="text-slate-400 font-normal">(결제 ${passWon(sel.amount)})</span></div>
      </div>
      <button onclick="payPass()" class="px-8 py-3.5 bg-[#1A365D] hover:bg-slate-800 text-white rounded-xl text-sm font-extrabold shadow">충전하기</button>
    </div>`;
}

function payPass() {
  if (!authState.user) {
    showToast('결제하려면 먼저 로그인해주세요.', 'info');
    toggleAuthModal(true, 'login');
    return;
  }
  alert('이용권 결제 기능을 준비 중입니다.\n정식 오픈 후 이용해주세요.');
}

// 상단 '1318 패스 (전 자료 이용가능)' 버튼
function openPassTeacher() {
  passState.tab = 'teacher';
  navigateTo('pass');
}
