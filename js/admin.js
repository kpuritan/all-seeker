/**
 * 1318내신닷컴 - 관리자 페이지 (자료 등록 / 수정 / 삭제 / 공개 전환)
 * 화면에서 메뉴만 숨기는 것이 아니라, DB의 보안 규칙(RLS)이 관리자만 쓰기를 허용합니다.
 */
const adminState = {
  activeTab: 'products', // 'products' | 'qbank'
  editingId: null,   // 수정 중인 자료 id (null이면 신규 등록)
  showForm: false,
  removeImages: {},  // 저장 때 지울 이미지 칸 (예: { af_thumb: true })
  pendingFile: null, // 선택한 판매 파일(PDF/HWP) 백업 보관 (DOM 리렌더 대비)
  filesByProduct: {}, // { [productId]: { product_id, file_path, file_name } }
  filesLoading: false,
  filesLoadedForUser: null,
  busy: false,
  message: '',
  messageType: 'info'
};

function esc(v) {
  return String(v == null ? '' : v)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function isAdminUser() {
  return !!(authState.user && authState.profile && authState.profile.role === 'admin');
}

function adminSwitchTab(tab) {
  adminState.activeTab = tab === 'qbank' ? 'qbank' : 'products';
  renderApp();
  if (adminState.activeTab === 'qbank' && typeof qbaEnsureLoaded === 'function') {
    qbaEnsureLoaded(false);
  }
}

function openAdminQBankManager(subject) {
  if (!isAdminUser()) {
    if (typeof showToast === 'function') showToast('관리자 로그인이 필요합니다.', 'error');
    return;
  }
  adminState.activeTab = 'qbank';
  if (subject && typeof qbAdminState !== 'undefined') {
    qbAdminState.subject = subject;
    qbAdminState.course = '전체';
    qbAdminState.unit = '전체';
    qbAdminState.subUnit = '전체';
    qbAdminState.familyRootId = null;
    qbAdminState.page = 1;
  }
  navigateTo('admin');
  if (typeof qbaEnsureLoaded === 'function') qbaEnsureLoaded(false);
}

function renderAdminPage() {
  if (!authState.client) {
    return adminNotice('로그인 서버가 연결되지 않았습니다.');
  }
  if (!authState.user) {
    return adminNotice('관리자 로그인이 필요합니다. 오른쪽 위 로그인 버튼을 눌러주세요.');
  }
  if (!authState.profile) {
    return adminNotice('회원 정보를 불러오는 중입니다...');
  }
  if (!isAdminUser()) {
    return adminNotice('관리자만 접근할 수 있는 페이지입니다.');
  }

  const items = catalogState.dbProducts;
  const activeTab = adminState.activeTab === 'qbank' ? 'qbank' : 'products';
  const editing = adminState.editingId
    ? items.find(p => p.id === adminState.editingId)
    : null;

  if (activeTab === 'products' && authState.user && adminState.filesLoadedForUser !== authState.user.id && !adminState.filesLoading) {
    setTimeout(() => adminLoadFiles(false), 0);
  }

  return `
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 class="text-2xl font-black text-slate-900">관리자 페이지</h1>
          <p class="text-xs text-slate-500 mt-1">${activeTab === 'qbank' ? '문제은행 문항의 글씨·선지·정답·해설·그림을 클릭 한 번으로 바로 수정할 수 있습니다.' : `자료를 등록하면 사이트에 바로 반영됩니다. (현재 DB 등록 ${items.length}개)`}</p>
        </div>
        <div class="flex flex-wrap items-center gap-2">
          <div class="inline-flex p-1 rounded-xl bg-slate-100 border border-slate-200">
            <button type="button" onclick="adminSwitchTab('products')" class="px-3.5 py-2 rounded-lg text-xs font-extrabold transition ${activeTab === 'products' ? 'bg-[#1A365D] text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'}">📦 마켓 자료 관리 (${items.length})</button>
            <button type="button" onclick="adminSwitchTab('qbank')" class="px-3.5 py-2 rounded-lg text-xs font-extrabold transition ${activeTab === 'qbank' ? 'bg-[#00B0E1] text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'}">📝 문제은행 문항 관리</button>
          </div>
          ${activeTab === 'products' ? `<button onclick="adminOpenForm(null)" class="px-4 py-2.5 bg-[#1A365D] text-white rounded-xl text-sm font-bold hover:bg-slate-800">+ 새 자료 등록</button>` : ''}
        </div>
      </div>

      ${activeTab === 'qbank' ? (typeof renderAdminQBankTab === 'function' ? renderAdminQBankTab() : adminNotice('문제은행 관리자 모듈을 불러오는 중입니다...')) : `
      ${catalogState.source === 'demo' ? `
        <div class="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-800">
          아직 DB에 공개된 자료가 없어서, 사이트 화면에는 <b>데모(가짜) 자료</b>가 보이고 있습니다.
          첫 자료를 등록하고 공개하면 데모 자료는 사라지고 등록한 자료만 보입니다.
        </div>` : ''}

      <div id="adminMsgBanner" class="${adminState.message ? '' : 'hidden '}p-3 rounded-xl text-xs font-semibold ${adminState.messageType === 'error' ? 'bg-red-50 border border-red-200 text-red-700' : 'bg-teal-50 border border-teal-200 text-teal-800'}">${esc(adminState.message)}</div>

      ${adminState.showForm ? renderAdminForm(editing) : ''}

      <div class="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-x-auto">
        <table class="w-full text-left text-xs">
          <thead class="bg-slate-50 text-slate-500 border-b border-slate-100">
            <tr>
              <th class="py-3 px-3">상태</th>
              <th class="py-3 px-3">제목</th>
              <th class="py-3 px-3">학년/과목</th>
              <th class="py-3 px-3">형식 / 파일</th>
              <th class="py-3 px-3">가격</th>
              <th class="py-3 px-3 text-center">관리</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100 text-slate-700">
            ${items.length ? items.map(p => `
              <tr class="hover:bg-slate-50">
                <td class="py-3 px-3">
                  <button onclick="adminTogglePublish('${esc(p.id)}', ${!p.isPublished})" class="px-2 py-0.5 rounded text-[11px] font-bold ${p.isPublished ? 'bg-teal-100 text-teal-700' : 'bg-slate-200 text-slate-600'}">${p.isPublished ? '공개' : '비공개'}</button>
                </td>
                <td class="py-3 px-3 font-medium text-slate-900 max-w-xs truncate">${esc(p.title)}</td>
                <td class="py-3 px-3">${esc(p.grade)} · ${esc(p.subject)}</td>
                <td class="py-3 px-3" data-admin-file-cell="${esc(p.id)}">${renderAdminFileCell(p)}</td>
                <td class="py-3 px-3 font-bold">${p.price.toLocaleString()}원</td>
                <td class="py-3 px-3 text-center whitespace-nowrap">
                  <button onclick="adminOpenForm('${esc(p.id)}')" class="text-teal-600 font-semibold hover:underline mr-3">수정</button>
                  <button onclick="adminDelete('${esc(p.id)}')" class="text-red-500 font-semibold hover:underline">삭제</button>
                </td>
              </tr>`).join('') : `
              <tr><td colspan="6" class="py-10 text-center text-slate-400">등록된 자료가 없습니다. 오른쪽 위 [새 자료 등록]으로 시작하세요.</td></tr>`}
          </tbody>
        </table>
      </div>
      `}
    </div>`;
}

function adminDisplayFileName(fileInfo) {
  if (!fileInfo) return '';
  if (fileInfo.file_name) return String(fileInfo.file_name);
  const parts = String(fileInfo.file_path || '').split('/');
  return parts[parts.length - 1] || 'material.pdf';
}

function adminIsPdfFile(fileInfo) {
  const name = adminDisplayFileName(fileInfo).toLowerCase();
  const path = String((fileInfo && fileInfo.file_path) || '').toLowerCase();
  return name.endsWith('.pdf') || path.endsWith('.pdf');
}

function renderAdminFileCell(p) {
  const info = adminState.filesByProduct[p.id];
  if (info && info.file_path) {
    const fName = adminDisplayFileName(info);
    return `
      <div class="flex flex-wrap items-center gap-1.5">
        <span class="font-semibold text-slate-700">${esc(p.format)}</span>
        <button type="button" onclick="adminDownloadFile('${esc(p.id)}')" title="${esc(fName)}" class="px-2 py-0.5 rounded bg-[#E8F9FD] hover:bg-[#00B0E1] text-[#0095C2] hover:text-white text-[11px] font-bold transition whitespace-nowrap">
          파일 다운
        </button>
      </div>`;
  }
  if (adminState.filesLoading && adminState.filesLoadedForUser !== (authState.user && authState.user.id)) {
    return `<span class="text-slate-500">${esc(p.format)}</span> <span class="text-[10px] text-slate-400">확인중</span>`;
  }
  return `<span class="text-slate-600">${esc(p.format)}</span> <span class="text-[10px] text-slate-400">미등록</span>`;
}

function renderAdminCurrentFileBox(productId) {
  if (!productId) return '';
  const info = adminState.filesByProduct[productId];
  if (info && info.file_path) {
    const fileName = adminDisplayFileName(info);
    const isPdf = adminIsPdfFile(info);
    return `
      <div class="mb-2.5 p-3 rounded-xl bg-[#EEFBFE] border border-[#B7E9F7] flex flex-wrap items-center justify-between gap-2.5">
        <div class="flex items-center gap-2.5 min-w-0 flex-1">
          <span class="w-8 h-8 rounded-lg bg-white border border-[#B7E9F7] text-[#00B0E1] flex items-center justify-center shrink-0 text-sm">
            ${isPdf ? '📄' : '📁'}
          </span>
          <div class="min-w-0">
            <div class="text-[10px] font-bold text-[#0095C2]">현재 업로드된 파일</div>
            <div class="text-xs font-extrabold text-slate-900 truncate" title="${esc(fileName)}">${esc(fileName)}</div>
            <div class="text-[10px] text-slate-500">새 파일을 선택 후 저장하면 기존 파일이 교체됩니다.</div>
          </div>
        </div>
        <div class="flex items-center gap-1.5 shrink-0">
          ${isPdf ? `<button type="button" onclick="adminPreviewFile('${esc(productId)}')" class="px-2.5 py-1.5 rounded-lg bg-white hover:bg-slate-50 border border-[#B7E9F7] text-[#1A365D] text-xs font-bold transition whitespace-nowrap">새 탭 보기</button>` : ''}
          <button type="button" onclick="adminDownloadFile('${esc(productId)}')" class="px-3 py-1.5 rounded-lg bg-[#00B0E1] hover:bg-[#0095C2] text-white text-xs font-bold transition whitespace-nowrap">다운로드</button>
        </div>
      </div>`;
  }
  if (adminState.filesLoading) {
    return `
      <div class="mb-2.5 p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-500">
        업로드된 판매 파일 정보를 확인하는 중입니다...
      </div>`;
  }
  return `
    <div class="mb-2.5 p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-800">
      아직 업로드된 판매 파일이 없습니다. 아래에서 PDF/HWP 파일을 선택해 올려주세요.
    </div>`;
}

function adminRefreshFileDom(productId) {
  if (productId) {
    const box = document.getElementById('af_current_file_box');
    if (box) box.innerHTML = renderAdminCurrentFileBox(productId);
  }
  const list = catalogState.dbProducts || [];
  list.forEach(item => {
    const cell = document.querySelector(`[data-admin-file-cell="${item.id}"]`);
    if (cell) cell.innerHTML = renderAdminFileCell(item);
  });
}

async function adminLoadFiles(force = false) {
  if (!isAdminUser() || !authState.client) return;
  if (adminState.filesLoading) return;
  if (!force && adminState.filesLoadedForUser === authState.user.id) return;

  adminState.filesLoading = true;
  if (adminState.showForm && adminState.editingId) {
    adminRefreshFileDom(adminState.editingId);
  }
  try {
    const { data, error } = await authState.client
      .from('product_files')
      .select('product_id, file_path, file_name');
    if (error) throw error;
    const map = {};
    (data || []).forEach(r => {
      if (r && r.product_id && r.file_path) map[r.product_id] = r;
    });
    adminState.filesByProduct = map;
    adminState.filesLoadedForUser = authState.user.id;
  } catch (err) {
    console.error('판매 파일 목록 조회 실패:', err && err.message ? err.message : err);
  } finally {
    adminState.filesLoading = false;
    if (appState.currentPage === 'admin') {
      if (adminState.showForm) {
        adminRefreshFileDom(adminState.editingId);
      } else {
        renderApp();
      }
    }
  }
}

async function adminFetchSingleFile(productId) {
  if (!isAdminUser() || !authState.client || !productId) return null;
  try {
    const { data, error } = await authState.client
      .from('product_files')
      .select('product_id, file_path, file_name')
      .eq('product_id', productId)
      .maybeSingle();
    if (error) throw error;
    if (data && data.file_path) {
      adminState.filesByProduct[productId] = data;
    } else {
      delete adminState.filesByProduct[productId];
    }
    return data || null;
  } catch (err) {
    console.error('판매 파일 단건 조회 실패:', err && err.message ? err.message : err);
    return null;
  }
}

async function adminGetSignedFileUrl(productId) {
  if (!isAdminUser() || !authState.client) {
    showToast('관리자 로그인이 필요합니다.', 'error');
    return null;
  }
  let row = adminState.filesByProduct[productId];
  if (!row || !row.file_path) {
    row = await adminFetchSingleFile(productId);
    adminRefreshFileDom(productId);
  }
  if (!row || !row.file_path) {
    showToast('업로드된 판매 파일이 없습니다.', 'info');
    return null;
  }
  const { data: signed, error } = await authState.client.storage
    .from('materials')
    .createSignedUrl(row.file_path, 60);
  if (error) throw new Error(error.message);
  return { row, signedUrl: signed.signedUrl };
}

async function adminDownloadFile(productId) {
  try {
    const result = await adminGetSignedFileUrl(productId);
    if (!result) return;
    const { row, signedUrl } = result;
    const res = await fetch(signedUrl);
    if (!res.ok) throw new Error('파일 요청 실패 (' + res.status + ')');
    const blob = await res.blob();
    const fileName = adminDisplayFileName(row);
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 10000);
    showToast(`다운로드를 시작합니다: ${fileName}`, 'success');
  } catch (e) {
    console.error('관리자 파일 다운로드 실패:', e.message || e);
    showToast('다운로드에 실패했습니다: ' + (e.message || e), 'error');
  }
}

async function adminPreviewFile(productId) {
  try {
    const result = await adminGetSignedFileUrl(productId);
    if (!result) return;
    window.open(result.signedUrl, '_blank', 'noopener');
  } catch (e) {
    console.error('관리자 파일 미리보기 실패:', e.message || e);
    showToast('파일을 열지 못했습니다: ' + (e.message || e), 'error');
  }
}

function adminOnSelectFile(input) {
  const f = input && input.files && input.files[0];
  adminState.pendingFile = f || null;
  adminRenderSelectedFileNote();
}

function adminRenderSelectedFileNote() {
  const note = document.getElementById('af_file_selected');
  const clearBtn = document.getElementById('af_file_clear_btn');
  if (!note) return;
  const f = adminState.pendingFile;
  if (!f) {
    note.textContent = '';
    note.classList.add('hidden');
    if (clearBtn) clearBtn.classList.add('hidden');
    return;
  }
  const mb = (f.size / (1024 * 1024)).toFixed(2);
  note.textContent = `선택된 새 파일: ${f.name} (${mb} MB) — 저장 버튼을 눌러야 반영됩니다.`;
  note.classList.remove('hidden');
  if (clearBtn) clearBtn.classList.remove('hidden');
}

function adminClearSelectedFile() {
  const input = document.getElementById('af_file');
  if (input) input.value = '';
  adminState.pendingFile = null;
  adminRenderSelectedFileNote();
}

function adminSetSelectedFile(file) {
  if (!file) return;
  const name = String(file.name || '').toLowerCase();
  if (!/\.(pdf|hwp|hwpx)$/.test(name)) {
    showToast('PDF, HWP, HWPX 파일만 업로드할 수 있습니다.', 'error');
    return;
  }
  adminState.pendingFile = file;
  const input = document.getElementById('af_file');
  if (input) {
    try {
      const dt = new DataTransfer();
      dt.items.add(file);
      input.files = dt.files;
    } catch (_e) {
      // DataTransfer 미지원 브라우저라도 adminState.pendingFile 로 정상 업로드됨
    }
  }
  adminRenderSelectedFileNote();
  showToast(`파일이 선택되었습니다: ${file.name}`, 'success');
}

function adminUpdateBanner(text, type) {
  adminSetMessage(text, type);
  const el = document.getElementById('adminMsgBanner');
  if (!el) return;
  if (!text) {
    el.textContent = '';
    el.className = 'hidden p-3 rounded-xl text-xs font-semibold';
    return;
  }
  el.textContent = text;
  el.className = 'p-3 rounded-xl text-xs font-semibold ' + (
    type === 'error'
      ? 'bg-red-50 border border-red-200 text-red-700'
      : 'bg-teal-50 border border-teal-200 text-teal-800'
  );
}

function adminNotice(text) {
  return `
    <div class="max-w-xl mx-auto px-4 py-20 text-center space-y-3">
      <div class="text-lg font-bold text-slate-800">${esc(text)}</div>
      <button onclick="navigateTo('home')" class="px-4 py-2 bg-slate-100 hover:bg-slate-200 rounded-lg text-xs font-bold text-slate-700">홈으로</button>
    </div>`;
}

function renderAdminForm(p) {
  const v = p || {
    title: '', grade: '고1', subject: '국어', publisher: '', area: '',
    category: '', region: '', school: '', ebsBook: '', ebsPart: '',
    price: 5900, originalPrice: '', format: 'PDF', pages: '', tags: [],
    description: '', tableOfContents: [], samplePreview: [], thumbnail: '', isPopular: false, isRecommended: false
  };
  const s1 = v.samplePreview[0] || { title: '', text: '' };
  const s2 = v.samplePreview[1] || { title: '', text: '' };
  const input = 'w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal-500';
  const label = 'block text-xs font-bold text-slate-700 mb-1';

  return `
    <form onsubmit="adminSaveProduct(event)" class="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 sm:p-6 space-y-4">
      <div class="flex items-center justify-between">
        <h2 class="font-extrabold text-slate-900">${p ? '자료 수정' : '새 자료 등록'}</h2>
        <button type="button" onclick="adminCloseForm()" class="text-xs text-slate-500 hover:text-slate-800">닫기</button>
      </div>

      <div>
        <label class="${label}">자료 제목 *</label>
        <input id="af_title" required class="${input}" value="${esc(v.title)}" placeholder="예: [2026 고1 영어] 1학기 중간고사 변형 100제 (HWP)">
      </div>

      <div class="grid grid-cols-2 sm:grid-cols-3 gap-3">
        <div>
          <label class="${label}">과목 *</label>
          <select id="af_subject" class="${input}" onchange="adminSubjectChanged(this.value)">
            ${MARKET_SUBJECTS.map(x => `<option ${v.subject === x ? 'selected' : ''}>${x}</option>`).join('')}
          </select>
        </div>
        <div>
          <label class="${label}">학년 *</label>
          <select id="af_grade" class="${input}">
            ${MARKET_GRADES.map(x => `<option ${v.grade === x ? 'selected' : ''}>${x}</option>`).join('')}
          </select>
        </div>
        <div>
          <label class="${label}">자료 구분</label>
          <select id="af_category" class="${input}" onchange="adminToggleCategory(this.value)">
            <option value="" ${!v.category ? 'selected' : ''}>일반 자료</option>
            <option value="내신기출" ${v.category === '내신기출' ? 'selected' : ''}>학교 내신 기출자료</option>
            <option value="EBS" ${v.category === 'EBS' ? 'selected' : ''}>EBS 자료</option>
          </select>
        </div>
      </div>

      <div id="af_naesin_box" class="grid grid-cols-1 sm:grid-cols-3 gap-3 p-3 rounded-xl bg-slate-50 border border-slate-100 ${v.category === 'EBS' ? 'hidden' : ''}">
        <div>
          <label class="${label}">교과서 출판사 (선택)</label>
          <select id="af_publisher" class="${input}">
            <option value="">선택 안 함</option>
            ${Array.from(new Set([...(((marketCfg(v.subject) || {}).naesin || { publishers: [] }).publishers), '비상교육(박)', '비상교육(강)', '천재교육(박)', '천재교육(이)', '미래엔', '신사고', '창비', '해냄에듀', '지학사', '동아출판', '금성출판사', 'YBM(한)', 'YBM(박)', '능률(김)', '능률(양)'])).map(x => `<option ${v.publisher === x ? 'selected' : ''}>${x}</option>`).join('')}
          </select>
        </div>
        <div>
          <label class="${label}">지역</label>
          <select id="af_region" class="${input}">
            <option value="">선택 안 함</option>
            ${REGIONS.map(x => `<option ${v.region === x ? 'selected' : ''}>${x}</option>`).join('')}
          </select>
        </div>
        <div>
          <label class="${label}">학교</label>
          <input id="af_school" class="${input}" value="${esc(v.school)}" placeholder="예: 목동고등학교">
        </div>
      </div>

      <div id="af_ebs_box" class="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3 rounded-xl bg-slate-50 border border-slate-100 ${v.category === 'EBS' ? '' : 'hidden'}">
        <div>
          <label class="${label}">EBS 교재 (고3)</label>
          <select id="af_ebs_book" class="${input}">
            <option value="">선택 안 함</option>
            ${((marketCfg(v.subject) || {}).ebs || { books: [] }).books.map(x => `<option ${v.ebsBook === x ? 'selected' : ''}>${x}</option>`).join('')}
          </select>
        </div>
        <div>
          <label class="${label}">영역</label>
          <select id="af_ebs_part" class="${input}">
            <option value="">선택 안 함</option>
            ${((marketCfg(v.subject) || {}).ebs || { parts: [] }).parts.map(x => `<option ${v.ebsPart === x ? 'selected' : ''}>${x}</option>`).join('')}
          </select>
        </div>
      </div>

      <div class="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div><label class="${label}">판매가(원) *</label><input id="af_price" type="number" min="0" step="100" required class="${input}" value="${esc(v.price)}"></div>
        <div><label class="${label}">정상가(원)</label><input id="af_original" type="number" min="0" step="100" class="${input}" value="${esc(v.originalPrice)}" placeholder="비우면 판매가와 동일"></div>
        <div>
          <label class="${label}">파일 형식</label>
          <select id="af_format" class="${input}">
            <option ${v.format === 'PDF' ? 'selected' : ''}>PDF</option>
            <option ${v.format === 'HWP' ? 'selected' : ''}>HWP</option>
          </select>
        </div>
        <div><label class="${label}">총 페이지</label><input id="af_pages" type="number" min="0" class="${input}" value="${esc(v.pages)}"></div>
      </div>

      <div>
        <label class="${label}">태그 (쉼표로 구분)</label>
        <input id="af_tags" class="${input}" value="${esc((v.tags || []).join(', '))}" placeholder="고1영어, 중간고사, 변형문제">
      </div>

      <div>
        <label class="${label}">자료 소개</label>
        <textarea id="af_desc" rows="3" class="${input}">${esc(v.description)}</textarea>
      </div>

      <div>
        <label class="${label}">목차 (한 줄에 하나씩)</label>
        <textarea id="af_toc" rows="4" class="${input}">${esc((v.tableOfContents || []).join('\n'))}</textarea>
      </div>

      <div class="grid sm:grid-cols-2 gap-3">
        ${[1, 2].map(n => {
          const sp = [s1, s2][n - 1];
          return `
        <div class="space-y-2">
          <label class="${label}">미리보기 ${n}페이지</label>
          <input id="af_s${n}_title" class="${input}" value="${esc(sp.title)}" placeholder="제목 (선택)">
          <input id="af_s${n}_img" type="file" accept="image/*" class="hidden">
          ${imageZone(`af_s${n}_img`, '미리보기 이미지 (선택)', sp.image || '')}
          <textarea id="af_s${n}_text" rows="3" class="${input}" placeholder="샘플 내용 글 (선택)">${esc(sp.text)}</textarea>
        </div>`;
        }).join('')}
      </div>

      <div class="grid sm:grid-cols-2 gap-3">
        <div>
          <input id="af_thumb" type="file" accept="image/*" class="hidden">
          ${imageZone('af_thumb', '표지 이미지 (공개되는 이미지)', v.thumbnail && v.thumbnail !== PLACEHOLDER_THUMB ? v.thumbnail : '')}
        </div>
        <div>
          <label class="${label}">판매 파일 (PDF/HWP, 비공개 저장)</label>
          ${p ? `<div id="af_current_file_box">${renderAdminCurrentFileBox(p.id)}</div>` : ''}
          <div id="af_file_dropzone" data-file-dropzone="af_file"
               onclick="document.getElementById('af_file').click()"
               class="border-2 border-dashed border-slate-300 hover:border-[#00B0E1] rounded-xl p-3 bg-slate-50 hover:bg-[#EEFBFE]/50 transition cursor-pointer">
            <input id="af_file" type="file" accept=".pdf,application/pdf,.hwp,.hwpx"
                   onclick="event.stopPropagation()" onchange="adminOnSelectFile(this)"
                   class="w-full text-xs text-slate-700 file:mr-2.5 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-bold file:bg-[#1A365D] file:text-white hover:file:bg-slate-800 cursor-pointer">
            <p class="text-[11px] text-slate-500 mt-1.5">파일을 여기로 끌어다 놓거나 위 버튼으로 선택하세요.</p>
          </div>
          <div class="flex items-center justify-between gap-2 mt-1">
            <p id="af_file_selected" class="${adminState.pendingFile ? '' : 'hidden '}text-[11px] font-bold text-[#0095C2]">${adminState.pendingFile ? `선택된 새 파일: ${esc(adminState.pendingFile.name)} (${(adminState.pendingFile.size / (1024 * 1024)).toFixed(2)} MB) — 저장 버튼을 눌러야 반영됩니다.` : ''}</p>
            <button id="af_file_clear_btn" type="button" onclick="adminClearSelectedFile()" class="${adminState.pendingFile ? '' : 'hidden '}text-[11px] text-red-500 font-semibold underline shrink-0">선택 취소</button>
          </div>
          <p class="text-[11px] text-slate-400 mt-1">무료 플랜은 파일 1개 최대 50MB입니다. 구매자에게만 제공됩니다.</p>
        </div>
      </div>

      <div class="flex flex-wrap items-center gap-5 text-xs text-slate-700">
        <label class="flex items-center gap-1.5"><input id="af_popular" type="checkbox" ${v.isPopular ? 'checked' : ''}> 인기 자료로 표시</label>
        <label class="flex items-center gap-1.5"><input id="af_recommended" type="checkbox" ${v.isRecommended ? 'checked' : ''}> 추천 자료로 표시</label>
        <label class="flex items-center gap-1.5"><input id="af_published" type="checkbox" ${p ? (p.isPublished ? 'checked' : '') : 'checked'}> 바로 공개</label>
      </div>

      <div class="flex items-center gap-3 pt-2">
        <button id="af_submit" type="submit" ${adminState.busy ? 'disabled' : ''} class="px-6 py-3 bg-teal-600 hover:bg-teal-700 disabled:opacity-60 text-white rounded-xl text-sm font-extrabold">${adminState.busy ? '저장 중...' : '저장'}</button>
        <button type="button" onclick="adminCloseForm()" class="px-4 py-3 bg-slate-100 hover:bg-slate-200 rounded-xl text-sm font-bold text-slate-700">취소</button>
      </div>
    </form>`;
}

function adminSetMessage(text, type) {
  adminState.message = text || '';
  adminState.messageType = type || 'info';
}

function adminOpenForm(id) {
  adminState.editingId = id;
  adminState.showForm = true;
  adminState.removeImages = {};
  adminState.pendingFile = null;
  adminSetMessage('');
  renderApp();
  window.scrollTo({ top: 0, behavior: 'smooth' });
  if (id && !adminState.filesByProduct[id]) {
    adminFetchSingleFile(id).then(() => {
      if (adminState.showForm && adminState.editingId === id) {
        adminRefreshFileDom(id);
      }
    });
  }
}

function adminCloseForm() {
  adminState.showForm = false;
  adminState.editingId = null;
  adminState.removeImages = {};
  adminState.pendingFile = null;
  renderApp();
}

function adminFileExt(name) {
  const ext = (name.split('.').pop() || 'bin').toLowerCase().replace(/[^a-z0-9]/g, '');
  return ext || 'bin';
}

function adminGuessContentType(file) {
  if (file && file.type) return file.type;
  const ext = adminFileExt((file && file.name) || '');
  if (ext === 'pdf') return 'application/pdf';
  if (ext === 'hwp' || ext === 'hwpx') return 'application/octet-stream';
  if (ext === 'png') return 'image/png';
  if (ext === 'jpg' || ext === 'jpeg') return 'image/jpeg';
  if (ext === 'webp') return 'image/webp';
  return 'application/octet-stream';
}

async function adminUpload(bucket, file, folder) {
  const MAX = 50 * 1024 * 1024;
  if (file.size > MAX) throw new Error('파일이 50MB를 넘습니다. (무료 플랜 한도: 용량을 줄여 다시 올려주세요)');
  const path = `${folder}/${Date.now()}_${Math.random().toString(36).slice(2, 8)}.${adminFileExt(file.name)}`;
  const { error } = await authState.client.storage.from(bucket).upload(path, file, {
    upsert: true,
    contentType: adminGuessContentType(file)
  });
  if (error) {
    const raw = error.message || String(error);
    let hint = '';
    if (/row-level security|permission|unauthorized|not authorized/i.test(raw)) {
      hint = ' (관리자 권한 확인 필요: 다시 로그인하거나 Supabase profiles.role이 admin인지 확인해주세요)';
    } else if (/size|exceeded|too large|payload/i.test(raw)) {
      hint = ' (파일 용량이 제한을 초과했습니다. 50MB 이하 PDF로 올려주세요)';
    } else if (/mime|type/i.test(raw)) {
      hint = ' (허용되지 않는 파일 형식으로 차단되었습니다)';
    }
    throw new Error('파일 업로드 실패: ' + raw + hint);
  }
  return path;
}

async function adminSaveProduct(e) {
  e.preventDefault();
  if (!isAdminUser() || adminState.busy) return;
  const client = authState.client;
  const $ = id => document.getElementById(id);

  adminState.busy = true;
  const btn = $('af_submit');
  const setProgress = (msg) => {
    adminUpdateBanner(msg, 'info');
    if (btn) { btn.disabled = true; btn.textContent = msg; }
  };
  setProgress('자료 저장 중...');

  try {
    const price = parseInt($('af_price').value, 10);
    const originalRaw = $('af_original').value;
    const samples = [];
    const oldSamples = (adminState.editingId
      ? (catalogState.dbProducts.find(p => p.id === adminState.editingId) || {}).samplePreview
      : null) || [];
    for (const n of [1, 2]) {
      const t = $(`af_s${n}_title`).value.trim();
      const x = $(`af_s${n}_text`).value.trim();
      let img = (oldSamples[n - 1] && oldSamples[n - 1].image) || '';
      if (adminState.removeImages[`af_s${n}_img`]) img = '';
      const imgFile = $(`af_s${n}_img`).files[0];
      if (imgFile) {
        setProgress(`미리보기 ${n} 이미지 업로드 중...`);
        const path = await adminUpload('previews', imgFile, 'samples');
        img = client.storage.from('previews').getPublicUrl(path).data.publicUrl;
      }
      if (t || x || img) {
        const entry = { page: n, title: t, text: x };
        if (img) entry.image = img;
        samples.push(entry);
      }
    }

    const row = {
      title: $('af_title').value.trim(),
      grade: $('af_grade').value,
      subject: $('af_subject').value,
      category: $('af_category').value || null,
      publisher: $('af_publisher').value || '',
      region: $('af_category').value === '내신기출' ? ($('af_region').value || null) : null,
      school: $('af_category').value === '내신기출' ? ($('af_school').value.trim() || null) : null,
      ebs_book: $('af_category').value === 'EBS' ? ($('af_ebs_book').value || null) : null,
      ebs_part: $('af_category').value === 'EBS' ? ($('af_ebs_part').value || null) : null,
      price: price,
      original_price: originalRaw ? parseInt(originalRaw, 10) : price,
      format: $('af_format').value,
      pages: parseInt($('af_pages').value || '0', 10),
      tags: $('af_tags').value.split(',').map(s => s.trim()).filter(Boolean),
      description: $('af_desc').value.trim(),
      table_of_contents: $('af_toc').value.split('\n').map(s => s.trim()).filter(Boolean),
      sample_preview: samples,
      is_popular: $('af_popular').checked,
      is_recommended: $('af_recommended').checked,
      is_published: $('af_published').checked
    };

    const thumbFile = $('af_thumb').files[0];
    if (thumbFile) {
      setProgress('표지 이미지 업로드 중...');
      const path = await adminUpload('previews', thumbFile, 'thumbs');
      row.thumbnail = client.storage.from('previews').getPublicUrl(path).data.publicUrl;
    } else if (adminState.removeImages['af_thumb']) {
      row.thumbnail = null;
    }

    setProgress('자료 정보 저장 중...');
    let productId = adminState.editingId;
    if (productId) {
      const { error } = await client.from('products').update(row).eq('id', productId);
      if (error) throw new Error('저장 실패: ' + error.message);
    } else {
      const { data, error } = await client.from('products').insert(row).select('id').single();
      if (error) throw new Error('저장 실패: ' + error.message);
      productId = data.id;
      // 이후 파일 업로드가 실패해 재시도해도 같은 자료가 중복 생성되지 않도록 저장된 id를 기억합니다.
      adminState.editingId = productId;
    }

    const fileInputEl = $('af_file');
    const file = (fileInputEl && fileInputEl.files && fileInputEl.files[0]) || adminState.pendingFile;
    if (file) {
      setProgress(`PDF/HWP 파일 업로드 중... (${file.name})`);
      const { data: old } = await client.from('product_files').select('file_path').eq('product_id', productId).maybeSingle();
      const filePath = await adminUpload('materials', file, productId);
      const { error: fErr } = await client.from('product_files').upsert({
        product_id: productId, file_path: filePath, file_name: file.name
      });
      if (fErr) throw new Error('파일 정보 저장 실패: ' + fErr.message);
      adminState.filesByProduct[productId] = { product_id: productId, file_path: filePath, file_name: file.name };
      if (old && old.file_path && old.file_path !== filePath) {
        await client.storage.from('materials').remove([old.file_path]);
      }
    }

    adminState.showForm = false;
    adminState.editingId = null;
    adminState.pendingFile = null;
    adminSetMessage('저장되었습니다.', 'success');
    if (typeof showToast === 'function') showToast('자료가 성공적으로 저장되었습니다.', 'success');
    await loadCatalog();
  } catch (err) {
    const errMsg = (err && err.message) ? err.message : String(err);
    console.error('관리자 자료 저장 실패:', err);
    adminState.busy = false;
    // renderApp()을 호출하면 입력 중인 내용과 선택한 PDF가 날아가므로 배너와 버튼만 복구합니다.
    adminUpdateBanner(errMsg, 'error');
    if (btn) { btn.disabled = false; btn.textContent = '저장'; }
    if (typeof showToast === 'function') showToast(errMsg, 'error');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  } finally {
    adminState.busy = false;
  }
}

async function adminTogglePublish(id, publish) {
  if (!isAdminUser()) return;
  const { error } = await authState.client.from('products').update({ is_published: publish }).eq('id', id);
  if (error) {
    adminSetMessage('변경 실패: ' + error.message, 'error');
    renderApp();
    return;
  }
  adminSetMessage(publish ? '공개로 전환했습니다.' : '비공개로 전환했습니다.', 'success');
  await loadCatalog();
}

async function adminDelete(id) {
  if (!isAdminUser()) return;
  if (!confirm('이 자료를 삭제할까요? 업로드한 판매 파일도 함께 삭제됩니다.')) return;
  const client = authState.client;
  const { data: f } = await client.from('product_files').select('file_path').eq('product_id', id).maybeSingle();
  const { error } = await client.from('products').delete().eq('id', id);
  if (error) {
    adminSetMessage('삭제 실패: ' + error.message, 'error');
    renderApp();
    return;
  }
  if (f && f.file_path) await client.storage.from('materials').remove([f.file_path]);
  delete adminState.filesByProduct[id];
  adminSetMessage('삭제했습니다.', 'success');
  await loadCatalog();
}

// ------------------------------------------------------------
// 이미지 칸: 캡처 후 Ctrl+V 붙여넣기 / 끌어다 놓기 / 파일 선택
// ------------------------------------------------------------
function imageZone(inputId, title, currentUrl) {
  const hasCurrent = !!(currentUrl && String(currentUrl).trim());
  const previewSrc = typeof currentUrl === 'string' && currentUrl.trim() ? currentUrl.trim() : '';
  return `
    <div>
      <div class="text-xs font-bold text-slate-700 mb-1">${esc(title)}</div>
      <div id="${inputId}_zone" data-paste-zone="${inputId}" tabindex="0"
           class="border-2 border-dashed border-slate-300 hover:border-teal-500 focus:border-teal-600 focus:bg-teal-50/40 outline-none rounded-lg p-3 text-center text-xs text-slate-500 cursor-pointer transition">
        <div>이 칸을 클릭한 뒤 <b class="text-teal-700">Ctrl + V</b> 로 캡처 이미지를 붙여넣으세요</div>
        <div class="mt-1 text-[11px] text-slate-400">끌어다 놓거나 <button type="button" onclick="document.getElementById('${inputId}').click()" class="text-teal-600 underline">파일 선택</button>도 가능합니다</div>
        <div class="mt-1"><button type="button" onclick="clearImage('${inputId}')" class="text-[11px] text-red-500 font-semibold underline">이미지 삭제</button></div>
        <div id="${inputId}_note" class="mt-1 text-[11px] text-red-600 font-semibold hidden">저장하면 이미지가 삭제됩니다.</div>
        ${hasCurrent ? '<div class="mt-1 text-[11px] text-teal-700 font-semibold">현재 등록된 이미지입니다. 새로 붙여넣으면 교체됩니다.</div>' : ''}
        <img id="${inputId}_preview" ${previewSrc ? `src="${esc(previewSrc)}"` : ''} class="${previewSrc ? '' : 'hidden '}mx-auto mt-2 max-h-40 rounded border border-slate-200" alt="">
      </div>
    </div>`;
}

function setPastedImage(inputId, file) {
  const input = document.getElementById(inputId);
  if (!input || !file) return;
  const ext = (file.type.split('/')[1] || 'png').replace(/[^a-z0-9]/gi, '') || 'png';
  const named = file.name && file.name !== 'image.png'
    ? file
    : new File([file], `pasted_${Date.now()}.${ext}`, { type: file.type });
  const dt = new DataTransfer();
  dt.items.add(named);
  input.files = dt.files;
  showImagePreview(inputId);
}

function showImagePreview(inputId) {
  const input = document.getElementById(inputId);
  const img = document.getElementById(inputId + '_preview');
  if (!input || !img || !input.files[0]) return;
  delete adminState.removeImages[inputId];
  const note = document.getElementById(inputId + '_note');
  if (note) note.classList.add('hidden');
  const url = URL.createObjectURL(input.files[0]);
  img.src = url;
  img.classList.remove('hidden');
  img.onload = () => URL.revokeObjectURL(url);
}

document.addEventListener('paste', (e) => {
  if (!document.getElementById('af_thumb')) return; // 등록/수정 창이 열려 있을 때만
  const items = (e.clipboardData && e.clipboardData.items) || [];
  let file = null;
  for (const it of items) {
    if (it.type && it.type.startsWith('image/')) { file = it.getAsFile(); break; }
  }
  if (!file) return; // 글 붙여넣기는 그대로 둠

  const active = document.activeElement;
  let targetId = null;
  const zone = active && active.closest ? active.closest('[data-paste-zone]') : null;
  if (zone) {
    targetId = zone.getAttribute('data-paste-zone');
  } else if (!active || !/^(INPUT|TEXTAREA)$/.test(active.tagName)) {
    // 칸을 고르지 않았다면 비어 있는 첫 이미지 칸(표지 → 미리보기1 → 미리보기2)에 넣음
    targetId = ['af_thumb', 'af_s1_img', 'af_s2_img'].find(id => {
      const el = document.getElementById(id);
      return el && el.files.length === 0;
    }) || null;
  }
  if (!targetId) return;
  e.preventDefault();
  setPastedImage(targetId, file);
  showToast('이미지를 붙여넣었습니다.', 'success');
});

document.addEventListener('dragover', (e) => {
  if (e.target.closest && (e.target.closest('[data-paste-zone]') || e.target.closest('[data-file-dropzone]'))) {
    e.preventDefault();
  }
});

document.addEventListener('drop', (e) => {
  const fileZone = e.target.closest && e.target.closest('[data-file-dropzone]');
  if (fileZone) {
    e.preventDefault();
    const f = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
    if (f) adminSetSelectedFile(f);
    return;
  }
  const zone = e.target.closest && e.target.closest('[data-paste-zone]');
  if (!zone) return;
  e.preventDefault();
  const f = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
  if (f && f.type.startsWith('image/')) setPastedImage(zone.getAttribute('data-paste-zone'), f);
});

document.addEventListener('change', (e) => {
  if (e.target && e.target.type === 'file' && e.target.id && document.getElementById(e.target.id + '_zone')) {
    showImagePreview(e.target.id);
  }
});

// 이미지 칸 비우기: 방금 붙여넣은 이미지는 취소하고, 이미 저장된 이미지는 '저장 시 삭제'로 표시합니다.
function clearImage(inputId) {
  const input = document.getElementById(inputId);
  const img = document.getElementById(inputId + '_preview');
  const note = document.getElementById(inputId + '_note');
  if (input) input.value = '';
  if (img) { img.src = ''; img.classList.add('hidden'); }
  adminState.removeImages[inputId] = true;
  if (note) note.classList.remove('hidden');
  showToast('이미지를 뺐습니다. 저장하면 반영됩니다.', 'info');
}

// 자료 구분에 따라 입력칸 보이기
function adminToggleCategory(v) {
  const n = document.getElementById('af_naesin_box');
  const e = document.getElementById('af_ebs_box');
  if (n) n.classList.toggle('hidden', v === 'EBS');
  if (e) e.classList.toggle('hidden', v !== 'EBS');
}

// 과목을 바꾸면 그 과목의 출판사·EBS 목록으로 다시 채움
function adminSubjectChanged(subject) {
  const cfg = marketCfg(subject) || {};
  const fill = (id, list) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.innerHTML = '<option value="">선택 안 함</option>' + (list || []).map(x => `<option>${esc(x)}</option>`).join('');
  };
  fill('af_publisher', cfg.naesin ? cfg.naesin.publishers : []);
  fill('af_ebs_book', cfg.ebs ? cfg.ebs.books : []);
  fill('af_ebs_part', cfg.ebs ? cfg.ebs.parts : []);
}
