/**
 * 1318내신닷컴 - 1318 통합자료 마켓 (폴더형 탐색)
 *
 *  마켓 → 과목 폴더(국어·영어·수학·과학·사회)
 *        → 과정/학년 (중1~고3)            : 학년별 자료 목록
 *        → 학교 내신 기출자료              : 학년 / 교과서 출판사 / 지역·학교  3개 필터로 종합 보기
 *        → EBS 자료 → 수능특강·수능완성 → 문학·독서·화법과 언어
 *
 * ▶ 과목마다 구성은 아래 MARKET_CONFIG 에서 따로 정합니다.
 *    grades : 과정/학년 목록 (빈 배열이면 메뉴 숨김)
 *    naesin : 학교 내신 기출자료 설정 (null 이면 메뉴 숨김)
 *             grades(학년), publishers(교과서 출판사), region/school(지역·학교 필터 사용 여부)
 *    ebs    : EBS 자료 설정 (null 이면 메뉴 숨김)
 *             books(교재), parts(교재 안의 영역 폴더, 빈 배열이면 교재를 누르면 바로 목록)
 */
const REGIONS = ['서울', '부산', '대구', '인천', '광주', '대전', '울산', '세종', '경기', '강원', '충북', '충남', '전북', '전남', '경북', '경남', '제주'];
const ALL_GRADES = ['중1', '중2', '중3', '고1', '고2', '고3'];

const MARKET_CONFIG = {
  '국어': {
    icon: '📘',
    grades: ['중1', '중2', '중3', '알기 쉬운 중등문법', '고1', '고2', '고3', '알기 쉬운 고등문법'],
    naesin: {
      grades: ['고1', '고2', '고3'],
      publishers: ['비상교육', '천재교육', '미래엔', '지학사', '창비', '해냄에듀', '동아출판', '좋은책신사고', '금성출판사'],
      region: true,
      school: true
    },
    ebs: { books: ['수능특강'], parts: ['문학', '독서', '화법과 언어'] },
    academy: true
  },
  '영어': {
    icon: '📗',
    grades: ['중1', '중2', '중3', '알기 쉬운 중등문법', '고1', '고2', '고3', '알기 쉬운 고등문법'],
    naesin: {
      grades: ['고1', '고2', '고3'],
      publishers: ['YBM', '능률', '천재교육', '비상교육', '동아출판', '지학사', '미래엔'],
      region: true,
      school: true
    },
    ebs: { books: ['수능특강'], parts: [] },
    academy: true
  },
  '수학': {
    icon: '📙',
    grades: ['중1', '중2', '중3', '고1', '고2', '고3'],
    naesin: {
      grades: ['고1', '고2', '고3'],
      publishers: ['비상교육', '천재교육', '미래엔', '좋은책신사고', '동아출판', '지학사', '금성출판사'],
      region: true,
      school: true
    },
    ebs: { books: ['수능특강'], parts: [] },
    academy: true
  },
  '과학': {
    icon: '📕',
    grades: ['중1', '중2', '중3', '고1', '고2', '고3'],
    naesin: {
      grades: ['고1', '고2', '고3'],
      publishers: ['비상교육', '천재교육', '미래엔', '동아출판', '지학사', '좋은책신사고'],
      region: true,
      school: true
    },
    ebs: { books: ['수능특강'], parts: [] }
  },
  '통합과학': {
    icon: '📕',
    grades: ['고1'],
    naesin: {
      grades: ['고1'],
      publishers: ['비상교육', '천재교육', '미래엔', '동아출판', '지학사', '좋은책신사고'],
      region: true,
      school: true
    },
    ebs: null
  },
  '중등과학': {
    icon: '🔬',
    grades: ['중1', '중2', '중3'],
    naesin: {
      grades: ['중1', '중2', '중3'],
      publishers: ['비상교육', '천재교육', '미래엔', '동아출판', '지학사'],
      region: true,
      school: true
    },
    ebs: null
  },
  '통합사회': {
    icon: '📒',
    grades: ['고1'],
    naesin: {
      grades: ['고1'],
      publishers: ['비상교육', '천재교육', '미래엔', '동아출판', '지학사', '금성출판사'],
      region: true,
      school: true
    },
    ebs: null
  },
  '중등사회': {
    icon: '🌍',
    grades: ['중1', '중2', '중3'],
    naesin: {
      grades: ['중1', '중2', '중3'],
      publishers: ['비상교육', '천재교육', '미래엔', '동아출판', '지학사'],
      region: true,
      school: true
    },
    ebs: null
  },
  '사관학교·경찰대학': {
    icon: '🎖️',
    grades: [],
    naesin: null,
    ebs: null,
    academy: true
  },
  '사회': {
    icon: '📒',
    grades: ['중1', '중2', '중3', '고1', '고2', '고3'],
    naesin: {
      grades: ['고1', '고2', '고3'],
      publishers: ['비상교육', '천재교육', '미래엔', '동아출판', '지학사', '금성출판사'],
      region: true,
      school: true
    },
    ebs: { books: ['수능특강'], parts: [] }
  },
  '한국사': {
    icon: '📜',
    grades: ['중1', '중2', '중3', '고1', '고2', '고3'],
    naesin: {
      grades: ['고1', '고2', '고3'],
      publishers: ['비상교육', '천재교육', '미래엔', '동아출판', '지학사', '금성출판사', '해냄에듀', '씨마스'],
      region: true,
      school: true
    },
    ebs: { books: ['수능특강'], parts: [] }
  }
};

// 국어·영어 학년별 교과서 출판사 & 1·2학기 단원 구성
const GRADE_TEXTBOOK_PUBLISHERS = {
  '국어': {
    '중1': ['비상교육', '천재교육(노)', '천재교육(박)', '미래엔', '동아출판', '지학사', '창비', '교학사'],
    '중2': ['비상교육', '천재교육(노)', '천재교육(박)', '미래엔', '동아출판', '지학사', '창비', '교학사'],
    '중3': ['비상교육', '천재교육(노)', '천재교육(박)', '미래엔', '동아출판', '지학사', '창비', '교학사'],
    '고1': ['비상교육(박)', '천재교육(박)', '천재교육(이)', '미래엔', '신사고', '창비', '해냄에듀', '지학사', '동아출판', '금성출판사'],
    '고2': ['비상교육', '천재교육', '미래엔', '신사고', '창비', '해냄에듀', '지학사', '동아출판', '금성출판사'],
    '고3': ['비상교육', '천재교육', '미래엔', '신사고', '창비', '해냄에듀', '지학사', '동아출판']
  },
  '영어': {
    '중1': ['동아출판(윤)', '동아출판(이)', '천재교육(이)', '천재교육(정)', '미래엔', '비상교육', 'YBM(박)', 'YBM(송)', '능률(김)', '능률(양)', '지학사'],
    '중2': ['동아출판(윤)', '동아출판(이)', '천재교육(이)', '천재교육(정)', '미래엔', '비상교육', 'YBM(박)', 'YBM(송)', '능률(김)', '능률(양)', '지학사'],
    '중3': ['동아출판(윤)', '동아출판(이)', '천재교육(이)', '천재교육(정)', '미래엔', '비상교육', 'YBM(박)', 'YBM(송)', '능률(김)', '능률(양)', '지학사'],
    '고1': ['능률(김)', '능률(양)', 'YBM(박)', 'YBM(한)', '천재교육(이)', '천재교육(김)', '비상교육(홍)', '미래엔', '동아출판(이)', '지학사', '금성출판사'],
    '고2': ['능률(김)', '능률(양)', 'YBM(박)', 'YBM(한)', '천재교육(이)', '비상교육(홍)', '미래엔', '동아출판', '지학사'],
    '고3': ['능률', 'YBM', '천재교육', '비상교육', '미래엔', '동아출판', '지학사']
  }
};

const GRADE_SEMESTER_UNITS = {
  '국어': {
    '중1': {
      '1학기': ['1단원 문학의 빛깔과 표현', '2단원 읽고 요약하며 생각 키우기', '3단원 언어의 본질과 국어생활', '4단원 공감하며 듣고 말하기'],
      '2학기': ['1단원 삶과 문학의 만남', '2단원 매체 자료와 비판적 읽기', '3단원 어휘의 체계와 양상', '4단원 설득하는 글쓰기']
    },
    '중2': {
      '1학기': ['1단원 문학 작품의 재구성과 감상', '2단원 설명하는 글과 읽기 전략', '3단원 올바른 발음과 표기', '4단원 대화의 원리와 소통'],
      '2학기': ['1단원 시와 소설의 풍자와 해학', '2단원 논증과 추론적 읽기', '3단원 품사의 종류와 특성', '4단원 보고서와 매체 제작']
    },
    '중3': {
      '1학기': ['1단원 문학의 가치와 시대적 배경', '2단원 주장과 근거의 타당성 평가', '3단원 음운 체계와 변동', '4단원 토론과 설득의 전략'],
      '2학기': ['1단원 고전 문학의 멋과 지혜', '2단원 통합적 읽기와 문제 해결', '3단원 문장의 짜임과 표현', '4단원 성찰하는 글쓰기와 발표']
    },
    '고1': {
      '1학기': ['1단원 문학의 수용과 생산', '2단원 읽기의 방법과 독서 성찰', '3단원 음운 변동과 한글 맞춤법', '4단원 화법과 작문의 실제'],
      '2학기': ['1단원 한국 문학의 흐름과 갈래', '2단원 비판적·창의적 읽기와 쓰기', '3단원 문법 요소와 국어의 변천', '4단원 매체 소통과 문화']
    },
    '고2': {
      '1학기': ['1단원 문학의 본질과 갈래별 감상', '2단원 사실적·추론적 독서', '3단원 화법의 원리와 대화 전략', '4단원 작문의 과정과 유형'],
      '2학기': ['1단원 한국 문학의 전개와 세계화', '2단원 비판적·통합적 독서', '3단원 언어와 매체의 탐구', '4단원 심화 글쓰기와 발표']
    },
    '고3': {
      '1학기': ['1단원 수능 문학 갈래별 핵심', '2단원 수능 독서 영역별 독해', '3단원 화법과 작문 실전', '4단원 언어와 매체 실전'],
      '2학기': ['1단원 파이널 현대·고전 문학', '2단원 파이널 인문·사회·과학 독서', '3단원 실전 모의고사 집중', '4단원 취약 유형 최종 점검']
    }
  },
  '영어': {
    '중1': {
      '1학기': ['Lesson 1. My New School Life', 'Lesson 2. Daily Routines & Hobbies', 'Lesson 3. Healthy Habits', 'Lesson 4. Exploring Nature'],
      '2학기': ['Lesson 5. Cultures Around the World', 'Lesson 6. Technology & Future', 'Lesson 7. Stories That Inspire', 'Lesson 8. Protecting Our Earth']
    },
    '중2': {
      '1학기': ['Lesson 1. Express Yourself', 'Lesson 2. Food & Culture', 'Lesson 3. Smart Living', 'Lesson 4. Understanding Differences'],
      '2학기': ['Lesson 5. Environment & Sustainability', 'Lesson 6. World Festivals', 'Lesson 7. Creative Problem Solving', 'Lesson 8. Looking Ahead']
    },
    '중3': {
      '1학기': ['Lesson 1. Communication & Empathy', 'Lesson 2. Science in Everyday Life', 'Lesson 3. Art & Imagination', 'Lesson 4. Global Citizenship'],
      '2학기': ['Lesson 5. History & Heritage', 'Lesson 6. AI & Digital Society', 'Lesson 7. Challenges & Growth', 'Lesson 8. Preparing for High School']
    },
    '고1': {
      '1학기': ['Lesson 1. New Beginnings & Goals', 'Lesson 2. Empathy & Cooperation', 'Lesson 3. Environment & Ecology', 'Lesson 4. Science & Innovation'],
      '2학기': ['Lesson 5. Culture & Diversity', 'Lesson 6. Media & Critical Thinking', 'Lesson 7. Economy & Society', 'Lesson 8. Future & Career']
    },
    '고2': {
      '1학기': ['Lesson 1. Reading & Critical Analysis', 'Lesson 2. Society & Ethics', 'Lesson 3. Science & Technology', 'Lesson 4. Literature & Humanities'],
      '2학기': ['Lesson 5. Global Issues & Cooperation', 'Lesson 6. Arts & Aesthetics', 'Lesson 7. Psychology & Behavior', 'Lesson 8. Advanced Discourse']
    },
    '고3': {
      '1학기': ['Lesson 1. 수능 핵심 유형 독해', 'Lesson 2. 빈칸 추론 & 순서·삽입', 'Lesson 3. 어법·어휘 실전 완성', 'Lesson 4. 고난도 장문 독해'],
      '2학기': ['Lesson 1. 파이널 실전 모의고사', 'Lesson 2. EBS 연계 집중 변형', 'Lesson 3. 킬러 문항 최종 점검', 'Lesson 4. 수능 직전 총정리']
    }
  }
};

const MARKET_SUBJECTS = Object.keys(MARKET_CONFIG);
const MARKET_GRADES = ALL_GRADES; // 관리자 입력용

function marketCfg(subject) {
  return MARKET_CONFIG[subject] || null;
}

// ---------- 상태 ----------
function mkState() {
  if (!appState.mk) {
    appState.mk = {
      subject: null,   // 과목 폴더
      section: null,   // null | 'grade' | 'naesin' | 'ebs'
      grade: null,     // 과정/학년
      book: null,      // EBS 교재
      part: null,      // EBS 영역
      gPub: '',        // 과정/학년: 교과서 출판사
      gSem: '',        // 과정/학년: 학기 ('1학기' | '2학기')
      gUnit: '',       // 과정/학년: 단원
      nGrade: '',      // 내신: 학년
      nPub: '',        // 내신: 교과서 출판사
      nRegion: '',     // 내신: 지역
      nSchool: ''      // 내신: 학교
    };
  }
  return appState.mk;
}

function mkGo(next) {
  const m = mkState();
  const keys = ['subject', 'section', 'grade', 'book', 'part'];
  keys.forEach(k => { m[k] = next[k] === undefined ? null : next[k]; });
  if (next.section !== 'naesin') { m.nGrade = ''; m.nPub = ''; m.nRegion = ''; m.nSchool = ''; }
  if (next.section !== 'grade') { m.gSubj = ''; m.gPub = ''; m.gSem = ''; m.gUnit = ''; }
  appState.filters.search = '';
  if (typeof syncSubjectTabs === 'function') syncSubjectTabs(m.subject);
  if (appState.currentPage !== 'market') navigateTo('market');
  else { renderApp(); window.scrollTo({ top: 0, behavior: 'smooth' }); }
}

function mkSetNaesin(key, value) {
  const m = mkState();
  if (m[key] === value) return;
  m[key] = value;
  renderApp();
}

function mkResetGradeFilter() {
  const m = mkState();
  m.gSubj = ''; m.gPub = ''; m.gSem = ''; m.gUnit = '';
  renderApp();
}

function mkSetGrade(key, value) {
  const m = mkState();
  if (m[key] === value) return;
  m[key] = value;
  if (key === 'gSubj') { m.gPub = ''; m.gSem = ''; m.gUnit = ''; }
  if (key === 'gSem') m.gUnit = '';
  if (key === 'gPub' && !value) { m.gSem = ''; m.gUnit = ''; }
  renderApp();
}

function mkSelectGradeUnit(sem, unit) {
  const m = mkState();
  if (m.gSem === sem && m.gUnit === unit) {
    m.gSem = '';
    m.gUnit = '';
  } else {
    m.gSem = sem;
    m.gUnit = unit;
  }
  renderApp();
}

function mkResetNaesin() {
  const m = mkState();
  m.nGrade = ''; m.nPub = ''; m.nRegion = ''; m.nSchool = '';
  renderApp();
}

// 기존 코드 호환용
function mfResetAll() {
  const m = mkState();
  m.nGrade = ''; m.nPub = ''; m.nRegion = ''; m.nSchool = '';
  appState.filters.search = '';
  appState.filters.sort = 'popular';
}

// ---------- 자료 고르기 ----------
function mkItems(opt) {
  let out = MOCK_PRODUCTS.filter(p => !opt.subject || p.subject === opt.subject);
  if (opt.grade) out = out.filter(p => p.grade === opt.grade);
  if (opt.category) out = out.filter(p => p.category === opt.category);
  if (opt.book) out = out.filter(p => p.ebsBook === opt.book);
  if (opt.part) out = out.filter(p => p.ebsPart === opt.part);
  if (opt.gPub) out = out.filter(p => p.publisher === opt.gPub);
  if (opt.gSem) out = out.filter(p => p.semester === opt.gSem);
  if (opt.gUnit) out = out.filter(p => p.unit === opt.gUnit);
  if (opt.nGrade) out = out.filter(p => p.grade === opt.nGrade);
  if (opt.nPub) out = out.filter(p => p.publisher === opt.nPub);
  if (opt.nRegion) out = out.filter(p => p.region === opt.nRegion);
  if (opt.nSchool && opt.nSchool.trim()) {
    const q = opt.nSchool.trim().replace(/\s/g, '');
    out = out.filter(p => (p.school || '').replace(/\s/g, '').includes(q));
  }
  return out;
}

function mkSort(list) {
  const s = appState.filters.sort;
  const out = [...list];
  if (s === 'popular') out.sort((a, b) => b.downloads - a.downloads);
  else if (s === 'latest') out.sort((a, b) => String(b.id).localeCompare(String(a.id)));
  else if (s === 'price-asc') out.sort((a, b) => a.price - b.price);
  else if (s === 'rating') out.sort((a, b) => b.rating - a.rating);
  return out;
}

function mkSearchItems() {
  const q = appState.filters.search.toLowerCase().trim();
  const m = mkState();
  return MOCK_PRODUCTS.filter(p => (!m.subject || p.subject === m.subject) && (
    p.title.toLowerCase().includes(q) ||
    (p.publisher || '').toLowerCase().includes(q) ||
    (p.school || '').toLowerCase().includes(q) ||
    p.subject.toLowerCase().includes(q) ||
    (p.tags || []).some(t => t.toLowerCase().includes(q))
  ));
}

// ---------- 화면 조각 ----------
function mkFolder(title, sub, count, onclick, icon) {
  return `
    <button onclick="${onclick}" class="group text-left bg-white rounded-2xl border border-slate-200 p-5 hover:border-[#1A365D] hover:shadow-md transition">
      <div class="flex items-start justify-between">
        <div class="w-11 h-11 rounded-xl bg-slate-50 group-hover:bg-[#1A365D]/5 flex items-center justify-center text-2xl">${icon || '📁'}</div>
        <span class="text-[11px] font-bold text-slate-400">${count}개</span>
      </div>
      <div class="mt-4 text-base font-extrabold text-slate-900">${title}</div>
      ${sub ? `<div class="mt-0.5 text-xs text-slate-500">${sub}</div>` : ''}
      <div class="mt-3 text-xs font-bold text-teal-700 opacity-0 group-hover:opacity-100 transition">열어보기 →</div>
    </button>`;
}

function mkCrumbs(parts) {
  return `
    <nav class="flex flex-wrap items-center gap-1.5 text-xs text-slate-400 mb-3">
      ${parts.map((p, i) => i === parts.length - 1
        ? `<span class="text-slate-800 font-bold">${p.label}</span>`
        : `<button onclick="${p.go}" class="hover:text-slate-800">${p.label}</button><span>›</span>`).join('')}
    </nav>`;
}

function mkSortBar(count) {
  const s = appState.filters.sort;
  return `
    <div class="flex items-center justify-between mb-4">
      <span class="text-sm text-slate-600">자료 <b class="text-slate-900">${count}</b>개</span>
      <select onchange="changeSort(this.value)" class="bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-teal-500">
        <option value="popular" ${s === 'popular' ? 'selected' : ''}>인기순</option>
        <option value="latest" ${s === 'latest' ? 'selected' : ''}>최신순</option>
        <option value="price-asc" ${s === 'price-asc' ? 'selected' : ''}>낮은 가격순</option>
        <option value="rating" ${s === 'rating' ? 'selected' : ''}>평점순</option>
      </select>
    </div>`;
}

function mkGrid(list) {
  if (!list.length) {
    return `
      <div class="bg-white rounded-2xl border border-dashed border-slate-300 py-16 text-center">
        <div class="text-3xl mb-2">🗂️</div>
        <div class="text-sm font-bold text-slate-700">아직 등록된 자료가 없습니다.</div>
        <div class="text-xs text-slate-400 mt-1">자료가 등록되면 이곳에 표시됩니다.</div>
      </div>`;
  }
  return `<div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">${mkSort(list).map(renderMarketProductCard).join('')}</div>`;
}

function mkSideItem(label, active, onclick, depth) {
  const pad = depth === 2 ? 'pl-10' : depth === 1 ? 'pl-7' : 'pl-3';
  return `<button onclick="${onclick}" class="w-full text-left ${pad} pr-3 py-2 rounded-lg text-sm transition ${active
    ? 'bg-[#1A365D] text-white font-bold'
    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'}">${label}</button>`;
}

function mkSidebar(subject, cfg, m) {
  const s = `'${subject}'`;
  let html = `<div class="px-3 pb-3 mb-2 border-b border-slate-100 text-base font-black text-slate-900">${cfg.icon} ${subject}</div>`;
  html += mkSideItem('전체 자료', !m.section, `mkGo({subject:${s}})`, 0);

  if (cfg.grades.length) {
    html += mkSideItem('과정/학년', m.section === 'grade' && !m.grade, `mkGo({subject:${s}, section:'grade'})`, 0);
    if (m.section === 'grade') {
      html += cfg.grades.map(g => mkSideItem(g, m.grade === g, `mkGo({subject:${s}, section:'grade', grade:'${g}'})`, 1)).join('');
    }
  }
  if (cfg.naesin) {
    html += mkSideItem('학교 내신 기출자료', m.section === 'naesin', `mkGo({subject:${s}, section:'naesin'})`, 0);
  }
  if (cfg.ebs && cfg.ebs.books.length) {
    html += mkSideItem('EBS 자료', m.section === 'ebs' && !m.book, `mkGo({subject:${s}, section:'ebs'})`, 0);
    if (m.section === 'ebs') {
      cfg.ebs.books.forEach(b => {
        html += mkSideItem('EBS ' + b, m.book === b && !m.part, `mkGo({subject:${s}, section:'ebs', book:'${b}'})`, 1);
        if (m.book === b) {
          html += cfg.ebs.parts.map(pt => mkSideItem(pt, m.part === pt, `mkGo({subject:${s}, section:'ebs', book:'${b}', part:'${pt}'})`, 2)).join('');
        }
      });
    }
  }
  if (cfg.academy) {
    html += mkSideItem('사관학교 · 경찰대학 자료', m.section === 'academy' && !m.part, `mkGo({subject:${s}, section:'academy'})`, 0);
    if (m.section === 'academy') {
      html += mkSideItem('사관학교 (육사·해사·공사·국간사)', m.part === '사관학교', `mkGo({subject:${s}, section:'academy', part:'사관학교'})`, 1);
      html += mkSideItem('경찰대학', m.part === '경찰대학', `mkGo({subject:${s}, section:'academy', part:'경찰대학'})`, 1);
    }
  }
  return `<aside class="bg-white rounded-2xl border border-slate-200 p-3 lg:sticky lg:top-28 space-y-0.5">${html}</aside>`;
}

function mkNaesinFilters(subject, n, m) {
  const sel = 'w-full px-3 py-2.5 border border-slate-200 rounded-xl text-sm text-slate-800 bg-white focus:outline-none focus:ring-2 focus:ring-teal-500';
  const lab = 'block text-[11px] font-bold text-slate-500 mb-1.5';
  const any = m.nGrade || m.nPub || m.nRegion || m.nSchool;
  return `
    <div class="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 mb-5">
      <div class="flex items-center justify-between mb-3">
        <span class="text-sm font-extrabold text-slate-900">종합 필터</span>
        ${any ? `<button onclick="mkResetNaesin()" class="text-xs text-slate-400 hover:text-slate-700">필터 초기화</button>` : ''}
      </div>
      <div class="grid grid-cols-1 md:grid-cols-3 gap-3">
        <div>
          <label class="${lab}">① 학년</label>
          <select class="${sel}" onchange="mkSetNaesin('nGrade', this.value)">
            <option value="">전체 학년</option>
            ${n.grades.map(g => `<option ${m.nGrade === g ? 'selected' : ''}>${g}</option>`).join('')}
          </select>
        </div>
        <div>
          <label class="${lab}">② ${subject} 교과서 출판사</label>
          <select class="${sel}" onchange="mkSetNaesin('nPub', this.value)">
            <option value="">전체 출판사</option>
            ${n.publishers.map(p => `<option ${m.nPub === p ? 'selected' : ''}>${p}</option>`).join('')}
          </select>
        </div>
        <div>
          <label class="${lab}">③ 지역 · 학교</label>
          <div class="flex gap-2">
            ${n.region ? `
            <select class="${sel} w-28 shrink-0" onchange="mkSetNaesin('nRegion', this.value)">
              <option value="">전체 지역</option>
              ${REGIONS.map(r => `<option ${m.nRegion === r ? 'selected' : ''}>${r}</option>`).join('')}
            </select>` : ''}
            ${n.school ? `
            <input type="text" value="${String(m.nSchool).replace(/"/g, '&quot;')}" placeholder="학교 이름"
              class="${sel} min-w-0" onkeydown="if(event.key==='Enter'){mkSetNaesin('nSchool', this.value)}" onblur="mkSetNaesin('nSchool', this.value)">` : ''}
          </div>
        </div>
      </div>
    </div>`;
}

function mkTitle(title, sub) {
  return `
    <div class="mb-5">
      <h2 class="text-xl sm:text-2xl font-black text-slate-900">${title}</h2>
      ${sub ? `<p class="text-sm text-slate-500 mt-1">${sub}</p>` : ''}
    </div>`;
}

// ---------- 마켓 화면 ----------
function renderMarketPage() {
  const m = mkState();
  const root = { label: '1318 통합자료 마켓', go: 'mkGo({})' };

  // 검색 결과
  if (appState.filters.search && appState.filters.search.trim()) {
    const list = mkSearchItems();
    return `
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        ${mkCrumbs([root, { label: '검색 결과' }])}
        ${mkTitle(`"${esc(appState.filters.search)}" 검색 결과`, m.subject ? m.subject + ' 과목에서 찾았습니다.' : '')}
        <button onclick="clearSearchFilter()" class="mb-4 text-xs text-slate-500 hover:text-slate-800 underline">검색 지우기</button>
        ${mkSortBar(list.length)}
        ${mkGrid(list)}
      </div>`;
  }

  // 1) 마켓 첫 화면: 과목 폴더
  if (!m.subject) {
    return `
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <h1 class="text-2xl sm:text-3xl font-black text-slate-900">1318 통합자료 마켓</h1>
        <p class="text-sm text-slate-500 mt-1 mb-8">과목을 선택해 자료실로 들어가세요.</p>
        <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          ${MARKET_SUBJECTS.map(s => mkFolder(s, '자료실', mkItems({ subject: s }).length, `mkGo({subject:'${s}'})`, MARKET_CONFIG[s].icon)).join('')}
        </div>
      </div>`;
  }

  // 2) 과목 안
  const subject = m.subject;
  const cfg = marketCfg(subject);
  const sq = `'${subject}'`;
  const crumbs = [root, { label: subject, go: `mkGo({subject:${sq}})` }];
  let main = '';

  if (!m.section) {
    const folders = [];
    if (cfg.grades.length) folders.push(mkFolder('과정/학년', cfg.grades.join(' · '), mkItems({ subject }).filter(p => cfg.grades.includes(p.grade)).length, `mkGo({subject:${sq}, section:'grade'})`, '🎓'));
    if (cfg.naesin) folders.push(mkFolder('학교 내신 기출자료', '학년 · 출판사 · 지역/학교로 찾기', mkItems({ subject, category: '내신기출' }).length, `mkGo({subject:${sq}, section:'naesin'})`, '🏫'));
    if (cfg.ebs && cfg.ebs.books.length) folders.push(mkFolder('EBS 자료', cfg.ebs.books.map(b => 'EBS ' + b).join(' · '), mkItems({ subject, category: 'EBS' }).length, `mkGo({subject:${sq}, section:'ebs'})`, '📺'));
    if (cfg.academy) folders.push(mkFolder('사관학교 · 경찰대학 자료', '사관학교(육사·해사·공사·국간사) · 경찰대학', mkItems({ subject, category: '사관학교·경찰대' }).length, `mkGo({subject:${sq}, section:'academy'})`, '🎖️'));
    const all = mkItems({ subject });
    main = `
      ${mkCrumbs(crumbs.slice(0, 1).concat([{ label: subject }]))}
      ${mkTitle(subject + ' 자료실', '원하는 폴더를 선택하세요.')}
      <div class="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-10">${folders.join('')}</div>
      <h3 class="text-base font-extrabold text-slate-900 mb-3">${subject} 전체 자료</h3>
      ${mkSortBar(all.length)}
      ${mkGrid(all)}`;
  } else if (m.section === 'grade') {
    crumbs.push({ label: '과정/학년', go: `mkGo({subject:${sq}, section:'grade'})` });
    if (!m.grade) {
      main = `
        ${mkCrumbs(crumbs.slice(0, 2).concat([{ label: '과정/학년' }]))}
        ${mkTitle('과정/학년', '학년을 선택하세요.')}
        <div class="grid grid-cols-2 sm:grid-cols-3 gap-4">
          ${cfg.grades.map(g => mkFolder(g, subject + ' ' + g + ' 자료', mkItems({ subject, grade: g }).length, `mkGo({subject:${sq}, section:'grade', grade:'${g}'})`, g.startsWith('중') ? '🟢' : '🔵')).join('')}
        </div>`;
    } else {
      const list = mkItems({ subject, grade: m.grade, gPub: m.gPub, gSem: m.gSem, gUnit: m.gUnit });
      const isGrammar = m.grade.includes('문법');
      const curRoot = (typeof CURRICULUM_DATA !== 'undefined' && CURRICULUM_DATA[subject] && CURRICULUM_DATA[subject][m.grade]) || null;
      const isG2Subj = m.grade === '고2' && curRoot && (subject === '국어' || subject === '영어');
      const g2Subjs = isG2Subj ? Object.keys(curRoot) : [];

      const activePubMap = isG2Subj ? (m.gSubj ? curRoot[m.gSubj] : null) : curRoot;
      const pubs = isGrammar ? [] : (activePubMap ? Object.keys(activePubMap) : ((GRADE_TEXTBOOK_PUBLISHERS[subject] && GRADE_TEXTBOOK_PUBLISHERS[subject][m.grade]) || []));

      const subjGrid = isG2Subj ? `
        <div class="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 mb-4">
          <div class="flex items-center justify-between mb-3">
            <span class="text-sm font-extrabold text-slate-900">① 선택 과목</span>
            ${m.gSubj ? `<button onclick="mkResetGradeFilter()" class="text-xs text-slate-400 hover:text-slate-700">선택 해제</button>` : ''}
          </div>
          <div class="grid grid-cols-3 gap-2">
            ${g2Subjs.map(s => {
              const active = m.gSubj === s;
              return `<button type="button" onclick="mkSetGrade('gSubj', '${active ? '' : s}')" class="px-3 py-2.5 rounded-xl border text-xs sm:text-sm font-bold text-center transition ${active ? 'bg-[#1A365D] border-[#1A365D] text-white shadow-sm' : 'bg-slate-50 border-slate-200 text-slate-700 hover:border-[#1A365D] hover:bg-white'}">${s}</button>`;
            }).join('')}
          </div>
        </div>` : '';

      const pubGrid = (!isGrammar && pubs.length) ? `
        <div class="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 mb-4">
          <div class="flex items-center justify-between mb-3">
            <span class="text-sm font-extrabold text-slate-900">${isG2Subj ? '②' : '①'} 교과서 출판사 선택</span>
            ${m.gPub ? `<button onclick="mkSetGrade('gPub', '')" class="text-xs text-slate-400 hover:text-slate-700">선택 해제</button>` : ''}
          </div>
          <div class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
            ${pubs.map(p => {
              const active = m.gPub === p;
              return `<button type="button" onclick="mkSetGrade('gPub', '${active ? '' : p}')" class="px-3 py-2.5 rounded-xl border text-xs sm:text-sm font-bold text-center transition ${active ? 'bg-[#1A365D] border-[#1A365D] text-white shadow-sm' : 'bg-slate-50 border-slate-200 text-slate-700 hover:border-[#1A365D] hover:bg-white'}">${p}</button>`;
            }).join('')}
          </div>
        </div>` : '';

      let unitGrid = '';
      if (!isGrammar && m.gPub) {
        const pubData = activePubMap && activePubMap[m.gPub];
        if (Array.isArray(pubData)) {
          // 고2 선택과목: 출판사별 단원 목록
          unitGrid = `
            <div class="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 mb-5">
              <div class="flex items-center justify-between mb-3">
                <span class="text-sm font-extrabold text-slate-900">③ ${m.gSubj} · ${m.gPub} 단원 선택</span>
                ${m.gUnit ? `<button onclick="mkSetGrade('gUnit', '')" class="text-xs text-slate-400 hover:text-slate-700">전체 단원</button>` : ''}
              </div>
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
                ${pubData.map(u => {
                  const active = m.gUnit === u;
                  return `<button type="button" onclick="mkSelectGradeUnit('${m.gSubj}', '${u.replace(/'/g, "\\'")}')" class="w-full px-3.5 py-2.5 rounded-xl border text-left text-xs sm:text-sm font-semibold transition ${active ? 'bg-teal-600 border-teal-600 text-white shadow-sm' : 'bg-slate-50 border-slate-200 text-slate-700 hover:border-teal-500 hover:bg-white'}">${u}</button>`;
                }).join('')}
              </div>
            </div>`;
        } else if (pubData && typeof pubData === 'object') {
          // 중1~중3 (1학기/2학기) 또는 고1 (공통국어1/공통국어2, 공통영어1/공통영어2)
          const semKeys = Object.keys(pubData);
          const gNum = m.grade.replace(/[^0-9]/g, '') || '1';
          unitGrid = `
            <div class="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 mb-5">
              <div class="flex items-center justify-between mb-3">
                <span class="text-sm font-extrabold text-slate-900">② ${m.gPub} · ${semKeys.join(' / ')} 단원 선택</span>
                ${(m.gSem || m.gUnit) ? `<button onclick="mkSetGrade('gSem', ''); mkSetGrade('gUnit', '')" class="text-xs text-slate-400 hover:text-slate-700">전체 단원</button>` : ''}
              </div>
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                ${semKeys.map((sem, sIdx) => {
                  const semCode = (sem === '1학기' || sem === '2학기') ? `${gNum}-${sIdx + 1} ` : '';
                  return `<div class="space-y-2">
                    <div class="text-xs font-extrabold text-slate-500 px-1">${sem}</div>
                    ${(pubData[sem] || []).map(u => {
                      const active = m.gSem === sem && m.gUnit === u;
                      return `<button type="button" onclick="mkSelectGradeUnit('${sem}', '${u.replace(/'/g, "\\'")}')" class="w-full px-3.5 py-2.5 rounded-xl border text-left text-xs sm:text-sm font-semibold transition ${active ? 'bg-teal-600 border-teal-600 text-white shadow-sm' : 'bg-slate-50 border-slate-200 text-slate-700 hover:border-teal-500 hover:bg-white'}">${semCode ? `<span class="font-extrabold mr-1.5 ${active ? 'text-teal-100' : 'text-teal-700'}">${semCode}</span>` : ''}${u}</button>`;
                    }).join('')}
                  </div>`;
                }).join('')}
              </div>
            </div>`;
        }
      }

      const subtitle = isGrammar ? `${m.grade} 통합 자료를 모두 보여드립니다.` : `${m.grade} 교과서 출판사와 단원을 선택하세요.`;
      main = `
        ${mkCrumbs(crumbs.concat([{ label: m.grade }]))}
        ${mkTitle(`${subject} · ${m.grade}`, subtitle)}
        ${subjGrid}
        ${pubGrid}
        ${unitGrid}
        ${mkSortBar(list.length)}
        ${mkGrid(list)}`;
    }
  } else if (m.section === 'academy') {
    crumbs.push({ label: '사관학교 · 경찰대학 자료', go: `mkGo({subject:${sq}, section:'academy'})` });
    if (!m.part) {
      const all = mkItems({ subject, category: '사관학교·경찰대' });
      const milCnt = mkItems({ subject, category: '사관학교·경찰대', part: '사관학교' }).length;
      const polCnt = mkItems({ subject, category: '사관학교·경찰대', part: '경찰대학' }).length;
      main = `
        ${mkCrumbs(crumbs.slice(0, 2).concat([{ label: '사관학교 · 경찰대학 자료' }]))}
        ${mkTitle('사관학교 · 경찰대학 자료', '원하는 구분을 선택하세요.')}
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-5 mb-10">
          <button onclick="mkGo({subject:${sq}, section:'academy', part:'사관학교'})"
            class="text-left p-8 rounded-2xl border-2 border-slate-200 bg-white hover:border-teal-500 hover:bg-teal-50/40 shadow-xs hover:shadow-md transition group">
            <div class="flex items-center justify-between mb-2">
              <span class="text-2xl">🎖️</span>
              <span class="text-xs font-bold text-slate-500 bg-slate-100 px-2.5 py-1 rounded-full">${milCnt}개</span>
            </div>
            <div class="text-xl font-black text-slate-900 group-hover:text-teal-700">사관학교</div>
            <div class="text-sm font-semibold text-slate-500 mt-1">(육사·해사·공사·국간사)</div>
          </button>
          <button onclick="mkGo({subject:${sq}, section:'academy', part:'경찰대학'})"
            class="text-left p-8 rounded-2xl border-2 border-slate-200 bg-white hover:border-teal-500 hover:bg-teal-50/40 shadow-xs hover:shadow-md transition group">
            <div class="flex items-center justify-between mb-2">
              <span class="text-2xl">🚓</span>
              <span class="text-xs font-bold text-slate-500 bg-slate-100 px-2.5 py-1 rounded-full">${polCnt}개</span>
            </div>
            <div class="text-xl font-black text-slate-900 group-hover:text-teal-700">경찰대학</div>
            <div class="text-sm font-semibold text-slate-500 mt-1">기출 · 변형 · 대비 자료</div>
          </button>
        </div>
        <h3 class="text-base font-extrabold text-slate-900 mb-3">사관학교 · 경찰대학 전체 자료</h3>
        ${mkSortBar(all.length)}
        ${mkGrid(all)}`;
    } else {
      const list = mkItems({ subject, category: '사관학교·경찰대', part: m.part });
      const subLabel = m.part === '사관학교' ? '사관학교 (육사·해사·공사·국간사)' : '경찰대학';
      main = `
        ${mkCrumbs(crumbs.concat([{ label: subLabel }]))}
        ${mkTitle(subLabel, `${subject} ${m.part} 자료입니다.`)}
        ${mkSortBar(list.length)}
        ${mkGrid(list)}`;
    }
  } else if (m.section === 'naesin') {
    const list = mkItems({ subject, category: '내신기출', nGrade: m.nGrade, nPub: m.nPub, nRegion: m.nRegion, nSchool: m.nSchool });
    main = `
      ${mkCrumbs(crumbs.concat([{ label: '학교 내신 기출자료' }]))}
      ${mkTitle('학교 내신 기출자료', '학년, 교과서 출판사, 지역·학교를 함께 골라 원하는 기출자료를 찾아보세요.')}
      ${mkNaesinFilters(subject, cfg.naesin, m)}
      ${mkSortBar(list.length)}
      ${mkGrid(list)}`;
  } else if (m.section === 'ebs') {
    const e = cfg.ebs;
    crumbs.push({ label: 'EBS 자료', go: `mkGo({subject:${sq}, section:'ebs'})` });
    if (!m.book) {
      main = `
        ${mkCrumbs(crumbs.slice(0, 2).concat([{ label: 'EBS 자료' }]))}
        ${mkTitle('EBS 자료', '교재를 선택하세요.')}
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          ${e.books.map(b => mkFolder('EBS ' + b, e.parts.length ? e.parts.join(' · ') : subject + ' 자료', mkItems({ subject, category: 'EBS', book: b }).length, `mkGo({subject:${sq}, section:'ebs', book:'${b}'})`, '📺')).join('')}
        </div>`;
    } else if (e.parts.length && !m.part) {
      const all = mkItems({ subject, category: 'EBS', book: m.book });
      main = `
        ${mkCrumbs(crumbs.concat([{ label: 'EBS ' + m.book }]))}
        ${mkTitle('EBS ' + m.book, '영역을 선택하세요.')}
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-10">
          ${e.parts.map(pt => mkFolder(pt, 'EBS ' + m.book, mkItems({ subject, category: 'EBS', book: m.book, part: pt }).length, `mkGo({subject:${sq}, section:'ebs', book:'${m.book}', part:'${pt}'})`, '📄')).join('')}
        </div>
        <h3 class="text-base font-extrabold text-slate-900 mb-3">EBS ${m.book} 전체</h3>
        ${mkSortBar(all.length)}
        ${mkGrid(all)}`;
    } else {
      const list = mkItems({ subject, category: 'EBS', book: m.book, part: m.part });
      const bookCrumb = { label: 'EBS ' + m.book, go: `mkGo({subject:${sq}, section:'ebs', book:'${m.book}'})` };
      main = `
        ${mkCrumbs(m.part ? crumbs.concat([bookCrumb, { label: m.part }]) : crumbs.concat([{ label: 'EBS ' + m.book }]))}
        ${mkTitle(`EBS ${m.book}${m.part ? ' · ' + m.part : ''}`, '')}
        ${mkSortBar(list.length)}
        ${mkGrid(list)}`;
    }
  } else if (m.section === 'academy') {
    crumbs.push({ label: '사관학교 · 경찰대학 자료', go: `mkGo({subject:${sq}, section:'academy'})` });
    if (!m.part) {
      const all = mkItems({ subject, category: '사관학교·경찰대' });
      const milCnt = mkItems({ subject, category: '사관학교·경찰대', part: '사관학교' }).length;
      const polCnt = mkItems({ subject, category: '사관학교·경찰대', part: '경찰대학' }).length;
      main = `
        ${mkCrumbs(crumbs.slice(0, 2).concat([{ label: '사관학교 · 경찰대학 자료' }]))}
        ${mkTitle('사관학교 · 경찰대학 자료', '원하는 구분을 선택하세요.')}
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-5 mb-10">
          <button onclick="mkGo({subject:${sq}, section:'academy', part:'사관학교'})"
            class="text-left p-8 rounded-2xl border-2 border-slate-200 bg-white hover:border-teal-500 hover:bg-teal-50/40 shadow-xs hover:shadow-md transition group">
            <div class="flex items-center justify-between mb-2">
              <span class="text-2xl">🎖️</span>
              <span class="text-xs font-bold text-slate-500 bg-slate-100 px-2.5 py-1 rounded-full">${milCnt}개</span>
            </div>
            <div class="text-xl font-black text-slate-900 group-hover:text-teal-700">사관학교</div>
            <div class="text-sm font-semibold text-slate-500 mt-1">(육사·해사·공사·국간사)</div>
          </button>
          <button onclick="mkGo({subject:${sq}, section:'academy', part:'경찰대학'})"
            class="text-left p-8 rounded-2xl border-2 border-slate-200 bg-white hover:border-teal-500 hover:bg-teal-50/40 shadow-xs hover:shadow-md transition group">
            <div class="flex items-center justify-between mb-2">
              <span class="text-2xl">🚓</span>
              <span class="text-xs font-bold text-slate-500 bg-slate-100 px-2.5 py-1 rounded-full">${polCnt}개</span>
            </div>
            <div class="text-xl font-black text-slate-900 group-hover:text-teal-700">경찰대학</div>
            <div class="text-sm font-semibold text-slate-500 mt-1">기출 · 변형 · 대비 자료</div>
          </button>
        </div>
        <h3 class="text-base font-extrabold text-slate-900 mb-3">사관학교 · 경찰대학 전체 자료</h3>
        ${mkSortBar(all.length)}
        ${mkGrid(all)}`;
    } else {
      const list = mkItems({ subject, category: '사관학교·경찰대', part: m.part });
      const subLabel = m.part === '사관학교' ? '사관학교 (육사·해사·공사·국간사)' : '경찰대학';
      main = `
        ${mkCrumbs(crumbs.concat([{ label: subLabel }]))}
        ${mkTitle(subLabel, `${subject} ${m.part} 자료입니다.`)}
        ${mkSortBar(list.length)}
        ${mkGrid(list)}`;
    }
  }

  return `
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div class="grid grid-cols-1 lg:grid-cols-[240px_1fr] gap-6 lg:gap-8">
        <div>${mkSidebar(subject, cfg, m)}</div>
        <div class="min-w-0">${main}</div>
      </div>
    </div>`;
}

function esc(v) {
  return String(v == null ? '' : v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
