/**
 * 1318내신닷컴 - 문제은행 & 시험지 제작기 (js/qbank.js)
 */

const QB_SUBJECTS = [
  { id: '국어', icon: '📘', desc: '지문·작품별 / 문법·독서' },
  { id: '영어', icon: '📗', desc: '본문·어법 / 모의고사 변형' },
  { id: '수학', icon: '📙', desc: '단원·유형별 / 킬러·서술형' },
  { id: '과학', icon: '📕', desc: '통합과학 / 물·화·생·지' },
  { id: '사회', icon: '📒', desc: '통합사회 / 역사·지리·일반사회' },
  { id: '한국사', icon: '📜', desc: '시대·주제별 핵심 기출' }
];

const QB_DESIGNS = [
  { id: 'classic', name: '① 클래식 모의고사형', desc: '전통 2단 흑백 시험지', thumb: '<div class="mt-2 p-1.5 bg-white border border-slate-300 rounded text-[8px]"><div class="border-b border-slate-800 pb-0.5 mb-1 font-bold">시험지 제목</div><div class="grid grid-cols-2 gap-1"><div class="h-3 bg-slate-200 rounded-xs"></div><div class="h-3 bg-slate-200 rounded-xs"></div></div></div>' },
  { id: 'modern', name: '② 모던 학원형', desc: '네이비 헤더 + 깔끔 2단', thumb: '<div class="mt-2 p-1.5 bg-white border border-slate-200 rounded text-[8px]"><div class="bg-[#1A365D] text-white px-1 py-0.5 rounded-xs mb-1 font-bold">학원 시험지</div><div class="grid grid-cols-2 gap-1"><div class="h-3 bg-slate-200 rounded-xs"></div><div class="h-3 bg-slate-200 rounded-xs"></div></div></div>' },
  { id: 'minimal', name: '③ 깔끔 미니멀형', desc: '틸 포인트 + 정돈된 레이아웃', thumb: '<div class="mt-2 p-1.5 bg-white border border-slate-200 rounded text-[8px]"><div class="border-l-2 border-teal-500 pl-1 mb-1 font-bold">미니멀</div><div class="grid grid-cols-2 gap-1"><div class="h-3 bg-teal-50 rounded-xs"></div><div class="h-3 bg-teal-50 rounded-xs"></div></div></div>' },
  { id: 'notebook', name: '④ 학생 풀이노트형', desc: '1단 + 넓은 풀이 여백', thumb: '<div class="mt-2 p-1.5 bg-amber-50/50 border border-amber-200 rounded text-[8px]"><div class="font-bold mb-1">노트형 (1단)</div><div class="h-1.5 bg-slate-200 rounded-xs mb-1"></div><div class="h-2.5 border border-dashed border-amber-300 rounded-xs"></div></div>' },
  { id: 'school', name: '⑤ 실전 내신형', desc: '학교 시험지 스타일', thumb: '<div class="mt-2 p-1.5 bg-white border-2 border-slate-800 rounded text-[8px]"><div class="text-center border-b border-slate-400 pb-0.5 mb-1 font-bold">내신 기출</div><div class="grid grid-cols-2 gap-1"><div class="h-3 bg-slate-200 rounded-xs"></div><div class="h-3 bg-slate-200 rounded-xs"></div></div></div>' }
];

const QB_FILTERS = {
  '국어': [
    { key: 'grade', label: '① 학년', options: ['전체', '중1', '중2', '중3', '고1', '고2', '고3'] },
    { key: 'publisher', label: '② 출판사', options: ['전체', '비상교육(박)', '비상교육(강)', '천재교육(박)', '천재교육(이)', '미래엔', '신사고', '창비', '해냄에듀', '지학사', '동아출판'] },
    { key: 'unit', label: '③ 단원', options: ['전체', '1단원', '2단원', '3단원', '4단원'] },
    { key: 'passage', label: '④ 작품/영역', options: ['전체', '현대시', '고전시가', '현대소설', '고전소설', '문법·음운', '독서·비문학'] },
    { key: 'level', label: '⑤ 난이도', options: ['전체', '상', '중', '하'] },
    { key: 'type', label: '⑥ 문항 유형', options: ['전체', '객관식', '서술형'] }
  ],
  '영어': [
    { key: 'grade', label: '① 학년', options: ['전체', '중1', '중2', '중3', '고1', '고2', '고3'] },
    { key: 'publisher', label: '② 출판사', options: ['전체', 'YBM(한)', 'YBM(박)', '능률(김)', '능률(양)', '천재(이)', '비상(홍)', '동아(이)', '미래엔'] },
    { key: 'unit', label: '③ 단원(Lesson)', options: ['전체', 'Lesson 1', 'Lesson 2', 'Lesson 3', 'Lesson 4', 'Lesson 5', 'Lesson 6'] },
    { key: 'passage', label: '④ 영역', options: ['전체', '본문 내용일치', '어법·어휘', '빈칸 추론', '순서·삽입', '서술형 영작'] },
    { key: 'level', label: '⑤ 난이도', options: ['전체', '상', '중', '하'] },
    { key: 'type', label: '⑥ 문항 유형', options: ['전체', '객관식', '서술형'] }
  ]
};

const QB_DEFAULT_FILTERS = [
  { key: 'grade', label: '① 학년', options: ['전체', '중1', '중2', '중3', '고1', '고2', '고3'] },
  { key: 'term', label: '② 과정/학기', options: ['전체', '1학기 중간', '1학기 기말', '2학기 중간', '2학기 기말'] },
  { key: 'unit', label: '③ 단원', options: ['전체', '1단원', '2단원', '3단원', '4단원'] },
  { key: 'topic', label: '④ 세부 유형', options: ['전체', '개념 확인', '유형 적용', '고난도 킬러', '자료 해석'] },
  { key: 'level', label: '⑤ 난이도', options: ['전체', '상', '중', '하'] },
  { key: 'type', label: '⑥ 문항 유형', options: ['전체', '객관식', '서술형'] }
];

const qbState = {
  subject: null,
  filters: {},
  selectedUnits: [],
  academy: '1318 내신학원',
  student: '',
  title: '2026 1학기 중간고사 대비 모의평가',
  count: 10,
  columns: 2,
  outputMode: 'both',
  design: 'modern',
  generated: []
};

function openQuestionBank(subject = null) {
  qbState.subject = subject;
  qbState.filters = {};
  qbState.selectedUnits = [];
  qbState.generated = [];
  if (typeof history !== 'undefined' && history.pushState) {
    history.pushState({ qbank: true, subject }, '', subject ? `#qbank/${encodeURIComponent(subject)}` : '#qbank');
  }
  renderQuestionBank();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function getQbFilterDefs(subject) {
  return QB_FILTERS[subject] || QB_DEFAULT_FILTERS;
}

function buildSampleQuestions(subject, count, filters) {
  const level = filters.level && filters.level !== '전체' ? filters.level : '중';
  const type = filters.type && filters.type !== '전체' ? filters.type : '객관식';
  const grade = filters.grade && filters.grade !== '전체' ? filters.grade : '고1';
  const unit = filters.unit && filters.unit !== '전체' ? filters.unit : '1단원';
  const list = [];
  for (let i = 1; i <= count; i++) {
    const isEssay = type === '서술형' || (filters.type === '전체' && i % 5 === 0);
    const lv = filters.level && filters.level !== '전체' ? filters.level : ['하', '중', '상'][i % 3];
    list.push({
      no: i,
      subject,
      grade,
      unit,
      level: lv,
      type: isEssay ? '서술형' : '객관식',
      source: `2025 기출 변형 · ${grade} ${unit}`,
      stem: isEssay
        ? `[${subject} · ${unit}] 다음 주어진 조건을 바탕으로 핵심 원리를 서술하시오. (부분 점수 있음)`
        : `[${subject} · ${unit}] 다음 글(또는 자료)에 대한 설명으로 가장 적절한 것은?`,
      choices: isEssay ? [] : ['① 핵심 개념의 적용이 적절하다.', '② 조건에 따른 변화가 반대로 서술되었다.', '③ 제시된 자료의 추세와 일치하지 않는다.', '④ 예외적인 경우에만 성립하는 설명이다.', '⑤ 앞선 근거와 논리적으로 모순된다.'],
      answer: isEssay ? '핵심 키워드를 포함하여 인과관계가 드러나도록 서술' : '①',
      explanation: `${grade} ${subject} ${unit}의 핵심 개념을 확인하는 기출 기반 문항입니다.`
    });
  }
  return list;
}

async function generateQbExam() {
  const academyEl = document.getElementById('qbAcademyInput');
  const studentEl = document.getElementById('qbStudentInput');
  const titleEl = document.getElementById('qbTitleInput');
  const countEl = document.getElementById('qbCountSelect');
  if (academyEl) qbState.academy = academyEl.value.trim() || '1318 내신학원';
  if (studentEl) qbState.student = studentEl.value.trim();
  if (titleEl) qbState.title = titleEl.value.trim() || `${qbState.subject} 맞춤 시험지`;
  if (countEl) qbState.count = parseInt(countEl.value, 10) || 10;

  let loaded = [];
  if (typeof authState !== 'undefined' && authState.client) {
    let q = authState.client.from('questions').select('*').eq('subject', qbState.subject);
    if (qbState.filters.grade && qbState.filters.grade !== '전체') q = q.eq('grade', qbState.filters.grade);
    if (qbState.selectedUnits.length) {
      const keys = Array.from(new Set(qbState.selectedUnits.map(u => u.split(':')[0])));
      const orCond = keys.map(k => `unit.ilike.%${k.replace(/단원$/, '')}%`).join(',');
      q = q.or(orCond);
    } else if (qbState.filters.unit && qbState.filters.unit !== '전체') {
      q = q.ilike('unit', `%${qbState.filters.unit}%`);
    }
    if (qbState.filters.level && qbState.filters.level !== '전체') q = q.eq('level', qbState.filters.level);
    if (qbState.filters.type && qbState.filters.type !== '전체') q = q.eq('type', qbState.filters.type);
    const { data, error } = await q.limit(qbState.count);
    if (!error && data && data.length) {
      loaded = data.map((row, idx) => ({
        no: idx + 1,
        subject: row.subject,
        grade: row.grade,
        unit: row.unit || '',
        level: row.level || '중',
        type: row.type || '객관식',
        source: row.source_file ? row.source_file.replace(/\.pdf$/i, '') : '기출 DB',
        stem: row.stem,
        choices: Array.isArray(row.choices) ? row.choices : [],
        answer: row.answer || '',
        explanation: row.explanation || '',
        image_url: row.image_url || ''
      }));
    }
  }

  qbState.generated = loaded.length ? loaded : buildSampleQuestions(qbState.subject, qbState.count, qbState.filters);
  renderQuestionBank();
  const preview = document.getElementById('qbPreviewSection');
  if (preview) preview.scrollIntoView({ behavior: 'smooth', block: 'start' });
  setTimeout(() => printQbExam(), 250);
}

function toggleQbUnit(unit) {
  const idx = qbState.selectedUnits.indexOf(unit);
  if (idx >= 0) qbState.selectedUnits.splice(idx, 1);
  else qbState.selectedUnits.push(unit);
  renderQuestionBank();
}

function setQbFilter(key, val) {
  qbState.filters[key] = val;
  if (key === 'grade' || key === 'term' || key === 'publisher') {
    qbState.selectedUnits = [];
    renderQuestionBank();
  }
}

function getDynamicUnits(subject, filters) {
  const grade = filters.grade || '전체';
  const term = filters.term || '전체';
  if (grade === '전체' || term === '전체') return [];
  if (subject === '과학' && grade === '고1') {
    if (term.startsWith('1학기')) {
      return [
        { label: '자연의 시간·공간 규모', unitKey: '과학의 기초' },
        { label: '기본량·단위·측정', unitKey: '과학의 기초' },
        { label: '우주 초기 원소의 생성', unitKey: '물질과 규칙성' },
        { label: '원소의 주기성과 결합', unitKey: '물질과 규칙성' },
        { label: '지구 시스템과 상호작용', unitKey: '시스템과 상호작용' },
        { label: '역학 시스템과 안전', unitKey: '시스템과 상호작용' },
        { label: '생명 시스템과 화학 반응', unitKey: '시스템과 상호작용' }
      ];
    }
    return [
      { label: '지질 시대와 생물 진화', unitKey: '변화와 다양성' },
      { label: '산화·환원과 산·염기', unitKey: '변화와 다양성' },
      { label: '생물 다양성과 보전', unitKey: '변화와 다양성' },
      { label: '생태계·지구 환경 변화', unitKey: '환경과 에너지' },
      { label: '발전과 신재생 에너지', unitKey: '환경과 에너지' },
      { label: '감염병·빅데이터·AI', unitKey: '과학과 미래 사회' }
    ];
  }
  return ['1단원', '2단원', '3단원', '4단원', '5단원'].map(u => ({ label: u, unitKey: u }));
}

function setQbDesign(designId) {
  qbState.design = designId;
  renderQuestionBank();
}

function printQbExam() {
  const area = document.getElementById('qbPrintArea');
  if (!area) return;
  const win = window.open('', '_blank', 'width=900,height=1000');
  if (!win) {
    alert('팝업 차단을 해제한 뒤 다시 인쇄를 눌러주세요.');
    return;
  }
  win.document.write(`<!DOCTYPE html><html lang="ko"><head><meta charset="UTF-8"><title>${qbState.title}</title>
    <link href="https://fonts.googleapis.com/css2?family=Nanum+Gothic:wght@400;700;800&display=swap" rel="stylesheet">
    <script src="https://cdn.tailwindcss.com"><\/script>
    <style>body { font-family: 'Nanum Gothic', sans-serif; } @media print { body { -webkit-print-color-adjust: exact; print-color-adjust: exact; } .page-break { page-break-before: always; } }</style>
    </head><body class="bg-white p-6">${area.innerHTML}<script>setTimeout(()=>window.print(), 400);<\/script></body></html>`);
  win.document.close();
}

function renderQbPreview() {
  if (!qbState.generated.length) {
    return `
      <div class="bg-white rounded-2xl border-2 border-dashed border-slate-200 p-12 text-center text-slate-400">
        <div class="text-4xl mb-3">📝</div>
        <div class="font-bold text-slate-600">위에서 필터와 시험지 설정을 고른 뒤 [시험지 생성하기]를 눌러주세요.</div>
        <div class="text-xs mt-1">선택한 디자인(5종)으로 2단 시험지와 정답지가 바로 생성됩니다.</div>
      </div>`;
  }

  const d = qbState.design;
  const headerStyles = {
    classic: 'border-b-2 border-slate-900 pb-4 text-slate-900',
    modern: 'bg-[#1A365D] text-white p-5 rounded-xl',
    minimal: 'border-l-4 border-teal-500 pl-4 py-2 text-slate-900',
    notebook: 'bg-amber-50 border border-amber-200 p-4 rounded-xl text-slate-900',
    school: 'border-2 border-slate-800 p-4 text-slate-900'
  };
  const isOneCol = qbState.columns === 1;
  const gridStyle = qbState.columns === 3
    ? 'display:grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 20px;'
    : qbState.columns === 2
      ? 'display:grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 28px;'
      : 'display:grid; grid-template-columns: 1fr; gap: 24px;';

  const questionsHtml = qbState.generated.map(q => `
    <div class="break-inside-avoid ${isOneCol ? 'pb-12 border-b border-dashed border-slate-200' : ''}">
      <div class="flex items-center justify-between gap-2 mb-1">
        <span class="font-black text-slate-900 text-sm">${q.no}. <span class="text-[11px] font-semibold text-teal-700">[${q.level} · ${q.type}]</span></span>
      </div>
      <p class="text-xs sm:text-sm text-slate-800 leading-loose mb-3">${q.stem}</p>
      ${q.image_url ? `<div class="my-3"><img src="${q.image_url}" alt="문항 그림" class="max-w-full max-h-60 rounded-lg border border-slate-200 object-contain"></div>` : ''}
      ${q.choices.length
        ? `<div class="space-y-2 pl-2 text-xs sm:text-[13px] leading-relaxed text-slate-700">${q.choices.map(c => `<div>${c}</div>`).join('')}</div>`
        : `<div class="mt-2 h-16 border border-dashed border-slate-300 rounded-lg bg-slate-50/50"></div>`}
    </div>`).join('');

  const showQuestions = qbState.outputMode !== 'answers';
  const showAnswers = qbState.outputMode !== 'questions';
  const answerHtml = showAnswers ? `
    <div class="${showQuestions ? 'mt-10 pt-6 border-t-2 border-slate-300 page-break' : ''}">
      <h4 class="font-black text-slate-900 text-sm mb-3">📌 정답 및 해설</h4>
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
        ${qbState.generated.map(q => `
          <div class="p-2 rounded-lg bg-slate-50 border border-slate-200">
            <span class="font-bold text-slate-900">${q.no}번:</span> <span class="font-bold text-teal-700">${q.answer}</span>
            <div class="text-[11px] text-slate-500 mt-0.5">${q.explanation}</div>
          </div>`).join('')}
      </div>
    </div>` : '';

  return `
    <div id="qbPreviewSection" class="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8">
      <div class="flex flex-wrap items-center justify-between gap-3 mb-6 pb-4 border-b border-slate-100">
        <div>
          <span class="text-xs font-bold text-teal-600">미리보기</span>
          <h3 class="text-base font-black text-slate-900">생성된 시험지 (${qbState.generated.length}문항)</h3>
        </div>
        <button onclick="printQbExam()" class="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold shadow transition">
          🖨️ 인쇄 / PDF 저장
        </button>
      </div>
      <div id="qbPrintArea" style="font-family: 'Nanum Gothic', '나눔고딕', sans-serif;">
        <div class="${headerStyles[d] || headerStyles.modern} mb-6">
          <div class="flex flex-wrap items-center justify-between gap-2 text-xs opacity-80 mb-1">
            <span class="font-bold">${qbState.academy}</span>
            <span>과목: ${qbState.subject}${qbState.student ? ` · 학생: ${qbState.student}` : ''}</span>
          </div>
          <div class="text-lg sm:text-xl font-black">${qbState.title}</div>
        </div>
        ${showQuestions ? `<div style="${gridStyle}">${questionsHtml}</div>` : ''}
        ${answerHtml}
      </div>
    </div>`;
}

function renderQuestionBank() {
  const root = document.getElementById('appContainer');
  if (!root) return;

  if (!qbState.subject) {
    root.innerHTML = `
      <div class="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div class="flex items-center justify-between mb-6">
          <div>
            <span class="inline-block px-2.5 py-1 rounded-full bg-teal-50 text-teal-700 text-xs font-bold mb-2">1318 문제은행</span>
            <h1 class="text-2xl sm:text-3xl font-black text-slate-900">나만의 맞춤형 시험지 만들기</h1>
            <p class="text-sm text-slate-500 mt-1">과목을 선택하면 6가지 상세 필터와 5가지 시험지 디자인으로 바로 제작할 수 있습니다.</p>
          </div>
          <button onclick="navigateTo('home')" class="px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-50">홈으로</button>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          ${QB_SUBJECTS.map(s => `
            <button onclick="openQuestionBank('${s.id}')" class="text-left p-6 rounded-2xl border-2 border-slate-200 bg-white hover:border-teal-500 hover:bg-teal-50/30 shadow-xs hover:shadow-md transition group">
              <div class="text-3xl mb-3">${s.icon}</div>
              <div class="text-lg font-black text-slate-900 group-hover:text-teal-700">${s.id} 문제은행</div>
              <div class="text-xs text-slate-500 mt-1">${s.desc}</div>
            </button>`).join('')}
        </div>
      </div>`;
    return;
  }

  const filterDefs = getQbFilterDefs(qbState.subject);
  root.innerHTML = `
    <div class="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div class="text-xs text-slate-400 font-semibold mb-1">
            <a href="javascript:void(0)" onclick="openQuestionBank(null)" class="hover:text-teal-600">문제은행</a> &rsaquo; <span class="text-slate-700">${qbState.subject}</span>
          </div>
          <h1 class="text-2xl font-black text-slate-900">${qbState.subject} 문제은행 · 시험지 제작</h1>
        </div>
        <button onclick="openQuestionBank(null)" class="px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-50">과목 다시 선택</button>
      </div>

      <!-- 6개 필터 -->
      <div class="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
        <h2 class="text-sm font-black text-slate-900 mb-3">1. 문항 조건 선택 (6가지 필터)</h2>
        <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          ${filterDefs.map(f => f.key === 'unit' ? (() => {
            const dynUnits = getDynamicUnits(qbState.subject, qbState.filters);
            return `
            <div class="col-span-2 sm:col-span-3 lg:col-span-2">
              <label class="block text-[11px] font-bold text-slate-500 mb-1">${f.label} <span class="text-teal-600">(중복 선택 가능)</span></label>
              ${dynUnits.length ? `
                <div class="flex flex-wrap gap-1.5">
                  ${dynUnits.map(opt => {
                    const active = qbState.selectedUnits.includes(opt.unitKey + ':' + opt.label);
                    return `<button type="button" onclick="toggleQbUnit('${opt.unitKey}:${opt.label}')" class="px-2.5 py-1.5 rounded-lg text-xs font-bold border transition ${active ? 'bg-teal-600 text-white border-teal-600' : 'bg-white text-slate-600 border-slate-200 hover:border-teal-400'}">${opt.label}</button>`;
                  }).join('')}
                </div>` : `<div class="px-3 py-2 rounded-xl border border-dashed border-slate-200 text-[11px] text-slate-400">① 학년과 ② 과정/학기를 먼저 선택하면 중단원이 나타납니다.</div>`}
            </div>`;
          })() : `
            <div>
              <label class="block text-[11px] font-bold text-slate-500 mb-1">${f.label}</label>
              <select onchange="setQbFilter('${f.key}', this.value)" class="w-full px-2.5 py-2 border border-slate-200 rounded-xl text-xs bg-white focus:outline-none focus:ring-2 focus:ring-teal-500">
                ${f.options.map(opt => `<option value="${opt}" ${(qbState.filters[f.key] || '전체') === opt ? 'selected' : ''}>${opt}</option>`).join('')}
              </select>
            </div>`).join('')}
        </div>
      </div>

      <!-- 시험지 상세 설정 & 디자인 5종 -->
      <div class="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-5">
        <h2 class="text-sm font-black text-slate-900">2. 시험지 상세 설정 & 디자인 선택</h2>
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div>
            <label class="block text-[11px] font-bold text-slate-500 mb-1">학원명 (또는 학교명)</label>
            <input id="qbAcademyInput" type="text" value="${qbState.academy}" placeholder="예: 1318 내신학원" class="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs">
          </div>
          <div>
            <label class="block text-[11px] font-bold text-slate-500 mb-1">학생 이름 / 반</label>
            <input id="qbStudentInput" type="text" value="${qbState.student}" placeholder="예: 김민수 / 고1 A반" class="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs">
          </div>
          <div>
            <label class="block text-[11px] font-bold text-slate-500 mb-1">시험지 제목</label>
            <input id="qbTitleInput" type="text" value="${qbState.title}" class="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs">
          </div>
          <div>
            <label class="block text-[11px] font-bold text-slate-500 mb-1">문항 수</label>
            <select id="qbCountSelect" class="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs bg-white">
              ${[5, 10, 15, 20, 25, 30].map(n => `<option value="${n}" ${qbState.count === n ? 'selected' : ''}>${n}문항</option>`).join('')}
            </select>
          </div>
        </div>

        <div>
          <label class="block text-[11px] font-bold text-slate-500 mb-2">시험지 디자인 선택 (5종)</label>
          <div class="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
            ${QB_DESIGNS.map(d => `
              <button type="button" onclick="setQbDesign('${d.id}')" class="text-left p-3 rounded-xl border-2 transition ${qbState.design === d.id ? 'border-teal-500 bg-teal-50/50' : 'border-slate-200 hover:border-slate-300'}">
                <div class="text-xs font-black text-slate-900">${d.name}</div>
                <div class="text-[11px] text-slate-500 mt-0.5">${d.desc}</div>
                ${d.thumb}
              </button>`).join('')}
          </div>
        </div>

        <div class="flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-slate-100">
          <div class="flex flex-wrap items-center gap-4">
            <div class="flex items-center gap-1.5">
              <span class="text-xs font-bold text-slate-600">다단 설정:</span>
              ${[1, 2, 3].map(c => `<button type="button" onclick="qbState.columns=${c};renderQuestionBank()" class="px-2.5 py-1 rounded-lg text-xs font-bold border transition ${qbState.columns === c ? 'bg-teal-600 text-white border-teal-600' : 'bg-white text-slate-600 border-slate-200'}">${c}단</button>`).join('')}
            </div>
            <div class="flex items-center gap-1.5">
              <span class="text-xs font-bold text-slate-600">출력 구성:</span>
              ${[
                { id: 'questions', label: '문제만' },
                { id: 'answers', label: '정답·해설만' },
                { id: 'both', label: '문제 + 정답·해설' }
              ].map(m => `<button type="button" onclick="qbState.outputMode='${m.id}';renderQuestionBank()" class="px-2.5 py-1 rounded-lg text-xs font-bold border transition ${qbState.outputMode === m.id ? 'bg-[#1A365D] text-white border-[#1A365D]' : 'bg-white text-slate-600 border-slate-200'}">${m.label}</button>`).join('')}
            </div>
          </div>
          <button onclick="generateQbExam()" class="px-6 py-3 rounded-xl bg-[#1A365D] hover:bg-slate-800 text-white text-sm font-black shadow-md transition">
            ✨ 시험지 생성하기
          </button>
        </div>
      </div>

      ${renderQbPreview()}
    </div>`;
}
