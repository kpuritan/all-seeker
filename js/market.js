/**
 * 1318내신닷컴 - 통합자료 마켓 필터 (과목별 설정)
 *
 * ▶ 과목마다 필터 구성을 아래 MARKET_CONFIG 에서 따로 정합니다.
 *    - grades       : '과정/학년'에 보일 학년 (빈 배열이면 섹션 숨김)
 *    - naesin       : '학교 내신 기출자료' 설정 (null 이면 섹션 숨김)
 *        grades     : 고를 수 있는 학년
 *        publishers : 교과서 출판사 목록 (빈 배열이면 출판사 칸 숨김)
 *        region     : 지역 선택칸 표시 여부
 *        school     : 학교 입력칸 표시 여부
 *    - ebs          : 'EBS 자료' 설정 (null 이면 섹션 숨김)
 *        books      : 교재 목록 (예: 수능특강, 수능완성)
 *        parts      : 교재를 눌렀을 때 나오는 영역 (빈 배열이면 숨김)
 *        label      : 버튼 앞에 붙는 말 (예: '고3')
 */
const REGIONS = ['서울', '부산', '대구', '인천', '광주', '대전', '울산', '세종', '경기', '강원', '충북', '충남', '전북', '전남', '경북', '경남', '제주'];
const ALL_GRADES = ['중1', '중2', '중3', '고1', '고2', '고3'];

const MARKET_CONFIG = {
  '국어': {
    grades: ['중1', '중2', '중3', '고1', '고2', '고3'],
    naesin: {
      grades: ['고1', '고2', '고3'],
      publishers: ['비상교육', '천재교육', '미래엔', '지학사', '창비', '해냄에듀', '동아출판', '좋은책신사고', '금성출판사'],
      region: true,
      school: true
    },
    ebs: {
      label: '고3',
      books: ['수능특강', '수능완성'],
      parts: ['화법과 언어', '문학', '독서']
    }
  },
  '영어': {
    grades: ['중1', '중2', '중3', '고1', '고2', '고3'],
    naesin: {
      grades: ['고1', '고2', '고3'],
      publishers: ['YBM', '능률', '천재교육', '비상교육', '동아출판', '지학사', '미래엔'],
      region: true,
      school: true
    },
    ebs: {
      label: '고3',
      books: ['수능특강', '수능완성'],
      parts: []
    }
  },
  '수학': {
    grades: ['중1', '중2', '중3', '고1', '고2', '고3'],
    naesin: {
      grades: ['고1', '고2', '고3'],
      publishers: ['비상교육', '천재교육', '미래엔', '좋은책신사고', '동아출판', '지학사', '금성출판사'],
      region: true,
      school: true
    },
    ebs: {
      label: '고3',
      books: ['수능특강', '수능완성'],
      parts: []
    }
  },
  '과학': {
    grades: ['중1', '중2', '중3', '고1', '고2', '고3'],
    naesin: {
      grades: ['고1', '고2', '고3'],
      publishers: ['비상교육', '천재교육', '미래엔', '동아출판', '지학사', '좋은책신사고'],
      region: true,
      school: true
    },
    ebs: {
      label: '고3',
      books: ['수능특강', '수능완성'],
      parts: []
    }
  },
  '사회': {
    grades: ['중1', '중2', '중3', '고1', '고2', '고3'],
    naesin: {
      grades: ['고1', '고2', '고3'],
      publishers: ['비상교육', '천재교육', '미래엔', '동아출판', '지학사', '금성출판사'],
      region: true,
      school: true
    },
    ebs: {
      label: '고3',
      books: ['수능특강', '수능완성'],
      parts: []
    }
  }
};

const MARKET_SUBJECTS = Object.keys(MARKET_CONFIG);
const MARKET_GRADES = ALL_GRADES; // 관리자 입력용

function marketCfg(subject) {
  return MARKET_CONFIG[subject] || null;
}

function ensureMarketFilters() {
  const f = appState.filters;
  if (!Array.isArray(f.subjects)) f.subjects = [];
  if (!Array.isArray(f.grades)) f.grades = [];
  if (f.track === undefined) f.track = null;        // null | 'naesin' | 'ebs'
  if (f.naesinGrade === undefined) f.naesinGrade = null;
  if (f.publisher === undefined) f.publisher = '';
  if (f.region === undefined) f.region = '';
  if (f.school === undefined) f.school = '';
  if (f.ebsBook === undefined) f.ebsBook = null;
  if (f.ebsPart === undefined) f.ebsPart = null;
  return f;
}

function marketApplyFilters(list) {
  const f = ensureMarketFilters();
  let out = list;
  if (f.subjects.length) out = out.filter(p => f.subjects.includes(p.subject));
  if (f.grades.length) out = out.filter(p => f.grades.includes(p.grade));

  if (f.track === 'naesin') {
    out = out.filter(p => p.category === '내신기출');
    if (f.naesinGrade) out = out.filter(p => p.grade === f.naesinGrade);
    if (f.publisher) out = out.filter(p => p.publisher === f.publisher);
    if (f.region) out = out.filter(p => p.region === f.region);
    if (f.school.trim()) {
      const q = f.school.trim().replace(/\s/g, '');
      out = out.filter(p => (p.school || '').replace(/\s/g, '').includes(q));
    }
  } else if (f.track === 'ebs') {
    out = out.filter(p => p.category === 'EBS');
    if (f.ebsBook) out = out.filter(p => p.ebsBook === f.ebsBook);
    if (f.ebsPart) out = out.filter(p => p.ebsPart === f.ebsPart);
  }
  return out;
}

// ---------- 화면 조각 ----------
function mkChip(label, active, onclick, size) {
  const pad = size === 'sm' ? 'px-2.5 py-1.5 text-[11px]' : 'px-3 py-2 text-xs';
  return `<button type="button" onclick="${onclick}" class="${pad} rounded-lg border font-semibold transition ${active
    ? 'bg-[#1A365D] border-[#1A365D] text-white shadow-sm'
    : 'bg-white border-slate-200 text-slate-600 hover:border-slate-400 hover:text-slate-900'}">${label}</button>`;
}

function mkSection(title, body, extra) {
  return `
    <div class="pt-4 border-t border-slate-100">
      <div class="flex items-center justify-between mb-2.5">
        <span class="text-xs font-extrabold text-slate-800">${title}</span>
        ${extra || ''}
      </div>
      ${body}
    </div>`;
}

function renderMarketSidebar() {
  const f = ensureMarketFilters();
  const subj = f.subjects.length === 1 ? f.subjects[0] : null;
  const cfg = marketCfg(subj);
  const selectCls = 'w-full px-2.5 py-2 border border-slate-200 rounded-lg text-xs text-slate-700 bg-white focus:outline-none focus:ring-2 focus:ring-teal-500';
  const clearBtn = `<button onclick="mfClearTrack()" class="text-[11px] text-slate-400 hover:text-slate-700">해제</button>`;

  // 1) 과목
  const subjectsHtml = `
    <div>
      <div class="text-xs font-extrabold text-slate-800 mb-2.5">과목</div>
      <div class="grid grid-cols-3 gap-1.5">${MARKET_SUBJECTS.map(s =>
        mkChip(s, f.subjects.includes(s), `mfSubject('${s}')`)).join('')}</div>
    </div>`;

  // 과목을 고르지 않았으면 학년만 보여줌
  const grades = cfg ? cfg.grades : ALL_GRADES;
  const gradesHtml = grades.length ? mkSection('과정/학년',
    `<div class="grid grid-cols-3 gap-1.5">${grades.map(g =>
      mkChip(g, f.grades.includes(g), `mfGrade('${g}')`)).join('')}</div>`) : '';

  if (!cfg) {
    return `<div class="space-y-4">${subjectsHtml}${gradesHtml}
      <p class="text-[11px] text-slate-400 pt-1">과목을 고르면 내신 기출·EBS 필터가 나타납니다.</p></div>`;
  }

  // 2) 학교 내신 기출자료
  let naesinHtml = '';
  if (cfg.naesin) {
    const n = cfg.naesin;
    const open = f.track === 'naesin';
    naesinHtml = mkSection('학교 내신 기출자료', `
      <div class="grid grid-cols-3 gap-1.5">${n.grades.map(g =>
        mkChip(g, open && f.naesinGrade === g, `mfNaesin('${g}')`)).join('')}</div>
      ${open && (n.publishers.length || n.region || n.school) ? `
        <div class="mt-3 p-3 rounded-xl bg-slate-50 border border-slate-100 space-y-2.5">
          ${n.publishers.length ? `
          <div>
            <div class="text-[11px] font-bold text-slate-500 mb-1">${subj} 교과서 출판사</div>
            <select class="${selectCls}" onchange="mfSet('publisher', this.value)">
              <option value="">전체</option>
              ${n.publishers.map(p => `<option ${f.publisher === p ? 'selected' : ''}>${p}</option>`).join('')}
            </select>
          </div>` : ''}
          ${n.region ? `
          <div>
            <div class="text-[11px] font-bold text-slate-500 mb-1">지역</div>
            <select class="${selectCls}" onchange="mfSet('region', this.value)">
              <option value="">전체</option>
              ${REGIONS.map(r => `<option ${f.region === r ? 'selected' : ''}>${r}</option>`).join('')}
            </select>
          </div>` : ''}
          ${n.school ? `
          <div>
            <div class="text-[11px] font-bold text-slate-500 mb-1">학교</div>
            <input type="text" value="${String(f.school).replace(/"/g, '&quot;')}" placeholder="학교 이름 입력 (예: 목동고)"
              class="${selectCls}" onkeydown="if(event.key==='Enter'){mfSet('school', this.value)}" onblur="mfSet('school', this.value)">
          </div>` : ''}
        </div>` : ''}`, open ? clearBtn : '');
  }

  // 3) EBS 자료
  let ebsHtml = '';
  if (cfg.ebs && cfg.ebs.books.length) {
    const e = cfg.ebs;
    const open = f.track === 'ebs';
    ebsHtml = mkSection('EBS 자료', `
      <div class="grid grid-cols-2 gap-1.5">${e.books.map(b =>
        mkChip((e.label ? e.label + ' ' : '') + b, open && f.ebsBook === b, `mfEbs('${b}')`)).join('')}</div>
      ${open && e.parts.length ? `
        <div class="mt-3 p-3 rounded-xl bg-slate-50 border border-slate-100">
          <div class="text-[11px] font-bold text-slate-500 mb-1.5">${f.ebsBook} 영역</div>
          <div class="grid grid-cols-3 gap-1.5">${e.parts.map(pt =>
            mkChip(pt, f.ebsPart === pt, `mfEbsPart('${pt}')`, 'sm')).join('')}</div>
        </div>` : ''}`, open ? clearBtn : '');
  }

  return `<div class="space-y-4">${subjectsHtml}${gradesHtml}${naesinHtml}${ebsHtml}</div>`;
}

// ---------- 선택 동작 ----------
function mfClearTrackSilently(f) {
  f.track = null; f.naesinGrade = null;
  f.publisher = ''; f.region = ''; f.school = '';
  f.ebsBook = null; f.ebsPart = null;
}

function mfSubject(s) {
  const f = ensureMarketFilters();
  f.subjects = f.subjects.length === 1 && f.subjects[0] === s ? [] : [s];
  // 과목마다 구성이 다르므로 하위 선택은 초기화
  mfClearTrackSilently(f);
  const cfg = marketCfg(f.subjects[0]);
  if (cfg) f.grades = f.grades.filter(g => cfg.grades.includes(g));
  if (typeof syncSubjectTabs === 'function') syncSubjectTabs(f.subjects[0] || null);
  renderApp();
}

function mfGrade(g) {
  const f = ensureMarketFilters();
  const i = f.grades.indexOf(g);
  if (i > -1) f.grades.splice(i, 1); else f.grades.push(g);
  renderApp();
}

function mfNaesin(g) {
  const f = ensureMarketFilters();
  if (f.track === 'naesin' && f.naesinGrade === g) { mfClearTrack(); return; }
  const keepDetail = f.track === 'naesin';
  if (!keepDetail) mfClearTrackSilently(f);
  f.track = 'naesin';
  f.naesinGrade = g;
  renderApp();
}

function mfEbs(b) {
  const f = ensureMarketFilters();
  if (f.track === 'ebs' && f.ebsBook === b) { mfClearTrack(); return; }
  mfClearTrackSilently(f);
  f.track = 'ebs';
  f.ebsBook = b;
  renderApp();
}

function mfEbsPart(pt) {
  const f = ensureMarketFilters();
  f.ebsPart = f.ebsPart === pt ? null : pt;
  renderApp();
}

function mfSet(key, value) {
  const f = ensureMarketFilters();
  if (f[key] === value) return;
  f[key] = value;
  renderApp();
}

function mfClearTrack() {
  mfClearTrackSilently(ensureMarketFilters());
  renderApp();
}

function mfResetAll() {
  const f = ensureMarketFilters();
  f.grades = [];
  mfClearTrackSilently(f);
  f.search = '';
  f.sort = 'popular';
}
