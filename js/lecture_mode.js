/**
 * 1318내신닷컴 - 풀스크린 인터랙티브 강의모드 (js/lecture_mode.js)
 * - 독자 브랜드 디자인 (딥 네이비 #1A365D / 시안 #00B0E1 / 딥 칠판 #0B1120)
 * - 문항별 벡터 판서 레이어 + 칠판모드 자동 분필 전환 + 도형/형광펜/지우개/레이저/자동도형보정
 */

const LM_LIGHT_COLORS = ['#111827', '#ef4444', '#2563eb', '#059669', '#f59e0b'];
const LM_CHALK_COLORS = ['#f8fafc', '#fb7185', '#38bdf8', '#34d399', '#facc15'];

const lmState = {
  open: false,
  workbook: null,
  idx: 0,
  viewMode: 'question', // 'question' | 'concept'
  sidebarOpen: true,
  showSolution: false,
  hideChoices: false,
  chalkboard: false,
  invertFigsInChalk: true,
  drawMode: false,
  tool: 'pen', // 'pen' | 'highlighter' | 'eraser' | 'line' | 'arrow' | 'circle' | 'rect' | 'triangle' | 'laser' | 'hand'
  shapeMenuOpen: false,
  settingsOpen: false,
  autoShape: true,
  colorIdx: 0,
  lightPalette: [...LM_LIGHT_COLORS],
  sizeIdx: 1, // 0 thin, 1 med, 2 thick
  fontScale: 100, // 85..145
  extraSpace: 260, // px
  toolbarPos: null, // { x, y }
  strokesByQ: {}, // { qKey: { strokes: [], redo: [] } }
  activeStroke: null,
  laserTrail: [], // { x, y, t }
  laserRaf: null,
  keyHandler: null,
  resizeObserver: null,
  editingTitle: false
};

function _lmGetQKey(q, idx) {
  const base = String((q && q.id) || `q_${idx}`);
  return lmState.viewMode === 'concept' ? `${base}__concept` : base;
}

function _lmGetBaseQKey(q, idx) {
  return String((q && q.id) || `q_${idx}`);
}

function _lmGetBucket(qKey) {
  if (!lmState.strokesByQ[qKey]) {
    lmState.strokesByQ[qKey] = { strokes: [], redo: [] };
  }
  return lmState.strokesByQ[qKey];
}

function _lmEscape(str) {
  return String(str == null ? '' : str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function _lmFormatMultiline(str) {
  if (typeof qbFormatRichBlockHtml === 'function') {
    return qbFormatRichBlockHtml(str, { chalk: !!lmState.chalkboard, tableFontSize: '0.88em' });
  }
  return _lmEscape(str).replace(/\n/g, '<br>');
}

function _lmGetPalette() {
  if (lmState.chalkboard) {
    return lmState.lightPalette.map((c, i) => (i === 0 && _lmIsDark(c) ? '#f8fafc' : c));
  }
  return lmState.lightPalette;
}

function _lmIsDark(hex) {
  const h = String(hex || '').replace('#', '');
  if (h.length !== 6) return false;
  const r = parseInt(h.slice(0, 2), 16);
  const g = parseInt(h.slice(2, 4), 16);
  const b = parseInt(h.slice(4, 6), 16);
  return (r * 0.299 + g * 0.587 + b * 0.114) < 95;
}

function _lmRenderColor(hex) {
  if (lmState.chalkboard && _lmIsDark(hex)) return '#f8fafc';
  if (!lmState.chalkboard && hex.toLowerCase() === '#f8fafc') return '#111827';
  return hex;
}

function _lmGetStrokeWidth() {
  const penSizes = [2.5, 4.2, 7.5];
  const hiSizes = [14, 22, 32];
  if (lmState.tool === 'highlighter') return hiSizes[lmState.sizeIdx] || 22;
  return penSizes[lmState.sizeIdx] || 4.2;
}

function _lmLevelBadge(level) {
  const map = {
    '하': 'bg-emerald-50 text-emerald-700 border-emerald-200',
    '중': 'bg-sky-50 text-sky-700 border-sky-200',
    '중상': 'bg-amber-50 text-amber-700 border-amber-200',
    '상': 'bg-rose-50 text-rose-700 border-rose-200'
  };
  const cls = map[level] || map['중'];
  return `<span class="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-bold border ${cls}">${_lmEscape(level || '중')}</span>`;
}

function _lmSubjectColor(subj) {
  const map = {
    '국어': 'bg-blue-600 text-white',
    '영어': 'bg-emerald-600 text-white',
    '수학': 'bg-indigo-600 text-white',
    '과학': 'bg-teal-600 text-white',
    '사회': 'bg-amber-600 text-white',
    '한국사': 'bg-rose-600 text-white'
  };
  return map[subj] || 'bg-[#1A365D] text-white';
}

// ==========================================
// 공개 진입 API
// ==========================================
function openLectureMode(workbookId, startIndex = 0) {
  if (typeof getQbWorkbookById !== 'function') {
    alert('학습지 데이터를 찾을 수 없습니다.');
    return;
  }
  const wb = getQbWorkbookById(workbookId);
  if (!wb || !wb.questions || !wb.questions.length) {
    alert('열 수 있는 문항이 없습니다.');
    return;
  }
  openLectureModeDirect(JSON.parse(JSON.stringify(wb)), startIndex);
}

function openLectureModeDirect(wbObj, startIndex = 0) {
  if (!wbObj || !Array.isArray(wbObj.questions) || !wbObj.questions.length) {
    alert('강의모드로 열 문항이 없습니다.');
    return;
  }
  lmState.open = true;
  lmState.workbook = wbObj;
  lmState.idx = Math.max(0, Math.min(startIndex, wbObj.questions.length - 1));
  lmState.viewMode = 'question';
  lmState.showSolution = false;
  lmState.hideChoices = false;
  lmState.shapeMenuOpen = false;
  lmState.settingsOpen = false;
  lmState.editingTitle = false;
  lmState.extraSpace = 260;

  if (!lmState.keyHandler) {
    lmState.keyHandler = _lmHandleKeydown;
    document.addEventListener('keydown', lmState.keyHandler);
  }
  document.body.style.overflow = 'hidden';
  renderLectureMode();
}

function closeLectureMode() {
  lmState.open = false;
  lmState.shapeMenuOpen = false;
  lmState.settingsOpen = false;
  lmState.activeStroke = null;
  if (lmState.laserRaf) {
    cancelAnimationFrame(lmState.laserRaf);
    lmState.laserRaf = null;
  }
  lmState.laserTrail = [];
  if (lmState.keyHandler) {
    document.removeEventListener('keydown', lmState.keyHandler);
    lmState.keyHandler = null;
  }
  if (lmState.resizeObserver) {
    lmState.resizeObserver.disconnect();
    lmState.resizeObserver = null;
  }
  if (document.fullscreenElement) {
    document.exitFullscreen?.().catch(() => {});
  }
  document.getElementById('qbLectureOverlay')?.remove();
  document.getElementById('qbLectureLaserCanvas')?.remove();
  document.getElementById('qbLectureToolbar')?.remove();
  document.getElementById('qbLecturePopover')?.remove();
  document.body.style.overflow = '';
  if (typeof renderQuestionBank === 'function' && typeof appState !== 'undefined' && appState.currentPage === 'qbank') {
    renderQuestionBank();
  }
}

function _lmHandleKeydown(e) {
  if (!lmState.open) return;
  if (document.getElementById('qbAdminEditorModal')) return;
  const tag = (e.target && e.target.tagName) || '';
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

  if (e.key === 'Escape') {
    if (lmState.shapeMenuOpen || lmState.settingsOpen) {
      lmState.shapeMenuOpen = false;
      lmState.settingsOpen = false;
      _lmRenderFloatingUI();
    } else {
      closeLectureMode();
    }
    return;
  }
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z' && !e.shiftKey) {
    e.preventDefault();
    lmUndo();
    return;
  }
  if ((e.ctrlKey || e.metaKey) && (e.key.toLowerCase() === 'y' || (e.shiftKey && e.key.toLowerCase() === 'z'))) {
    e.preventDefault();
    lmRedo();
    return;
  }
  if (e.key === 'ArrowLeft') { e.preventDefault(); lmGo(lmState.idx - 1); }
  else if (e.key === 'ArrowRight') { e.preventDefault(); lmGo(lmState.idx + 1); }
  else if (e.key.toLowerCase() === 's') { lmToggleSolution(); }
  else if (e.key.toLowerCase() === 'c') { lmToggleConceptView(); }
  else if (e.key.toLowerCase() === 'b') { lmToggleChalkboard(); }
  else if (e.key.toLowerCase() === 'p') { lmSetTool('pen', true); }
  else if (e.key.toLowerCase() === 'm') { lmSetTool('highlighter', true); }
  else if (e.key.toLowerCase() === 'e') { lmSetTool('eraser', true); }
  else if (e.key.toLowerCase() === 'k') { lmSetTool('laser', true); }
  else if (e.key.toLowerCase() === 'h') { lmSetTool('hand', true); }
  else if (e.key.toLowerCase() === 'l') { lmSetTool('line', true); }
  else if (e.key.toLowerCase() === 'o') { lmSetTool('circle', true); }
  else if (e.key.toLowerCase() === 'r') { lmSetTool('rect', true); }
  else if (e.key.toLowerCase() === 't') { lmSetTool('triangle', true); }
}

// ==========================================
// 상태 조작 액션
// ==========================================
function lmGo(nextIdx) {
  const total = lmState.workbook.questions.length;
  if (nextIdx < 0 || nextIdx >= total) return;
  lmState.idx = nextIdx;
  lmState.viewMode = 'question';
  lmState.extraSpace = 260;
  lmState.shapeMenuOpen = false;
  lmState.settingsOpen = false;
  renderLectureMode();
  const sw = document.getElementById('lmStageWrap');
  if (sw) sw.scrollTop = 0;
}

function lmOpenConceptView() {
  lmState.viewMode = 'concept';
  lmState.shapeMenuOpen = false;
  lmState.settingsOpen = false;
  renderLectureMode();
  const sw = document.getElementById('lmStageWrap');
  if (sw) sw.scrollTop = 0;
}

function lmBackToQuestion() {
  lmState.viewMode = 'question';
  lmState.shapeMenuOpen = false;
  lmState.settingsOpen = false;
  renderLectureMode();
  const sw = document.getElementById('lmStageWrap');
  if (sw) sw.scrollTop = 0;
}

function lmToggleConceptView() {
  if (lmState.viewMode === 'concept') lmBackToQuestion();
  else lmOpenConceptView();
}

function lmToggleSidebar() {
  lmState.sidebarOpen = !lmState.sidebarOpen;
  renderLectureMode();
}

function lmToggleSolution() {
  lmState.showSolution = !lmState.showSolution;
  renderLectureMode();
}

function lmToggleHideChoices() {
  lmState.hideChoices = !lmState.hideChoices;
  renderLectureMode();
}

function lmToggleDrawMode() {
  lmState.drawMode = !lmState.drawMode;
  if (!lmState.drawMode) {
    lmState.shapeMenuOpen = false;
    lmState.settingsOpen = false;
  }
  renderLectureMode();
}

function lmToggleChalkboard() {
  lmState.chalkboard = !lmState.chalkboard;
  renderLectureMode();
}

function lmToggleFigInvert() {
  lmState.invertFigsInChalk = !lmState.invertFigsInChalk;
  renderLectureMode();
}

function lmScaleFont(delta) {
  lmState.fontScale = Math.max(85, Math.min(145, lmState.fontScale + delta));
  renderLectureMode();
}

function lmAddExtraSpace() {
  lmState.extraSpace += 220;
  renderLectureMode();
}

function lmToggleFullscreen() {
  const el = document.getElementById('qbLectureOverlay');
  if (!el) return;
  if (!document.fullscreenElement) {
    el.requestFullscreen?.().catch(() => {});
  } else {
    document.exitFullscreen?.().catch(() => {});
  }
}

function lmSetTool(tool, autoEnableDraw = false) {
  if (autoEnableDraw && !lmState.drawMode) lmState.drawMode = true;
  lmState.tool = tool;
  lmState.shapeMenuOpen = false;
  _lmSyncCanvasCursor();
  _lmRenderFloatingUI();
}

function lmToggleShapeMenu() {
  lmState.shapeMenuOpen = !lmState.shapeMenuOpen;
  if (lmState.shapeMenuOpen) lmState.settingsOpen = false;
  _lmRenderFloatingUI();
}

function lmToggleSettings() {
  lmState.settingsOpen = !lmState.settingsOpen;
  if (lmState.settingsOpen) lmState.shapeMenuOpen = false;
  _lmRenderFloatingUI();
}

function lmSetColor(idx) {
  lmState.colorIdx = idx;
  if (lmState.tool === 'eraser' || lmState.tool === 'hand' || lmState.tool === 'laser') {
    lmState.tool = 'pen';
  }
  _lmSyncCanvasCursor();
  _lmRenderFloatingUI();
}

function lmUpdatePaletteColor(idx, val) {
  lmState.lightPalette[idx] = val;
  _lmRedrawCanvas();
  _lmRenderFloatingUI();
}

function lmResetPalette() {
  lmState.lightPalette = [...LM_LIGHT_COLORS];
  _lmRedrawCanvas();
  _lmRenderFloatingUI();
}

function lmSetSize(idx) {
  lmState.sizeIdx = idx;
  _lmRenderFloatingUI();
}

function lmToggleAutoShape() {
  lmState.autoShape = !lmState.autoShape;
  _lmRenderFloatingUI();
}

function lmUndo() {
  const q = lmState.workbook?.questions[lmState.idx];
  if (!q) return;
  const bucket = _lmGetBucket(_lmGetQKey(q, lmState.idx));
  if (!bucket.strokes.length) return;
  bucket.redo.push(bucket.strokes.pop());
  _lmRedrawCanvas();
  _lmUpdateSidebarDots();
  _lmRenderFloatingUI();
}

function lmRedo() {
  const q = lmState.workbook?.questions[lmState.idx];
  if (!q) return;
  const bucket = _lmGetBucket(_lmGetQKey(q, lmState.idx));
  if (!bucket.redo.length) return;
  bucket.strokes.push(bucket.redo.pop());
  _lmRedrawCanvas();
  _lmUpdateSidebarDots();
  _lmRenderFloatingUI();
}

function lmClearCanvas() {
  const q = lmState.workbook?.questions[lmState.idx];
  if (!q) return;
  const bucket = _lmGetBucket(_lmGetQKey(q, lmState.idx));
  if (!bucket.strokes.length) return;
  if (!confirm('현재 문항의 판서 내용을 모두 지울까요?')) return;
  bucket.strokes = [];
  bucket.redo = [];
  _lmRedrawCanvas();
  _lmUpdateSidebarDots();
  _lmRenderFloatingUI();
}

function lmPrintCurrentWorkbook() {
  if (typeof printQbWorkbook === 'function' && lmState.workbook) {
    printQbWorkbook(lmState.workbook);
  }
}

function lmStartTitleEdit() {
  lmState.editingTitle = true;
  renderLectureMode();
  setTimeout(() => {
    const inp = document.getElementById('lmTitleEditInput');
    if (inp) { inp.focus(); inp.select(); }
  }, 20);
}

function lmCommitTitleEdit() {
  const inp = document.getElementById('lmTitleEditInput');
  if (inp) {
    const val = inp.value.trim();
    if (val && lmState.workbook) {
      lmState.workbook.title = val;
      if (typeof saveQbWorkbookTitle === 'function') {
        saveQbWorkbookTitle(lmState.workbook.id, val);
      }
    }
  }
  lmState.editingTitle = false;
  renderLectureMode();
}

// ==========================================
// 렌더링
// ==========================================
function renderLectureMode() {
  if (!lmState.open || !lmState.workbook) return;
  let overlay = document.getElementById('qbLectureOverlay');
  if (!overlay) {
    overlay = document.createElement('div');
    overlay.id = 'qbLectureOverlay';
    document.body.appendChild(overlay);
  }
  overlay.className = `lm-overlay ${lmState.chalkboard ? 'lm-chalkboard' : ''}`;

  const wb = lmState.workbook;
  const qs = wb.questions;
  const q = qs[lmState.idx];
  const total = qs.length;
  const scale = lmState.fontScale / 100;
  const isChalk = lmState.chalkboard;

  const sidebarItems = qs.map((item, i) => {
    const active = i === lmState.idx;
    const baseKey = _lmGetBaseQKey(item, i);
    const hasInk = (_lmGetBucket(baseKey).strokes.length > 0) || (_lmGetBucket(`${baseKey}__concept`).strokes.length > 0);
    const shortStem = String(item.stem || '').replace(/\s+/g, ' ').slice(0, 42);
    return `
      <button onclick="lmGo(${i})" class="w-full text-left p-3 rounded-xl border transition relative ${
        active
          ? (isChalk ? 'bg-[#10243f] border-[#00b0e1] ring-1 ring-[#00b0e1]/60' : 'bg-[#eefbfe] border-[#00b0e1] ring-1 ring-[#00b0e1]/40')
          : (isChalk ? 'bg-[#0f192d] border-[#1e293b] hover:border-slate-600' : 'bg-white border-slate-200 hover:border-[#00b0e1]/60 hover:bg-slate-50')
      }">
        <div class="flex items-center justify-between gap-2 mb-1">
          <div class="flex items-center gap-1.5">
            <span class="text-xs font-black ${active ? 'text-[#00b0e1]' : (isChalk ? 'text-slate-200' : 'text-[#1A365D]')}">${i + 1}번</span>
            <span class="lm-q-dot w-2 h-2 rounded-full bg-amber-400 ${hasInk ? '' : 'hidden'}" data-qdot="${i}" title="판서 있음"></span>
          </div>
          ${_lmLevelBadge(item.level)}
        </div>
        <div class="text-[11px] leading-snug line-clamp-2 ${isChalk ? 'text-slate-300' : 'text-slate-600'}">${_lmEscape(shortStem)}${shortStem.length >= 42 ? '…' : ''}</div>
      </button>`;
  }).join('');

  const choicesHtml = (!lmState.hideChoices && Array.isArray(q.choices) && q.choices.length)
    ? `<div class="mt-6 grid grid-cols-1 md:grid-cols-2 gap-3" style="font-size:${(1.02 * scale).toFixed(2)}rem;">
        ${q.choices.map(c => `
          <div class="px-4 py-3 rounded-xl border leading-relaxed ${
            isChalk ? 'bg-[#111c33]/70 border-slate-700 text-slate-100' : 'bg-slate-50/80 border-slate-200 text-slate-800'
          }">${_lmEscape(c)}</div>`).join('')}
      </div>`
    : (lmState.hideChoices && Array.isArray(q.choices) && q.choices.length
      ? `<div class="mt-6 p-5 rounded-xl border-2 border-dashed text-center text-sm font-bold ${
          isChalk ? 'border-slate-600 text-slate-400 bg-slate-900/40' : 'border-slate-300 text-slate-400 bg-slate-50'
        }">선지가 가려져 있습니다. 상단 [선지 보기]를 눌러 공개하세요.</div>`
      : '');

  const solHtml = lmState.showSolution ? `
    <div class="mt-7 space-y-3">
      <div class="lm-sol-card rounded-2xl border border-teal-200 bg-teal-50/70 p-5">
        <div class="flex flex-wrap items-center gap-2 mb-2.5">
          <span class="px-3 py-1 rounded-full bg-teal-600 text-white text-xs font-extrabold">정답</span>
          <span class="text-base font-black ${isChalk ? 'text-teal-300' : 'text-teal-800'}" style="font-size:${(1.05 * scale).toFixed(2)}rem;">${_lmEscape(q.answer || '해설 참조')}</span>
        </div>
        <div class="text-xs font-extrabold ${isChalk ? 'text-sky-300' : 'text-[#1A365D]'} mb-1">해설</div>
        <div class="leading-relaxed ${isChalk ? 'text-slate-100' : 'text-slate-800'}" style="font-size:${(0.96 * scale).toFixed(2)}rem;">${_lmFormatMultiline(q.explanation || '상세 해설이 등록되어 있습니다.')}</div>
      </div>
      ${q.avoidTip ? `
        <div class="lm-avoid-card rounded-2xl border border-amber-200 bg-amber-50/80 p-4">
          <div class="text-xs font-extrabold ${isChalk ? 'text-amber-300' : 'text-amber-800'} mb-1">⚠️ 오답 피하기</div>
          <div class="leading-relaxed ${isChalk ? 'text-amber-100' : 'text-amber-950'}" style="font-size:${(0.92 * scale).toFixed(2)}rem;">${_lmFormatMultiline(q.avoidTip)}</div>
        </div>` : ''}
    </div>` : '';

  overlay.innerHTML = `
    <!-- 헤더 -->
    <header class="lm-header px-3 sm:px-5 h-14 flex items-center justify-between gap-2 shrink-0">
      <div class="flex items-center gap-2.5 min-w-0">
        <button onclick="closeLectureMode()" class="w-8 h-8 rounded-lg flex items-center justify-center ${isChalk ? 'hover:bg-slate-800 text-slate-300' : 'hover:bg-slate-100 text-slate-600'}" title="강의모드 닫기 (Esc)">
          <span class="text-lg font-bold leading-none">✕</span>
        </button>
        <span class="px-2.5 py-0.5 rounded-full text-[11px] font-extrabold shrink-0 ${_lmSubjectColor(wb.subject)}">${_lmEscape(wb.subject)}</span>
        ${lmState.editingTitle
          ? `<input id="lmTitleEditInput" type="text" value="${_lmEscape(wb.title)}" onkeydown="if(event.key==='Enter')lmCommitTitleEdit();if(event.key==='Escape')lmCommitTitleEdit();" onblur="lmCommitTitleEdit()" class="px-2 py-1 rounded-lg border border-[#00B0E1] text-sm font-bold text-slate-900 bg-white w-56">`
          : `<button onclick="lmStartTitleEdit()" class="text-sm sm:text-[15px] font-black truncate max-w-[200px] sm:max-w-[300px] hover:text-[#00B0E1] transition" title="클릭하여 제목 수정">${_lmEscape(wb.title)} <span class="text-[11px] opacity-60">✎</span></button>`
        }
        <span class="hidden sm:inline-flex text-xs font-extrabold px-2 py-0.5 rounded-md ${isChalk ? 'bg-slate-800 text-sky-300' : 'bg-slate-100 text-[#1A365D]'}">${lmState.idx + 1} / ${total}</span>
      </div>

      <!-- 중앙 빠른 컨트롤 -->
      <div class="hidden md:flex items-center gap-1.5">
        <button onclick="lmGo(${lmState.idx - 1})" ${lmState.idx === 0 ? 'disabled' : ''} class="px-2.5 py-1 rounded-lg border text-xs font-bold transition disabled:opacity-35 ${isChalk ? 'border-slate-700 hover:bg-slate-800' : 'border-slate-200 hover:bg-slate-50'}">◀ 이전</button>
        <button onclick="lmGo(${lmState.idx + 1})" ${lmState.idx === total - 1 ? 'disabled' : ''} class="px-2.5 py-1 rounded-lg border text-xs font-bold transition disabled:opacity-35 ${isChalk ? 'border-slate-700 hover:bg-slate-800' : 'border-slate-200 hover:bg-slate-50'}">다음 ▶</button>
        <span class="w-px h-4 mx-1 ${isChalk ? 'bg-slate-700' : 'bg-slate-200'}"></span>
        <button onclick="lmScaleFont(-10)" class="px-2 py-1 rounded-lg border text-xs font-bold ${isChalk ? 'border-slate-700 hover:bg-slate-800' : 'border-slate-200 hover:bg-slate-50'}">A-</button>
        <span class="text-[11px] font-bold w-10 text-center opacity-75">${lmState.fontScale}%</span>
        <button onclick="lmScaleFont(10)" class="px-2 py-1 rounded-lg border text-xs font-bold ${isChalk ? 'border-slate-700 hover:bg-slate-800' : 'border-slate-200 hover:bg-slate-50'}">A+</button>
        <button onclick="lmToggleHideChoices()" class="ml-1 px-2.5 py-1 rounded-lg border text-xs font-bold transition ${
          lmState.hideChoices
            ? 'bg-amber-500 text-white border-amber-500'
            : (isChalk ? 'border-slate-700 hover:bg-slate-800' : 'border-slate-200 hover:bg-slate-50')
        }">${lmState.hideChoices ? '선지 보기' : '선지 가리기'}</button>
      </div>

      <!-- 우측 스위치 -->
      <div class="flex items-center gap-2 sm:gap-3 shrink-0">
        <button onclick="lmPrintCurrentWorkbook()" class="hidden lg:inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border text-xs font-bold transition ${isChalk ? 'border-slate-700 hover:bg-slate-800' : 'border-slate-200 hover:bg-slate-50'}">🖨️ 출력</button>
        <button onclick="lmToggleDrawMode()" class="inline-flex items-center gap-1.5 text-xs font-extrabold cursor-pointer">
          <span>판서 도구</span>
          <span class="lm-switch ${lmState.drawMode ? 'on' : ''}"></span>
        </button>
        <button onclick="lmToggleChalkboard()" class="inline-flex items-center gap-1.5 text-xs font-extrabold cursor-pointer" title="칠판모드 전환 (B)">
          <span>칠판모드</span>
          <span class="lm-switch amber ${isChalk ? 'on' : ''}"></span>
        </button>
        <button onclick="lmToggleFullscreen()" class="hidden sm:inline-flex w-8 h-8 rounded-lg border items-center justify-center text-xs font-bold ${isChalk ? 'border-slate-700 hover:bg-slate-800' : 'border-slate-200 hover:bg-slate-50'}" title="전체화면">⛶</button>
      </div>
    </header>

    <!-- 메인 바디 -->
    <div class="flex-1 flex min-h-0 overflow-hidden">
      ${lmState.sidebarOpen ? `
        <aside class="lm-sidebar w-64 xl:w-72 flex flex-col shrink-0 min-h-0">
          <div class="px-4 py-3 border-b ${isChalk ? 'border-slate-800' : 'border-slate-100'} flex items-center justify-between">
            <div class="text-xs font-black tracking-tight">문항 목록 <span class="text-[#00B0E1]">(${total})</span></div>
            <button onclick="lmToggleSidebar()" class="px-2 py-0.5 rounded-md text-[11px] font-bold border ${isChalk ? 'border-slate-700 hover:bg-slate-800 text-slate-300' : 'border-slate-200 hover:bg-slate-100 text-slate-600'}" title="목록 접기">◀ 접기</button>
          </div>
          <div class="flex-1 overflow-y-auto p-3 space-y-2">${sidebarItems}</div>
        </aside>` : ''}

      <main id="lmStageWrap" class="lm-stage-wrap p-4 sm:p-6 lg:p-8">
        <div class="max-w-4xl mx-auto">
          <!-- 상단 접힘 시 빠른 이동 바 -->
          ${!lmState.sidebarOpen ? `
            <div class="mb-3 flex flex-wrap items-center gap-2">
              <button onclick="lmToggleSidebar()" class="px-3 py-1.5 rounded-xl text-xs font-extrabold transition ${isChalk ? 'bg-amber-500 text-slate-950 hover:bg-amber-400' : 'bg-[#1A365D] text-white hover:bg-slate-800'}">▶ 문항 목록</button>
              <button onclick="lmGo(${lmState.idx - 1})" ${lmState.idx === 0 ? 'disabled' : ''} class="w-8 h-8 rounded-lg border text-xs font-black disabled:opacity-35 ${isChalk ? 'border-slate-600 hover:bg-slate-800' : 'border-slate-300 bg-white hover:bg-slate-50'}">◀</button>
              <button onclick="lmGo(${lmState.idx + 1})" ${lmState.idx === total - 1 ? 'disabled' : ''} class="w-8 h-8 rounded-lg border text-xs font-black disabled:opacity-35 ${isChalk ? 'border-slate-600 hover:bg-slate-800' : 'border-slate-300 bg-white hover:bg-slate-50'}">▶</button>
              <span class="text-xs font-bold opacity-75 ml-1">${lmState.idx + 1} / ${total}번</span>
            </div>` : ''}

          <!-- 강의 스테이지 종이/칠판 + 투명 판서 캔버스 -->
          <div id="lmPaper" class="lm-paper p-6 sm:p-9">
            <canvas id="lmDrawCanvas" class="lm-draw-canvas lm-passive"></canvas>

            ${lmState.viewMode === 'concept' ? (() => {
              const info = (typeof getConceptInfographicForQuestion === 'function')
                ? getConceptInfographicForQuestion(q)
                : { title: '핵심 개념 정리', subtitle: q.unit || '', badge: q.subject, formula: '', keyPoints: [q.explanation || ''], compareRows: [], examTrap: q.avoidTip || '', svg: '' };
              const tableHtml = (Array.isArray(info.compareRows) && info.compareRows.length > 1)
                ? `<div class="mt-4 overflow-x-auto"><table class="lm-concept-table">
                    <thead><tr>${info.compareRows[0].map(h => `<th>${_lmEscape(h)}</th>`).join('')}</tr></thead>
                    <tbody>${info.compareRows.slice(1).map(row => `<tr>${row.map(c => `<td>${_lmEscape(c)}</td>`).join('')}</tr>`).join('')}</tbody>
                  </table></div>` : '';
              return `
                <div>
                  <div class="flex flex-wrap items-center justify-between gap-2 pb-4 mb-5 border-b ${isChalk ? 'border-slate-700' : 'border-red-200'}">
                    <button onclick="lmBackToQuestion()" class="relative z-30 px-4 py-2 rounded-xl bg-[#1A365D] hover:bg-[#0f2544] text-white text-sm font-black shadow-sm transition flex items-center gap-1.5">
                      <span>←</span><span>문제로 돌아가기</span>
                    </button>
                    <div class="flex items-center gap-2">
                      <span class="px-3 py-1 rounded-full bg-red-600 text-white text-xs font-extrabold">${String(lmState.idx + 1).padStart(2, '0')}번 핵심 개념 강의</span>
                      <span class="px-2.5 py-1 rounded-full text-xs font-bold ${isChalk ? 'bg-slate-800 text-sky-300' : 'bg-red-50 text-red-700'}">${_lmEscape(info.badge || q.subject)}</span>
                    </div>
                  </div>

                  <div class="lm-concept-card space-y-5">
                    <div>
                      <h2 class="text-xl sm:text-2xl font-black ${isChalk ? 'text-white' : 'text-[#1A365D]'}">${_lmEscape(info.title)}</h2>
                      ${info.subtitle ? `<p class="text-sm mt-1 ${isChalk ? 'text-slate-300' : 'text-slate-600'}">${_lmEscape(info.subtitle)}</p>` : ''}
                    </div>

                    ${info.imageUrl
                      ? `<div class="flex justify-center"><img src="${_lmEscape(info.imageUrl)}" class="max-w-full max-h-[360px] object-contain rounded-xl ${isChalk && lmState.invertFigsInChalk ? 'lm-fig-invert' : ''}"></div>`
                      : (info.svg ? `<div class="lm-svg-wrap">${info.svg}</div>` : '')}

                    ${info.formula ? `
                      <div class="px-4 py-3 rounded-xl border font-extrabold text-sm text-center ${isChalk ? 'bg-[#0b172c] border-sky-700 text-sky-300' : 'bg-[#eff6ff] border-blue-200 text-[#1e3a8a]'}">
                        ${_lmEscape(info.formula)}
                      </div>` : ''}

                    ${Array.isArray(info.keyPoints) && info.keyPoints.length ? `
                      <div class="space-y-2">
                        <div class="text-xs font-black ${isChalk ? 'text-teal-300' : 'text-teal-700'}">핵심 원리 요약</div>
                        <ul class="space-y-1.5 text-sm leading-relaxed ${isChalk ? 'text-slate-100' : 'text-slate-800'}">
                          ${info.keyPoints.map(pt => `<li class="flex gap-2"><span class="text-red-500 font-black">•</span><span>${_lmEscape(pt)}</span></li>`).join('')}
                        </ul>
                      </div>` : ''}

                    ${tableHtml}

                    ${info.examTrap ? `
                      <div class="lm-avoid-card rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm">
                        <span class="font-black ${isChalk ? 'text-amber-300' : 'text-amber-800'}">⚠️ 내신 함정 포인트: </span>
                        <span class="${isChalk ? 'text-amber-100' : 'text-amber-950'}">${_lmEscape(info.examTrap)}</span>
                      </div>` : ''}
                  </div>

                  <div class="mt-5 flex items-center justify-between gap-2">
                    <button onclick="lmBackToQuestion()" class="relative z-30 px-5 py-2.5 rounded-xl bg-[#1A365D] hover:bg-[#0f2544] text-white text-sm font-black transition">← 문제로 돌아가기 (C)</button>
                    <button onclick="lmAddExtraSpace()" class="relative z-30 px-3 py-2 rounded-xl border text-xs font-bold transition ${isChalk ? 'border-slate-700 text-slate-300 hover:bg-slate-800' : 'border-slate-200 text-slate-600 hover:bg-slate-50'}">+ 판서 공간 늘리기</button>
                  </div>

                  <div style="height:${lmState.extraSpace}px;" class="mt-5 rounded-2xl border border-dashed flex items-end justify-center pb-3 ${isChalk ? 'border-slate-800/80 text-slate-600' : 'border-slate-200 text-slate-300'}">
                    <span class="text-[11px] font-semibold">개념 설명 판서 여백</span>
                  </div>
                </div>`;
            })() : `
            <div>
              <!-- 문항 헤더 -->
              <div class="flex flex-wrap items-center justify-between gap-2 pb-4 mb-5 border-b ${isChalk ? 'border-slate-700' : 'border-slate-200'}">
                <div class="flex flex-wrap items-center gap-2">
                  <span class="text-xl sm:text-2xl font-black ${isChalk ? 'text-[#38bdf8]' : 'text-[#1A365D]'}">${String(lmState.idx + 1).padStart(2, '0')}</span>
                  ${q.unit ? `<span class="px-2.5 py-0.5 rounded-full text-xs font-bold ${isChalk ? 'bg-slate-800 text-slate-300' : 'bg-slate-100 text-slate-600'}">${_lmEscape(q.unit)}</span>` : ''}
                  ${_lmLevelBadge(q.level)}
                  <span class="px-2 py-0.5 rounded-full text-[11px] font-bold ${isChalk ? 'bg-slate-800 text-teal-300' : 'bg-teal-50 text-teal-700'}">${_lmEscape(q.type || '객관식')}</span>
                </div>
                <div class="relative z-30 flex items-center gap-2">
                  ${(typeof isAdminUser === 'function' && isAdminUser()) ? `
                    <button onclick="openQBankQuestionEditor(lmState.workbook.questions[lmState.idx], { source: 'lecture' })" class="px-3 py-1.5 rounded-xl border text-xs font-extrabold transition ${isChalk ? 'bg-slate-800 border-sky-500/60 text-sky-300 hover:bg-slate-700' : 'bg-white border-slate-300 text-[#1A365D] hover:bg-slate-50'}" title="관리자 문항 글씨·그림 바로 수정">
                      <span>✏️</span><span>문항 수정</span>
                    </button>` : ''}
                  <button onclick="lmOpenConceptView()" class="px-3.5 py-1.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-black shadow-sm shadow-red-600/25 transition flex items-center gap-1" title="핵심 개념 인포그래픽 강의 (C)">
                    <span>🔥</span><span>핵심 개념</span>
                  </button>
                  ${(isChalk && q.image_url) ? `
                    <button onclick="lmToggleFigInvert()" class="px-2.5 py-1.5 rounded-lg border text-[11px] font-bold border-slate-600 hover:bg-slate-800 text-slate-200">
                      ${lmState.invertFigsInChalk ? '그림 원본색 보기' : '그림 칠판보정'}
                    </button>` : ''}
                </div>
              </div>

              <!-- 지문 (국어/영어 등) -->
              ${q.passage ? `
                <div class="lm-passage-box mb-5 p-5 rounded-2xl border border-slate-200 bg-slate-50 leading-loose text-slate-800" style="font-size:${(0.95 * scale).toFixed(2)}rem;">
                  ${_lmFormatMultiline(q.passage)}
                </div>` : ''}

              <!-- 발문 -->
              <div class="font-bold leading-loose ${isChalk ? 'text-white' : 'text-slate-900'}" style="font-size:${(1.12 * scale).toFixed(2)}rem;">
                ${_lmFormatMultiline(q.stem)}
              </div>

              <!-- 그림 -->
              ${q.image_url ? `
                <div class="my-6 flex justify-center">
                  <img src="${_lmEscape(q.image_url)}" alt="문항 자료 그림" class="max-w-full max-h-[380px] object-contain rounded-xl ${isChalk && lmState.invertFigsInChalk ? 'lm-fig-invert' : 'bg-white p-1'}">
                </div>` : ''}

              <!-- 선지 -->
              ${choicesHtml}

              <!-- 해설 토글 버튼 + 빨간 핵심 개념 버튼 -->
              <div class="mt-7 pt-5 border-t flex flex-wrap items-center justify-between gap-3 ${isChalk ? 'border-slate-800' : 'border-slate-100'}">
                <div class="relative z-30 flex flex-wrap items-center gap-2">
                  <button onclick="lmToggleSolution()" class="px-4 py-2 rounded-xl text-sm font-extrabold transition shadow-xs ${
                    lmState.showSolution
                      ? (isChalk ? 'bg-amber-500 text-slate-950 hover:bg-amber-400' : 'bg-slate-900 text-white hover:bg-slate-800')
                      : (isChalk ? 'bg-[#00B0E1] text-slate-950 hover:bg-sky-300' : 'bg-[#00B0E1] text-white hover:bg-[#0095C2]')
                  }">${lmState.showSolution ? '정답·해설 닫기' : '정답·해설 보기'}</button>
                  <button onclick="lmOpenConceptView()" class="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-sm font-black shadow-sm transition flex items-center gap-1.5">
                    <span>🔥</span><span>핵심 개념</span>
                  </button>
                  <button onclick="lmAddExtraSpace()" class="px-3 py-2 rounded-xl border text-xs font-bold transition ${isChalk ? 'border-slate-700 text-slate-300 hover:bg-slate-800' : 'border-slate-200 text-slate-600 hover:bg-slate-50'}">+ 판서 공간 늘리기</button>
                </div>
                <span class="text-[11px] opacity-60 hidden sm:inline">단축키: ←/→ 이동 · C 핵심개념 · S 해설 · B 칠판 · P 펜</span>
              </div>

              <!-- 정답 & 해설 & 오답피하기 -->
              ${solHtml}

              <!-- 하단 판서 여백 -->
              <div style="height:${lmState.extraSpace}px;" class="mt-6 rounded-2xl border border-dashed flex items-end justify-center pb-3 ${isChalk ? 'border-slate-800/80 text-slate-600' : 'border-slate-200 text-slate-300'}">
                <span class="text-[11px] font-semibold">판서 여백 영역</span>
              </div>
            </div>
            `}
          </div>
        </div>
      </main>
    </div>
  `;

  _lmEnsureLaserCanvas();
  _lmRenderFloatingUI();
  _lmBindCanvasEvents();
  _lmSyncCanvasSize();
  _lmSyncCanvasCursor();

  if (lmState.resizeObserver) lmState.resizeObserver.disconnect();
  const paper = document.getElementById('lmPaper');
  if (paper && typeof ResizeObserver !== 'undefined') {
    lmState.resizeObserver = new ResizeObserver(() => _lmSyncCanvasSize());
    lmState.resizeObserver.observe(paper);
  }
}

function _lmEnsureLaserCanvas() {
  let lc = document.getElementById('qbLectureLaserCanvas');
  if (!lc) {
    lc = document.createElement('canvas');
    lc.id = 'qbLectureLaserCanvas';
    lc.className = 'lm-laser-canvas';
    document.body.appendChild(lc);
  }
  const dpr = window.devicePixelRatio || 1;
  lc.width = Math.floor(window.innerWidth * dpr);
  lc.height = Math.floor(window.innerHeight * dpr);
  lc.style.width = `${window.innerWidth}px`;
  lc.style.height = `${window.innerHeight}px`;
}

function _lmRenderFloatingUI() {
  document.getElementById('qbLectureToolbar')?.remove();
  document.getElementById('qbLecturePopover')?.remove();
  if (!lmState.open || !lmState.drawMode) return;

  const isChalk = lmState.chalkboard;
  const q = lmState.workbook.questions[lmState.idx];
  const bucket = _lmGetBucket(_lmGetQKey(q, lmState.idx));
  const palette = _lmGetPalette();
  const shapes = ['line', 'arrow', 'circle', 'rect', 'triangle'];
  const isShapeActive = shapes.includes(lmState.tool);

  const tb = document.createElement('div');
  tb.id = 'qbLectureToolbar';
  tb.className = `lm-float-toolbar ${isChalk ? 'lm-chalkboard' : ''}`;
  if (lmState.toolbarPos) {
    tb.style.left = `${lmState.toolbarPos.x}px`;
    tb.style.top = `${lmState.toolbarPos.y}px`;
    tb.style.right = 'auto';
  }

  tb.innerHTML = `
    <div id="lmTbDragHandle" class="w-full py-0.5 flex items-center justify-center cursor-move opacity-55 hover:opacity-100 text-xs" title="툴바 이동">⋮⋮</div>
    <button onclick="lmSetTool('pen')" class="lm-tool-btn ${lmState.tool === 'pen' ? 'active' : ''}" title="펜 (P)">✏️</button>
    <button onclick="lmSetTool('highlighter')" class="lm-tool-btn ${lmState.tool === 'highlighter' ? 'active' : ''}" title="형광펜 (M)">🖍️</button>
    <button onclick="lmSetTool('eraser')" class="lm-tool-btn ${lmState.tool === 'eraser' ? 'active' : ''}" title="지우개 (E)">🧽</button>
    <button onclick="lmToggleShapeMenu()" class="lm-tool-btn ${isShapeActive ? 'active' : ''}" title="도형 선택">▢</button>
    <button onclick="lmSetTool('laser')" class="lm-tool-btn ${lmState.tool === 'laser' ? 'active' : ''}" title="레이저 포인터 (K)">🔴</button>
    <button onclick="lmSetTool('hand')" class="lm-tool-btn ${lmState.tool === 'hand' ? 'active' : ''}" title="스크롤/클릭 이동 (H)">✋</button>

    <div class="w-6 h-px ${isChalk ? 'bg-slate-700' : 'bg-slate-200'}"></div>

    <!-- 색상 5종 -->
    <div class="flex flex-col items-center gap-1.5 py-0.5">
      ${palette.map((c, idx) => `
        <button onclick="lmSetColor(${idx})" class="w-5 h-5 rounded-full border-2 transition ${lmState.colorIdx === idx ? 'scale-115 ring-2 ring-[#00B0E1]' : 'hover:scale-110'} ${c.toLowerCase() === '#f8fafc' ? 'border-slate-400' : 'border-white/70'}" style="background:${c};" title="색상 ${idx + 1}"></button>
      `).join('')}
    </div>

    <div class="w-6 h-px ${isChalk ? 'bg-slate-700' : 'bg-slate-200'}"></div>

    <!-- 굵기 3단계 -->
    <div class="flex flex-col items-center gap-1">
      ${[5, 8, 12].map((sz, idx) => `
        <button onclick="lmSetSize(${idx})" class="w-7 h-6 rounded-lg flex items-center justify-center transition ${lmState.sizeIdx === idx ? (isChalk ? 'bg-slate-700 ring-1 ring-[#00B0E1]' : 'bg-slate-100 ring-1 ring-[#1A365D]') : 'hover:bg-slate-100/40'}" title="굵기 ${idx + 1}">
          <span class="rounded-full block ${isChalk ? 'bg-slate-100' : 'bg-slate-800'}" style="width:${sz}px;height:${sz}px;"></span>
        </button>
      `).join('')}
    </div>

    <div class="w-6 h-px ${isChalk ? 'bg-slate-700' : 'bg-slate-200'}"></div>

    <button onclick="lmUndo()" ${bucket.strokes.length ? '' : 'disabled'} class="lm-tool-btn disabled:opacity-30" title="되돌리기 (Ctrl+Z)">↩</button>
    <button onclick="lmRedo()" ${bucket.redo.length ? '' : 'disabled'} class="lm-tool-btn disabled:opacity-30" title="다시 실행 (Ctrl+Y)">↪</button>
    <button onclick="lmClearCanvas()" ${bucket.strokes.length ? '' : 'disabled'} class="lm-tool-btn disabled:opacity-30 text-rose-500" title="현재 문항 필기 지우기">🗑</button>
    <button onclick="lmToggleSettings()" class="lm-tool-btn ${lmState.settingsOpen ? 'active' : ''}" title="판서 설정">⚙️</button>
  `;
  document.body.appendChild(tb);

  // 드래그 핸들 연결
  const handle = document.getElementById('lmTbDragHandle');
  if (handle) {
    handle.addEventListener('pointerdown', (ev) => {
      ev.preventDefault();
      const rect = tb.getBoundingClientRect();
      const dx = ev.clientX - rect.left;
      const dy = ev.clientY - rect.top;
      const onMove = (m) => {
        const nx = Math.max(8, Math.min(window.innerWidth - rect.width - 8, m.clientX - dx));
        const ny = Math.max(60, Math.min(window.innerHeight - rect.height - 8, m.clientY - dy));
        lmState.toolbarPos = { x: nx, y: ny };
        tb.style.left = `${nx}px`;
        tb.style.top = `${ny}px`;
        tb.style.right = 'auto';
      };
      const onUp = () => {
        window.removeEventListener('pointermove', onMove);
        window.removeEventListener('pointerup', onUp);
      };
      window.addEventListener('pointermove', onMove);
      window.addEventListener('pointerup', onUp);
    });
  }

  // 도형 팝오버 or 설정 팝오버
  if (lmState.shapeMenuOpen || lmState.settingsOpen) {
    const rect = tb.getBoundingClientRect();
    const pop = document.createElement('div');
    pop.id = 'qbLecturePopover';
    pop.className = `lm-popover ${isChalk ? 'lm-chalkboard' : ''}`;
    pop.style.top = `${Math.max(68, Math.min(window.innerHeight - 230, rect.top + (lmState.settingsOpen ? 220 : 120)))}px`;
    const leftPos = rect.left - 252;
    pop.style.left = `${leftPos >= 12 ? leftPos : Math.min(window.innerWidth - 252, rect.right + 12)}px`;

    if (lmState.shapeMenuOpen) {
      pop.innerHTML = `
        <div class="text-xs font-extrabold mb-2">도형 그리기</div>
        <div class="grid grid-cols-2 gap-1.5 text-xs">
          ${[
            { id: 'line', label: '╱ 직선 (L)' },
            { id: 'arrow', label: '↗ 화살표' },
            { id: 'circle', label: '◯ 원 (O)' },
            { id: 'rect', label: '▭ 사각형 (R)' },
            { id: 'triangle', label: '△ 삼각형 (T)' }
          ].map(s => `
            <button onclick="lmSetTool('${s.id}')" class="px-2.5 py-2 rounded-xl border font-bold text-left transition ${
              lmState.tool === s.id
                ? 'bg-[#00B0E1] text-white border-[#00B0E1]'
                : (isChalk ? 'border-slate-700 hover:bg-slate-800' : 'border-slate-200 hover:bg-slate-50')
            }">${s.label}</button>`).join('')}
        </div>`;
    } else {
      pop.innerHTML = `
        <div class="flex items-center justify-between mb-3">
          <span class="text-xs font-extrabold">판서 환경설정</span>
          <button onclick="lmResetPalette()" class="text-[11px] font-bold text-[#00B0E1] hover:underline">기본값 복원</button>
        </div>
        <div class="text-[11px] font-bold opacity-70 mb-1.5">펜 팔레트 (5색)</div>
        <div class="flex items-center justify-between gap-1.5 mb-4">
          ${lmState.lightPalette.map((c, idx) => `
            <input type="color" value="${c}" onchange="lmUpdatePaletteColor(${idx}, this.value)" class="w-8 h-8 rounded-lg border border-slate-300 cursor-pointer bg-transparent p-0">
          `).join('')}
        </div>
        <div class="flex items-center justify-between gap-2 pt-3 border-t ${isChalk ? 'border-slate-700' : 'border-slate-200'}">
          <div>
            <div class="text-xs font-extrabold">자동 도형 보정</div>
            <div class="text-[10px] opacity-65">직선·원·사각형을 반듯하게 보정</div>
          </div>
          <button onclick="lmToggleAutoShape()" class="lm-switch ${lmState.autoShape ? 'on' : ''}"></button>
        </div>`;
    }
    document.body.appendChild(pop);
  }
}

// ==========================================
// 캔버스 판서 엔진 (벡터 저장 + 자동 도형 보정)
// ==========================================
function _lmSyncCanvasSize() {
  const paper = document.getElementById('lmPaper');
  const canvas = document.getElementById('lmDrawCanvas');
  if (!paper || !canvas) return;
  const w = Math.max(1, paper.offsetWidth);
  const h = Math.max(1, paper.offsetHeight);
  const dpr = window.devicePixelRatio || 1;
  if (canvas.width !== Math.floor(w * dpr) || canvas.height !== Math.floor(h * dpr)) {
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
    canvas.style.width = `${w}px`;
    canvas.style.height = `${h}px`;
  }
  _lmRedrawCanvas();
}

function _lmSyncCanvasCursor() {
  const canvas = document.getElementById('lmDrawCanvas');
  if (!canvas) return;
  canvas.classList.remove('lm-passive', 'lm-active', 'lm-laser');
  if (!lmState.drawMode || lmState.tool === 'hand') {
    canvas.classList.add('lm-passive');
  } else if (lmState.tool === 'laser') {
    canvas.classList.add('lm-laser');
  } else {
    canvas.classList.add('lm-active');
  }
}

function _lmBindCanvasEvents() {
  const canvas = document.getElementById('lmDrawCanvas');
  if (!canvas) return;

  canvas.addEventListener('pointerdown', (e) => {
    if (!lmState.drawMode || lmState.tool === 'hand') return;
    if (lmState.shapeMenuOpen || lmState.settingsOpen) {
      lmState.shapeMenuOpen = false;
      lmState.settingsOpen = false;
      _lmRenderFloatingUI();
    }
    canvas.setPointerCapture?.(e.pointerId);

    if (lmState.tool === 'laser') {
      lmState.activeStroke = { type: 'laser' };
      _lmPushLaserPoint(e.clientX, e.clientY);
      return;
    }

    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const rawColor = lmState.lightPalette[lmState.colorIdx] || '#111827';
    const strokeColor = (lmState.chalkboard && lmState.colorIdx === 0 && _lmIsDark(rawColor)) ? '#f8fafc' : rawColor;

    lmState.activeStroke = {
      type: lmState.tool,
      color: strokeColor,
      width: _lmGetStrokeWidth(),
      points: [{ x, y }],
      start: { x, y },
      end: { x, y }
    };
  });

  canvas.addEventListener('pointermove', (e) => {
    if (!lmState.drawMode) return;
    if (lmState.tool === 'laser' && (lmState.activeStroke?.type === 'laser' || e.buttons === 0)) {
      if (lmState.activeStroke?.type === 'laser') {
        _lmPushLaserPoint(e.clientX, e.clientY);
      }
      return;
    }
    if (!lmState.activeStroke) return;
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    if (lmState.activeStroke.type === 'pen' || lmState.activeStroke.type === 'highlighter' || lmState.activeStroke.type === 'eraser') {
      lmState.activeStroke.points.push({ x, y });
    } else {
      lmState.activeStroke.end = { x, y };
    }
    _lmRedrawCanvas();
  });

  const finishStroke = () => {
    if (!lmState.activeStroke) return;
    if (lmState.activeStroke.type === 'laser') {
      lmState.activeStroke = null;
      return;
    }
    let st = lmState.activeStroke;
    lmState.activeStroke = null;

    if (lmState.autoShape && st.type === 'pen' && st.points.length >= 6) {
      const snapped = _lmTrySnapShape(st);
      if (snapped) st = snapped;
    }

    const q = lmState.workbook.questions[lmState.idx];
    const bucket = _lmGetBucket(_lmGetQKey(q, lmState.idx));
    bucket.strokes.push(st);
    bucket.redo = [];
    _lmRedrawCanvas();
    _lmUpdateSidebarDots();
    _lmRenderFloatingUI();
  };

  canvas.addEventListener('pointerup', finishStroke);
  canvas.addEventListener('pointercancel', finishStroke);
}

function _lmTrySnapShape(st) {
  const pts = st.points;
  const first = pts[0];
  const last = pts[pts.length - 1];
  let pathLen = 0;
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
  for (let i = 0; i < pts.length; i++) {
    const p = pts[i];
    if (p.x < minX) minX = p.x;
    if (p.x > maxX) maxX = p.x;
    if (p.y < minY) minY = p.y;
    if (p.y > maxY) maxY = p.y;
    if (i > 0) pathLen += Math.hypot(p.x - pts[i - 1].x, p.y - pts[i - 1].y);
  }
  const directDist = Math.hypot(last.x - first.x, last.y - first.y);
  const w = maxX - minX;
  const h = maxY - minY;
  if (pathLen < 45) return null;

  // 직선 판정
  if (directDist / pathLen > 0.94) {
    return { type: 'line', color: st.color, width: st.width, start: first, end: last, points: [first, last] };
  }
  // 닫힌 도형 판정 (원/타원 vs 사각형)
  if (directDist < Math.max(28, pathLen * 0.16) && w > 28 && h > 28) {
    const cx = (minX + maxX) / 2;
    const cy = (minY + maxY) / 2;
    const rx = w / 2;
    const ry = h / 2;
    let errSum = 0;
    for (const p of pts) {
      const val = ((p.x - cx) ** 2) / (rx ** 2) + ((p.y - cy) ** 2) / (ry ** 2);
      errSum += Math.abs(val - 1);
    }
    if (errSum / pts.length < 0.24) {
      return { type: 'circle', color: st.color, width: st.width, start: { x: minX, y: minY }, end: { x: maxX, y: maxY }, points: [] };
    }
  }
  return null;
}

function _lmRedrawCanvas() {
  const canvas = document.getElementById('lmDrawCanvas');
  if (!canvas || !lmState.workbook) return;
  const ctx = canvas.getContext('2d');
  const dpr = window.devicePixelRatio || 1;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, canvas.width / dpr, canvas.height / dpr);

  const q = lmState.workbook.questions[lmState.idx];
  const bucket = _lmGetBucket(_lmGetQKey(q, lmState.idx));
  const list = lmState.activeStroke && lmState.activeStroke.type !== 'laser'
    ? [...bucket.strokes, lmState.activeStroke]
    : bucket.strokes;

  for (const st of list) {
    _lmDrawStroke(ctx, st);
  }
}

function _lmDrawStroke(ctx, st) {
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  if (st.type === 'eraser') {
    ctx.globalCompositeOperation = 'destination-out';
    ctx.strokeStyle = 'rgba(0,0,0,1)';
    ctx.lineWidth = Math.max(20, st.width * 5);
    _lmTraceFreehand(ctx, st.points);
    ctx.stroke();
    ctx.restore();
    return;
  }

  const col = _lmRenderColor(st.color);
  ctx.strokeStyle = col;
  ctx.fillStyle = col;
  ctx.lineWidth = st.width;

  if (st.type === 'highlighter') {
    ctx.globalAlpha = lmState.chalkboard ? 0.34 : 0.28;
    _lmTraceFreehand(ctx, st.points);
    ctx.stroke();
  } else if (st.type === 'pen') {
    _lmTraceFreehand(ctx, st.points);
    ctx.stroke();
  } else if (st.type === 'line') {
    ctx.beginPath();
    ctx.moveTo(st.start.x, st.start.y);
    ctx.lineTo(st.end.x, st.end.y);
    ctx.stroke();
  } else if (st.type === 'arrow') {
    const { start, end } = st;
    ctx.beginPath();
    ctx.moveTo(start.x, start.y);
    ctx.lineTo(end.x, end.y);
    ctx.stroke();
    const ang = Math.atan2(end.y - start.y, end.x - start.x);
    const len = 12 + st.width * 1.4;
    ctx.beginPath();
    ctx.moveTo(end.x, end.y);
    ctx.lineTo(end.x - len * Math.cos(ang - Math.PI / 6), end.y - len * Math.sin(ang - Math.PI / 6));
    ctx.lineTo(end.x - len * Math.cos(ang + Math.PI / 6), end.y - len * Math.sin(ang + Math.PI / 6));
    ctx.closePath();
    ctx.fill();
  } else if (st.type === 'rect') {
    const x = Math.min(st.start.x, st.end.x);
    const y = Math.min(st.start.y, st.end.y);
    const w = Math.abs(st.end.x - st.start.x);
    const h = Math.abs(st.end.y - st.start.y);
    ctx.strokeRect(x, y, w, h);
  } else if (st.type === 'circle') {
    const cx = (st.start.x + st.end.x) / 2;
    const cy = (st.start.y + st.end.y) / 2;
    const rx = Math.abs(st.end.x - st.start.x) / 2;
    const ry = Math.abs(st.end.y - st.start.y) / 2;
    ctx.beginPath();
    ctx.ellipse(cx, cy, Math.max(1, rx), Math.max(1, ry), 0, 0, Math.PI * 2);
    ctx.stroke();
  } else if (st.type === 'triangle') {
    const topX = (st.start.x + st.end.x) / 2;
    const topY = Math.min(st.start.y, st.end.y);
    const botY = Math.max(st.start.y, st.end.y);
    ctx.beginPath();
    ctx.moveTo(topX, topY);
    ctx.lineTo(st.end.x, botY);
    ctx.lineTo(st.start.x, botY);
    ctx.closePath();
    ctx.stroke();
  }
  ctx.restore();
}

function _lmTraceFreehand(ctx, pts) {
  if (!pts || !pts.length) return;
  ctx.beginPath();
  if (pts.length === 1) {
    ctx.moveTo(pts[0].x, pts[0].y);
    ctx.lineTo(pts[0].x + 0.5, pts[0].y + 0.5);
    return;
  }
  ctx.moveTo(pts[0].x, pts[0].y);
  for (let i = 1; i < pts.length - 1; i++) {
    const mx = (pts[i].x + pts[i + 1].x) / 2;
    const my = (pts[i].y + pts[i + 1].y) / 2;
    ctx.quadraticCurveTo(pts[i].x, pts[i].y, mx, my);
  }
  const last = pts[pts.length - 1];
  ctx.lineTo(last.x, last.y);
}

function _lmPushLaserPoint(x, y) {
  lmState.laserTrail.push({ x, y, t: performance.now() });
  if (!lmState.laserRaf) _lmAnimateLaser();
}

function _lmAnimateLaser() {
  const lc = document.getElementById('qbLectureLaserCanvas');
  if (!lc) { lmState.laserRaf = null; return; }
  const ctx = lc.getContext('2d');
  const dpr = window.devicePixelRatio || 1;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, lc.width / dpr, lc.height / dpr);

  const now = performance.now();
  lmState.laserTrail = lmState.laserTrail.filter(p => now - p.t < 700);
  const trail = lmState.laserTrail;
  if (trail.length > 1) {
    for (let i = 1; i < trail.length; i++) {
      const a = 1 - (now - trail[i].t) / 700;
      ctx.save();
      ctx.strokeStyle = `rgba(244, 63, 94, ${Math.max(0, a)})`;
      ctx.shadowColor = '#fb7185';
      ctx.shadowBlur = 12;
      ctx.lineWidth = 4 * a + 1.5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(trail[i - 1].x, trail[i - 1].y);
      ctx.lineTo(trail[i].x, trail[i].y);
      ctx.stroke();
      ctx.restore();
    }
    const head = trail[trail.length - 1];
    ctx.save();
    ctx.fillStyle = '#ffffff';
    ctx.shadowColor = '#f43f5e';
    ctx.shadowBlur = 18;
    ctx.beginPath();
    ctx.arc(head.x, head.y, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  if (trail.length) {
    lmState.laserRaf = requestAnimationFrame(_lmAnimateLaser);
  } else {
    lmState.laserRaf = null;
  }
}

function _lmUpdateSidebarDots() {
  if (!lmState.workbook) return;
  document.querySelectorAll('.lm-q-dot').forEach(dot => {
    const i = parseInt(dot.getAttribute('data-qdot'), 10);
    const q = lmState.workbook.questions[i];
    const baseKey = q ? _lmGetBaseQKey(q, i) : '';
    const has = q && ((_lmGetBucket(baseKey).strokes.length > 0) || (_lmGetBucket(`${baseKey}__concept`).strokes.length > 0));
    dot.classList.toggle('hidden', !has);
  });
}
