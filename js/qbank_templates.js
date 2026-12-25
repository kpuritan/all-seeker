/**
 * 1318내신닷컴 - 디자인 폼 기반 5종 시험지 테마 · 4탭 A4 미리보기 · 다페이지 PDF 출력 엔진
 * (js/qbank_templates.js)
 * - 디자인 폼 4종(표지 / 개념설명 / 문제 / 정답·해설) 구조를 100% 반영한 독자 5종 테마
 * - 표지 배경: ./assets/design-forms/cover.jpg
 * - 자동 페이지네이션 A4(210mm × 297mm) PDF 출력 지원
 */

const QB_DESIGN_THEMES = {
  form_sky: {
    id: 'form_sky',
    name: '1318 스카이 폼',
    badge: '기본 · 원본',
    desc: '스카이 필 + 에메랄드 하단선',
    primary: '#4AA3E8',
    primaryDark: '#2563EB',
    primarySoft: '#EFF8FF',
    border: '#93C5FD',
    leafMain: '#4ADE80',
    leafDark: '#16A34A',
    accent: '#F59E0B',
    accentSoft: '#FEF3C7',
    answerGradStart: '#1D4ED8',
    answerGradEnd: '#2563EB',
    answerSlash: '#FFFFFF',
    ruleColor: '#111827',
    footerLine: '#0F9D7A',
    pageNumBg: '#F1F5F9',
    pageNumText: '#0F172A',
    coverBadgeBg: '#0EA5E9',
    coverBadgeText: '#FFFFFF',
    coverTitleColor: '#0D2149',
    coverSubColor: '#0284C7',
    coverCardBorder: '#BAE6FD',
    coverCardBg: 'rgba(240, 249, 255, 0.92)',
    pillDash: '#93C5FD',
    pillTitle: '#0F172A',
    qNumColor: '#0369A1',
    conceptTagBg: '#E0F2FE',
    conceptTagText: '#0369A1',
    conceptCardBorder: '#BAE6FD',
    answerTagBg: '#DBEAFE',
    answerTagText: '#1D4ED8',
    avoidBg: '#FEF3C7',
    avoidBorder: '#FCD34D',
    avoidText: '#92400E',
    mono: false
  },
  form_navy: {
    id: 'form_navy',
    name: '로열 네이비 폼',
    badge: '프리미엄',
    desc: '딥 네이비 + 골드 포인트',
    primary: '#1A365D',
    primaryDark: '#0F2547',
    primarySoft: '#F1F5F9',
    border: '#94A3B8',
    leafMain: '#FBBF24',
    leafDark: '#D97706',
    accent: '#D97706',
    accentSoft: '#FEF3C7',
    answerGradStart: '#0F2547',
    answerGradEnd: '#1E3A8A',
    answerSlash: '#FBBF24',
    ruleColor: '#0F172A',
    footerLine: '#1A365D',
    pageNumBg: '#E2E8F0',
    pageNumText: '#0F172A',
    coverBadgeBg: '#1A365D',
    coverBadgeText: '#FDE68A',
    coverTitleColor: '#0F172A',
    coverSubColor: '#B45309',
    coverCardBorder: '#CBD5E1',
    coverCardBg: 'rgba(248, 250, 252, 0.94)',
    pillDash: '#94A3B8',
    pillTitle: '#0F2547',
    qNumColor: '#1A365D',
    conceptTagBg: '#E2E8F0',
    conceptTagText: '#1A365D',
    conceptCardBorder: '#CBD5E1',
    answerTagBg: '#E0E7FF',
    answerTagText: '#1E3A8A',
    avoidBg: '#FFFBEB',
    avoidBorder: '#F59E0B',
    avoidText: '#92400E',
    mono: false
  },
  form_mint: {
    id: 'form_mint',
    name: '에메랄드 민트 폼',
    badge: '과학·개념',
    desc: '청량한 틸·에메랄드 톤',
    primary: '#0D9488',
    primaryDark: '#0F766E',
    primarySoft: '#F0FDFA',
    border: '#5EEAD4',
    leafMain: '#34D399',
    leafDark: '#059669',
    accent: '#0284C7',
    accentSoft: '#E0F2FE',
    answerGradStart: '#0F766E',
    answerGradEnd: '#059669',
    answerSlash: '#FFFFFF',
    ruleColor: '#0F172A',
    footerLine: '#0D9488',
    pageNumBg: '#CCFBF1',
    pageNumText: '#115E59',
    coverBadgeBg: '#0D9488',
    coverBadgeText: '#FFFFFF',
    coverTitleColor: '#064E3B',
    coverSubColor: '#0D9488',
    coverCardBorder: '#99F6E4',
    coverCardBg: 'rgba(240, 253, 250, 0.93)',
    pillDash: '#5EEAD4',
    pillTitle: '#134E4A',
    qNumColor: '#0F766E',
    conceptTagBg: '#CCFBF1',
    conceptTagText: '#0F766E',
    conceptCardBorder: '#99F6E4',
    answerTagBg: '#D1FAE5',
    answerTagText: '#047857',
    avoidBg: '#FEF3C7',
    avoidBorder: '#FBBF24',
    avoidText: '#92400E',
    mono: false
  },
  form_coral: {
    id: 'form_coral',
    name: '로즈 코랄 폼',
    badge: '국어·영어',
    desc: '세련된 코랄·버건디 감성',
    primary: '#F43F5E',
    primaryDark: '#BE123C',
    primarySoft: '#FFF1F2',
    border: '#FDA4AF',
    leafMain: '#FB7185',
    leafDark: '#E11D48',
    accent: '#F59E0B',
    accentSoft: '#FEF3C7',
    answerGradStart: '#BE123C',
    answerGradEnd: '#E11D48',
    answerSlash: '#FFFFFF',
    ruleColor: '#1E293B',
    footerLine: '#E11D48',
    pageNumBg: '#FFE4E6',
    pageNumText: '#9F1239',
    coverBadgeBg: '#E11D48',
    coverBadgeText: '#FFFFFF',
    coverTitleColor: '#881337',
    coverSubColor: '#E11D48',
    coverCardBorder: '#FECDD3',
    coverCardBg: 'rgba(255, 241, 242, 0.93)',
    pillDash: '#FDA4AF',
    pillTitle: '#881337',
    qNumColor: '#BE123C',
    conceptTagBg: '#FFE4E6',
    conceptTagText: '#BE123C',
    conceptCardBorder: '#FECDD3',
    answerTagBg: '#FFE4E6',
    answerTagText: '#9F1239',
    avoidBg: '#FEF3C7',
    avoidBorder: '#FCD34D',
    avoidText: '#92400E',
    mono: false
  },
  form_classic: {
    id: 'form_classic',
    name: '클래식 모노 폼',
    badge: '흑백 인쇄',
    desc: '학교 시험지 스타일 모노',
    primary: '#1E293B',
    primaryDark: '#0F172A',
    primarySoft: '#F8FAFC',
    border: '#64748B',
    leafMain: '#94A3B8',
    leafDark: '#475569',
    accent: '#475569',
    accentSoft: '#E2E8F0',
    answerGradStart: '#111827',
    answerGradEnd: '#334155',
    answerSlash: '#E2E8F0',
    ruleColor: '#0F172A',
    footerLine: '#334155',
    pageNumBg: '#F1F5F9',
    pageNumText: '#0F172A',
    coverBadgeBg: '#0F172A',
    coverBadgeText: '#FFFFFF',
    coverTitleColor: '#0F172A',
    coverSubColor: '#475569',
    coverCardBorder: '#94A3B8',
    coverCardBg: 'rgba(248, 250, 252, 0.94)',
    pillDash: '#64748B',
    pillTitle: '#0F172A',
    qNumColor: '#0F172A',
    conceptTagBg: '#E2E8F0',
    conceptTagText: '#1E293B',
    conceptCardBorder: '#CBD5E1',
    answerTagBg: '#E2E8F0',
    answerTagText: '#0F172A',
    avoidBg: '#F1F5F9',
    avoidBorder: '#94A3B8',
    avoidText: '#1E293B',
    mono: true
  }
};

function getQbDesignTheme(id) {
  if (id && QB_DESIGN_THEMES[id]) return QB_DESIGN_THEMES[id];
  const compat = {
    modern: 'form_navy',
    cyan: 'form_sky',
    classic: 'form_classic',
    school: 'form_classic',
    notebook: 'form_mint'
  };
  return QB_DESIGN_THEMES[compat[id] || 'form_sky'];
}

function _qbBuildDesignThumb(t) {
  return `
    <div class="mt-2 rounded-lg bg-white border border-slate-200 p-1.5 shadow-[inset_0_0_0_1px_rgba(255,255,255,0.6)]">
      <!-- 상단 필(나뭇잎 + 책 + 점선 제목 + 연필) -->
      <div class="relative flex items-center justify-center h-4 mb-1">
        <span class="absolute -top-0.5 left-1 w-1.5 h-1.5 rounded-full rotate-[-25deg]" style="background:${t.leafMain};"></span>
        <div class="w-[88%] h-3 rounded-full flex items-center px-0.5" style="background:${t.primary};">
          <span class="w-2 h-2 rounded-full bg-white/25 mr-0.5 shrink-0"></span>
          <span class="flex-1 h-2 bg-white rounded-full border border-dashed" style="border-color:${t.pillDash};"></span>
          <span class="w-1.5 h-1.5 rounded-full ml-0.5 shrink-0" style="background:${t.accent};"></span>
        </div>
      </div>
      <!-- 상단 가로 구분선 -->
      <div class="w-full h-[1.5px] mb-0.5" style="background:${t.ruleColor};"></div>
      <!-- 2단 본문 + 중앙 세로 구분선 -->
      <div class="grid grid-cols-2 h-7 relative">
        <div class="pr-1 pt-0.5 space-y-0.5">
          <div class="h-1 w-4/5 rounded-xs bg-slate-300"></div>
          <div class="h-1 w-full rounded-xs bg-slate-200"></div>
          <div class="h-1 w-3/5 rounded-xs bg-slate-200"></div>
        </div>
        <div class="pl-1 pt-0.5 space-y-0.5 border-l" style="border-color:${t.ruleColor};">
          <div class="h-1 w-3/4 rounded-xs bg-slate-300"></div>
          <div class="h-1 w-full rounded-xs bg-slate-200"></div>
          <div class="h-1 w-2/3 rounded-xs bg-slate-200"></div>
        </div>
      </div>
      <!-- 하단 컬러 선 + 중앙 페이지 배지 -->
      <div class="relative mt-0.5 pt-1 flex items-center justify-center">
        <div class="w-full h-[1.5px]" style="background:${t.footerLine};"></div>
        <span class="absolute text-[6px] font-black px-1 leading-tight rounded-[2px] border border-slate-300" style="background:${t.pageNumBg};color:${t.pageNumText};">2</span>
      </div>
    </div>`;
}

const QB_DESIGNS = Object.values(QB_DESIGN_THEMES).map(t => ({
  id: t.id,
  name: t.name,
  badge: t.badge,
  desc: t.desc,
  thumb: _qbBuildDesignThumb(t)
}));

function _qbTplEsc(str) {
  return String(str == null ? '' : str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/**
 * 발문·지문 내 파이프 표(| ... |, [표]) 및 <보기> 블록을 출판 교재 수준의 표·박스로 변환 (XSS 100% 방어)
 */
function qbFormatRichBlockHtml(rawStr, opts = {}) {
  const src = String(rawStr == null ? '' : rawStr).replace(/\r\n/g, '\n');
  if (!src) return '';
  const isChalk = !!opts.chalk;
  const thBg = isChalk ? '#1E293B' : (opts.headerBg || '#F1F5F9');
  const thColor = isChalk ? '#E2E8F0' : (opts.headerColor || '#0F172A');
  const tdBg = isChalk ? 'rgba(15,23,42,0.55)' : '#FFFFFF';
  const tdColor = isChalk ? '#F8FAFC' : '#1E293B';
  const borderCol = isChalk ? '#475569' : '#CBD5E1';
  const bogiBg = isChalk ? 'rgba(15,23,42,0.6)' : '#F8FAFC';
  const bogiLabelBg = isChalk ? '#1E293B' : '#FFFFFF';
  const fsTable = opts.tableFontSize || '0.9em';

  const isPipeRow = (ln) => {
    const t = ln.trim();
    if (!t || !t.includes('|')) return false;
    return t.split('|').length >= 2;
  };
  const isSepRow = (ln) => /^[\s|:\-─━]+$/.test(ln.trim()) && ln.includes('-');
  const parseCells = (ln) => {
    let t = ln.trim();
    if (t.startsWith('[') && t.endsWith(']') && t.includes('|')) {
      t = t.slice(1, -1).trim();
    }
    if (t.startsWith('|')) t = t.slice(1);
    if (t.endsWith('|')) t = t.slice(0, -1);
    return t.split('|').map(c => c.trim());
  };

  const lines = src.split('\n');
  const out = [];
  let i = 0;

  while (i < lines.length) {
    const cur = lines[i].trim();

    // 1) 단독 [표] 라벨 바로 뒤 파이프 표
    if (cur === '[표]' && i + 1 < lines.length && isPipeRow(lines[i + 1])) {
      i++;
      continue;
    }

    // 2) 연속 파이프 표 (2줄 이상)
    if (isPipeRow(lines[i]) && i + 1 < lines.length && (isPipeRow(lines[i + 1]) || isSepRow(lines[i + 1]))) {
      const tblLines = [];
      while (i < lines.length && (isPipeRow(lines[i]) || isSepRow(lines[i]))) {
        if (!isSepRow(lines[i])) tblLines.push(parseCells(lines[i]));
        i++;
      }
      if (tblLines.length >= 1) {
        const colCount = Math.max(...tblLines.map(r => r.length));
        const rowsHtml = tblLines.map((row, ri) => {
          const padded = row.concat(Array(Math.max(0, colCount - row.length)).fill(''));
          return `<tr>${padded.map(cell => ri === 0
            ? `<th style="border:1px solid ${borderCol};background:${thBg};color:${thColor};padding:4px 7px;font-weight:800;text-align:center;">${_qbTplEsc(cell)}</th>`
            : `<td style="border:1px solid ${borderCol};background:${tdBg};color:${tdColor};padding:4px 7px;text-align:center;">${_qbTplEsc(cell)}</td>`
          ).join('')}</tr>`;
        }).join('');
        out.push(`<div style="margin:7px 0;break-inside:avoid;overflow-x:auto;"><table style="width:100%;border-collapse:collapse;font-size:${fsTable};line-height:1.5;">${rowsHtml}</table></div>`);
        continue;
      }
    }

    // 3) <보기> 박스
    if (cur === '<보기>' || cur === '〈보기〉') {
      i++;
      const bogiItems = [];
      while (i < lines.length) {
        const bt = lines[i].trim();
        if (!bt && bogiItems.length > 0 && i + 1 < lines.length && /^\(단\s*,/.test(lines[i + 1].trim())) {
          i++;
          break;
        }
        if (/^\(단\s*,/.test(bt) && bogiItems.length > 0) {
          break;
        }
        if (bt) bogiItems.push(bt);
        i++;
      }
      if (bogiItems.length) {
        out.push(
          `<div style="position:relative;margin:10px 0 6px;padding:10px 11px 8px;border:1px solid ${borderCol};border-radius:7px;background:${bogiBg};break-inside:avoid;">` +
            `<span style="position:absolute;top:-8px;left:50%;transform:translateX(-50%);padding:0 8px;background:${bogiLabelBg};border:1px solid ${borderCol};border-radius:999px;font-size:0.78em;font-weight:800;color:${thColor};line-height:1.4;">&lt;보기&gt;</span>` +
            `<div style="line-height:1.68;color:${tdColor};">${bogiItems.map(line => `<div>${_qbTplEsc(line)}</div>`).join('')}</div>` +
          `</div>`
        );
        continue;
      }
    }

    // 4) 일반 줄
    if (cur === '') {
      if (out.length && !out[out.length - 1].endsWith('</div>')) {
        out.push('<div style="height:4px;"></div>');
      }
    } else {
      out.push(`<span>${_qbTplEsc(lines[i])}</span><br>`);
    }
    i++;
  }

  return out.join('').replace(/(?:<br>)+$/g, '');
}

/**
 * 상단 필 헤더 (디자인 폼 `개념설명.jpg`, `문제.jpg` 100% 시각 재현)
 * compact=true면 Step 3 미리보기용 축소 크기
 */
function qbRenderFormPillHeader(theme, titleText, compact = false) {
  const t = typeof theme === 'string' ? getQbDesignTheme(theme) : (theme || QB_DESIGN_THEMES.form_sky);
  const safeTitle = _qbTplEsc(titleText || '학습지');
  const outerH = compact ? 30 : 46;
  const fontSize = compact ? 9.5 : 15;
  const ruleW = compact ? '1.3px' : '1.9px';
  const padX = compact ? '6px' : '18px';
  const iconSz = compact ? 15 : 24;
  const sideW = compact ? 22 : 40;
  const leafW = compact ? 18 : 28;
  const pencilSz = compact ? 16 : 26;

  return `
    <div style="width:100%;padding:0 ${padX} ${compact ? 5 : 9}px;box-sizing:border-box;">
      <div style="position:relative;max-width:${compact ? '84%' : '76%'};margin:0 auto;padding-top:${compact ? 4 : 6}px;">
        <!-- 좌상단 나뭇잎 SVG -->
        <svg viewBox="0 0 36 30" style="position:absolute;top:-2px;left:${compact ? -9 : -15}px;width:${leafW}px;height:auto;z-index:2;pointer-events:none;" xmlns="http://www.w3.org/2000/svg">
          <path d="M18 26 C18 16, 12 10, 4 7 C7 16, 11 21, 18 23 Z" fill="${t.leafMain}" stroke="${t.leafDark}" stroke-width="0.9"/>
          <path d="M18 24 C19 14, 24 8, 32 4 C30 14, 25 20, 18 23 Z" fill="${t.leafDark}"/>
          <path d="M18 28 L18 17" stroke="${t.leafDark}" stroke-width="1.3" stroke-linecap="round"/>
          <path d="M13 13 C11 10, 9 7, 10 3 C14 5, 16 9, 16 13 Z" fill="${t.leafMain}"/>
        </svg>
        <!-- 메인 라운드 필 -->
        <div style="display:flex;align-items:center;height:${outerH}px;background:${t.primary};border-radius:999px;padding:${compact ? '3px' : '4px'};box-shadow:0 2px 6px rgba(15,23,42,0.10);position:relative;z-index:1;">
          <!-- 좌측 펼친 책 아이콘 -->
          <div style="width:${sideW}px;height:100%;display:flex;align-items:center;justify-content:center;flex-shrink:0;">
            <svg viewBox="0 0 28 24" style="width:${iconSz}px;height:${iconSz}px;" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M14 6.5 C11.2 4.6, 6.8 4.4, 3.5 5.8 L3.5 18.8 C6.8 17.5, 11.2 17.6, 14 19.6" stroke="#FFFFFF" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" fill="rgba(255,255,255,0.16)"/>
              <path d="M14 6.5 C16.8 4.6, 21.2 4.4, 24.5 5.8 L24.5 18.8 C21.2 17.5, 16.8 17.6, 14 19.6" stroke="#FFFFFF" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" fill="rgba(255,255,255,0.16)"/>
              <line x1="14" y1="6.5" x2="14" y2="19.6" stroke="#FFFFFF" stroke-width="1.5"/>
            </svg>
          </div>
          <!-- 중앙 흰색 점선 라운드 제목 박스 -->
          <div style="flex:1;height:100%;background:#FFFFFF;border-radius:999px;border:${compact ? '1px' : '1.4px'} dashed ${t.pillDash};display:flex;align-items:center;justify-content:center;padding:0 ${compact ? '8px' : '16px'};min-width:0;">
            <span style="font-size:${fontSize}px;font-weight:800;color:${t.pillTitle};letter-spacing:-0.3px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${safeTitle}</span>
          </div>
          <!-- 우측 연필 & 반짝임 SVG -->
          <div style="width:${sideW}px;height:100%;display:flex;align-items:center;justify-content:center;flex-shrink:0;position:relative;">
            <div style="width:${compact ? 18 : 30}px;height:${compact ? 18 : 30}px;background:#FFFFFF;border-radius:999px;display:flex;align-items:center;justify-content:center;">
              <svg viewBox="0 0 28 28" style="width:${pencilSz}px;height:${pencilSz}px;" xmlns="http://www.w3.org/2000/svg">
                <g transform="rotate(-45 14 14)">
                  <rect x="10.5" y="4" width="7" height="14" rx="1" fill="${t.primary}"/>
                  <rect x="10.5" y="4" width="7" height="3.2" rx="1" fill="#FDA4AF"/>
                  <polygon points="10.5,18 17.5,18 14,24" fill="#FDE68A"/>
                  <polygon points="12.7,21.8 15.3,21.8 14,24" fill="#1E293B"/>
                </g>
                <path d="M21 19 L22 21.3 L24.3 22.3 L22 23.3 L21 25.6 L20 23.3 L17.7 22.3 L20 21.3 Z" fill="${t.accent}"/>
              </svg>
            </div>
          </div>
        </div>
      </div>
    </div>
    <div style="width:100%;border-top:${ruleW} solid ${t.ruleColor};"></div>`;
}

/**
 * 정답과 해설 배너 헤더 (디자인 폼 `정답, 해설.jpg` 100% 시각 재현)
 */
function qbRenderAnswerBannerHeader(theme, titleText = '정답과 해설', compact = false) {
  const t = typeof theme === 'string' ? getQbDesignTheme(theme) : (theme || QB_DESIGN_THEMES.form_sky);
  const h = compact ? 28 : 44;
  const fs = compact ? 11 : 17.5;
  const ruleW = compact ? '1.3px' : '1.9px';
  const slashColor = t.answerSlash || '#FFFFFF';

  return `
    <div style="width:100%;padding:${compact ? 3 : 5}px ${compact ? 10 : 20}px ${compact ? 5 : 9}px;box-sizing:border-box;">
      <div style="position:relative;max-width:${compact ? '78%' : '70%'};height:${h}px;margin:0 auto;border-radius:999px;background:linear-gradient(90deg, ${t.answerGradStart} 0%, ${t.answerGradEnd} 50%, ${t.answerGradStart} 100%);display:flex;align-items:center;justify-content:center;overflow:hidden;box-shadow:0 2px 6px rgba(15,23,42,0.14);border:1.5px solid rgba(255,255,255,0.65);">
        <!-- 좌측 대각선 슬래시 -->
        <div style="position:absolute;left:${compact ? '12px' : '22px'};top:-10px;width:${compact ? '3px' : '4.5px'};height:80px;background:${slashColor};opacity:0.9;transform:rotate(32deg);"></div>
        <div style="position:absolute;left:${compact ? '21px' : '36px'};top:-10px;width:${compact ? '1.5px' : '2px'};height:80px;background:${slashColor};opacity:0.45;transform:rotate(32deg);"></div>
        <!-- 우측 대각선 슬래시 -->
        <div style="position:absolute;right:${compact ? '12px' : '22px'};top:-10px;width:${compact ? '3px' : '4.5px'};height:80px;background:${slashColor};opacity:0.9;transform:rotate(32deg);"></div>
        <div style="position:absolute;right:${compact ? '21px' : '36px'};top:-10px;width:${compact ? '1.5px' : '2px'};height:80px;background:${slashColor};opacity:0.45;transform:rotate(32deg);"></div>
        <span style="position:relative;z-index:2;color:#FFFFFF;font-size:${fs}px;font-weight:800;letter-spacing:${compact ? '0.5px' : '1.4px'};">${_qbTplEsc(titleText)}</span>
      </div>
    </div>
    <div style="width:100%;border-top:${ruleW} solid ${t.ruleColor};"></div>`;
}

/**
 * 1318 내신닷컴 벡터 미니 로고
 */
function qbRenderMiniLogo(compact = false) {
  const h = compact ? 15 : 22;
  const fsMain = compact ? 6.5 : 9.5;
  const fsUrl = compact ? 4 : 5.5;
  return `
    <div style="display:flex;align-items:center;gap:${compact ? 3 : 5}px;">
      <svg viewBox="0 0 42 32" style="height:${h}px;width:auto;display:block;" xmlns="http://www.w3.org/2000/svg">
        <path d="M21 28 C14 23, 6 22, 2 24 L2 28 C7 26, 14 27, 21 31 C28 27, 35 26, 40 28 L40 24 C36 22, 28 23, 21 28 Z" fill="#0F2547"/>
        <path d="M21 23 C14 18, 6 17, 2 19 L2 22 C7 20, 14 21, 21 26 C28 21, 35 20, 40 22 L40 19 C36 17, 28 18, 21 23 Z" fill="#F59E0B"/>
        <rect x="12" y="10" width="3.2" height="9" rx="1" fill="#0F2547"/>
        <rect x="17" y="6" width="3.2" height="13" rx="1" fill="#0F2547"/>
        <rect x="22" y="2" width="3.2" height="17" rx="1" fill="#00B0E1"/>
        <path d="M28 16 L35 5 L38 7 L31 18 Z" fill="#0F2547"/>
      </svg>
      <div style="line-height:1.05;border-left:1px solid #CBD5E1;padding-left:${compact ? 3 : 5}px;">
        <div style="font-size:${fsMain}px;font-weight:800;color:#0F2547;letter-spacing:-0.3px;">1318 <span style="color:#0F2547;">내신</span><span style="color:#F59E0B;">닷컴</span></div>
        <div style="font-size:${fsUrl}px;color:#64748B;font-weight:700;">(1318naesin.com)</div>
      </div>
    </div>`;
}

/**
 * 하단 푸터 (디자인 폼 공통: 컬러 수평선 + 중앙 접힌 페이지 배지 + 우측 1318 로고)
 */
function qbRenderFormFooter(theme, pageNum, compact = false) {
  const t = typeof theme === 'string' ? getQbDesignTheme(theme) : (theme || QB_DESIGN_THEMES.form_sky);
  const lineH = compact ? '1.3px' : '1.8px';
  const badgeW = compact ? 16 : 24;
  const badgeH = compact ? 16 : 24;
  const badgeFs = compact ? 8 : 10.5;
  const footH = compact ? 22 : 36;

  return `
    <div style="width:100%;margin-top:auto;flex-shrink:0;">
      <div style="position:relative;width:100%;border-top:${lineH} solid ${t.footerLine};">
        <!-- 중앙 접힌 모서리 페이지 번호 배지 -->
        <div style="position:absolute;left:50%;top:${compact ? 2 : 5}px;transform:translateX(-50%);width:${badgeW}px;height:${badgeH}px;background:${t.pageNumBg};border:1px solid #CBD5E1;border-radius:3px;display:flex;align-items:center;justify-content:center;font-size:${badgeFs}px;font-weight:800;color:${t.pageNumText};box-shadow:0 1px 2px rgba(15,23,42,0.08);">
          <span style="position:relative;z-index:1;border-bottom:1.2px solid ${t.pageNumText};line-height:1.1;padding:0 1px;">${pageNum}</span>
          <span style="position:absolute;right:0;bottom:0;width:0;height:0;border-left:5px solid transparent;border-bottom:5px solid #CBD5E1;"></span>
        </div>
      </div>
      <div style="height:${footH}px;display:flex;align-items:center;justify-content:flex-end;padding:0 ${compact ? 10 : 18}px;">
        ${qbRenderMiniLogo(compact)}
      </div>
    </div>`;
}

/**
 * 선택된 문항들에서 핵심 개념 카드 자동 수집 (중복 제거, 최대 maxCount개)
 */
function qbCollectConceptsForWorkbook(wb, maxCount = 6) {
  const qs = (wb && Array.isArray(wb.questions)) ? wb.questions : [];
  if (typeof getConceptInfographicForQuestion !== 'function') return [];
  const seen = new Set();
  const out = [];
  for (const q of qs) {
    const card = getConceptInfographicForQuestion(q);
    if (!card || !card.title) continue;
    const key = (q.concept_card && q.concept_card.svgKey) ? `${q.concept_card.svgKey}::${card.title}` : card.title;
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(card);
    if (out.length >= maxCount) break;
  }
  return out;
}

/**
 * 표지 오버레이 HTML (cover.jpg 안전 여백 준수: 상단 0~22% 풀폭 + 좌측 0~42% 중단)
 * - 우하단 학생 사진(x:40~100%, y:20~100%) 및 좌하단 1318 로고(x:0~52%, y:78~94%) 회피
 */
function _qbBuildCoverOverlayHtml(t, meta, compact = false) {
  const today = new Date();
  const dateStr = `${today.getFullYear()}.${String(today.getMonth() + 1).padStart(2, '0')}.${String(today.getDate()).padStart(2, '0')}`;
  const title = meta.title || `[${meta.subject || '전과목'}] 맞춤 학습지`;
  const subtitle = meta.subtitle || `${meta.grade || ''} ${meta.course || meta.subject || ''} 핵심 기출·변형 완성`.trim();
  const badgeText = [meta.subject, meta.grade, meta.course].filter(Boolean).join(' · ') || '1318 문제은행';
  const qCount = meta.qCount || 0;
  const colsLabel = meta.cols ? `${meta.cols}단 편집` : '2단 편집';

  if (compact) {
    return `
      <div style="position:relative;width:100%;aspect-ratio:210/297;background:#FFFFFF;overflow:hidden;border-radius:10px;">
        <img src="./assets/design-forms/cover.jpg" alt="표지" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:center;display:block;">
        <!-- 상단 안전 영역: 배지 + 제목 + 부제목 -->
        <div style="position:absolute;top:5.5%;left:7%;right:7%;z-index:2;text-align:center;">
          <div style="display:inline-flex;align-items:center;gap:4px;padding:2px 9px;border-radius:999px;background:${t.coverBadgeBg};color:${t.coverBadgeText};font-size:8px;font-weight:800;letter-spacing:0.2px;margin-bottom:5px;">
            ${_qbTplEsc(badgeText)}
          </div>
          <div style="font-size:15px;font-weight:800;color:${t.coverTitleColor};line-height:1.26;letter-spacing:-0.4px;word-break:keep-all;max-height:2.6em;overflow:hidden;">
            ${_qbTplEsc(title)}
          </div>
          <div style="font-size:8.5px;font-weight:700;color:${t.coverSubColor};margin-top:3px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">
            ${_qbTplEsc(subtitle)}
          </div>
        </div>
        <!-- 좌측 중단 안전 영역: 메타 정보 카드 (학생·로고와 겹침 없음) -->
        <div style="position:absolute;top:37%;left:7%;width:40%;z-index:2;background:${t.coverCardBg};border:1.2px solid ${t.coverCardBorder};border-radius:9px;padding:8px 9px;box-shadow:0 3px 10px rgba(15,23,42,0.06);">
          <div style="font-size:7px;font-weight:800;color:${t.primaryDark};letter-spacing:0.4px;text-transform:uppercase;margin-bottom:4px;border-bottom:1px solid ${t.coverCardBorder};padding-bottom:2px;">
            ${_qbTplEsc(t.name)}
          </div>
          <div style="display:flex;flex-direction:column;gap:2px;font-size:7.5px;line-height:1.5;color:#1E293B;">
            <div><b style="color:#475569;">학원</b> &nbsp;${_qbTplEsc(meta.academy || '1318 내신학원')}</div>
            ${meta.student ? `<div><b style="color:#475569;">학생</b> &nbsp;${_qbTplEsc(meta.student)}</div>` : ''}
            <div><b style="color:#475569;">구성</b> &nbsp;${qCount}문항 · ${colsLabel}</div>
            <div><b style="color:#475569;">발행</b> &nbsp;${dateStr}</div>
          </div>
          <div style="margin-top:5px;display:flex;gap:3px;flex-wrap:wrap;">
            ${meta.includeConcept ? `<span style="font-size:6.5px;font-weight:800;padding:1px 4px;border-radius:4px;background:${t.conceptTagBg};color:${t.conceptTagText};">개념정리</span>` : ''}
            ${meta.showQ !== false ? `<span style="font-size:6.5px;font-weight:800;padding:1px 4px;border-radius:4px;background:#F1F5F9;color:#334155;">실전문제</span>` : ''}
            ${meta.showA !== false ? `<span style="font-size:6.5px;font-weight:800;padding:1px 4px;border-radius:4px;background:${t.answerTagBg};color:${t.answerTagText};">정답·해설</span>` : ''}
          </div>
        </div>
      </div>`;
  }

  // 실제 A4 인쇄/PDF용 표지
  const coverImgSrc = (meta.coverImgUrl) || './assets/design-forms/cover.jpg';
  return `
    <section class="a4-sheet cover-sheet" style="position:relative;overflow:hidden;background:#FFFFFF;">
      <img src="${_qbTplEsc(coverImgSrc)}" alt="표지" style="position:absolute;inset:0;width:210mm;height:297mm;object-fit:cover;object-position:center;display:block;z-index:0;">
      <!-- 상단 안전 영역 -->
      <div style="position:absolute;top:17mm;left:16mm;right:16mm;z-index:2;text-align:center;">
        <div style="display:inline-flex;align-items:center;gap:6px;padding:5px 18px;border-radius:999px;background:${t.coverBadgeBg};color:${t.coverBadgeText};font-size:11pt;font-weight:800;letter-spacing:0.3px;margin-bottom:10px;">
          ${_qbTplEsc(badgeText)}
        </div>
        <h1 style="margin:0;font-size:26pt;font-weight:800;color:${t.coverTitleColor};line-height:1.25;letter-spacing:-0.8px;word-break:keep-all;">
          ${_qbTplEsc(title)}
        </h1>
        <p style="margin:8px 0 0;font-size:12pt;font-weight:700;color:${t.coverSubColor};letter-spacing:-0.2px;">
          ${_qbTplEsc(subtitle)}
        </p>
      </div>
      <!-- 좌측 중단 안전 영역: 메타 카드 -->
      <div style="position:absolute;top:106mm;left:16mm;width:74mm;z-index:2;background:${t.coverCardBg};border:1.6px solid ${t.coverCardBorder};border-radius:14px;padding:16px 18px;box-shadow:0 6px 18px rgba(15,23,42,0.06);">
        <div style="font-size:8.5pt;font-weight:800;color:${t.primaryDark};letter-spacing:0.5px;border-bottom:1.5px solid ${t.coverCardBorder};padding-bottom:6px;margin-bottom:10px;">
          ${_qbTplEsc(t.name)} · 학습지 안내
        </div>
        <table style="width:100%;border-collapse:collapse;font-size:9.8pt;color:#0F172A;line-height:1.9;">
          <tr><td style="color:#64748B;font-weight:700;width:44px;">학원</td><td style="font-weight:800;">${_qbTplEsc(meta.academy || '1318 내신학원')}</td></tr>
          ${meta.student ? `<tr><td style="color:#64748B;font-weight:700;">학생</td><td style="font-weight:800;">${_qbTplEsc(meta.student)}</td></tr>` : ''}
          <tr><td style="color:#64748B;font-weight:700;">문항</td><td style="font-weight:800;">총 ${qCount}문항 (${colsLabel})</td></tr>
          <tr><td style="color:#64748B;font-weight:700;">일자</td><td style="font-weight:700;">${dateStr}</td></tr>
        </table>
        <div style="margin-top:12px;padding-top:10px;border-top:1px dashed ${t.coverCardBorder};display:flex;gap:6px;flex-wrap:wrap;">
          ${meta.includeConcept ? `<span style="font-size:8pt;font-weight:800;padding:3px 8px;border-radius:6px;background:${t.conceptTagBg};color:${t.conceptTagText};">핵심 개념</span>` : ''}
          ${meta.showQ !== false ? `<span style="font-size:8pt;font-weight:800;padding:3px 8px;border-radius:6px;background:#E2E8F0;color:#1E293B;">실전 문제</span>` : ''}
          ${meta.showA !== false ? `<span style="font-size:8pt;font-weight:800;padding:3px 8px;border-radius:6px;background:${t.answerTagBg};color:${t.answerTagText};">정답·해설</span>` : ''}
        </div>
      </div>
    </section>`;
}

/**
 * Step 3 실시간 4탭 A4 미리보기 렌더러
 */
function qbRenderStep3PreviewHtml(state) {
  const t = getQbDesignTheme(state.design);
  const tab = state.previewTab || 'question';
  const qs = Array.isArray(state.draftQuestions) ? state.draftQuestions : [];
  const cols = state.columns || 2;
  const title = state.title || `[${state.subject || '과목'}] 맞춤 학습지`;
  const showQ = state.outputMode !== 'answers';
  const showA = state.outputMode !== 'questions';

  if (tab === 'cover') {
    return _qbBuildCoverOverlayHtml(t, {
      title,
      subtitle: state.subtitle,
      subject: state.subject,
      grade: state.grade,
      course: state.course,
      academy: state.academy,
      student: state.student,
      qCount: qs.length,
      cols,
      includeConcept: state.includeConcept !== false,
      showQ,
      showA
    }, true);
  }

  if (tab === 'concept') {
    const concepts = qbCollectConceptsForWorkbook({ questions: qs }, 2);
    const body = concepts.length ? concepts.map((c, idx) => `
      <div style="border:1px solid ${t.conceptCardBorder};border-radius:8px;padding:7px 9px;background:#FFFFFF;margin-bottom:7px;">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:4px;margin-bottom:4px;">
          <span style="font-size:8.5px;font-weight:800;color:${t.pillTitle};">
            <span style="display:inline-block;padding:1px 5px;border-radius:4px;background:${t.conceptTagBg};color:${t.conceptTagText};font-size:7px;margin-right:3px;">개념 ${idx + 1}</span>
            ${_qbTplEsc(c.title)}
          </span>
        </div>
        ${c.formula ? `<div style="font-size:6.8px;font-weight:700;padding:2.5px 6px;border-radius:5px;background:${t.primarySoft};color:${t.primaryDark};margin-bottom:4px;">${_qbTplEsc(c.formula)}</div>` : ''}
        ${c.svg ? `<div style="max-height:92px;overflow:hidden;border-radius:6px;margin-bottom:4px;" class="qb-prev-svg">${c.svg}</div>` : ''}
        ${Array.isArray(c.keyPoints) ? `<ul style="margin:0;padding-left:11px;font-size:6.8px;line-height:1.5;color:#334155;">${c.keyPoints.slice(0, 2).map(p => `<li>${_qbTplEsc(p)}</li>`).join('')}</ul>` : ''}
        ${c.examTrap ? `<div style="margin-top:4px;padding:2.5px 5px;border-radius:4px;background:${t.avoidBg};border:1px solid ${t.avoidBorder};font-size:6.4px;color:${t.avoidText};"><b>함정 주의:</b> ${_qbTplEsc(c.examTrap)}</div>` : ''}
      </div>`).join('')
      : `<div style="text-align:center;color:#94A3B8;font-size:9px;padding:40px 10px;">문항을 선택하면 관련 핵심 개념 카드가 자동으로 채워집니다.</div>`;

    return `
      <div style="width:100%;aspect-ratio:210/297;background:#FFFFFF;display:flex;flex-direction:column;padding-top:10px;overflow:hidden;font-family:'Nanum Gothic',sans-serif;">
        ${qbRenderFormPillHeader(t, '핵심 개념 정리', true)}
        <div style="flex:1;padding:10px 12px;overflow:hidden;">
          ${body}
        </div>
        ${qbRenderFormFooter(t, state.includeCover !== false ? 2 : 1, true)}
      </div>`;
  }

  if (tab === 'answer') {
    const sample = qs.slice(0, cols === 1 ? 4 : 6);
    const col1 = sample.filter((_, i) => i % 2 === 0);
    const col2 = sample.filter((_, i) => i % 2 === 1);
    const renderAnsCard = (q, origIdx) => `
      <div style="margin-bottom:7px;padding-bottom:6px;border-bottom:1px dashed #E2E8F0;">
        <div style="display:flex;align-items:center;gap:4px;margin-bottom:2px;">
          <span style="font-size:8px;font-weight:800;color:${t.qNumColor};">${origIdx + 1}번</span>
          <span style="font-size:7px;font-weight:800;padding:0.5px 4px;border-radius:4px;background:${t.answerTagBg};color:${t.answerTagText};">정답 ${_qbTplEsc(q.answer)}</span>
        </div>
        <div style="font-size:6.8px;line-height:1.5;color:#334155;">${_qbTplEsc(String(q.explanation || '').slice(0, 95))}${String(q.explanation || '').length > 95 ? '…' : ''}</div>
        ${q.avoidTip ? `<div style="margin-top:3px;padding:2px 4px;border-radius:3px;background:${t.avoidBg};border:1px solid ${t.avoidBorder};font-size:6.3px;line-height:1.35;color:${t.avoidText};"><b>오답 피하기:</b> ${_qbTplEsc(String(q.avoidTip).slice(0, 58))}${String(q.avoidTip).length > 58 ? '…' : ''}</div>` : ''}
      </div>`;

    const quickRow = qs.slice(0, 10).map((q, i) => {
      const ansRaw = String(q.answer || '');
      const shortAns = ansRaw.length > 5 ? '서답' : ansRaw;
      return `
      <div style="text-align:center;border:1px solid #CBD5E1;border-radius:3px;padding:1.5px 0;background:${t.primarySoft};">
        <div style="font-size:5.6px;color:#64748B;font-weight:700;">${i + 1}</div>
        <div style="font-size:6.5px;color:${t.qNumColor};font-weight:800;">${_qbTplEsc(shortAns)}</div>
      </div>`;
    }).join('');

    return `
      <div style="width:100%;aspect-ratio:210/297;background:#FFFFFF;display:flex;flex-direction:column;padding-top:10px;overflow:hidden;font-family:'Nanum Gothic',sans-serif;">
        ${qbRenderAnswerBannerHeader(t, '정답과 해설', true)}
        <div style="flex:1;display:grid;grid-template-columns:1fr 1fr;min-height:0;overflow:hidden;">
          <div style="padding:8px 9px;overflow:hidden;">
            <div style="margin-bottom:7px;padding:4px 5px;border-radius:5px;border:1px solid ${t.conceptCardBorder};background:#FFFFFF;">
              <div style="font-size:6.5px;font-weight:800;color:${t.primaryDark};margin-bottom:3px;">빠른 정답표</div>
              <div style="display:grid;grid-template-columns:repeat(5,1fr);gap:2px;">${quickRow}</div>
            </div>
            ${col1.map((q) => renderAnsCard(q, qs.indexOf(q))).join('')}
          </div>
          <div style="padding:8px 9px;border-left:1.3px solid ${t.ruleColor};overflow:hidden;">
            ${col2.map((q) => renderAnsCard(q, qs.indexOf(q))).join('')}
          </div>
        </div>
        ${qbRenderFormFooter(t, (state.includeCover !== false ? 1 : 0) + (state.includeConcept !== false ? 1 : 0) + 2, true)}
      </div>`;
  }

  // 기본: 'question' 탭 (디자인 폼 `문제.jpg` 구조)
  const previewCount = cols === 3 ? 9 : cols === 2 ? 6 : 4;
  const sampleQs = qs.slice(0, previewCount);
  const buckets = Array.from({ length: cols }, () => []);
  sampleQs.forEach((q, idx) => buckets[idx % cols].push({ q, idx }));
  const sp = Math.max(6, Math.round((Number(state.spacing) || 18) * 0.42));

  return `
    <div style="width:100%;aspect-ratio:210/297;background:#FFFFFF;display:flex;flex-direction:column;padding-top:10px;overflow:hidden;font-family:'Nanum Gothic',sans-serif;">
      ${qbRenderFormPillHeader(t, title, true)}
      <div style="flex:1;display:grid;grid-template-columns:repeat(${cols},minmax(0,1fr));min-height:0;overflow:hidden;">
        ${buckets.map((list, ci) => `
          <div style="padding:8px ${cols === 3 ? 5 : 8}px;${ci > 0 ? `border-left:1.3px solid ${t.ruleColor};` : ''}overflow:hidden;">
            ${list.map(({ q, idx }) => {
              const prevQ = idx > 0 ? sampleQs[idx - 1] : null;
              const pTrim = String(q.passage || '').trim();
              const showMiniPassage = !!pTrim && (!prevQ || String(prevQ.passage || '').trim() !== pTrim);
              return `
              <div style="margin-bottom:${sp}px;">
                ${showMiniPassage ? `<div style="font-size:${cols === 3 ? 5.6 : 6.1}px;line-height:1.45;color:#334155;background:#F8FAFC;border:1px solid #CBD5E1;border-radius:4px;padding:3px 4px;margin-bottom:3px;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;">${_qbTplEsc(pTrim.replace(/\s+/g, ' '))}</div>` : ''}
                <div style="font-size:${cols === 3 ? 6.6 : 7.4}px;line-height:1.55;color:#0F172A;">
                  <b style="color:${t.qNumColor};font-size:${cols === 3 ? 7.4 : 8.4}px;">${String(idx + 1).padStart(2, '0')}.</b>
                  ${state.showLevel ? `<span style="font-size:5.8px;padding:0.5px 3px;border-radius:3px;background:${t.conceptTagBg};color:${t.conceptTagText};font-weight:800;margin:0 2px;">${_qbTplEsc(q.level || '중')}</span>` : ''}
                  ${state.showUnit && q.unit ? `<span style="font-size:5.6px;color:#64748B;margin-right:2px;">[${_qbTplEsc(q.unit)}]</span>` : ''}
                  ${(() => {
                    const cleanPreview = String(q.stem || '').split(/\n\s*(?:\[표\]|\||<보기>|〈보기〉)/)[0].replace(/\s+/g, ' ').trim();
                    const lim = cols === 3 ? 48 : 76;
                    return _qbTplEsc(cleanPreview.slice(0, lim)) + (cleanPreview.length > lim ? '…' : '');
                  })()}
                </div>
                ${q.image_url ? `<div style="text-align:center;margin:3px 0;"><img src="${_qbTplEsc(q.image_url)}" style="max-width:92%;max-height:${cols === 3 ? 34 : 46}px;object-fit:contain;display:inline-block;"></div>` : ''}
                ${Array.isArray(q.choices) && q.choices.length
                  ? `<div style="font-size:${cols === 3 ? 5.8 : 6.4}px;line-height:1.45;color:#334155;margin-top:2px;">${q.choices.slice(0, 5).map(c => `<div style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${_qbTplEsc(c)}</div>`).join('')}</div>`
                  : `<div style="height:18px;border:1px dashed #CBD5E1;border-radius:4px;margin-top:3px;"></div>`}
              </div>`;
            }).join('')}
          </div>`).join('')}
      </div>
      ${qbRenderFormFooter(t, (state.includeCover !== false ? 1 : 0) + (state.includeConcept !== false ? 1 : 0) + 1, true)}
    </div>`;
}

/**
 * 실전 다페이지 A4 PDF / 인쇄 팝업 엔진 (디자인 폼 4단 구성 + 자동 페이지네이션)
 */
function printQbWorkbookV2(wb) {
  const win = window.open('', '_blank', 'width=980,height=1040');
  if (!win) {
    alert('팝업 차단을 해제한 뒤 다시 인쇄를 눌러주세요.');
    return;
  }

  const t = getQbDesignTheme(wb.design);
  const cols = Number(wb.columns) === 3 ? 3 : Number(wb.columns) === 1 ? 1 : 2;
  const showQ = wb.outputMode !== 'answers';
  const showA = wb.outputMode !== 'questions';
  const includeCover = wb.includeCover !== false;
  const includeConcept = wb.includeConcept !== false && showQ;
  const spacingPx = Math.max(12, Math.min(48, Number(wb.spacing) || 20));
  const title = wb.title || `[${wb.subject || '전과목'}] 맞춤 학습지`;
  const coverImgUrl = new URL('./assets/design-forms/cover.jpg', window.location.href).href;
  const qs = Array.isArray(wb.questions) ? wb.questions : [];
  const concepts = includeConcept ? qbCollectConceptsForWorkbook(wb, 6) : [];

  const headerConceptHtml = qbRenderFormPillHeader(t, '핵심 개념 정리', false);
  const headerQuestionHtml = qbRenderFormPillHeader(t, title, false);
  const headerAnswerHtml = qbRenderAnswerBannerHeader(t, '정답과 해설', false);
  const miniLogoHtml = qbRenderMiniLogo(false);

  const coverHtml = includeCover ? _qbBuildCoverOverlayHtml(t, {
    title,
    subtitle: wb.subtitle,
    subject: wb.subject,
    grade: wb.grade,
    course: wb.course,
    academy: wb.academy,
    student: wb.student,
    qCount: qs.length,
    cols,
    includeConcept: concepts.length > 0,
    showQ,
    showA,
    coverImgUrl
  }, false) : '';

  // 인쇄용 원천 블록(측정 후 자동 분할 배치)
  const conceptBlocksHtml = concepts.map((c, idx) => `
    <div class="m-block concept-card" style="border:1.3px solid ${t.conceptCardBorder};border-radius:11px;padding:9px 13px;background:#FFFFFF;margin-bottom:10px;">
      <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:5px;">
        <div style="font-size:10.5pt;font-weight:800;color:${t.pillTitle};">
          <span style="display:inline-block;padding:1.5px 7px;border-radius:5px;background:${t.conceptTagBg};color:${t.conceptTagText};font-size:8pt;margin-right:5px;vertical-align:middle;">핵심 개념 ${idx + 1}</span>
          ${_qbTplEsc(c.title)}
        </div>
        ${c.badge ? `<span style="font-size:7.4pt;font-weight:700;color:#64748B;">${_qbTplEsc(c.badge)}</span>` : ''}
      </div>
      ${c.formula ? `<div style="font-size:8.6pt;font-weight:800;padding:4px 9px;border-radius:7px;background:${t.primarySoft};color:${t.primaryDark};border-left:3px solid ${t.primary};margin-bottom:6px;">${_qbTplEsc(c.formula)}</div>` : ''}
      ${c.svg ? `<div style="margin:4px 0 6px;" class="print-svg-wrap">${c.svg}</div>` : ''}
      ${Array.isArray(c.keyPoints) && c.keyPoints.length ? `
        <ul style="margin:4px 0;padding-left:16px;font-size:8.4pt;line-height:1.55;color:#1E293B;">
          ${c.keyPoints.map(p => `<li style="margin-bottom:1.5px;">${_qbTplEsc(p)}</li>`).join('')}
        </ul>` : ''}
      ${Array.isArray(c.compareRows) && c.compareRows.length > 1 ? `
        <table style="width:100%;border-collapse:collapse;font-size:7.8pt;margin-top:5px;">
          ${c.compareRows.map((row, ri) => `
            <tr>${row.map(cell => ri === 0
              ? `<th style="border:1px solid #CBD5E1;background:${t.primarySoft};color:${t.primaryDark};padding:2.5px 5px;font-weight:800;">${_qbTplEsc(cell)}</th>`
              : `<td style="border:1px solid #CBD5E1;padding:2.5px 5px;text-align:center;color:#1E293B;">${_qbTplEsc(cell)}</td>`
            ).join('')}</tr>`).join('')}
        </table>` : ''}
      ${c.examTrap ? `<div style="margin-top:6px;padding:4.5px 8px;border-radius:7px;background:${t.avoidBg};border:1px solid ${t.avoidBorder};font-size:8pt;line-height:1.45;color:${t.avoidText};"><b>내신 함정 주의:</b> ${_qbTplEsc(c.examTrap)}</div>` : ''}
    </div>`).join('');

  // 학생용 문제지에는 학교 출처를 출력하지 않음 + 국어 긴 지문/공통 지문 자동 묶기 & 문단 분할 렌더링
  const fsStem = cols === 3 ? '8.4pt' : cols === 2 ? '9.3pt' : '10.2pt';
  const fsChoice = cols === 3 ? '8pt' : cols === 2 ? '8.9pt' : '9.8pt';

  const splitPassageChunks = (rawText, maxChars = 520) => {
    const clean = String(rawText || '').replace(/\r\n/g, '\n').trim();
    if (!clean) return [];
    const paras = clean.split(/\n+/);
    const chunks = [];
    let buf = '';
    for (const p of paras) {
      const candidate = buf ? `${buf}\n${p}` : p;
      if (buf && candidate.length > maxChars) {
        chunks.push(buf);
        buf = p;
      } else {
        buf = candidate;
      }
      while (buf.length > maxChars + 220) {
        const cut = buf.lastIndexOf('.', maxChars + 120);
        const idx = cut > maxChars * 0.55 ? cut + 1 : maxChars;
        chunks.push(buf.slice(0, idx).trim());
        buf = buf.slice(idx).trim();
      }
    }
    if (buf) chunks.push(buf);
    return chunks;
  };

  const qParts = [];
  let qi = 0;
  while (qi < qs.length) {
    const q = qs[qi];
    const pText = String(q.passage || '').trim();
    let groupEnd = qi;
    if (pText) {
      while (groupEnd + 1 < qs.length && String(qs[groupEnd + 1].passage || '').trim() === pText) {
        groupEnd++;
      }
      const startNo = String(qi + 1).padStart(2, '0');
      const endNo = String(groupEnd + 1).padStart(2, '0');
      const label = groupEnd > qi ? `[${startNo}~${endNo}] 다음 글을 읽고 물음에 답하시오.` : `[${startNo}] 다음 글을 읽고 물음에 답하시오.`;
      qParts.push(`<div class="m-block" style="margin:6px 0 4px;padding:4px 8px;border-left:3.5px solid ${t.primary};background:${t.primarySoft};font-size:${fsStem};font-weight:800;color:${t.primaryDark};">${label}</div>`);

      const pChunks = splitPassageChunks(pText, cols === 1 ? 780 : 500);
      pChunks.forEach((chunk, ci) => {
        const isFirst = ci === 0;
        const isLast = ci === pChunks.length - 1;
        const bt = isFirst ? '1px solid #CBD5E1' : '1px dashed #CBD5E1';
        const bb = isLast ? '1px solid #CBD5E1' : 'none';
        const rad = isFirst && isLast ? '7px' : (isFirst ? '7px 7px 0 0' : (isLast ? '0 0 7px 7px' : '0'));
        const mb = isLast ? '10px' : '0';
        qParts.push(`<div class="m-block" style="margin:0 0 ${mb};padding:8px 11px;background:#F8FAFC;border-left:1px solid #CBD5E1;border-right:1px solid #CBD5E1;border-top:${bt};border-bottom:${bb};border-radius:${rad};font-size:${fsChoice};line-height:1.78;color:#1E293B;word-break:keep-all;">${qbFormatRichBlockHtml(chunk, { headerBg: t.primarySoft, headerColor: t.primaryDark, tableFontSize: fsChoice })}</div>`);
      });
    }

    for (let gj = qi; gj <= groupEnd; gj++) {
      const gq = qs[gj];
      const isObj = Array.isArray(gq.choices) && gq.choices.length > 0;
      qParts.push(`
      <div class="m-block q-block" style="padding-bottom:${spacingPx}px;">
        <div style="font-size:${fsStem};line-height:1.78;color:#0F172A;word-break:keep-all;">
          <span style="font-weight:800;font-size:${cols === 3 ? '9.5pt' : '10.8pt'};color:${t.qNumColor};margin-right:4px;">${String(gj + 1).padStart(2, '0')}.</span>
          ${wb.showLevel !== false && gq.level ? `<span style="font-size:7.2pt;font-weight:800;padding:1px 5px;border-radius:4px;background:${t.conceptTagBg};color:${t.conceptTagText};margin-right:4px;vertical-align:middle;">${_qbTplEsc(gq.level)}</span>` : ''}
          ${wb.showUnit !== false && gq.unit ? `<span style="font-size:7.2pt;color:#64748B;margin-right:4px;">[${_qbTplEsc(gq.unit)}]</span>` : ''}
          ${qbFormatRichBlockHtml(gq.stem, { headerBg: t.primarySoft, headerColor: t.primaryDark, tableFontSize: fsChoice })}
        </div>
        ${gq.image_url ? `<div style="text-align:center;margin:9px 0;"><img src="${_qbTplEsc(gq.image_url)}" alt="문항 그림" style="max-width:96%;max-height:${cols === 3 ? '150px' : '220px'};object-fit:contain;display:inline-block;"></div>` : ''}
        ${isObj
          ? `<div style="margin-top:6px;padding-left:4px;font-size:${fsChoice};line-height:1.76;color:#1E293B;">${gq.choices.map(c => `<div style="margin-bottom:2px;word-break:keep-all;">${_qbTplEsc(c)}</div>`).join('')}</div>`
          : `<div style="margin-top:8px;border:1px solid #CBD5E1;border-radius:6px;padding:6px 10px;">
               <div style="font-size:7.4pt;font-weight:700;color:#94A3B8;margin-bottom:6px;">[답안 작성란]</div>
               <div style="border-bottom:1px dashed #CBD5E1;height:20px;"></div>
               <div style="border-bottom:1px dashed #CBD5E1;height:22px;"></div>
               <div style="border-bottom:1px dashed #CBD5E1;height:22px;"></div>
             </div>`}
      </div>`);
    }
    qi = groupEnd + 1;
  }
  const questionBlocksHtml = qParts.join('');

  // 빠른 정답표 (정답·해설 1열 최상단)
  const quickGridHtml = `
    <div class="m-block" style="margin-bottom:14px;border:1.3px solid ${t.conceptCardBorder};border-radius:9px;padding:9px 10px;background:#FFFFFF;">
      <div style="font-size:9pt;font-weight:800;color:${t.primaryDark};margin-bottom:6px;display:flex;justify-content:space-between;align-items:center;">
        <span>빠른 정답표</span>
        <span style="font-size:7.4pt;color:#64748B;">총 ${qs.length}문항</span>
      </div>
      <div style="display:grid;grid-template-columns:repeat(5,1fr);gap:4px;">
        ${qs.map((q, i) => {
          const ansRaw = String(q.answer || '');
          const shortAns = ansRaw.length > 6 ? '서답' : ansRaw;
          return `
            <div style="border:1px solid #CBD5E1;border-radius:5px;padding:3px 2px;text-align:center;background:${t.primarySoft};">
              <div style="font-size:6.8pt;font-weight:700;color:#64748B;">${String(i + 1).padStart(2, '0')}</div>
              <div style="font-size:8.2pt;font-weight:800;color:${t.qNumColor};white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${_qbTplEsc(shortAns)}</div>
            </div>`;
        }).join('')}
      </div>
    </div>`;

  const answerBlocksHtml = quickGridHtml + qs.map((q, i) => `
    <div class="m-block a-block" style="margin-bottom:13px;padding-bottom:10px;border-bottom:1px dashed #CBD5E1;">
      <div style="display:flex;align-items:center;gap:6px;margin-bottom:4px;flex-wrap:wrap;">
        <span style="font-size:10pt;font-weight:800;color:${t.qNumColor};">${String(i + 1).padStart(2, '0')}번</span>
        <span style="font-size:8.2pt;font-weight:800;padding:1.5px 7px;border-radius:5px;background:${t.answerTagBg};color:${t.answerTagText};">정답: ${_qbTplEsc(q.answer)}</span>
        ${q.level ? `<span style="font-size:7pt;font-weight:700;color:#64748B;">난이도 ${_qbTplEsc(q.level)}</span>` : ''}
      </div>
      <div style="font-size:8.6pt;line-height:1.7;color:#1E293B;word-break:keep-all;">
        ${_qbTplEsc(q.explanation || '해설이 등록되지 않았습니다.').replace(/\n/g, '<br>')}
      </div>
      ${q.avoidTip ? `
        <div style="margin-top:6px;padding:5px 8px;border-radius:6px;background:${t.avoidBg};border:1px solid ${t.avoidBorder};font-size:8pt;line-height:1.55;color:${t.avoidText};word-break:keep-all;">
          <b>오답 피하기:</b> ${_qbTplEsc(q.avoidTip).replace(/\n/g, '<br>')}
        </div>` : ''}
    </div>`).join('');

  const footerCfgJson = JSON.stringify({
    footerLine: t.footerLine,
    pageNumBg: t.pageNumBg,
    pageNumText: t.pageNumText,
    ruleColor: t.ruleColor,
    cols,
    showQ,
    showA,
    includeConcept: concepts.length > 0
  });

  win.document.write(`<!DOCTYPE html>
<html lang="ko">
<head>
<meta charset="UTF-8">
<title>${_qbTplEsc(title)} - ${_qbTplEsc(t.name)}</title>
<link href="https://fonts.googleapis.com/css2?family=Nanum+Gothic:wght@400;700;800&display=swap" rel="stylesheet">
<style>
  @page { size: A4 portrait; margin: 0; }
  * { box-sizing: border-box; }
  html, body {
    margin: 0;
    padding: 0;
    font-family: 'Nanum Gothic', 'Malgun Gothic', sans-serif;
    background: #E2E8F0;
    color: #0F172A;
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
  }
  .toolbar {
    position: sticky;
    top: 0;
    z-index: 50;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    padding: 10px 20px;
    background: #0F172A;
    color: #FFFFFF;
    box-shadow: 0 4px 12px rgba(15, 23, 42, 0.25);
  }
  .toolbar-btn {
    border: none;
    border-radius: 8px;
    padding: 8px 16px;
    font-family: inherit;
    font-size: 13px;
    font-weight: 800;
    cursor: pointer;
  }
  .pages-wrap {
    padding: 18px 0 36px;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 18px;
  }
  .a4-sheet {
    width: 210mm;
    height: 297mm;
    background: #FFFFFF;
    box-shadow: 0 10px 30px rgba(15, 23, 42, 0.16);
    display: flex;
    flex-direction: column;
    overflow: hidden;
    page-break-after: always;
    break-after: page;
  }
  .a4-sheet:last-child {
    page-break-after: auto;
    break-after: auto;
  }
  .sheet-head {
    padding-top: 11mm;
    flex-shrink: 0;
  }
  .sheet-body {
    flex: 1;
    min-height: 0;
    display: grid;
    overflow: hidden;
  }
  .sheet-col {
    padding: 12px 14px;
    overflow: hidden;
    min-width: 0;
  }
  .sheet-col.cols-1 {
    padding: 14px 20mm;
  }
  .sheet-col.cols-2 {
    padding: 12px 11mm;
  }
  .sheet-col.cols-3 {
    padding: 11px 6.5mm;
  }
  .sheet-col.has-divider {
    border-left: 1.6px solid ${t.ruleColor};
  }
  .print-svg-wrap svg {
    display: block;
    width: auto;
    max-width: 100%;
    height: auto;
    max-height: 162px;
    margin: 0 auto;
  }
  #measure-stage {
    position: fixed;
    left: -9999px;
    top: 0;
    visibility: hidden;
    pointer-events: none;
  }
  @media print {
    html, body { background: #FFFFFF !important; }
    .no-print { display: none !important; }
    .pages-wrap { padding: 0 !important; gap: 0 !important; display: block !important; }
    .a4-sheet { box-shadow: none !important; margin: 0 !important; }
  }
</style>
</head>
<body>
  <div class="toolbar no-print">
    <div style="display:flex;align-items:center;gap:10px;">
      <span style="padding:3px 10px;border-radius:999px;background:${t.primary};color:#FFFFFF;font-size:11px;font-weight:800;">${_qbTplEsc(t.name)}</span>
      <span style="font-size:13px;font-weight:800;">${_qbTplEsc(title)}</span>
      <span id="pageCountBadge" style="font-size:12px;color:#94A3B8;font-weight:700;">페이지 계산 중…</span>
    </div>
    <div style="display:flex;align-items:center;gap:8px;">
      <button class="toolbar-btn" style="background:#00B0E1;color:#FFFFFF;" onclick="window.print()">🖨️ PDF 저장 / 인쇄하기</button>
      <button class="toolbar-btn" style="background:#334155;color:#FFFFFF;" onclick="window.close()">닫기</button>
    </div>
  </div>

  <div class="pages-wrap" id="pagesRoot">${coverHtml}</div>

  <!-- 숨김 템플릿 & 측정 스테이지 -->
  <template id="tpl-head-concept">${headerConceptHtml}</template>
  <template id="tpl-head-question">${headerQuestionHtml}</template>
  <template id="tpl-head-answer">${headerAnswerHtml}</template>
  <template id="tpl-mini-logo">${miniLogoHtml}</template>
  <div id="src-concepts" style="display:none;">${conceptBlocksHtml}</div>
  <div id="src-questions" style="display:none;">${questionBlocksHtml}</div>
  <div id="src-answers" style="display:none;">${answerBlocksHtml}</div>
  <div id="measure-stage"></div>

  <script>
    (function() {
      var CFG = ${footerCfgJson};

      function buildFooter(pageNum) {
        return '<div style="width:100%;margin-top:auto;flex-shrink:0;">' +
          '<div style="position:relative;width:100%;border-top:1.8px solid ' + CFG.footerLine + ';">' +
            '<div style="position:absolute;left:50%;top:5px;transform:translateX(-50%);width:24px;height:24px;background:' + CFG.pageNumBg + ';border:1px solid #CBD5E1;border-radius:3px;display:flex;align-items:center;justify-content:center;font-size:10.5px;font-weight:800;color:' + CFG.pageNumText + ';box-shadow:0 1px 2px rgba(15,23,42,0.08);">' +
              '<span style="position:relative;z-index:1;border-bottom:1.2px solid ' + CFG.pageNumText + ';line-height:1.1;padding:0 1px;">' + pageNum + '</span>' +
              '<span style="position:absolute;right:0;bottom:0;width:0;height:0;border-left:5px solid transparent;border-bottom:5px solid #CBD5E1;"></span>' +
            '</div>' +
          '</div>' +
          '<div style="height:36px;display:flex;align-items:center;justify-content:flex-end;padding:0 18px;">' +
            document.getElementById('tpl-mini-logo').innerHTML +
          '</div>' +
        '</div>';
      }

      function createSheet(headerHtml, numCols, pageNum) {
        var sheet = document.createElement('section');
        sheet.className = 'a4-sheet';
        sheet.innerHTML =
          '<div class="sheet-head">' + headerHtml + '</div>' +
          '<div class="sheet-body" style="grid-template-columns:repeat(' + numCols + ',minmax(0,1fr));"></div>' +
          buildFooter(pageNum);
        var body = sheet.querySelector('.sheet-body');
        var colsArr = [];
        for (var c = 0; c < numCols; c++) {
          var col = document.createElement('div');
          col.className = 'sheet-col cols-' + numCols + (c > 0 ? ' has-divider' : '');
          body.appendChild(col);
          colsArr.push(col);
        }
        return { sheet: sheet, body: body, cols: colsArr };
      }

      function paginateInto(root, srcId, headerHtml, numCols, startPageNum) {
        var src = document.getElementById(srcId);
        if (!src) return startPageNum;
        var blocks = Array.prototype.slice.call(src.querySelectorAll('.m-block'));
        if (!blocks.length) return startPageNum;

        var pageNum = startPageNum;
        var cur = createSheet(headerHtml, numCols, pageNum);
        root.appendChild(cur.sheet);

        var colIdx = 0;
        var curCol = cur.cols[0];
        var padStyle = window.getComputedStyle(curCol);
        var colInnerH = cur.body.clientHeight - parseFloat(padStyle.paddingTop) - parseFloat(padStyle.paddingBottom) - 4;
        if (colInnerH < 200) colInnerH = 880;
        var usedH = 0;

        for (var i = 0; i < blocks.length; i++) {
          var node = blocks[i].cloneNode(true);
          curCol.appendChild(node);
          var bh = node.getBoundingClientRect().height;
          // 현재 컬럼이 이미 채워진 상태에서 넘치면 다음 컬럼/페이지로 이동 (단일 초대형 블록은 무한루프 방지)
          if (usedH > 0 && usedH + bh > colInnerH) {
            curCol.removeChild(node);
            colIdx++;
            if (colIdx >= numCols) {
              pageNum++;
              cur = createSheet(headerHtml, numCols, pageNum);
              root.appendChild(cur.sheet);
              colIdx = 0;
            }
            curCol = cur.cols[colIdx];
            usedH = 0;
            curCol.appendChild(node);
            usedH = node.getBoundingClientRect().height;
          } else {
            usedH += bh;
          }
        }
        return pageNum + 1;
      }

      function waitAssets() {
        var imgs = Array.prototype.slice.call(document.querySelectorAll('img'));
        var imgPromises = imgs.map(function(img) {
          if (img.complete) return Promise.resolve();
          return new Promise(function(res) {
            img.addEventListener('load', res, { once: true });
            img.addEventListener('error', res, { once: true });
          });
        });
        var fontPromise = (document.fonts && document.fonts.ready) ? document.fonts.ready : Promise.resolve();
        var guard = new Promise(function(res) { setTimeout(res, 2500); });
        return Promise.race([Promise.all([fontPromise].concat(imgPromises)), guard]);
      }

      function run() {
        waitAssets().then(function() {
          var root = document.getElementById('pagesRoot');
          var nextPage = root.querySelectorAll('.a4-sheet').length + 1;

          if (CFG.includeConcept) {
            nextPage = paginateInto(root, 'src-concepts', document.getElementById('tpl-head-concept').innerHTML, 1, nextPage);
          }
          if (CFG.showQ) {
            nextPage = paginateInto(root, 'src-questions', document.getElementById('tpl-head-question').innerHTML, CFG.cols, nextPage);
          }
          if (CFG.showA) {
            nextPage = paginateInto(root, 'src-answers', document.getElementById('tpl-head-answer').innerHTML, 2, nextPage);
          }

          var totalPages = root.querySelectorAll('.a4-sheet').length;
          var badge = document.getElementById('pageCountBadge');
          if (badge) badge.textContent = '총 ' + totalPages + '쪽';

          setTimeout(function() {
            try { window.print(); } catch (_) {}
          }, 350);
        });
      }

      if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', run);
      } else {
        run();
      }
    })();
  <\/script>
</body>
</html>`);
  win.document.close();
}

// 전역 노출
window.QB_DESIGN_THEMES = QB_DESIGN_THEMES;
window.QB_DESIGNS = QB_DESIGNS;
window.getQbDesignTheme = getQbDesignTheme;
window.qbRenderFormPillHeader = qbRenderFormPillHeader;
window.qbRenderAnswerBannerHeader = qbRenderAnswerBannerHeader;
window.qbRenderFormFooter = qbRenderFormFooter;
window.qbCollectConceptsForWorkbook = qbCollectConceptsForWorkbook;
window.qbRenderStep3PreviewHtml = qbRenderStep3PreviewHtml;
window.printQbWorkbookV2 = printQbWorkbookV2;
