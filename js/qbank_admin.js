/**
 * 1318내신닷컴 - 문제은행 관리자 전용 문항 · 그림 통합 편집기 (js/qbank_admin.js)
 * - 관리자 모드(profiles.role === 'admin')에서만 동작합니다.
 * - 관리자 페이지 [문제은행 문항 관리] 탭 + 어디서나 열리는 실시간 좌우 분할 편집 모달
 * - 브라우저 내장 고해상도 캔버스 그림 편집기 (자르기/사각·붓 지우개/글자 넣기/펜·화살표·직선·사각형/회전·반전/자동 선명 보정/실행취소)
 * - 저장 즉시 Supabase DB + qbState.dbCache + 학습지(localStorage) + 강의모드(lmState) 실시간 동기화
 */

const QBA_CIRCLED = ['①', '②', '③', '④', '⑤'];
const QBA_SOURCE_TYPES = ['학교기출', '핵심변형', '쌍둥이변형'];
const QBA_COLORS = ['#111827', '#DC2626', '#2563EB', '#059669', '#D97706', '#FFFFFF'];

const QBA_SYMBOL_GROUPS = [
  { label: '번호', items: ['①', '②', '③', '④', '⑤'] },
  { label: '보기', items: ['ㄱ. ', 'ㄴ. ', 'ㄷ. ', 'ㄹ. '] },
  { label: '서식', items: [
    { text: '<보기>', insert: '\n<보기>\nㄱ. \nㄴ. \nㄷ. \n', title: '<보기> 박스 템플릿 삽입' },
    { text: '[표]', insert: '\n[표]\n| 항목 | 값1 | 값2 |\n| --- | --- | --- |\n| A |  |  |\n| B |  |  |\n', title: '파이프 표 템플릿 삽입' }
  ]},
  { label: '위첨자', items: ['²', '³', '⁴', '⁻', '⁺'] },
  { label: '아래첨자', items: ['₀', '₁', '₂', '₃', '₄'] },
  { label: '기호', items: ['→', '⇌', '×', '÷', '±', '°C', 'μ', 'Δ', 'Ω', 'λ'] }
];

const qbAdminState = {
  // 목록/필터 상태
  subject: '과학',
  course: '전체',
  publisher: '전체',
  unit: '전체',
  subUnit: '전체',
  sourceType: '전체',
  level: '전체',
  type: '전체',
  hasImage: '전체',
  search: '',
  familyRootId: null,
  page: 1,
  pageSize: 30,
  loading: false,
  loadedSubject: null,
  searchTimer: null,

  // 문항 편집 모달 상태
  modalOpen: false,
  mode: 'edit', // 'edit' | 'create'
  sourceContext: 'admin', // 'admin' | 'qbank' | 'lecture'
  draft: null,
  origSnapshot: '',
  dirty: false,
  saving: false,
  previewChalk: false,
  showPassage: false,
  showConceptEditor: false,
  pendingImageFile: null,
  pendingImagePreviewUrl: '',
  removeImage: false,
  syncTwinsImage: false,
  siblingTwinIds: [],
  navListIds: [],
  navIndex: -1,
  lastFocusedInputId: 'qba_stem',
  imgDims: null, // { w, h }

  // 내장 캔버스 그림 편집기 상태
  imgEditor: {
    open: false,
    tool: 'crop', // 'crop' | 'rectErase' | 'brushErase' | 'text' | 'pen' | 'arrow' | 'line' | 'rect'
    color: '#111827',
    size: 14,
    fontSize: 28,
    textBgWhite: true,
    textValue: '',
    undoStack: [],
    origDataUrl: '',
    cropRect: null,
    dragging: false,
    startPt: null,
    curPt: null,
    baseSnapshot: null,
    loading: false,
    width: 0,
    height: 0
  }
};

// ==========================================
// 유틸
// ==========================================
function _qbaEsc(v) {
  return String(v == null ? '' : v)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function _qbaToast(msg, type = 'info') {
  if (typeof showToast === 'function') showToast(msg, type);
  else alert(msg);
}

function _qbaIsAdmin() {
  return typeof isAdminUser === 'function' && isAdminUser();
}

function _qbaCanEditFromUi() {
  return _qbaIsAdmin();
}

function _qbaStripCircledPrefix(text) {
  return String(text == null ? '' : text).replace(/^\s*[①②③④⑤]\s*/, '').trimStart();
}

function _qbaFormatChoiceWithCircle(idx, body) {
  const c = QBA_CIRCLED[idx] || '';
  const cleaned = _qbaStripCircledPrefix(body).trim();
  return cleaned ? `${c} ${cleaned}` : '';
}

function _qbaParseAnswerCircles(ans) {
  const found = [];
  const s = String(ans || '');
  for (const c of QBA_CIRCLED) {
    if (s.includes(c)) found.push(c);
  }
  return found;
}

function _qbaUuidOk(id) {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(String(id || ''));
}

function _qbaGetQuestionsForSubject(subject) {
  if (typeof qbState !== 'undefined' && qbState.dbCache && Array.isArray(qbState.dbCache[subject])) {
    return qbState.dbCache[subject];
  }
  return [];
}

function _qbaGetTaxonomyOptions(subject, curCourse, curUnit, curSubUnit) {
  const tree = (typeof QB_UNIT_TREE !== 'undefined' && QB_UNIT_TREE[subject]) || {};
  const coursesSet = new Set();
  const unitsByCourse = {};
  const subsByUnit = {};

  const pushMajorList = (courseName, majors) => {
    if (courseName) coursesSet.add(courseName);
    const ck = courseName || '__all__';
    if (!unitsByCourse[ck]) unitsByCourse[ck] = new Set();
    (majors || []).forEach(m => {
      if (!m || !m.major) return;
      unitsByCourse[ck].add(m.major);
      if (!subsByUnit[m.major]) subsByUnit[m.major] = new Set();
      (m.subs || []).forEach(sub => { if (sub) subsByUnit[m.major].add(sub); });
    });
  };

  Object.values(tree).forEach(gNode => {
    if (Array.isArray(gNode)) pushMajorList('', gNode);
    else if (gNode && typeof gNode === 'object') {
      Object.entries(gNode).forEach(([cName, majors]) => pushMajorList(cName, majors));
    }
  });

  // DB에 실제로 존재하는 값도 병합 (기존 값 유실 방지)
  const dbRows = _qbaGetQuestionsForSubject(subject);
  dbRows.forEach(q => {
    if (q.course) coursesSet.add(q.course);
    const ck = q.course || '__all__';
    if (!unitsByCourse[ck]) unitsByCourse[ck] = new Set();
    if (q.unit) {
      unitsByCourse[ck].add(q.unit);
      if (!subsByUnit[q.unit]) subsByUnit[q.unit] = new Set();
      if (q.sub_unit) subsByUnit[q.unit].add(q.sub_unit);
    }
  });

  const courses = Array.from(coursesSet).filter(Boolean);
  if (curCourse && curCourse !== '전체' && !courses.includes(curCourse)) courses.push(curCourse);

  let units = [];
  if (curCourse && curCourse !== '전체' && unitsByCourse[curCourse]) {
    units = Array.from(unitsByCourse[curCourse]);
  } else {
    const allUnits = new Set();
    Object.values(unitsByCourse).forEach(s => s.forEach(u => allUnits.add(u)));
    units = Array.from(allUnits);
  }
  if (curUnit && curUnit !== '전체' && !units.includes(curUnit)) units.push(curUnit);

  let subs = [];
  if (curUnit && curUnit !== '전체' && subsByUnit[curUnit]) {
    subs = Array.from(subsByUnit[curUnit]);
  } else {
    const allSubs = new Set();
    units.forEach(u => {
      if (subsByUnit[u]) subsByUnit[u].forEach(s => allSubs.add(s));
    });
    subs = Array.from(allSubs);
  }
  if (curSubUnit && curSubUnit !== '전체' && !subs.includes(curSubUnit)) subs.push(curSubUnit);

  return { courses, units, subs };
}

function _qbaMakeSnapshot(draft) {
  if (!draft) return '';
  return JSON.stringify({
    subject: draft.subject,
    grade: draft.grade,
    course: draft.course,
    unit: draft.unit,
    sub_unit: draft.sub_unit,
    level: draft.level,
    type: draft.type,
    source_type: draft.source_type,
    school_name: draft.school_name,
    exam_year: draft.exam_year,
    semester: draft.semester,
    passage: draft.passage,
    stem: draft.stem,
    choices: draft.choices,
    answer: draft.answer,
    explanation: draft.explanation,
    avoid_tip: draft.avoid_tip,
    image_url: draft.image_url,
    concept_tag: draft.concept_tag,
    concept_card: draft.concept_card
  });
}

function _qbaFindQuestionById(id) {
  if (!id) return null;
  if (typeof qbState !== 'undefined' && qbState.dbCache) {
    for (const rows of Object.values(qbState.dbCache)) {
      if (!Array.isArray(rows)) continue;
      const hit = rows.find(r => r.id === id);
      if (hit) return hit;
    }
  }
  if (typeof qbState !== 'undefined' && Array.isArray(qbState.draftQuestions)) {
    const hit = qbState.draftQuestions.find(r => r.id === id);
    if (hit) return hit;
  }
  if (typeof lmState !== 'undefined' && lmState.workbook && Array.isArray(lmState.workbook.questions)) {
    const hit = lmState.workbook.questions.find(r => r.id === id);
    if (hit) return hit;
  }
  return null;
}

function _qbaGetSiblingTwins(q) {
  if (!q || !q.id) return [];
  const rows = _qbaGetQuestionsForSubject(q.subject);
  const rootId = q.parent_question_id || q.id;
  return rows.filter(r => r.id !== q.id && (r.id === rootId || r.parent_question_id === rootId));
}

function _qbaCurrentPreviewImageUrl() {
  if (qbAdminState.pendingImagePreviewUrl) return qbAdminState.pendingImagePreviewUrl;
  if (qbAdminState.removeImage) return '';
  return (qbAdminState.draft && qbAdminState.draft.image_url) || '';
}

function _qbaRevokePendingPreview() {
  if (qbAdminState.pendingImagePreviewUrl) {
    try { URL.revokeObjectURL(qbAdminState.pendingImagePreviewUrl); } catch (_) {}
    qbAdminState.pendingImagePreviewUrl = '';
  }
}

// ==========================================
// 1. 관리자 페이지 [문제은행 문항 관리] 탭
// ==========================================
async function qbaEnsureLoaded(force = false) {
  const subj = qbAdminState.subject;
  if (qbAdminState.loading) return;
  if (!force && qbAdminState.loadedSubject === subj && _qbaGetQuestionsForSubject(subj).length) {
    return;
  }
  qbAdminState.loading = true;
  if (appState.currentPage === 'admin' && adminState.activeTab === 'qbank') {
    const listEl = document.getElementById('qbaListContainer');
    if (listEl) listEl.innerHTML = `<div class="p-12 text-center text-sm font-bold text-slate-500">🔄 ${_qbaEsc(subj)} 문항 데이터를 불러오는 중...</div>`;
  }
  try {
    if (force && typeof qbState !== 'undefined' && qbState.dbCache) {
      delete qbState.dbCache[subj];
    }
    if (typeof _qbFetchSubjectQuestions === 'function') {
      await _qbFetchSubjectQuestions(subj);
    }
    qbAdminState.loadedSubject = subj;
  } catch (e) {
    console.error('문제은행 문항 로드 실패:', e);
    _qbaToast('문항을 불러오지 못했습니다: ' + (e.message || e), 'error');
  } finally {
    qbAdminState.loading = false;
    if (appState.currentPage === 'admin' && adminState.activeTab === 'qbank') {
      renderApp();
    }
  }
}

function qbaGetFilteredList() {
  const all = _qbaGetQuestionsForSubject(qbAdminState.subject);
  const qSearch = String(qbAdminState.search || '').trim().toLowerCase();

  return all.filter(q => {
    if (qbAdminState.familyRootId) {
      const root = q.parent_question_id || q.id;
      if (root !== qbAdminState.familyRootId && q.id !== qbAdminState.familyRootId) return false;
      return true;
    }
    if (qbAdminState.course !== '전체' && (q.course || '') !== qbAdminState.course) return false;
    if (qbAdminState.publisher !== '전체' && (q.publisher || '') !== qbAdminState.publisher) return false;
    if (qbAdminState.unit !== '전체' && (q.unit || '') !== qbAdminState.unit) return false;
    if (qbAdminState.subUnit !== '전체' && (q.sub_unit || '') !== qbAdminState.subUnit) return false;
    if (qbAdminState.sourceType !== '전체' && (q.source_type || '학교기출') !== qbAdminState.sourceType) return false;
    if (qbAdminState.level !== '전체' && (q.level || '') !== qbAdminState.level) return false;
    if (qbAdminState.type !== '전체' && (q.type || '') !== qbAdminState.type) return false;
    if (qbAdminState.hasImage === 'yes' && !q.image_url) return false;
    if (qbAdminState.hasImage === 'no' && q.image_url) return false;
    if (qSearch) {
      const hay = `${q.id || ''} ${q.stem || ''} ${q.passage || ''} ${(q.choices || []).join(' ')} ${q.explanation || ''} ${q.school_name || ''} ${q.unit || ''} ${q.sub_unit || ''}`.toLowerCase();
      if (!hay.includes(qSearch)) return false;
    }
    return true;
  });
}

function qbaSetSubject(subj) {
  qbAdminState.subject = subj;
  qbAdminState.course = '전체';
  qbAdminState.publisher = '전체';
  qbAdminState.unit = '전체';
  qbAdminState.subUnit = '전체';
  qbAdminState.familyRootId = null;
  qbAdminState.page = 1;
  renderApp();
  qbaEnsureLoaded(false);
}

function qbaSetFilter(key, value) {
  qbAdminState[key] = value;
  if (key === 'course') { qbAdminState.unit = '전체'; qbAdminState.subUnit = '전체'; }
  if (key === 'unit') { qbAdminState.subUnit = '전체'; }
  qbAdminState.familyRootId = null;
  qbAdminState.page = 1;
  renderApp();
}

function qbaOnSearchInput(val) {
  qbAdminState.search = val;
  qbAdminState.page = 1;
  clearTimeout(qbAdminState.searchTimer);
  qbAdminState.searchTimer = setTimeout(() => {
    const prev = document.getElementById('qbaSearchInput');
    const pos = prev ? prev.selectionStart : null;
    renderApp();
    const next = document.getElementById('qbaSearchInput');
    if (next) {
      next.focus();
      if (pos != null) try { next.setSelectionRange(pos, pos); } catch (_) {}
    }
  }, 150);
}

function qbaResetFilters() {
  qbAdminState.course = '전체';
  qbAdminState.publisher = '전체';
  qbAdminState.unit = '전체';
  qbAdminState.subUnit = '전체';
  qbAdminState.sourceType = '전체';
  qbAdminState.level = '전체';
  qbAdminState.type = '전체';
  qbAdminState.hasImage = '전체';
  qbAdminState.search = '';
  qbAdminState.familyRootId = null;
  qbAdminState.page = 1;
  renderApp();
}

function qbaShowFamily(rootId) {
  qbAdminState.familyRootId = rootId;
  qbAdminState.page = 1;
  renderApp();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function qbaClearFamily() {
  qbAdminState.familyRootId = null;
  qbAdminState.page = 1;
  renderApp();
}

function qbaGoPage(p) {
  const filtered = qbaGetFilteredList();
  const maxPage = Math.max(1, Math.ceil(filtered.length / qbAdminState.pageSize));
  qbAdminState.page = Math.max(1, Math.min(maxPage, p));
  renderApp();
  const listTop = document.getElementById('qbaFilterCard');
  if (listTop) listTop.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function _qbaRenderPagination(total, page, pageSize) {
  const maxPage = Math.max(1, Math.ceil(total / pageSize));
  if (maxPage <= 1) return '';
  const start = Math.max(1, page - 3);
  const end = Math.min(maxPage, page + 3);
  const btns = [];
  for (let i = start; i <= end; i++) {
    btns.push(`<button type="button" onclick="qbaGoPage(${i})" class="w-8 h-8 rounded-lg text-xs font-extrabold border transition ${i === page ? 'bg-[#1A365D] text-white border-[#1A365D]' : 'bg-white text-slate-600 border-slate-200 hover:border-[#00B0E1]'}">${i}</button>`);
  }
  return `
    <div class="flex flex-wrap items-center justify-center gap-1.5 pt-4">
      <button type="button" onclick="qbaGoPage(1)" ${page <= 1 ? 'disabled' : ''} class="px-2.5 h-8 rounded-lg text-xs font-bold border border-slate-200 bg-white disabled:opacity-35">«</button>
      <button type="button" onclick="qbaGoPage(${page - 1})" ${page <= 1 ? 'disabled' : ''} class="px-3 h-8 rounded-lg text-xs font-bold border border-slate-200 bg-white disabled:opacity-35">이전</button>
      ${btns.join('')}
      <button type="button" onclick="qbaGoPage(${page + 1})" ${page >= maxPage ? 'disabled' : ''} class="px-3 h-8 rounded-lg text-xs font-bold border border-slate-200 bg-white disabled:opacity-35">다음</button>
      <button type="button" onclick="qbaGoPage(${maxPage})" ${page >= maxPage ? 'disabled' : ''} class="px-2.5 h-8 rounded-lg text-xs font-bold border border-slate-200 bg-white disabled:opacity-35">»</button>
      <span class="ml-2 text-xs font-semibold text-slate-500">${page} / ${maxPage} 페이지</span>
    </div>`;
}

function renderAdminQBankTab() {
  if (!_qbaIsAdmin()) return '';
  if (qbAdminState.loadedSubject !== qbAdminState.subject && !qbAdminState.loading) {
    setTimeout(() => qbaEnsureLoaded(false), 0);
  }
  const subjects = (typeof QB_SUBJECTS !== 'undefined' && Array.isArray(QB_SUBJECTS))
    ? QB_SUBJECTS.map(s => s.id)
    : ['국어', '영어', '수학', '과학', '사회', '한국사'];
  const all = _qbaGetQuestionsForSubject(qbAdminState.subject);
  const tax = _qbaGetTaxonomyOptions(qbAdminState.subject, qbAdminState.course, qbAdminState.unit, qbAdminState.subUnit);
  const publishersList = Array.from(new Set(all.map(q => q.publisher).filter(Boolean))).sort();
  const filtered = qbaGetFilteredList();
  const total = filtered.length;
  const maxPage = Math.max(1, Math.ceil(total / qbAdminState.pageSize));
  if (qbAdminState.page > maxPage) qbAdminState.page = maxPage;
  const startIdx = (qbAdminState.page - 1) * qbAdminState.pageSize;
  const pageItems = filtered.slice(startIdx, startIdx + qbAdminState.pageSize);
  const navIdsJson = _qbaEsc(JSON.stringify(filtered.slice(0, 500).map(q => q.id)));
  const isBuiltinOnly = all.length > 0 && all.length <= 15 && !all.some(q => _qbaUuidOk(q.id));

  const cardsHtml = pageItems.length ? pageItems.map(q => {
    const srcBadge = typeof _qbSourceBadge === 'function'
      ? _qbSourceBadge(q)
      : `<span class="px-1.5 py-0.5 rounded text-[10px] font-bold bg-slate-800 text-white">${_qbaEsc(q.source_type || '학교기출')}</span>`;
    const lc = (typeof QB_LEVEL_COLORS !== 'undefined' && QB_LEVEL_COLORS[q.level]) || { chip: 'bg-slate-100 text-slate-600 border-slate-200' };
    const rootId = q.parent_question_id || q.id;
    const twinsCount = _qbaGetSiblingTwins(q).length;
    const isUuid = _qbaUuidOk(q.id);
    return `
      <div class="bg-white rounded-2xl border border-slate-200 hover:border-[#00B0E1]/70 transition p-4 flex flex-col md:flex-row items-start gap-4">
        <!-- 썸네일 -->
        <div class="w-full md:w-28 h-24 rounded-xl border border-slate-200 bg-slate-50 flex items-center justify-center overflow-hidden shrink-0 ${q.image_url ? 'cursor-pointer hover:border-[#00B0E1]' : ''}"
             ${q.image_url ? `onclick="openQBankQuestionEditor('${_qbaEsc(q.id)}', { source: 'admin', openImageEditor: true })" title="클릭해서 그림 바로 편집"` : ''}>
          ${q.image_url
            ? `<img src="${_qbaEsc(q.image_url)}" alt="" loading="lazy" class="max-w-full max-h-full object-contain">`
            : `<span class="text-[11px] font-semibold text-slate-400">그림 없음</span>`}
        </div>

        <!-- 본문 요약 -->
        <div class="flex-1 min-w-0 space-y-1.5 w-full">
          <div class="flex flex-wrap items-center gap-1.5">
            ${srcBadge}
            <span class="px-1.5 py-0.5 rounded text-[10px] font-bold border ${lc.chip}">${_qbaEsc(q.level || '중')}</span>
            <span class="px-1.5 py-0.5 rounded text-[10px] font-bold bg-slate-100 text-slate-600">${_qbaEsc(q.type || '객관식')}</span>
            ${q.course ? `<span class="text-[11px] font-bold text-[#1A365D]">${_qbaEsc(q.course)}</span>` : ''}
            ${q.publisher ? `<span class="px-1.5 py-0.5 rounded text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-200">${_qbaEsc(q.publisher)}</span>` : ''}
            ${q.unit ? `<span class="text-[11px] text-slate-500">· ${_qbaEsc(q.unit)}</span>` : ''}
            ${q.sub_unit ? `<span class="text-[11px] text-teal-700 font-semibold">· ${_qbaEsc(q.sub_unit)}</span>` : ''}
            ${!isUuid ? `<span class="px-1.5 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-800">체험 내장</span>` : ''}
          </div>
          <div class="text-sm font-bold text-slate-900 line-clamp-2 leading-snug">${_qbaEsc(q.stem)}</div>
          <div class="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-500">
            <span>정답: <strong class="text-rose-600 font-extrabold">${_qbaEsc(String(q.answer || '').slice(0, 40))}</strong></span>
            ${q.school_name ? `<span>출처: ${_qbaEsc(q.school_name)}${q.exam_year ? ` (${_qbaEsc(q.exam_year)})` : ''}</span>` : ''}
            ${q.image_url ? `<span class="text-teal-700 font-semibold">🖼️ 그림 포함</span>` : ''}
            <span class="font-mono text-[10px] text-slate-400">ID: ${_qbaEsc(String(q.id).slice(0, 13))}</span>
          </div>
        </div>

        <!-- 관리 버튼 -->
        <div class="flex flex-row md:flex-col items-stretch gap-1.5 w-full md:w-32 shrink-0">
          <button type="button" onclick="openQBankQuestionEditor('${_qbaEsc(q.id)}', { source: 'admin' })"
                  class="flex-1 px-3 py-2 rounded-xl bg-[#1A365D] hover:bg-[#0f2544] text-white text-xs font-extrabold transition text-center whitespace-nowrap">
            ✏️ 바로 수정
          </button>
          ${twinsCount > 0 ? `
            <button type="button" onclick="qbaShowFamily('${_qbaEsc(rootId)}')"
                    class="flex-1 px-3 py-1.5 rounded-xl bg-violet-50 hover:bg-violet-100 text-violet-700 border border-violet-200 text-[11px] font-bold transition text-center whitespace-nowrap">
              🔗 쌍둥이 (${twinsCount})
            </button>` : ''}
          ${isUuid ? `
            <button type="button" onclick="qbaDeleteQuestion('${_qbaEsc(q.id)}')"
                    class="px-3 py-1.5 rounded-xl bg-white hover:bg-rose-50 text-rose-500 border border-slate-200 hover:border-rose-200 text-[11px] font-bold transition text-center whitespace-nowrap">
              🗑️ 삭제
            </button>` : ''}
        </div>
      </div>`;
  }).join('') : `
    <div class="bg-white rounded-2xl border-2 border-dashed border-slate-200 p-12 text-center space-y-2">
      <div class="text-3xl">🔍</div>
      <div class="text-sm font-black text-slate-700">${qbAdminState.loading ? '문항 데이터를 불러오는 중입니다...' : '조건에 맞는 문항이 없습니다.'}</div>
      <div class="text-xs text-slate-400">검색어 또는 필터 조건을 완화해 보세요.</div>
    </div>`;

  // 현재 필터 결과 ID 목록을 nav용으로 캐시
  qbAdminState._lastFilteredIds = filtered.map(q => q.id);

  return `
    <div class="space-y-4">
      <!-- 상단 과목 선택 & 액션 -->
      <div class="bg-white rounded-2xl border border-slate-200 p-4 shadow-2xs flex flex-wrap items-center justify-between gap-3">
        <div class="flex flex-wrap items-center gap-1.5">
          ${subjects.map(s => `
            <button type="button" onclick="qbaSetSubject('${s}')"
                    class="px-3.5 py-1.5 rounded-full text-xs font-extrabold border transition ${
                      qbAdminState.subject === s
                        ? 'bg-[#1A365D] text-white border-[#1A365D]'
                        : 'bg-white text-slate-600 border-slate-200 hover:border-[#00B0E1]'
                    }">${s}</button>`).join('')}
        </div>
        <div class="flex items-center gap-2">
          <button type="button" onclick="qbaEnsureLoaded(true)" class="px-3 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-bold text-slate-600 whitespace-nowrap" title="DB에서 다시 불러오기">
            🔄 새로고침
          </button>
          <button type="button" onclick="openQBankQuestionEditor(null, { source: 'admin', mode: 'create' })"
                  class="px-4 py-2 rounded-xl bg-[#00B0E1] hover:bg-[#0095C2] text-white text-xs font-black shadow-xs whitespace-nowrap">
            + 새 문항 등록
          </button>
        </div>
      </div>

      ${isBuiltinOnly ? `
        <div class="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-800">
          현재 <b>${_qbaEsc(qbAdminState.subject)}</b> 과목은 DB에 등록된 문항이 없어 <b>체험용 내장 문항</b>이 표시됩니다. [+ 새 문항 등록]으로 DB에 문항을 추가할 수 있습니다.
        </div>` : ''}

      <!-- 필터 바 -->
      <div id="qbaFilterCard" class="bg-white rounded-2xl border border-slate-200 p-4 shadow-2xs space-y-3">
        <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
          <select onchange="qbaSetFilter('course', this.value)" class="px-2.5 py-2 rounded-xl border border-slate-200 text-xs font-bold bg-white">
            <option value="전체">과정: 전체</option>
            ${tax.courses.map(c => `<option value="${_qbaEsc(c)}" ${qbAdminState.course === c ? 'selected' : ''}>${_qbaEsc(c)}</option>`).join('')}
          </select>
          <select onchange="qbaSetFilter('unit', this.value)" class="px-2.5 py-2 rounded-xl border border-slate-200 text-xs font-bold bg-white">
            <option value="전체">대단원: 전체</option>
            ${tax.units.map(u => `<option value="${_qbaEsc(u)}" ${qbAdminState.unit === u ? 'selected' : ''}>${_qbaEsc(u)}</option>`).join('')}
          </select>
          <select onchange="qbaSetFilter('subUnit', this.value)" class="px-2.5 py-2 rounded-xl border border-slate-200 text-xs font-bold bg-white">
            <option value="전체">소단원: 전체</option>
            ${tax.subs.map(s => `<option value="${_qbaEsc(s)}" ${qbAdminState.subUnit === s ? 'selected' : ''}>${_qbaEsc(s)}</option>`).join('')}
          </select>
          <select onchange="qbaSetFilter('sourceType', this.value)" class="px-2.5 py-2 rounded-xl border border-slate-200 text-xs font-bold bg-white">
            <option value="전체">출처: 전체</option>
            ${QBA_SOURCE_TYPES.map(t => `<option value="${t}" ${qbAdminState.sourceType === t ? 'selected' : ''}>${t}</option>`).join('')}
          </select>
          <select onchange="qbaSetFilter('level', this.value)" class="px-2.5 py-2 rounded-xl border border-slate-200 text-xs font-bold bg-white">
            <option value="전체">난이도: 전체</option>
            ${(typeof QB_LEVELS !== 'undefined' ? QB_LEVELS : ['하', '중', '중상', '상']).map(l => `<option value="${l}" ${qbAdminState.level === l ? 'selected' : ''}>${l}</option>`).join('')}
          </select>
          <select onchange="qbaSetFilter('type', this.value)" class="px-2.5 py-2 rounded-xl border border-slate-200 text-xs font-bold bg-white">
            <option value="전체">유형: 전체</option>
            <option value="객관식" ${qbAdminState.type === '객관식' ? 'selected' : ''}>객관식</option>
            <option value="서술형" ${qbAdminState.type === '서술형' ? 'selected' : ''}>서술형</option>
          </select>
        </div>
        ${publishersList.length ? `
          <div class="flex flex-wrap items-center gap-1.5">
            <span class="text-[11px] font-extrabold text-slate-500 mr-1">출판사:</span>
            ${['전체', ...publishersList].map(p => `<button type="button" onclick="qbaSetFilter('publisher', ${_qbaEsc(JSON.stringify(p))})" class="px-2.5 py-1 rounded-full text-[11px] font-bold border transition ${qbAdminState.publisher === p ? 'bg-[#00B0E1] text-white border-[#00B0E1]' : 'bg-white text-slate-600 border-slate-200 hover:border-[#00B0E1]'}">${_qbaEsc(p)}</button>`).join('')}
          </div>` : ''}

        <div class="flex flex-wrap items-center gap-2">
          <div class="flex items-center gap-1 bg-slate-100 p-1 rounded-xl shrink-0">
            ${[
              { id: '전체', label: '전체' },
              { id: 'yes', label: '🖼️ 그림 있음' },
              { id: 'no', label: '그림 없음' }
            ].map(o => `<button type="button" onclick="qbaSetFilter('hasImage', '${o.id}')" class="px-2.5 py-1 rounded-lg text-[11px] font-extrabold transition ${qbAdminState.hasImage === o.id ? 'bg-white text-[#1A365D] shadow-2xs' : 'text-slate-500 hover:text-slate-800'}">${o.label}</button>`).join('')}
          </div>
          <input id="qbaSearchInput" type="text" value="${_qbaEsc(qbAdminState.search)}"
                 oninput="qbaOnSearchInput(this.value)"
                 placeholder="발문 · 지문 · 선지 · 해설 · 학교명 · ID 실시간 검색..."
                 class="flex-1 min-w-[200px] px-3.5 py-2 rounded-xl border border-slate-200 focus:border-[#00B0E1] focus:outline-none text-xs">
          <button type="button" onclick="qbaResetFilters()" class="px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-500 hover:bg-slate-50 whitespace-nowrap">초기화</button>
        </div>

        <div class="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 pt-1 border-t border-slate-100">
          <span>전체 <b>${all.length.toLocaleString()}</b>문항 중 <strong class="text-[#0095C2]">${total.toLocaleString()}</strong>문항 표시 (${pageItems.length ? `${startIdx + 1}~${startIdx + pageItems.length}` : '0'})</span>
          <span class="text-[11px] text-slate-400">💡 그림 썸네일을 클릭하면 바로 그림 편집기가 열립니다.</span>
        </div>
      </div>

      ${qbAdminState.familyRootId ? `
        <div class="p-3 rounded-xl bg-violet-50 border border-violet-200 flex flex-wrap items-center justify-between gap-2 text-xs text-violet-900">
          <span>🔗 <b>쌍둥이 세트 모아보기 중</b> (총 ${total}문항 · 원본 ID: <code class="font-mono">${_qbaEsc(qbAdminState.familyRootId)}</code>)</span>
          <button type="button" onclick="qbaClearFamily()" class="px-3 py-1 rounded-lg bg-white border border-violet-200 text-violet-700 font-extrabold hover:bg-violet-100">전체 보기로 돌아가기</button>
        </div>` : ''}

      <div id="qbaListContainer" class="space-y-2.5" data-nav-count="${navIdsJson.length ? filtered.length : 0}">
        ${cardsHtml}
      </div>

      ${_qbaRenderPagination(total, qbAdminState.page, qbAdminState.pageSize)}
    </div>`;
}

// ==========================================
// 2. 실시간 좌우 분할 문항 편집 모달
// ==========================================
function _qbaCreateEmptyDraft() {
  const subj = qbAdminState.subject || '과학';
  const tax = _qbaGetTaxonomyOptions(subj, qbAdminState.course, qbAdminState.unit, qbAdminState.subUnit);
  return {
    id: null,
    subject: subj,
    grade: '고1',
    course: qbAdminState.course !== '전체' ? qbAdminState.course : (tax.courses[0] || ''),
    publisher: qbAdminState.publisher !== '전체' ? qbAdminState.publisher : '',
    unit: qbAdminState.unit !== '전체' ? qbAdminState.unit : (tax.units[0] || ''),
    sub_unit: qbAdminState.subUnit !== '전체' ? qbAdminState.subUnit : '',
    level: '중',
    type: '객관식',
    source_type: '학교기출',
    school_name: '',
    exam_year: new Date().getFullYear(),
    semester: '',
    parent_question_id: null,
    twin_index: 0,
    passage: '',
    stem: '',
    choices: ['', '', '', '', ''],
    answer: '①',
    explanation: '',
    avoid_tip: '',
    image_url: '',
    concept_tag: '',
    concept_card: null
  };
}

function _qbaNormalizeToDraft(src) {
  const rawChoices = Array.isArray(src.choices) ? src.choices : [];
  const choices = [0, 1, 2, 3, 4].map(i => _qbaStripCircledPrefix(rawChoices[i] || ''));
  let cc = src.concept_card || null;
  if (typeof cc === 'string') {
    try { cc = JSON.parse(cc); } catch (_) { cc = null; }
  }
  return {
    id: src.id || null,
    subject: src.subject || qbAdminState.subject || '과학',
    grade: src.grade || '고1',
    course: src.course || '',
    publisher: src.publisher || '',
    unit: src.unit || '',
    sub_unit: src.sub_unit || '',
    level: src.level || '중',
    type: src.type || '객관식',
    source_type: src.source_type || (Number(src.twin_index) > 0 ? '쌍둥이변형' : '학교기출'),
    school_name: src.school_name || '',
    exam_year: src.exam_year || '',
    semester: src.semester || '',
    parent_question_id: src.parent_question_id || null,
    twin_index: Number(src.twin_index) || 0,
    passage: src.passage || '',
    stem: src.stem || '',
    choices,
    answer: src.answer || '',
    explanation: src.explanation || '',
    avoid_tip: src.avoid_tip || src.avoidTip || '',
    image_url: src.image_url || '',
    concept_tag: src.concept_tag || '',
    concept_card: cc ? JSON.parse(JSON.stringify(cc)) : null
  };
}

function openQBankQuestionEditor(questionOrId, opts = {}) {
  if (!_qbaIsAdmin()) {
    _qbaToast('관리자 로그인이 필요합니다.', 'error');
    return;
  }
  _qbaRevokePendingPreview();

  const isCreate = opts.mode === 'create' || (!questionOrId && opts.mode !== 'edit');
  let target = null;
  if (!isCreate) {
    target = (typeof questionOrId === 'string') ? _qbaFindQuestionById(questionOrId) : questionOrId;
    if (!target) {
      _qbaToast('편집할 문항 정보를 찾을 수 없습니다.', 'error');
      return;
    }
  }

  qbAdminState.mode = isCreate ? 'create' : 'edit';
  qbAdminState.sourceContext = opts.source || 'admin';
  qbAdminState.draft = isCreate ? _qbaCreateEmptyDraft() : _qbaNormalizeToDraft(target);
  qbAdminState.origSnapshot = _qbaMakeSnapshot(qbAdminState.draft);
  qbAdminState.dirty = false;
  qbAdminState.saving = false;
  qbAdminState.pendingImageFile = null;
  qbAdminState.removeImage = false;
  qbAdminState.syncTwinsImage = false;
  qbAdminState.showPassage = !!(qbAdminState.draft.passage && qbAdminState.draft.passage.trim());
  qbAdminState.showConceptEditor = !!(qbAdminState.draft.concept_card && qbAdminState.draft.concept_card.title);
  qbAdminState.lastFocusedInputId = 'qba_stem';
  qbAdminState.imgDims = null;
  qbAdminState.siblingTwinIds = (!isCreate && target) ? _qbaGetSiblingTwins(target).map(r => r.id) : [];

  if (qbAdminState.sourceContext === 'admin' && Array.isArray(qbAdminState._lastFilteredIds) && !isCreate) {
    qbAdminState.navListIds = [...qbAdminState._lastFilteredIds];
    qbAdminState.navIndex = qbAdminState.navListIds.indexOf(target.id);
  } else {
    qbAdminState.navListIds = [];
    qbAdminState.navIndex = -1;
  }

  qbAdminState.modalOpen = true;
  qbAdminState.imgEditor.open = false;
  _qbaMountModal();

  if (opts.openImageEditor && qbAdminState.draft.image_url) {
    setTimeout(() => qbaOpenImageEditor(), 60);
  }
}

function closeQBankQuestionEditor(force = false) {
  if (!force && qbAdminState.imgEditor.open) {
    if (!confirm('그림 편집 내용을 닫을까요? [편집 그림 적용]을 누르지 않은 변경 사항은 사라집니다.')) return;
    qbAdminState.imgEditor.open = false;
    _qbaRenderImageEditorOverlay();
    return;
  }
  if (!force && qbAdminState.dirty) {
    if (!confirm('저장하지 않은 수정 내용이 있습니다. 닫을까요?')) return;
  }
  _qbaRevokePendingPreview();
  qbAdminState.modalOpen = false;
  qbAdminState.imgEditor.open = false;
  qbAdminState.pendingImageFile = null;
  qbAdminState.removeImage = false;
  qbAdminState.dirty = false;
  document.getElementById('qbAdminEditorModal')?.remove();
  if (!document.getElementById('qbLectureOverlay')) {
    document.body.style.overflow = '';
  }
}

function _qbaCheckDirty() {
  const changed = (_qbaMakeSnapshot(qbAdminState.draft) !== qbAdminState.origSnapshot)
    || !!qbAdminState.pendingImageFile
    || qbAdminState.removeImage;
  qbAdminState.dirty = changed;
  const badge = document.getElementById('qbaDirtyBadge');
  if (badge) badge.classList.toggle('hidden', !changed);
}

function _qbaMountModal() {
  let modal = document.getElementById('qbAdminEditorModal');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'qbAdminEditorModal';
    modal.className = 'fixed inset-0 z-[120] bg-slate-900/75 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4';
    const host = document.fullscreenElement || document.body;
    host.appendChild(modal);
  }
  document.body.style.overflow = 'hidden';
  _qbaRenderModalContent();
}

function _qbaRenderPreviewInner() {
  const d = qbAdminState.draft;
  if (!d) return '';
  const isChalk = qbAdminState.previewChalk;
  const imgUrl = _qbaCurrentPreviewImageUrl();
  const ansCircles = _qbaParseAnswerCircles(d.answer);
  const fmt = (txt) => (typeof qbFormatRichBlockHtml === 'function')
    ? qbFormatRichBlockHtml(txt, { chalk: isChalk, tableFontSize: '0.88em' })
    : _qbaEsc(txt).replace(/\n/g, '<br>');

  const choicesHtml = d.type === '서술형'
    ? `<div class="mt-3 p-3 rounded-xl border border-dashed ${isChalk ? 'border-slate-600 text-slate-400' : 'border-slate-300 text-slate-400'} text-xs">[서술형 답안 작성란]</div>`
    : `<div class="mt-4 space-y-2">
        ${QBA_CIRCLED.map((c, idx) => {
          const body = (d.choices && d.choices[idx]) || '';
          if (!body.trim()) return '';
          const isAns = ansCircles.includes(c);
          return `<div class="flex items-start gap-2 px-3 py-2 rounded-xl border text-sm leading-relaxed ${
            isAns
              ? (isChalk ? 'bg-sky-900/40 border-sky-400 text-sky-100 font-bold' : 'bg-blue-50 border-blue-400 text-[#1A365D] font-bold')
              : (isChalk ? 'border-slate-700 text-slate-100' : 'border-slate-200 text-slate-800')
          }">
            <span class="shrink-0 font-black ${isAns ? (isChalk ? 'text-sky-300' : 'text-blue-700') : ''}">${c}</span>
            <span class="flex-1">${_qbaEsc(body)}</span>
            ${isAns ? `<span class="text-[10px] px-1.5 py-0.5 rounded bg-rose-500 text-white font-black shrink-0">정답</span>` : ''}
          </div>`;
        }).join('')}
      </div>`;

  return `
    <div class="rounded-2xl border p-5 sm:p-6 transition ${isChalk ? 'bg-[#0b1120] border-slate-700 text-slate-100' : 'bg-white border-slate-200 text-slate-900 shadow-sm'}">
      <div class="flex flex-wrap items-center gap-1.5 pb-3 mb-4 border-b ${isChalk ? 'border-slate-700' : 'border-slate-200'}">
        <span class="px-2 py-0.5 rounded-full text-[11px] font-extrabold ${isChalk ? 'bg-sky-500/20 text-sky-300' : 'bg-[#1A365D] text-white'}">${_qbaEsc(d.course || d.subject)}</span>
        ${d.unit ? `<span class="px-2 py-0.5 rounded-full text-[11px] font-bold ${isChalk ? 'bg-slate-800 text-slate-300' : 'bg-slate-100 text-slate-600'}">${_qbaEsc(d.unit)}</span>` : ''}
        <span class="px-2 py-0.5 rounded-full text-[11px] font-bold ${isChalk ? 'bg-amber-500/20 text-amber-300' : 'bg-amber-50 text-amber-700'}">${_qbaEsc(d.level)}</span>
        <span class="px-2 py-0.5 rounded-full text-[11px] font-bold ${isChalk ? 'bg-teal-500/20 text-teal-300' : 'bg-teal-50 text-teal-700'}">${_qbaEsc(d.type)}</span>
      </div>

      ${d.passage && d.passage.trim() ? `
        <div class="mb-4 p-4 rounded-xl border text-xs sm:text-sm leading-relaxed ${isChalk ? 'bg-slate-900/70 border-slate-700 text-slate-200' : 'bg-slate-50 border-slate-200 text-slate-800'}">
          ${fmt(d.passage)}
        </div>` : ''}

      <div class="text-sm sm:text-[15px] font-bold leading-relaxed ${isChalk ? 'text-white' : 'text-slate-900'}">
        ${d.stem ? fmt(d.stem) : '<span class="text-slate-400 italic">발문을 입력하면 이곳에 실시간으로 표시됩니다.</span>'}
      </div>

      ${imgUrl ? `
        <div class="my-4 flex justify-center">
          <img src="${_qbaEsc(imgUrl)}" alt="미리보기 그림" style="${isChalk ? 'filter:invert(0.92) hue-rotate(180deg);' : ''}" class="max-w-full max-h-64 object-contain rounded-xl ${isChalk ? 'border border-slate-700' : 'bg-white border border-slate-100 p-1'}">
        </div>` : ''}

      ${choicesHtml}

      <div class="mt-5 pt-4 border-t space-y-2.5 ${isChalk ? 'border-slate-700' : 'border-slate-200'}">
        <div class="rounded-xl p-3 border ${isChalk ? 'bg-emerald-950/40 border-emerald-700/60' : 'bg-emerald-50 border-emerald-200'}">
          <div class="text-[11px] font-black ${isChalk ? 'text-emerald-300' : 'text-emerald-800'} mb-1">정답</div>
          <div class="text-sm font-extrabold ${isChalk ? 'text-emerald-100' : 'text-emerald-950'}">${_qbaEsc(d.answer || '(미입력)')}</div>
        </div>
        <div class="rounded-xl p-3 border ${isChalk ? 'bg-slate-900/70 border-slate-700' : 'bg-sky-50 border-sky-200'}">
          <div class="text-[11px] font-black ${isChalk ? 'text-sky-300' : 'text-sky-800'} mb-1">해설</div>
          <div class="text-xs leading-relaxed ${isChalk ? 'text-slate-200' : 'text-slate-800'}">${fmt(d.explanation || '')}</div>
        </div>
        ${d.avoid_tip ? `
          <div class="rounded-xl p-3 border ${isChalk ? 'bg-amber-950/40 border-amber-700/60' : 'bg-amber-50 border-amber-200'}">
            <div class="text-[11px] font-black ${isChalk ? 'text-amber-300' : 'text-amber-800'} mb-1">⚠️ 오답 피하기</div>
            <div class="text-xs leading-relaxed ${isChalk ? 'text-amber-100' : 'text-amber-950'}">${fmt(d.avoid_tip)}</div>
          </div>` : ''}
      </div>
    </div>`;
}

function qbaUpdateLivePreview() {
  const pane = document.getElementById('qbaLivePreviewInner');
  if (pane) pane.innerHTML = _qbaRenderPreviewInner();
  _qbaCheckDirty();
}

function _qbaRenderImageBoxHtml() {
  const imgUrl = _qbaCurrentPreviewImageUrl();
  const isNewFile = !!qbAdminState.pendingImageFile;
  const dimsText = qbAdminState.imgDims ? `${qbAdminState.imgDims.w} × ${qbAdminState.imgDims.h} px` : '';
  return `
    <div id="qbaImgDropzone" data-qba-img-dropzone="1" tabindex="0"
         class="rounded-2xl border-2 border-dashed ${isNewFile ? 'border-teal-500 bg-teal-50/40' : 'border-slate-300 bg-slate-50'} hover:border-[#00B0E1] focus:border-[#00B0E1] focus:bg-[#EEFBFE]/40 outline-none p-3.5 transition space-y-3">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <div class="flex items-center gap-2">
          <span class="text-xs font-black text-[#1A365D]">🖼️ 문항 그림</span>
          ${isNewFile ? `<span class="px-2 py-0.5 rounded-full bg-teal-600 text-white text-[10px] font-extrabold">새 그림 적용 대기중</span>` : ''}
          ${qbAdminState.removeImage ? `<span class="px-2 py-0.5 rounded-full bg-rose-500 text-white text-[10px] font-extrabold">저장 시 삭제</span>` : ''}
          ${dimsText ? `<span class="text-[10px] font-mono text-slate-500">${dimsText}</span>` : ''}
        </div>
        <div class="flex flex-wrap items-center gap-1.5">
          <input id="qbaImgFileInput" type="file" accept="image/*" class="hidden" onchange="qbaOnPickImageFile(this)">
          <button type="button" onclick="document.getElementById('qbaImgFileInput').click()" class="px-2.5 py-1 rounded-lg bg-white border border-slate-200 hover:border-[#00B0E1] text-[11px] font-bold text-slate-700">📁 파일 교체</button>
          ${imgUrl ? `
            <button type="button" onclick="qbaOpenImageEditor()" class="px-2.5 py-1 rounded-lg bg-[#1A365D] hover:bg-[#0f2544] text-white text-[11px] font-extrabold">🎨 그림 직접 수정</button>
            <button type="button" onclick="qbaMarkRemoveImage()" class="px-2.5 py-1 rounded-lg bg-white border border-rose-200 text-rose-500 hover:bg-rose-50 text-[11px] font-bold">🗑️ 삭제</button>` : ''}
          ${(isNewFile || qbAdminState.removeImage) && qbAdminState.draft.image_url ? `
            <button type="button" onclick="qbaRestoreOriginalImage()" class="px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-slate-600 hover:bg-slate-100 text-[11px] font-bold">↩️ 원래 그림으로</button>` : ''}
        </div>
      </div>

      ${imgUrl ? `
        <div class="flex justify-center bg-white rounded-xl border border-slate-200 p-2 min-h-[120px] items-center">
          <img id="qbaCurrentImgEl" src="${_qbaEsc(imgUrl)}" alt="문항 그림"
               onload="qbAdminState.imgDims={w:this.naturalWidth,h:this.naturalHeight};_qbaUpdateDimsLabel()"
               class="max-h-52 max-w-full object-contain rounded">
        </div>` : `
        <div class="py-6 text-center text-xs text-slate-500 space-y-1 cursor-pointer" onclick="document.getElementById('qbaImgFileInput').click()">
          <div class="font-bold text-slate-700">이곳을 클릭 후 <span class="text-[#0095C2]">Ctrl + V</span> 로 캡처 이미지를 붙여넣거나</div>
          <div class="text-[11px] text-slate-400">이미지 파일을 끌어다 놓거나 [파일 교체] 버튼을 눌러 추가하세요.</div>
        </div>`}

      ${imgUrl && qbAdminState.draft.image_url === imgUrl ? `<div class="text-[10px] text-slate-400 text-center">💡 그림을 캡처해서 <b>Ctrl+V</b> 하거나 끌어다 놓으면 즉시 교체됩니다.</div>` : ''}

      ${qbAdminState.siblingTwinIds.length > 0 && (isNewFile || qbAdminState.removeImage) ? `
        <label class="flex items-center gap-2 p-2.5 rounded-xl bg-violet-50 border border-violet-200 text-xs font-bold text-violet-900 cursor-pointer">
          <input type="checkbox" ${qbAdminState.syncTwinsImage ? 'checked' : ''} onchange="qbAdminState.syncTwinsImage=this.checked" class="w-4 h-4 accent-violet-600">
          <span>👯 같은 세트의 쌍둥이/원본 문항(${qbAdminState.siblingTwinIds.length}개)에도 이 그림 변경을 함께 적용</span>
        </label>` : ''}
    </div>`;
}

function _qbaUpdateDimsLabel() {
  const box = document.getElementById('qbaImgSectionWrap');
  if (!box || !qbAdminState.imgDims) return;
  const span = box.querySelector('.font-mono');
  if (span) span.textContent = `${qbAdminState.imgDims.w} × ${qbAdminState.imgDims.h} px`;
}

function _qbaRefreshImageBoxAndPreview() {
  const wrap = document.getElementById('qbaImgSectionWrap');
  if (wrap) wrap.innerHTML = _qbaRenderImageBoxHtml();
  qbaUpdateLivePreview();
}

function _qbaRenderModalContent() {
  const modal = document.getElementById('qbAdminEditorModal');
  const d = qbAdminState.draft;
  if (!modal || !d) return;

  const isCreate = qbAdminState.mode === 'create';
  const isUuid = !isCreate && _qbaUuidOk(d.id);
  const tax = _qbaGetTaxonomyOptions(d.subject, d.course, d.unit, d.sub_unit);
  const subjects = (typeof QB_SUBJECTS !== 'undefined' && Array.isArray(QB_SUBJECTS))
    ? QB_SUBJECTS.map(s => s.id)
    : ['국어', '영어', '수학', '과학', '사회', '한국사'];
  const levels = (typeof QB_LEVELS !== 'undefined' ? QB_LEVELS : ['하', '중', '중상', '상']);
  const ansCircles = _qbaParseAnswerCircles(d.answer);
  const hasNav = qbAdminState.navListIds.length > 1 && qbAdminState.navIndex >= 0;
  const cc = d.concept_card || {};
  const svgKeys = (typeof CONCEPT_INFOGRAPHICS !== 'undefined' && CONCEPT_INFOGRAPHICS) ? Object.keys(CONCEPT_INFOGRAPHICS) : [];
  const inputCls = 'w-full px-3 py-2 rounded-xl border border-slate-200 focus:border-[#00B0E1] focus:outline-none text-xs bg-white';

  modal.innerHTML = `
    <div class="bg-white rounded-2xl shadow-2xl w-full max-w-[1440px] h-[94vh] flex flex-col overflow-hidden relative">
      <!-- 상단 고정 헤더 -->
      <div class="px-4 sm:px-5 py-3 bg-[#1A365D] text-white flex flex-wrap items-center justify-between gap-2 shrink-0">
        <div class="flex flex-wrap items-center gap-2 min-w-0">
          <span class="px-2.5 py-0.5 rounded-full text-[11px] font-black ${isCreate ? 'bg-[#00B0E1]' : 'bg-teal-500'}">${isCreate ? '새 문항 등록' : '문항 수정'}</span>
          ${d.id ? `<button type="button" onclick="navigator.clipboard?.writeText('${_qbaEsc(d.id)}');_qbaToast('문항 ID를 복사했습니다.','info')" class="font-mono text-[11px] text-slate-300 hover:text-white truncate max-w-[170px]" title="클릭해서 ID 복사">${_qbaEsc(d.id)}</button>` : ''}
          <span id="qbaDirtyBadge" class="${qbAdminState.dirty ? '' : 'hidden '}px-2 py-0.5 rounded-full bg-amber-400 text-slate-950 text-[10px] font-black">수정됨</span>
          ${!isCreate && !isUuid ? `<span class="px-2 py-0.5 rounded-full bg-rose-500 text-white text-[10px] font-black">체험 문항(신규 저장됨)</span>` : ''}
        </div>
        <div class="flex flex-wrap items-center gap-1.5">
          ${hasNav ? `
            <button type="button" onclick="qbaNavigateAdjacent(-1)" ${qbAdminState.navIndex <= 0 ? 'disabled' : ''} class="px-2.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 disabled:opacity-35 text-xs font-bold">◀ 이전</button>
            <span class="text-[11px] text-slate-300 font-semibold">${qbAdminState.navIndex + 1}/${qbAdminState.navListIds.length}</span>
            <button type="button" onclick="qbaNavigateAdjacent(1)" ${qbAdminState.navIndex >= qbAdminState.navListIds.length - 1 ? 'disabled' : ''} class="px-2.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 disabled:opacity-35 text-xs font-bold">다음 ▶</button>` : ''}
          <span class="hidden xl:inline text-[10px] text-slate-300 mx-1">Ctrl+S 저장 · Esc 닫기</span>
          <button type="button" id="qbaSaveBtn" onclick="qbaSaveQuestion(false)" ${qbAdminState.saving ? 'disabled' : ''} class="px-4 py-1.5 rounded-xl bg-[#00B0E1] hover:bg-[#0095C2] disabled:opacity-60 text-white text-xs font-black shadow-sm">
            ${qbAdminState.saving ? '저장 중...' : '💾 저장'}
          </button>
          ${hasNav && qbAdminState.navIndex < qbAdminState.navListIds.length - 1 ? `
            <button type="button" onclick="qbaSaveQuestion(true)" ${qbAdminState.saving ? 'disabled' : ''} class="px-3.5 py-1.5 rounded-xl bg-teal-500 hover:bg-teal-600 disabled:opacity-60 text-white text-xs font-black">
              저장 후 다음 ▶
            </button>` : ''}
          <button type="button" onclick="closeQBankQuestionEditor()" class="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold">닫기</button>
        </div>
      </div>

      <!-- 좌우 분할 바디 -->
      <div class="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-12 overflow-hidden">
        <!-- 좌측: 편집 폼 -->
        <div class="lg:col-span-7 overflow-y-auto p-4 sm:p-5 space-y-4 bg-white qba-scroll">
          <!-- 분류 메타 -->
          <div class="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-2.5">
            <div class="grid grid-cols-2 sm:grid-cols-5 gap-2">
              <select onchange="qbaDraftMeta('subject', this.value, true)" class="${inputCls} font-bold">
                ${subjects.map(s => `<option value="${s}" ${d.subject === s ? 'selected' : ''}>${s}</option>`).join('')}
              </select>
              <select onchange="qbaDraftMeta('grade', this.value)" class="${inputCls} font-bold">
                ${['고1', '고2', '고3', '중1', '중2', '중3', '중등'].map(g => `<option value="${g}" ${d.grade === g ? 'selected' : ''}>${g}</option>`).join('')}
              </select>
              <select onchange="qbaDraftMeta('course', this.value, true)" class="${inputCls} font-bold">
                <option value="">과정 선택</option>
                ${tax.courses.map(c => `<option value="${_qbaEsc(c)}" ${d.course === c ? 'selected' : ''}>${_qbaEsc(c)}</option>`).join('')}
              </select>
              <select onchange="qbaDraftMeta('unit', this.value, true)" class="${inputCls}">
                <option value="">대단원 선택</option>
                ${tax.units.map(u => `<option value="${_qbaEsc(u)}" ${d.unit === u ? 'selected' : ''}>${_qbaEsc(u)}</option>`).join('')}
              </select>
              <select onchange="qbaDraftMeta('sub_unit', this.value)" class="${inputCls}">
                <option value="">소단원 선택</option>
                ${tax.subs.map(s => `<option value="${_qbaEsc(s)}" ${d.sub_unit === s ? 'selected' : ''}>${_qbaEsc(s)}</option>`).join('')}
              </select>
            </div>
            <div class="flex flex-wrap items-center gap-2">
              <div class="flex items-center gap-1">
                ${levels.map(l => `<button type="button" onclick="qbaDraftMeta('level', '${l}', true)" class="px-2.5 py-1 rounded-lg text-[11px] font-extrabold border transition ${d.level === l ? 'bg-[#00B0E1] text-white border-[#00B0E1]' : 'bg-white text-slate-600 border-slate-200'}">${l}</button>`).join('')}
              </div>
              <div class="flex items-center gap-1">
                ${['객관식', '서술형'].map(t => `<button type="button" onclick="qbaDraftMeta('type', '${t}', true)" class="px-2.5 py-1 rounded-lg text-[11px] font-extrabold border transition ${d.type === t ? 'bg-[#1A365D] text-white border-[#1A365D]' : 'bg-white text-slate-600 border-slate-200'}">${t}</button>`).join('')}
              </div>
              <select onchange="qbaDraftMeta('source_type', this.value)" class="px-2 py-1 rounded-lg border border-slate-200 text-[11px] font-bold bg-white">
                ${QBA_SOURCE_TYPES.map(t => `<option value="${t}" ${d.source_type === t ? 'selected' : ''}>${t}</option>`).join('')}
              </select>
              <input type="text" value="${_qbaEsc(d.publisher || '')}" oninput="qbAdminState.draft.publisher=this.value;_qbaCheckDirty()" placeholder="출판사" class="w-28 px-2 py-1 rounded-lg border border-slate-200 text-[11px] bg-white">
              <input type="text" value="${_qbaEsc(d.school_name)}" oninput="qbAdminState.draft.school_name=this.value;_qbaCheckDirty()" placeholder="학교명" class="w-28 px-2 py-1 rounded-lg border border-slate-200 text-[11px] bg-white">
              <input type="number" value="${_qbaEsc(d.exam_year)}" oninput="qbAdminState.draft.exam_year=this.value;_qbaCheckDirty()" placeholder="연도" class="w-20 px-2 py-1 rounded-lg border border-slate-200 text-[11px] bg-white">
              <input type="text" value="${_qbaEsc(d.semester)}" oninput="qbAdminState.draft.semester=this.value;_qbaCheckDirty()" placeholder="학기" class="w-24 px-2 py-1 rounded-lg border border-slate-200 text-[11px] bg-white">
            </div>
          </div>

          <!-- 원클릭 특수기호 · 수식 · 서식 툴바 -->
          <div class="sticky -top-4 sm:-top-5 z-20 -mx-4 sm:-mx-5 px-4 sm:px-5 bg-white/98 backdrop-blur-xs py-2 border-y border-slate-200 flex flex-wrap items-center gap-1 shadow-2xs">
            ${QBA_SYMBOL_GROUPS.map(grp => `
              <div class="flex flex-wrap items-center gap-0.5 pr-1.5 mr-1 border-r border-slate-200 last:border-r-0">
                ${grp.items.map(it => {
                  const label = typeof it === 'string' ? it.trim() : it.text;
                  const ins = typeof it === 'string' ? it : it.insert;
                  const title = typeof it === 'string' ? `${it.trim()} 삽입` : it.title;
                  return `<button type="button" onmousedown="event.preventDefault()" onclick="qbaInsertSymbol(${_qbaEsc(JSON.stringify(ins))})" title="${_qbaEsc(title)}"
                          class="px-2 py-1 rounded-md bg-slate-100 hover:bg-[#E8F9FD] hover:text-[#0095C2] text-xs font-bold text-slate-700 transition whitespace-nowrap">${_qbaEsc(label)}</button>`;
                }).join('')}
              </div>`).join('')}
          </div>

          <!-- 그림 편집 영역 -->
          <div id="qbaImgSectionWrap">${_qbaRenderImageBoxHtml()}</div>

          <!-- 지문 -->
          <div>
            ${qbAdminState.showPassage ? `
              <div class="flex items-center justify-between mb-1">
                <label class="text-xs font-black text-[#1A365D]">지문 (국어·영어 등 공통 지문)</label>
                <button type="button" onclick="qbAdminState.showPassage=false;qbAdminState.draft.passage='';_qbaRenderModalContent()" class="text-[11px] text-slate-400 hover:text-rose-500 font-bold">지문 접기/비우기</button>
              </div>
              <textarea id="qba_passage" rows="4" onfocus="qbAdminState.lastFocusedInputId=this.id"
                        oninput="qbAdminState.draft.passage=this.value;qbaUpdateLivePreview()"
                        class="${inputCls} leading-relaxed">${_qbaEsc(d.passage)}</textarea>`
            : `<button type="button" onclick="qbAdminState.showPassage=true;_qbaRenderModalContent()" class="text-xs font-bold text-[#0095C2] hover:underline">+ 지문 추가하기</button>`}
          </div>

          <!-- 발문 -->
          <div>
            <label class="block text-xs font-black text-[#1A365D] mb-1">발문 (문제 본문 · &lt;보기&gt;, | 표 | 지원) *</label>
            <textarea id="qba_stem" rows="5" onfocus="qbAdminState.lastFocusedInputId=this.id"
                      oninput="qbAdminState.draft.stem=this.value;qbaUpdateLivePreview()"
                      placeholder="문항 발문을 입력하세요. <보기> 또는 | 항목 | 값 | 표 문법은 오른쪽 미리보기에 자동으로 박스로 그려집니다."
                      class="${inputCls} text-[13px] leading-relaxed font-medium">${_qbaEsc(d.stem)}</textarea>
          </div>

          <!-- 선택지 (객관식) -->
          ${d.type !== '서술형' ? `
            <div class="space-y-2">
              <div class="flex items-center justify-between">
                <label class="text-xs font-black text-[#1A365D]">선택지 (왼쪽 번호를 클릭하면 정답 지정)</label>
                <span class="text-[10px] font-bold text-slate-400">복수 정답은 아래 정답 칸에서 ①, ③ 형식으로 입력</span>
              </div>
              ${QBA_CIRCLED.map((c, idx) => {
                const isAns = ansCircles.includes(c);
                return `
                  <div class="flex items-center gap-2">
                    <button type="button" onclick="qbaClickChoiceAnswer('${c}')"
                            class="w-8 h-8 rounded-full border-2 text-sm font-black shrink-0 transition ${
                              isAns ? 'bg-rose-500 border-rose-500 text-white shadow-xs' : 'bg-white border-slate-300 text-slate-600 hover:border-[#00B0E1]'
                            }" title="${c} 정답으로 지정">${c}</button>
                    <input id="qba_choice_${idx}" type="text" value="${_qbaEsc(d.choices[idx] || '')}"
                           onfocus="qbAdminState.lastFocusedInputId=this.id"
                           oninput="qbAdminState.draft.choices[${idx}]=this.value;qbaUpdateLivePreview()"
                           placeholder="선택지 ${idx + 1} 내용"
                           class="${inputCls} ${isAns ? 'border-rose-300 bg-rose-50/30 font-bold' : ''}">
                  </div>`;
              }).join('')}
            </div>` : ''}

          <!-- 정답 / 해설 / 오답 피하기 -->
          <div class="space-y-3">
            <div>
              <label class="block text-xs font-black text-emerald-800 mb-1">정답 *</label>
              ${d.type === '서술형'
                ? `<textarea id="qba_answer" rows="2" onfocus="qbAdminState.lastFocusedInputId=this.id" oninput="qbAdminState.draft.answer=this.value;qbaUpdateLivePreview()" class="${inputCls} border-emerald-200 font-bold" placeholder="모범 답안 입력">${_qbaEsc(d.answer)}</textarea>`
                : `<input id="qba_answer" type="text" value="${_qbaEsc(d.answer)}" onfocus="qbAdminState.lastFocusedInputId=this.id" oninput="qbAdminState.draft.answer=this.value;qbaUpdateLivePreview()" class="${inputCls} border-emerald-200 font-bold" placeholder="예: ③ 또는 ①, ③">`}
            </div>
            <div>
              <label class="block text-xs font-black text-[#1A365D] mb-1">해설</label>
              <textarea id="qba_explanation" rows="4" onfocus="qbAdminState.lastFocusedInputId=this.id"
                        oninput="qbAdminState.draft.explanation=this.value;qbaUpdateLivePreview()"
                        class="${inputCls} leading-relaxed">${_qbaEsc(d.explanation)}</textarea>
            </div>
            <div>
              <label class="block text-xs font-black text-amber-800 mb-1">⚠️ 오답 피하기</label>
              <textarea id="qba_avoid_tip" rows="2" onfocus="qbAdminState.lastFocusedInputId=this.id"
                        oninput="qbAdminState.draft.avoid_tip=this.value;qbaUpdateLivePreview()"
                        class="${inputCls} border-amber-200 bg-amber-50/30 leading-relaxed">${_qbaEsc(d.avoid_tip)}</textarea>
            </div>
          </div>

          <!-- 핵심 개념 카드 아코디언 -->
          <div class="rounded-2xl border border-slate-200 overflow-hidden">
            <button type="button" onclick="qbAdminState.showConceptEditor=!qbAdminState.showConceptEditor;_qbaRenderModalContent()"
                    class="w-full px-4 py-2.5 bg-slate-50 hover:bg-slate-100 flex items-center justify-between text-xs font-black text-[#1A365D]">
              <span>💡 핵심 개념 카드 편집 (강의모드 빨간 버튼 내용 · 선택)</span>
              <span>${qbAdminState.showConceptEditor ? '▲ 접기' : '▼ 펼치기'}</span>
            </button>
            ${qbAdminState.showConceptEditor ? `
              <div class="p-4 space-y-2.5 bg-white">
                <input type="text" value="${_qbaEsc(cc.title || '')}" oninput="qbaSetConceptField('title', this.value)" placeholder="개념 카드 제목" class="${inputCls}">
                <input type="text" value="${_qbaEsc(cc.formula || '')}" oninput="qbaSetConceptField('formula', this.value)" placeholder="핵심 공식 / 요약 식" class="${inputCls}">
                <textarea rows="3" oninput="qbaSetConceptField('keyPoints', this.value)" placeholder="핵심 원리 요약 (한 줄에 하나씩)" class="${inputCls}">${_qbaEsc(Array.isArray(cc.keyPoints) ? cc.keyPoints.join('\n') : (cc.keyPoints || ''))}</textarea>
                <input type="text" value="${_qbaEsc(cc.examTrap || '')}" oninput="qbaSetConceptField('examTrap', this.value)" placeholder="내신 함정 포인트" class="${inputCls}">
                <div class="grid grid-cols-2 gap-2">
                  <input type="text" value="${_qbaEsc(d.concept_tag || '')}" oninput="qbAdminState.draft.concept_tag=this.value;_qbaCheckDirty()" placeholder="개념 태그 (예: 비음화)" class="${inputCls}">
                  <select onchange="qbaSetConceptField('svgKey', this.value)" class="${inputCls}">
                    <option value="">기본 인포그래픽 자동</option>
                    ${svgKeys.map(k => `<option value="${k}" ${cc.svgKey === k ? 'selected' : ''}>${k}</option>`).join('')}
                  </select>
                </div>
              </div>` : ''}
          </div>
        </div>

        <!-- 우측: 실시간 학생/시험지 미리보기 -->
        <div class="lg:col-span-5 overflow-y-auto p-4 sm:p-5 bg-slate-100 border-t lg:border-t-0 lg:border-l border-slate-200 qba-scroll">
          <div class="flex items-center justify-between gap-2 mb-3">
            <span class="text-xs font-black text-[#1A365D]">👀 실시간 학생·시험지 미리보기</span>
            <div class="flex items-center gap-1 p-0.5 rounded-lg bg-white border border-slate-200">
              <button type="button" onclick="qbAdminState.previewChalk=false;_qbaRenderModalContent()" class="px-2.5 py-1 rounded-md text-[11px] font-bold ${!qbAdminState.previewChalk ? 'bg-[#1A365D] text-white' : 'text-slate-500'}">📝 시험지</button>
              <button type="button" onclick="qbAdminState.previewChalk=true;_qbaRenderModalContent()" class="px-2.5 py-1 rounded-md text-[11px] font-bold ${qbAdminState.previewChalk ? 'bg-[#0b1120] text-sky-300' : 'text-slate-500'}">🖥️ 칠판</button>
            </div>
          </div>
          <div id="qbaLivePreviewInner">${_qbaRenderPreviewInner()}</div>
        </div>
      </div>

      <!-- 캔버스 그림 편집기 오버레이 호스트 -->
      <div id="qbaImageEditorHost"></div>
    </div>`;

  if (qbAdminState.imgEditor.open) _qbaRenderImageEditorOverlay();
}

function qbaDraftMeta(key, value, rerender = false) {
  if (!qbAdminState.draft) return;
  qbAdminState.draft[key] = value;
  if (key === 'subject') {
    qbAdminState.draft.course = '';
    qbAdminState.draft.unit = '';
    qbAdminState.draft.sub_unit = '';
  } else if (key === 'course') {
    qbAdminState.draft.unit = '';
    qbAdminState.draft.sub_unit = '';
  } else if (key === 'unit') {
    qbAdminState.draft.sub_unit = '';
  }
  if (rerender) {
    _qbaRenderModalContent();
  }
  _qbaCheckDirty();
}

function qbaClickChoiceAnswer(circled) {
  if (!qbAdminState.draft) return;
  const cur = _qbaParseAnswerCircles(qbAdminState.draft.answer);
  if (cur.length === 1 && cur[0] === circled) {
    // 같은 번호 유지
  } else {
    qbAdminState.draft.answer = circled;
  }
  _qbaRenderModalContent();
  _qbaCheckDirty();
}

function qbaSetConceptField(field, val) {
  if (!qbAdminState.draft) return;
  if (!qbAdminState.draft.concept_card) qbAdminState.draft.concept_card = {};
  if (field === 'keyPoints') {
    qbAdminState.draft.concept_card.keyPoints = String(val || '').split('\n').map(s => s.trim()).filter(Boolean);
  } else {
    qbAdminState.draft.concept_card[field] = val;
  }
  _qbaCheckDirty();
}

function qbaInsertSymbol(str) {
  const id = qbAdminState.lastFocusedInputId || 'qba_stem';
  const el = document.getElementById(id) || document.getElementById('qba_stem');
  if (!el) return;
  const start = el.selectionStart != null ? el.selectionStart : el.value.length;
  const end = el.selectionEnd != null ? el.selectionEnd : el.value.length;
  el.value = el.value.slice(0, start) + str + el.value.slice(end);
  const pos = start + str.length;
  el.focus();
  try { el.setSelectionRange(pos, pos); } catch (_) {}
  el.dispatchEvent(new Event('input', { bubbles: true }));
}

function qbaSetPendingImageFile(file) {
  if (!file) return;
  if (!String(file.type || '').startsWith('image/') && !/\.(png|jpe?g|webp|gif)$/i.test(file.name || '')) {
    _qbaToast('이미지 파일(PNG, JPG, WebP)만 올릴 수 있습니다.', 'error');
    return;
  }
  _qbaRevokePendingPreview();
  const ext = (String(file.type || '').split('/')[1] || 'png').replace(/[^a-z0-9]/gi, '') || 'png';
  const named = (file.name && file.name !== 'image.png')
    ? file
    : new File([file], `qimg_${Date.now()}.${ext}`, { type: file.type || 'image/png' });
  qbAdminState.pendingImageFile = named;
  qbAdminState.pendingImagePreviewUrl = URL.createObjectURL(named);
  qbAdminState.removeImage = false;
  qbAdminState.imgDims = null;
  _qbaRefreshImageBoxAndPreview();
  _qbaToast('새 그림이 적용되었습니다. [저장] 버튼을 눌러 반영하세요.', 'success');
}

function qbaOnPickImageFile(input) {
  const f = input && input.files && input.files[0];
  if (f) qbaSetPendingImageFile(f);
  if (input) input.value = '';
}

function qbaMarkRemoveImage() {
  _qbaRevokePendingPreview();
  qbAdminState.pendingImageFile = null;
  qbAdminState.removeImage = true;
  qbAdminState.imgDims = null;
  _qbaRefreshImageBoxAndPreview();
  _qbaToast('저장 시 그림이 삭제됩니다.', 'info');
}

function qbaRestoreOriginalImage() {
  _qbaRevokePendingPreview();
  qbAdminState.pendingImageFile = null;
  qbAdminState.removeImage = false;
  qbAdminState.syncTwinsImage = false;
  qbAdminState.imgDims = null;
  _qbaRefreshImageBoxAndPreview();
  _qbaToast('원래 그림으로 되돌렸습니다.', 'info');
}

function qbaNavigateAdjacent(delta) {
  if (!qbAdminState.navListIds.length) return;
  const nextIdx = qbAdminState.navIndex + delta;
  if (nextIdx < 0 || nextIdx >= qbAdminState.navListIds.length) return;
  if (qbAdminState.dirty && !confirm('저장하지 않은 수정 내용이 있습니다. 다음 문항으로 이동할까요?')) return;
  const nextId = qbAdminState.navListIds[nextIdx];
  openQBankQuestionEditor(nextId, { source: 'admin' });
}

// ==========================================
// 3. 브라우저 내장 고해상도 캔버스 그림 편집기
// ==========================================
async function qbaOpenImageEditor() {
  const url = _qbaCurrentPreviewImageUrl();
  if (!url) {
    _qbaToast('편집할 그림이 없습니다. 먼저 그림을 붙여넣거나 선택해 주세요.', 'info');
    return;
  }
  const ed = qbAdminState.imgEditor;
  ed.open = true;
  ed.loading = true;
  ed.tool = 'crop';
  ed.undoStack = [];
  ed.cropRect = null;
  ed.dragging = false;
  ed.baseSnapshot = null;
  _qbaRenderImageEditorOverlay();

  try {
    let blob;
    if (qbAdminState.pendingImageFile) {
      blob = qbAdminState.pendingImageFile;
    } else {
      const res = await fetch(url, { mode: 'cors' });
      if (!res.ok) throw new Error(`이미지 요청 실패 (${res.status})`);
      blob = await res.blob();
    }
    const objUrl = URL.createObjectURL(blob);
    const img = new Image();
    await new Promise((resolve, reject) => {
      img.onload = resolve;
      img.onerror = () => reject(new Error('이미지를 디코딩하지 못했습니다.'));
      img.src = objUrl;
    });
    const canvas = document.getElementById('qbaEditorCanvas');
    if (!canvas) { URL.revokeObjectURL(objUrl); return; }
    canvas.width = img.naturalWidth;
    canvas.height = img.naturalHeight;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0);
    URL.revokeObjectURL(objUrl);
    ed.width = canvas.width;
    ed.height = canvas.height;
    ed.origDataUrl = canvas.toDataURL('image/png');
    ed.loading = false;
    _qbaUpdateImgEditorMeta();
  } catch (e) {
    console.error('이미지 편집기 로드 실패:', e);
    ed.loading = false;
    ed.open = false;
    _qbaRenderImageEditorOverlay();
    _qbaToast('그림을 편집기로 불러오지 못했습니다: ' + (e.message || e), 'error');
  }
}

function _qbaRenderImageEditorOverlay() {
  const host = document.getElementById('qbaImageEditorHost');
  if (!host) return;
  const ed = qbAdminState.imgEditor;
  if (!ed.open) {
    host.innerHTML = '';
    return;
  }

  const tools = [
    { id: 'crop', label: '✂️ 자르기' },
    { id: 'rectErase', label: '⬜ 사각 지우개' },
    { id: 'brushErase', label: '🧽 붓 지우개' },
    { id: 'text', label: '🔤 글자 넣기' },
    { id: 'pen', label: '✏️ 펜' },
    { id: 'arrow', label: '↗️ 화살표' },
    { id: 'line', label: '📏 직선' },
    { id: 'rect', label: '▢ 사각형' }
  ];

  host.innerHTML = `
    <div class="fixed inset-0 z-[130] bg-slate-950/90 flex flex-col">
      <!-- 상단 바 -->
      <div class="px-4 py-2.5 bg-slate-900 border-b border-slate-700 text-white flex flex-wrap items-center justify-between gap-2 shrink-0">
        <div class="flex items-center gap-2">
          <span class="font-black text-sm text-[#38bdf8]">🎨 그림 직접 편집기</span>
          <span id="qbaEdDims" class="font-mono text-[11px] text-slate-400">${ed.width ? `${ed.width} × ${ed.height} px` : '로딩 중...'}</span>
          <span id="qbaEdCropInfo" class="text-[11px] font-bold text-amber-300"></span>
        </div>
        <div class="flex flex-wrap items-center gap-1.5">
          <button type="button" onclick="qbaImgUndo()" class="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-bold">↩️ 실행 취소</button>
          <button type="button" onclick="qbaImgResetOrig()" class="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-bold">원본 복구</button>
          <button type="button" onclick="qbaApplyImageEditor()" class="px-4 py-1.5 rounded-xl bg-teal-500 hover:bg-teal-400 text-slate-950 text-xs font-black">✅ 편집 그림 적용</button>
          <button type="button" onclick="qbAdminState.imgEditor.open=false;_qbaRenderImageEditorOverlay()" class="px-3 py-1.5 rounded-xl bg-slate-700 hover:bg-slate-600 text-xs font-bold">취소</button>
        </div>
      </div>

      <!-- 도구 바 -->
      <div class="px-4 py-2 bg-slate-900/95 border-b border-slate-800 flex flex-wrap items-center gap-2 text-white shrink-0">
        <div class="flex flex-wrap items-center gap-1">
          ${tools.map(t => `<button type="button" data-qba-tool="${t.id}" onclick="qbaSetImgTool('${t.id}')" class="px-2.5 py-1.5 rounded-lg text-[11px] font-extrabold border transition ${ed.tool === t.id ? 'bg-[#00B0E1] text-white border-[#00B0E1]' : 'bg-slate-800 text-slate-200 border-slate-700 hover:bg-slate-700'}">${t.label}</button>`).join('')}
        </div>

        <button type="button" id="qbaApplyCropBtn" onclick="qbaImgApplyCrop()" class="hidden px-3 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 text-[11px] font-black">✂️ 자르기 적용</button>

        <div class="h-5 w-px bg-slate-700 hidden sm:block"></div>

        <!-- 회전 / 반전 / 보정 -->
        <div class="flex flex-wrap items-center gap-1">
          <button type="button" onclick="qbaImgRotate(-90)" class="px-2 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-[11px] font-bold">↶ 90°</button>
          <button type="button" onclick="qbaImgRotate(90)" class="px-2 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-[11px] font-bold">↷ 90°</button>
          <button type="button" onclick="qbaImgFlipH()" class="px-2 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-[11px] font-bold">⇄ 반전</button>
          <button type="button" onclick="qbaImgAutoEnhance()" class="px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-[11px] font-black">✨ 자동 선명·흰배경</button>
        </div>

        <div class="h-5 w-px bg-slate-700 hidden sm:block"></div>

        <!-- 색상 & 굵기 -->
        <div class="flex flex-wrap items-center gap-1.5">
          ${QBA_COLORS.map(c => `<button type="button" onclick="qbaSetImgColor('${c}')" style="background:${c};" class="w-5 h-5 rounded-full border-2 ${ed.color === c ? 'border-[#00B0E1] scale-110' : 'border-slate-500'}"></button>`).join('')}
          <label class="flex items-center gap-1 text-[10px] text-slate-300 ml-1">
            <span>굵기</span>
            <input type="range" min="2" max="60" value="${ed.size}" oninput="qbAdminState.imgEditor.size=parseInt(this.value,10);document.getElementById('qbaEdSizeVal').textContent=this.value" class="w-16 accent-[#00B0E1]">
            <span id="qbaEdSizeVal" class="font-mono w-5">${ed.size}</span>
          </label>
        </div>

        <!-- 글자 도구 옵션 -->
        <div id="qbaTextToolOpts" class="${ed.tool === 'text' ? 'flex' : 'hidden'} flex-wrap items-center gap-2 bg-slate-800 px-2.5 py-1 rounded-lg">
          <input id="qbaEdTextInput" type="text" value="${_qbaEsc(ed.textValue)}" oninput="qbAdminState.imgEditor.textValue=this.value" placeholder="그림에 넣을 글자 입력 후 클릭" class="px-2 py-1 rounded bg-slate-900 border border-slate-600 text-xs text-white w-44">
          <label class="flex items-center gap-1 text-[10px] text-slate-300">
            <span>크기</span>
            <input type="range" min="12" max="96" value="${ed.fontSize}" oninput="qbAdminState.imgEditor.fontSize=parseInt(this.value,10)" class="w-16 accent-[#00B0E1]">
          </label>
          <label class="flex items-center gap-1 text-[11px] font-bold text-slate-200 cursor-pointer">
            <input type="checkbox" ${ed.textBgWhite ? 'checked' : ''} onchange="qbAdminState.imgEditor.textBgWhite=this.checked" class="accent-[#00B0E1]">
            <span>흰 배경 박스</span>
          </label>
        </div>
      </div>

      <!-- 캔버스 작업대 -->
      <div class="flex-1 overflow-auto flex items-center justify-center p-4 qba-canvas-checker">
        <canvas id="qbaEditorCanvas" class="max-w-full max-h-[76vh] shadow-2xl bg-white cursor-crosshair select-none touch-none"></canvas>
      </div>
    </div>`;

  _qbaBindImgEditorEvents();
}

function _qbaUpdateImgEditorMeta() {
  const c = document.getElementById('qbaEditorCanvas');
  const dims = document.getElementById('qbaEdDims');
  if (c && dims) dims.textContent = `${c.width} × ${c.height} px`;
  const cropBtn = document.getElementById('qbaApplyCropBtn');
  const cropInfo = document.getElementById('qbaEdCropInfo');
  const r = qbAdminState.imgEditor.cropRect;
  if (cropBtn) cropBtn.classList.toggle('hidden', !(r && r.w >= 4 && r.h >= 4));
  if (cropInfo) cropInfo.textContent = (r && r.w >= 4 && r.h >= 4) ? `선택: ${Math.round(r.w)}×${Math.round(r.h)}px` : '';
}

function _qbaPushImgUndo() {
  const canvas = document.getElementById('qbaEditorCanvas');
  if (!canvas) return;
  const ed = qbAdminState.imgEditor;
  ed.undoStack.push(canvas.toDataURL('image/png'));
  if (ed.undoStack.length > 20) ed.undoStack.shift();
}

function _qbaRestoreCanvasFromDataUrl(dataUrl) {
  return new Promise((resolve) => {
    const canvas = document.getElementById('qbaEditorCanvas');
    if (!canvas || !dataUrl) return resolve();
    const img = new Image();
    img.onload = () => {
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      const ctx = canvas.getContext('2d');
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0);
      qbAdminState.imgEditor.width = canvas.width;
      qbAdminState.imgEditor.height = canvas.height;
      qbAdminState.imgEditor.cropRect = null;
      _qbaUpdateImgEditorMeta();
      resolve();
    };
    img.src = dataUrl;
  });
}

function qbaSetImgTool(tool) {
  const ed = qbAdminState.imgEditor;
  ed.tool = tool;
  ed.cropRect = null;
  if (ed.baseSnapshot) {
    const canvas = document.getElementById('qbaEditorCanvas');
    if (canvas) canvas.getContext('2d').putImageData(ed.baseSnapshot, 0, 0);
    ed.baseSnapshot = null;
  }
  document.querySelectorAll('[data-qba-tool]').forEach(btn => {
    const active = btn.getAttribute('data-qba-tool') === tool;
    btn.className = `px-2.5 py-1.5 rounded-lg text-[11px] font-extrabold border transition ${active ? 'bg-[#00B0E1] text-white border-[#00B0E1]' : 'bg-slate-800 text-slate-200 border-slate-700 hover:bg-slate-700'}`;
  });
  const textOpts = document.getElementById('qbaTextToolOpts');
  if (textOpts) {
    textOpts.classList.toggle('hidden', tool !== 'text');
    textOpts.classList.toggle('flex', tool === 'text');
  }
  _qbaUpdateImgEditorMeta();
}

function qbaSetImgColor(color) {
  qbAdminState.imgEditor.color = color;
  document.querySelectorAll('#qbaImageEditorHost button[onclick^="qbaSetImgColor"]').forEach(btn => {
    const match = btn.getAttribute('onclick').includes(color);
    btn.className = `w-5 h-5 rounded-full border-2 ${match ? 'border-[#00B0E1] scale-110' : 'border-slate-500'}`;
  });
}

function _qbaCanvasPoint(canvas, e) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (e.clientX - rect.left) * (canvas.width / rect.width),
    y: (e.clientY - rect.top) * (canvas.height / rect.height)
  };
}

function _qbaDrawArrow(ctx, x1, y1, x2, y2, lw, color) {
  const headLen = Math.max(12, lw * 3.5);
  const angle = Math.atan2(y2 - y1, x2 - x1);
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = lw;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x2, y2);
  ctx.lineTo(x2 - headLen * Math.cos(angle - Math.PI / 6), y2 - headLen * Math.sin(angle - Math.PI / 6));
  ctx.lineTo(x2 - headLen * Math.cos(angle + Math.PI / 6), y2 - headLen * Math.sin(angle + Math.PI / 6));
  ctx.closePath();
  ctx.fill();
}

function _qbaBindImgEditorEvents() {
  const canvas = document.getElementById('qbaEditorCanvas');
  if (!canvas) return;

  canvas.addEventListener('pointerdown', (e) => {
    const ed = qbAdminState.imgEditor;
    if (ed.loading) return;
    const pt = _qbaCanvasPoint(canvas, e);
    const ctx = canvas.getContext('2d');

    if (ed.tool === 'text') {
      const txt = (document.getElementById('qbaEdTextInput')?.value || ed.textValue || '').trim();
      if (!txt) {
        _qbaToast('상단 입력칸에 넣을 글자를 먼저 입력하세요.', 'info');
        document.getElementById('qbaEdTextInput')?.focus();
        return;
      }
      _qbaPushImgUndo();
      ctx.font = `800 ${ed.fontSize}px 'Nanum Gothic', 'Pretendard', sans-serif`;
      ctx.textBaseline = 'top';
      const lines = txt.split('\n');
      const lineH = ed.fontSize * 1.25;
      const maxW = Math.max(...lines.map(l => ctx.measureText(l).width));
      if (ed.textBgWhite) {
        const pad = 6;
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(pt.x - pad, pt.y - pad, maxW + pad * 2, lines.length * lineH + pad * 2);
      }
      ctx.fillStyle = ed.color;
      lines.forEach((ln, idx) => ctx.fillText(ln, pt.x, pt.y + idx * lineH));
      return;
    }

    canvas.setPointerCapture?.(e.pointerId);
    ed.dragging = true;
    ed.startPt = pt;
    ed.curPt = pt;

    if (ed.tool === 'pen' || ed.tool === 'brushErase') {
      _qbaPushImgUndo();
      ctx.strokeStyle = ed.tool === 'brushErase' ? '#FFFFFF' : ed.color;
      ctx.lineWidth = ed.size;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(pt.x, pt.y);
      ctx.lineTo(pt.x + 0.1, pt.y + 0.1);
      ctx.stroke();
    } else {
      if (ed.baseSnapshot) ctx.putImageData(ed.baseSnapshot, 0, 0);
      ed.baseSnapshot = ctx.getImageData(0, 0, canvas.width, canvas.height);
    }
  });

  canvas.addEventListener('pointermove', (e) => {
    const ed = qbAdminState.imgEditor;
    if (!ed.dragging) return;
    const pt = _qbaCanvasPoint(canvas, e);
    ed.curPt = pt;
    const ctx = canvas.getContext('2d');

    if (ed.tool === 'pen' || ed.tool === 'brushErase') {
      ctx.lineTo(pt.x, pt.y);
      ctx.stroke();
      return;
    }

    if (ed.baseSnapshot) ctx.putImageData(ed.baseSnapshot, 0, 0);
    const x = Math.min(ed.startPt.x, pt.x);
    const y = Math.min(ed.startPt.y, pt.y);
    const w = Math.abs(pt.x - ed.startPt.x);
    const h = Math.abs(pt.y - ed.startPt.y);

    if (ed.tool === 'crop') {
      ctx.save();
      ctx.fillStyle = 'rgba(15, 23, 42, 0.42)';
      ctx.fillRect(0, 0, canvas.width, y);
      ctx.fillRect(0, y + h, canvas.width, canvas.height - (y + h));
      ctx.fillRect(0, y, x, h);
      ctx.fillRect(x + w, y, canvas.width - (x + w), h);
      ctx.strokeStyle = '#00B0E1';
      ctx.lineWidth = Math.max(2, Math.round(canvas.width / 350));
      ctx.setLineDash([8, 6]);
      ctx.strokeRect(x, y, w, h);
      ctx.restore();
      ed.cropRect = { x, y, w, h };
      _qbaUpdateImgEditorMeta();
    } else if (ed.tool === 'rectErase') {
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(x, y, w, h);
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 2;
      ctx.setLineDash([5, 4]);
      ctx.strokeRect(x, y, w, h);
      ctx.setLineDash([]);
    } else if (ed.tool === 'line') {
      ctx.strokeStyle = ed.color;
      ctx.lineWidth = Math.max(2, ed.size / 2);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(ed.startPt.x, ed.startPt.y);
      ctx.lineTo(pt.x, pt.y);
      ctx.stroke();
    } else if (ed.tool === 'arrow') {
      _qbaDrawArrow(ctx, ed.startPt.x, ed.startPt.y, pt.x, pt.y, Math.max(2, ed.size / 2), ed.color);
    } else if (ed.tool === 'rect') {
      ctx.strokeStyle = ed.color;
      ctx.lineWidth = Math.max(2, ed.size / 2);
      ctx.strokeRect(x, y, w, h);
    }
  });

  canvas.addEventListener('pointerup', () => {
    const ed = qbAdminState.imgEditor;
    if (!ed.dragging) return;
    ed.dragging = false;
    const ctx = canvas.getContext('2d');

    if (ed.tool === 'pen' || ed.tool === 'brushErase') return;
    if (ed.tool === 'crop') return; // [자르기 적용] 누를 때 반영

    const x = Math.min(ed.startPt.x, ed.curPt.x);
    const y = Math.min(ed.startPt.y, ed.curPt.y);
    const w = Math.abs(ed.curPt.x - ed.startPt.x);
    const h = Math.abs(ed.curPt.y - ed.startPt.y);
    if (ed.baseSnapshot) ctx.putImageData(ed.baseSnapshot, 0, 0);
    if (w < 3 && h < 3) { ed.baseSnapshot = null; return; }

    _qbaPushImgUndo();
    if (ed.tool === 'rectErase') {
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(x, y, w, h);
    } else if (ed.tool === 'line') {
      ctx.strokeStyle = ed.color;
      ctx.lineWidth = Math.max(2, ed.size / 2);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(ed.startPt.x, ed.startPt.y);
      ctx.lineTo(ed.curPt.x, ed.curPt.y);
      ctx.stroke();
    } else if (ed.tool === 'arrow') {
      _qbaDrawArrow(ctx, ed.startPt.x, ed.startPt.y, ed.curPt.x, ed.curPt.y, Math.max(2, ed.size / 2), ed.color);
    } else if (ed.tool === 'rect') {
      ctx.strokeStyle = ed.color;
      ctx.lineWidth = Math.max(2, ed.size / 2);
      ctx.strokeRect(x, y, w, h);
    }
    ed.baseSnapshot = null;
  });
}

function qbaImgApplyCrop() {
  const ed = qbAdminState.imgEditor;
  const canvas = document.getElementById('qbaEditorCanvas');
  if (!canvas || !ed.cropRect || ed.cropRect.w < 4 || ed.cropRect.h < 4) return;
  const ctx = canvas.getContext('2d');
  if (ed.baseSnapshot) ctx.putImageData(ed.baseSnapshot, 0, 0);
  ed.baseSnapshot = null;
  _qbaPushImgUndo();

  const x = Math.max(0, Math.round(ed.cropRect.x));
  const y = Math.max(0, Math.round(ed.cropRect.y));
  const w = Math.min(canvas.width - x, Math.round(ed.cropRect.w));
  const h = Math.min(canvas.height - y, Math.round(ed.cropRect.h));
  const off = document.createElement('canvas');
  off.width = w;
  off.height = h;
  off.getContext('2d').drawImage(canvas, x, y, w, h, 0, 0, w, h);
  canvas.width = w;
  canvas.height = h;
  canvas.getContext('2d').drawImage(off, 0, 0);
  ed.width = w;
  ed.height = h;
  ed.cropRect = null;
  _qbaUpdateImgEditorMeta();
  _qbaToast(`잘라내기 완료 (${w}×${h}px)`, 'success');
}

function qbaImgRotate(deg) {
  const canvas = document.getElementById('qbaEditorCanvas');
  if (!canvas) return;
  const ed = qbAdminState.imgEditor;
  if (ed.baseSnapshot) { canvas.getContext('2d').putImageData(ed.baseSnapshot, 0, 0); ed.baseSnapshot = null; }
  _qbaPushImgUndo();
  const off = document.createElement('canvas');
  off.width = canvas.height;
  off.height = canvas.width;
  const octx = off.getContext('2d');
  octx.translate(off.width / 2, off.height / 2);
  octx.rotate(deg * Math.PI / 180);
  octx.drawImage(canvas, -canvas.width / 2, -canvas.height / 2);
  canvas.width = off.width;
  canvas.height = off.height;
  canvas.getContext('2d').drawImage(off, 0, 0);
  ed.width = canvas.width;
  ed.height = canvas.height;
  ed.cropRect = null;
  _qbaUpdateImgEditorMeta();
}

function qbaImgFlipH() {
  const canvas = document.getElementById('qbaEditorCanvas');
  if (!canvas) return;
  const ed = qbAdminState.imgEditor;
  if (ed.baseSnapshot) { canvas.getContext('2d').putImageData(ed.baseSnapshot, 0, 0); ed.baseSnapshot = null; }
  _qbaPushImgUndo();
  const off = document.createElement('canvas');
  off.width = canvas.width;
  off.height = canvas.height;
  const octx = off.getContext('2d');
  octx.translate(off.width, 0);
  octx.scale(-1, 1);
  octx.drawImage(canvas, 0, 0);
  canvas.getContext('2d').clearRect(0, 0, canvas.width, canvas.height);
  canvas.getContext('2d').drawImage(off, 0, 0);
}

function qbaImgAutoEnhance() {
  const canvas = document.getElementById('qbaEditorCanvas');
  if (!canvas) return;
  const ed = qbAdminState.imgEditor;
  if (ed.baseSnapshot) { canvas.getContext('2d').putImageData(ed.baseSnapshot, 0, 0); ed.baseSnapshot = null; }
  _qbaPushImgUndo();
  const ctx = canvas.getContext('2d');
  const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const d = imgData.data;
  for (let i = 0; i < d.length; i += 4) {
    const r = d[i], g = d[i + 1], b = d[i + 2];
    const lum = 0.299 * r + 0.587 * g + 0.114 * b;
    // 밝은 회색 배경 → 순백(#FFFFFF)
    const t = Math.max(0, Math.min(1, (lum - 198) / 34));
    let nr = r * (1 - t) + 255 * t;
    let ng = g * (1 - t) + 255 * t;
    let nb = b * (1 - t) + 255 * t;
    // 약한 대비 강화
    const c = 1.12;
    d[i] = Math.max(0, Math.min(255, (nr - 128) * c + 128));
    d[i + 1] = Math.max(0, Math.min(255, (ng - 128) * c + 128));
    d[i + 2] = Math.max(0, Math.min(255, (nb - 128) * c + 128));
  }
  ctx.putImageData(imgData, 0, 0);
  _qbaToast('자동 선명·흰배경 보정을 적용했습니다.', 'success');
}

async function qbaImgUndo() {
  const ed = qbAdminState.imgEditor;
  if (!ed.undoStack.length) {
    _qbaToast('되돌릴 작업이 없습니다.', 'info');
    return;
  }
  const prev = ed.undoStack.pop();
  ed.baseSnapshot = null;
  await _qbaRestoreCanvasFromDataUrl(prev);
}

async function qbaImgResetOrig() {
  const ed = qbAdminState.imgEditor;
  if (!ed.origDataUrl) return;
  if (!confirm('그림을 편집 시작 전 원본으로 되돌릴까요?')) return;
  _qbaPushImgUndo();
  ed.baseSnapshot = null;
  await _qbaRestoreCanvasFromDataUrl(ed.origDataUrl);
}

function qbaApplyImageEditor() {
  const canvas = document.getElementById('qbaEditorCanvas');
  const ed = qbAdminState.imgEditor;
  if (!canvas) return;
  if (ed.baseSnapshot) {
    canvas.getContext('2d').putImageData(ed.baseSnapshot, 0, 0);
    ed.baseSnapshot = null;
  }
  canvas.toBlob((blob) => {
    if (!blob) {
      _qbaToast('편집 그림 생성에 실패했습니다.', 'error');
      return;
    }
    const file = new File([blob], `edited_${Date.now()}.png`, { type: 'image/png' });
    ed.open = false;
    _qbaRenderImageEditorOverlay();
    qbaSetPendingImageFile(file);
  }, 'image/png');
}

// ==========================================
// 4. DB 저장 / 삭제 / 실시간 동기화
// ==========================================
async function _qbaUploadQuestionImage(file, qId) {
  const client = authState.client;
  const ext = ((file.name || '').split('.').pop() || 'png').toLowerCase().replace(/[^a-z0-9]/g, '') || 'png';
  const safeId = String(qId || 'new').replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 24);
  const fname = `${safeId}_${Date.now()}.${ext}`;
  const ctype = file.type || (ext === 'jpg' || ext === 'jpeg' ? 'image/jpeg' : (ext === 'webp' ? 'image/webp' : 'image/png'));

  // 1차 시도: question-images 버킷
  try {
    const path = `admin_edits/${fname}`;
    const { error } = await client.storage.from('question-images').upload(path, file, { upsert: true, contentType: ctype });
    if (!error) {
      const pub = client.storage.from('question-images').getPublicUrl(path).data.publicUrl;
      return `${pub}?v=${Date.now()}`;
    }
    console.warn('question-images 업로드 실패, previews 버킷으로 자동 전환:', error.message);
  } catch (e) {
    console.warn('question-images 업로드 예외, previews 버킷으로 자동 전환:', e);
  }

  // 2차 자동 폴백: previews 버킷 (previews_admin_write 정책 이미 활성)
  const fallbackPath = `qbank_edits/${fname}`;
  const { error: fbErr } = await client.storage.from('previews').upload(fallbackPath, file, { upsert: true, contentType: ctype });
  if (fbErr) throw new Error('그림 업로드 실패: ' + fbErr.message);
  const pub = client.storage.from('previews').getPublicUrl(fallbackPath).data.publicUrl;
  return `${pub}?v=${Date.now()}`;
}

function _qbaSyncLocalCaches(savedRow, oldSubject, syncedTwinIds = [], syncedImageUrl = null) {
  const norm = typeof _qbNormalizeRow === 'function' ? _qbNormalizeRow(savedRow, 0) : savedRow;
  if (typeof qbState !== 'undefined' && qbState.dbCache) {
    // 과목이 바뀐 경우 기존 과목 캐시에서 제거
    if (oldSubject && oldSubject !== norm.subject && Array.isArray(qbState.dbCache[oldSubject])) {
      qbState.dbCache[oldSubject] = qbState.dbCache[oldSubject].filter(r => r.id !== norm.id);
    }
    const arr = qbState.dbCache[norm.subject];
    if (Array.isArray(arr)) {
      const idx = arr.findIndex(r => r.id === norm.id);
      if (idx >= 0) arr[idx] = norm;
      else arr.unshift(norm);

      if (syncedTwinIds.length) {
        arr.forEach(r => {
          if (syncedTwinIds.includes(r.id)) r.image_url = syncedImageUrl || '';
        });
      }
    }
  }

  const patchInList = (list) => {
    if (!Array.isArray(list)) return false;
    let changed = false;
    for (let i = 0; i < list.length; i++) {
      if (list[i].id === norm.id) {
        list[i] = JSON.parse(JSON.stringify(norm));
        changed = true;
      } else if (syncedTwinIds.includes(list[i].id)) {
        list[i].image_url = syncedImageUrl || '';
        changed = true;
      }
    }
    return changed;
  };

  if (typeof qbState !== 'undefined') {
    patchInList(qbState.draftQuestions);
    let wbChanged = false;
    (qbState.workbooks || []).forEach(wb => {
      if (patchInList(wb.questions)) wbChanged = true;
    });
    if (wbChanged && typeof _qbSaveWorkbooks === 'function') _qbSaveWorkbooks();
  }

  if (typeof lmState !== 'undefined' && lmState.open && lmState.workbook) {
    patchInList(lmState.workbook.questions);
  }
}

async function qbaSaveQuestion(goNext = false) {
  if (!_qbaIsAdmin() || !authState.client || qbAdminState.saving || !qbAdminState.draft) return;
  const d = qbAdminState.draft;
  if (!String(d.stem || '').trim()) {
    _qbaToast('발문(문제 본문)을 입력해 주세요.', 'error');
    document.getElementById('qba_stem')?.focus();
    return;
  }
  if (!String(d.answer || '').trim()) {
    _qbaToast('정답을 입력해 주세요.', 'error');
    document.getElementById('qba_answer')?.focus();
    return;
  }

  qbAdminState.saving = true;
  const btn = document.getElementById('qbaSaveBtn');
  if (btn) { btn.disabled = true; btn.textContent = '저장 중...'; }

  try {
    let imageUrl = qbAdminState.removeImage ? null : (d.image_url || null);
    if (qbAdminState.pendingImageFile) {
      if (btn) btn.textContent = '그림 업로드 중...';
      imageUrl = await _qbaUploadQuestionImage(qbAdminState.pendingImageFile, d.id || 'new');
    }

    const choices = d.type === '서술형'
      ? []
      : [0, 1, 2, 3, 4].map(i => _qbaFormatChoiceWithCircle(i, d.choices[i] || '')).filter(Boolean);

    const payload = {
      subject: d.subject || '과학',
      grade: d.grade || '고1',
      course: d.course || null,
      publisher: d.publisher ? String(d.publisher).trim() : null,
      unit: d.unit || null,
      sub_unit: d.sub_unit || null,
      level: d.level || '중',
      type: d.type || '객관식',
      source_type: d.source_type || '학교기출',
      school_name: d.school_name ? String(d.school_name).trim() : null,
      exam_year: d.exam_year ? parseInt(d.exam_year, 10) || null : null,
      semester: d.semester ? String(d.semester).trim() : null,
      passage: d.passage ? String(d.passage).trim() : null,
      stem: String(d.stem).trim(),
      choices,
      answer: String(d.answer).trim(),
      explanation: d.explanation ? String(d.explanation).trim() : null,
      avoid_tip: d.avoid_tip ? String(d.avoid_tip).trim() : null,
      image_url: imageUrl,
      concept_tag: d.concept_tag ? String(d.concept_tag).trim() : null,
      concept_card: (d.concept_card && d.concept_card.title) ? d.concept_card : null
    };

    const isUpdate = qbAdminState.mode === 'edit' && _qbaUuidOk(d.id);
    const oldSubject = d.subject;
    if (btn) btn.textContent = 'DB 저장 중...';
    let savedRow;
    if (isUpdate) {
      const { data, error } = await authState.client
        .from('questions')
        .update(payload)
        .eq('id', d.id)
        .select('*')
        .single();
      if (error) throw new Error('문항 수정 실패: ' + error.message);
      savedRow = data;
    } else {
      const { data, error } = await authState.client
        .from('questions')
        .insert(payload)
        .select('*')
        .single();
      if (error) throw new Error('문항 등록 실패: ' + error.message);
      savedRow = data;
    }

    let syncedIds = [];
    if (qbAdminState.syncTwinsImage && qbAdminState.siblingTwinIds.length && (qbAdminState.pendingImageFile || qbAdminState.removeImage)) {
      const validTwins = qbAdminState.siblingTwinIds.filter(_qbaUuidOk);
      if (validTwins.length) {
        const { error: twErr } = await authState.client
          .from('questions')
          .update({ image_url: imageUrl })
          .in('id', validTwins);
        if (!twErr) syncedIds = validTwins;
        else console.warn('쌍둥이 그림 일괄 적용 실패:', twErr.message);
      }
    }

    _qbaSyncLocalCaches(savedRow, oldSubject, syncedIds, imageUrl);
    _qbaRevokePendingPreview();
    qbAdminState.pendingImageFile = null;
    qbAdminState.removeImage = false;
    qbAdminState.syncTwinsImage = false;
    qbAdminState.draft = _qbaNormalizeToDraft(savedRow);
    qbAdminState.mode = 'edit';
    qbAdminState.origSnapshot = _qbaMakeSnapshot(qbAdminState.draft);
    qbAdminState.dirty = false;

    const twNote = syncedIds.length ? ` (쌍둥이 ${syncedIds.length}문항 그림 동시 반영)` : '';
    _qbaToast(`저장되었습니다!${twNote}`, 'success');

    // 뒷배경 화면 즉시 갱신
    if (typeof lmState !== 'undefined' && lmState.open && typeof renderLectureMode === 'function') {
      renderLectureMode();
    } else if (appState.currentPage === 'qbank' && typeof renderQuestionBank === 'function') {
      renderQuestionBank();
    } else if (appState.currentPage === 'admin' && typeof renderApp === 'function') {
      renderApp();
    }

    if (goNext && qbAdminState.navIndex >= 0 && qbAdminState.navIndex < qbAdminState.navListIds.length - 1) {
      const nextId = qbAdminState.navListIds[qbAdminState.navIndex + 1];
      openQBankQuestionEditor(nextId, { source: 'admin' });
    } else {
      closeQBankQuestionEditor(true);
    }
  } catch (e) {
    console.error('문항 저장 오류:', e);
    _qbaToast(e.message || '저장 중 오류가 발생했습니다.', 'error');
  } finally {
    qbAdminState.saving = false;
    const b2 = document.getElementById('qbaSaveBtn');
    if (b2) { b2.disabled = false; b2.textContent = '💾 저장'; }
  }
}

async function qbaDeleteQuestion(id) {
  if (!_qbaIsAdmin() || !authState.client || !_qbaUuidOk(id)) return;
  if (!confirm('이 문항을 문제은행 DB에서 영구 삭제할까요?\n(삭제 후에는 복구할 수 없습니다.)')) return;
  try {
    const { error } = await authState.client.from('questions').delete().eq('id', id);
    if (error) throw new Error(error.message);
    if (typeof qbState !== 'undefined' && qbState.dbCache) {
      Object.keys(qbState.dbCache).forEach(subj => {
        if (Array.isArray(qbState.dbCache[subj])) {
          qbState.dbCache[subj] = qbState.dbCache[subj].filter(r => r.id !== id);
        }
      });
    }
    _qbaToast('문항이 삭제되었습니다.', 'info');
    if (appState.currentPage === 'admin') renderApp();
  } catch (e) {
    _qbaToast('삭제 실패: ' + (e.message || e), 'error');
  }
}

// ==========================================
// 전역 이벤트 (Ctrl+S, Esc, Ctrl+Z, Ctrl+V, 드래그&드롭)
// ==========================================
document.addEventListener('keydown', (e) => {
  if (!qbAdminState.modalOpen) return;
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
    e.preventDefault();
    if (qbAdminState.imgEditor.open) qbaApplyImageEditor();
    else qbaSaveQuestion(false);
    return;
  }
  if (e.key === 'Escape') {
    e.preventDefault();
    closeQBankQuestionEditor(false);
    return;
  }
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z' && qbAdminState.imgEditor.open) {
    e.preventDefault();
    qbaImgUndo();
  }
});

document.addEventListener('paste', (e) => {
  if (!qbAdminState.modalOpen || qbAdminState.imgEditor.open) return;
  const items = (e.clipboardData && e.clipboardData.items) || [];
  let imgFile = null;
  for (const it of items) {
    if (it.type && it.type.startsWith('image/')) {
      imgFile = it.getAsFile();
      break;
    }
  }
  if (!imgFile) return;
  e.preventDefault();
  qbaSetPendingImageFile(imgFile);
});

document.addEventListener('dragover', (e) => {
  if (qbAdminState.modalOpen && e.target.closest && e.target.closest('[data-qba-img-dropzone]')) {
    e.preventDefault();
  }
});

document.addEventListener('drop', (e) => {
  if (!qbAdminState.modalOpen) return;
  const zone = e.target.closest && e.target.closest('[data-qba-img-dropzone]');
  if (!zone) return;
  e.preventDefault();
  const f = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
  if (f) qbaSetPendingImageFile(f);
});
