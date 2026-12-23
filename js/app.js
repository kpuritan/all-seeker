/**
 * 모든 과목을 찾는 사람들 - 교육 자료 오픈마켓 프론트엔드 메인 로직
 */

// ==========================================
// 전역 상태 (Global State)
// ==========================================
const appState = {
  currentPage: 'home', // 'home' | 'market' | 'product-detail' | 'seller-dashboard' | 'library'
  userMode: 'teacher', // 'teacher' | 'student'
  selectedProductId: 'prod_eng_1',
  selectedSubjectTab: '국어', // '영어' | '국어' | '수학' | '과학' | '사회'
  detailActiveTab: 'intro', // 'intro' | 'reviews' | 'copyright'
  previewCurrentPage: 1,
  
  // Market filters
  filters: {
    subjects: ['국어'], // ['국어', '영어', '수학', '과학', '사회']
    grades: [],         // ['중등', '고1', '고등', '수능']
    areas: [],          // ['개념노트', '기출문제', '수행평가']
    publishers: [],     // ['비상교육', '천재교육', '미래엔', '동아출판', 'EBS']
    sort: 'popular',    // 'popular' | 'latest' | 'price-asc' | 'rating'
    search: ''
  },

  // Shopping Cart & Purchases
  cart: [],
  purchasedProducts: [], // 로그인 후 DB(purchases)에서 불러옴
  
  // Carousel Banner Index
  currentBannerIndex: 0,
  bannerTimer: null,

  // Home page interactive state (Visang-inspired sections)
  homeRankTab: 'split',        // 'split' | 'all' | 'middle' | 'high'
  homeRankSubject: '전체',     // '전체' | '국어' | '영어' | '수학' | '과학' | '사회' | '한국사'
  homeRecSubject: '모든',      // '모든' | '국어' | '영어' | '수학' | '과학' | '사회' | '한국사'
  homeRecIndex: 0,
  homeRecDropdownOpen: false,

  // Seller Dashboard Items
  sellerItems: [...MOCK_PRODUCTS],
  sellerActiveTab: 'stats' // 'stats' | 'upload' | 'manage'
};

// ==========================================
// 초기화 및 라우팅 (Init & Navigation)
// ==========================================
document.addEventListener('DOMContentLoaded', () => {
  initApp();
});

function initApp() {
  updateCartBadge();
  
  // 신규 가입 팝업 하루 보지 않기 체크
  const hideBenefit = localStorage.getItem('hide_benefit_popup');
  const now = new Date().getTime();
  if (hideBenefit && now < parseInt(hideBenefit, 10)) {
    const modal = document.getElementById('welcomeBenefitModal');
    if (modal) {
      modal.classList.add('hidden');
      modal.style.display = 'none';
    }
  }

  const h = window.location.hash.replace(/^#/, '');
  if (h.startsWith('qbank') && typeof openQuestionBank === 'function') {
    const subj = h.split('/')[1] ? decodeURIComponent(h.split('/')[1]) : null;
    openQuestionBank(subj, true);
  } else if (h.startsWith('product-detail/')) {
    navigateTo('product-detail', h.split('/')[1], true);
  } else if (h && ['market', 'admin', 'mypage', 'pass-teacher'].includes(h)) {
    navigateTo(h, null, true);
  } else {
    navigateTo('home', null, true);
  }
  lucide.createIcons();
}

function navigateTo(page, param = null, skipPush = false) {
  appState.currentPage = page;
  if (!skipPush && typeof history !== 'undefined' && history.pushState) {
    const hash = page === 'home' ? '#home' : (param ? `#${page}/${encodeURIComponent(param)}` : `#${page}`);
    history.pushState({ page, param }, '', hash);
  }
  window.scrollTo({ top: 0, behavior: 'smooth' });

  if (page === 'product-detail' && param) {
    appState.selectedProductId = param;
    appState.previewCurrentPage = 1;
    appState.detailActiveTab = 'intro';
  }

  // Stop home carousel timer when leaving home
  if (page !== 'home' && appState.bannerTimer) {
    clearInterval(appState.bannerTimer);
    appState.bannerTimer = null;
  }

  // Close dropdowns
  document.getElementById('categoryDropdown')?.classList.add('hidden');
  appState.homeRecDropdownOpen = false;

  renderApp();
}

window.addEventListener('popstate', (e) => {
  if (e.state && e.state.qbank && typeof openQuestionBank === 'function') {
    openQuestionBank(e.state.subject || null, true);
  } else if (e.state && e.state.page) {
    navigateTo(e.state.page, e.state.param || null, true);
  } else if (window.location.hash.replace(/^#/, '').startsWith('qbank') && typeof openQuestionBank === 'function') {
    const subj = window.location.hash.replace(/^#/, '').split('/')[1];
    openQuestionBank(subj ? decodeURIComponent(subj) : null, true);
  } else {
    navigateTo('home', null, true);
  }
});

function renderApp() {
  const container = document.getElementById('appContainer');
  if (!container) return;

  switch (appState.currentPage) {
    case 'home':
      if (typeof syncSubjectTabs === 'function') syncSubjectTabs(null);
      container.innerHTML = renderHomePage();
      initHomeCarousel();
      break;
    case 'market':
      container.innerHTML = renderMarketPage();
      break;
    case 'product-detail':
      container.innerHTML = renderProductDetailPage();
      break;
    case 'seller-dashboard':
      container.innerHTML = renderSellerDashboardPage();
      if (appState.sellerActiveTab === 'stats') {
        setTimeout(initSellerChart, 50);
      }
      break;
    case 'library':
      container.innerHTML = renderLibraryPage();
      break;
    case 'admin':
      container.innerHTML = renderAdminPage();
      break;
    case 'pass':
      container.innerHTML = renderPassPage();
      break;
    case 'qbank':
      if (typeof renderQuestionBank === 'function') renderQuestionBank();
      break;
    default:
      container.innerHTML = renderHomePage();
  }

  // Lucide 아이콘 갱신
  setTimeout(() => {
    lucide.createIcons();
  }, 10);
}

// ==========================================
// 사용자 모드 전환 (Teacher vs Student Mode)
// ==========================================
function switchUserMode(mode) {
  appState.userMode = mode;
  const btnT = document.getElementById('btnTeacherMode');
  const btnS = document.getElementById('btnStudentMode');

  if (mode === 'teacher') {
    if (btnT) btnT.className = 'px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#00B0E1] text-white shadow-xs transition-all';
    if (btnS) btnS.className = 'px-2.5 py-0.5 rounded-full text-[11px] font-medium text-[#515B5E] hover:text-[#222222] transition-all';
    showToast('선생님 모드로 전환되었습니다. (수업/출제용 HWP 한글파일 큐레이션)', 'success');
  } else {
    if (btnS) btnS.className = 'px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#00B0E1] text-white shadow-xs transition-all';
    if (btnT) btnT.className = 'px-2.5 py-0.5 rounded-full text-[11px] font-medium text-[#515B5E] hover:text-[#222222] transition-all';
    showToast('학생 모드로 전환되었습니다. (자습/내신대비 핵심요약 큐레이션)', 'info');
  }

  if (appState.currentPage === 'home' || appState.currentPage === 'market') {
    renderApp();
  }
}

// ==========================================
// 상단 과목 탭 선택 & 카테고리 필터링
// ==========================================
function syncSubjectTabs(subject) {
  ['국어', '영어', '수학', '통합과학', '통합사회', '중등과학', '중등사회', '한국사', '사관학교·경찰대학'].forEach(s => {
    const tabBtn = document.getElementById(`tab_sub_${s}`);
    if (!tabBtn) return;
    tabBtn.className = s === subject
      ? 'subject-tab-btn px-2 xl:px-2.5 h-full flex items-center text-[13px] xl:text-[14px] font-extrabold text-[#00B0E1] border-b-2 border-[#00B0E1] transition whitespace-nowrap shrink-0'
      : 'subject-tab-btn px-2 xl:px-2.5 h-full flex items-center text-[13px] xl:text-[14px] font-bold text-[#222222] hover:text-[#00B0E1] border-b-2 border-transparent transition whitespace-nowrap shrink-0';
  });
  const searchSelect = document.getElementById('searchSubjectSelect');
  if (searchSelect) searchSelect.value = subject || '';
}

function selectSubjectTab(subject) {
  appState.selectedSubjectTab = subject;
  syncSubjectTabs(subject);
  if (typeof mkGo === 'function') {
    mkGo({ subject: subject });
    return;
  }
  appState.filters.subjects = [subject];
  appState.filters.search = '';
  navigateTo('market');
}

function applySubjectFilter(subject, grade) {
  selectSubjectTab(subject);
  if (grade) {
    appState.filters.grades = [grade];
  } else {
    appState.filters.grades = [];
  }
  document.getElementById('categoryDropdown')?.classList.add('hidden');
  navigateTo('market');
}

function applyCategoryFilter(grade, subject) {
  applySubjectFilter(subject, grade);
}

function onSearchSubjectChange(subj) {
  if (subj) {
    selectSubjectTab(subj);
  } else {
    appState.filters.subjects = [];
    navigateTo('market');
  }
}

function toggleCategoryMenu() {
  const menu = document.getElementById('categoryDropdown');
  const btn = document.getElementById('categoryToggleBtn');
  if (!menu) return;
  menu.classList.toggle('hidden');
  if (!menu.classList.contains('hidden') && btn) {
    // 가로 스크롤 영역 안에서 잘리지 않도록 화면 기준(fixed)으로 위치를 잡습니다.
    const r = btn.getBoundingClientRect();
    menu.style.position = 'fixed';
    menu.style.top = (r.bottom + 4) + 'px';
    menu.style.left = Math.max(8, Math.min(r.left, window.innerWidth - menu.offsetWidth - 8)) + 'px';
    menu.style.maxWidth = '94vw';
    menu.style.maxHeight = '75vh';
    menu.style.overflowY = 'auto';
  }
}

// 메뉴 바깥을 누르면 닫기
document.addEventListener('click', (e) => {
  const menu = document.getElementById('categoryDropdown');
  if (!menu || menu.classList.contains('hidden')) return;
  if (e.target.closest('#categoryDropdown') || e.target.closest('#categoryToggleBtn')) return;
  menu.classList.add('hidden');
});

function handleGlobalSearch(e) {
  e.preventDefault();
  const desktopInput = document.getElementById('globalSearchInput');
  const mobileInput = document.getElementById('mobileSearchInput');
  const query = (desktopInput?.value || mobileInput?.value || '').trim();

  appState.filters.search = query;
  navigateTo('market');
}

function focusMobileSearch() {
  const bar = document.getElementById('mobileSearchBar');
  if (bar) {
    bar.classList.toggle('hidden');
    const input = document.getElementById('mobileSearchInput');
    if (!bar.classList.contains('hidden') && input) {
      input.focus();
    }
  }
}

// ==========================================
// 1. 메인 홈 화면 (비상교재 스타일 + 실시간 중·고 자료 순위)
// ==========================================
function matchesSubjectGroup(itemSubject, group) {
  if (!group || group === '전체' || group === '모든') return true;
  const s = String(itemSubject || '');
  if (group === '과학') return s.includes('과학');
  if (group === '사회') return s.includes('사회');
  return s === group || s.includes(group);
}

function isMiddleGrade(grade) {
  const g = String(grade || '');
  return g.includes('중') || g === '중1' || g === '중2' || g === '중3' || g === '중등';
}

function isHighGrade(grade) {
  const g = String(grade || '');
  return g.includes('고') || g.includes('수능') || g === '고1' || g === '고2' || g === '고3' || g === '고등';
}

function getRankedItems(scope, subjectGroup, limit) {
  const list = Array.isArray(MOCK_PRODUCTS) ? [...MOCK_PRODUCTS] : [];
  let filtered = list.filter(item => matchesSubjectGroup(item.subject, subjectGroup));
  let isFallback = false;

  if (scope === 'middle') {
    filtered = filtered.filter(item => isMiddleGrade(item.grade));
  } else if (scope === 'high') {
    filtered = filtered.filter(item => isHighGrade(item.grade));
  }

  filtered.sort((a, b) => (Number(b.downloads) || 0) - (Number(a.downloads) || 0) || (Number(b.rating) || 0) - (Number(a.rating) || 0));

  if (filtered.length === 0 && list.length > 0) {
    isFallback = true;
    const alt = list.filter(item => matchesSubjectGroup(item.subject, subjectGroup));
    const base = alt.length > 0 ? alt : list;
    filtered = [...base].sort((a, b) => (Number(b.downloads) || 0) - (Number(a.downloads) || 0));
  }

  return { items: filtered.slice(0, limit), isFallback };
}

function getRecItems(subjectGroup) {
  const list = Array.isArray(MOCK_PRODUCTS) ? [...MOCK_PRODUCTS] : [];
  let filtered = list.filter(item => matchesSubjectGroup(item.subject, subjectGroup));
  if (filtered.length === 0) filtered = list;
  // 우선 추천(isRecommended) 또는 다운로드 높은 순
  return [...filtered].sort((a, b) => {
    const recDiff = (b.isRecommended ? 1 : 0) - (a.isRecommended ? 1 : 0);
    if (recDiff !== 0) return recDiff;
    return (Number(b.downloads) || 0) - (Number(a.downloads) || 0);
  });
}

function setHomeRankTab(tab) {
  appState.homeRankTab = tab;
  const target = document.getElementById('realtimeRankSectionInner');
  if (target) {
    target.innerHTML = renderRealtimeRankInner();
    if (window.lucide) lucide.createIcons();
  } else {
    renderApp();
  }
}

function setHomeRankSubject(subj) {
  appState.homeRankSubject = subj;
  const target = document.getElementById('realtimeRankSectionInner');
  if (target) {
    target.innerHTML = renderRealtimeRankInner();
    if (window.lucide) lucide.createIcons();
  } else {
    renderApp();
  }
}

function toggleHomeRecDropdown(e) {
  if (e) e.stopPropagation();
  appState.homeRecDropdownOpen = !appState.homeRecDropdownOpen;
  refreshHomeRecommend();
}

function setHomeRecSubject(subj) {
  appState.homeRecSubject = subj;
  appState.homeRecIndex = 0;
  appState.homeRecDropdownOpen = false;
  refreshHomeRecommend();
}

function selectHomeRec(idx) {
  appState.homeRecIndex = idx;
  refreshHomeRecommend();
}

function prevHomeRec() {
  const items = getRecItems(appState.homeRecSubject);
  if (items.length <= 1) return;
  appState.homeRecIndex = (appState.homeRecIndex - 1 + items.length) % items.length;
  refreshHomeRecommend();
}

function nextHomeRec() {
  const items = getRecItems(appState.homeRecSubject);
  if (items.length <= 1) return;
  appState.homeRecIndex = (appState.homeRecIndex + 1) % items.length;
  refreshHomeRecommend();
}

function refreshHomeRecommend() {
  const el = document.getElementById('homeRecommendSectionInner');
  if (el) {
    el.innerHTML = renderHomeRecommendInner();
    if (window.lucide) lucide.createIcons();
  }
}

document.addEventListener('click', (e) => {
  if (appState.homeRecDropdownOpen && !e.target.closest('#homeRecDropdownWrap')) {
    appState.homeRecDropdownOpen = false;
    refreshHomeRecommend();
  }
});

function renderHomePage() {
  return `
    <!-- SECTION 1: HERO BANNER SLIDER (비상교재 스타일 대형 라운드 배너) -->
    <section class="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-8">
      <div class="relative rounded-[28px] overflow-hidden visang-book-shadow">
        <div id="heroBannerTrack" class="relative min-h-[340px] sm:min-h-[380px]">
          ${renderHeroSlideHtml(appState.currentBannerIndex % HERO_BANNERS.length)}
        </div>

        <!-- Left / Right Floating Circle Arrows -->
        <button onclick="prevBannerSlide()" aria-label="이전 배너" class="hidden sm:flex absolute left-4 top-1/2 -translate-y-1/2 z-20 w-11 h-11 rounded-full bg-white/95 hover:bg-white text-[#222222] shadow-md items-center justify-center transition">
          <i data-lucide="chevron-left" class="w-5 h-5"></i>
        </button>
        <button onclick="nextBannerSlide()" aria-label="다음 배너" class="hidden sm:flex absolute right-4 top-1/2 -translate-y-1/2 z-20 w-11 h-11 rounded-full bg-white/95 hover:bg-white text-[#222222] shadow-md items-center justify-center transition">
          <i data-lucide="chevron-right" class="w-5 h-5"></i>
        </button>
      </div>

      <!-- Pagination Dots -->
      <div id="heroBannerDots" class="flex items-center justify-center gap-2 mt-4">
        ${HERO_BANNERS.map((_, i) => `
          <button onclick="goHeroSlide(${i})" aria-label="${i + 1}번 배너" class="h-2 rounded-full transition-all ${i === (appState.currentBannerIndex % HERO_BANNERS.length) ? 'w-6 bg-[#222222]' : 'w-2 bg-[#D0D7D9] hover:bg-[#98A3A7]'}"></button>
        `).join('')}
      </div>
    </section>

    <!-- SECTION 2: 학습 자료실 & 빠른 서비스 + 4열 퀵메뉴 -->
    <section class="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 pb-16">
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <!-- Left (8 cols): 학습 자료실 -->
        <div class="lg:col-span-8 visang-card p-7 sm:p-10 flex flex-col md:flex-row md:items-center justify-between gap-8">
          <div class="space-y-3 max-w-xs">
            <h2 class="text-[26px] sm:text-[28px] font-extrabold text-[#222222] tracking-tight">학습 자료실</h2>
            <p class="text-[14px] text-[#515B5E] leading-relaxed">
              교과서 본문 분석부터 학교 기출 변형까지,<br>필요한 모든 내신 자료를 한곳에서 만나보세요!
            </p>
            <div class="pt-2">
              <button onclick="navigateTo('market')" class="inline-flex items-center gap-2.5 text-[14px] font-bold text-[#222222] hover:text-[#00B0E1] transition group">
                <span>바로가기</span>
                <span class="w-6 h-6 rounded-full bg-[#222222] group-hover:bg-[#00B0E1] text-white flex items-center justify-center transition">
                  <i data-lucide="arrow-right" class="w-3.5 h-3.5"></i>
                </span>
              </button>
            </div>
          </div>

          <div class="grid grid-cols-4 gap-3 sm:gap-5">
            <button onclick="selectSubjectTab('국어')" class="visang-resource-btn group">
              <div class="visang-resource-icon">
                <i data-lucide="book-open" class="w-7 h-7 sm:w-8 sm:h-8 stroke-[1.75]"></i>
              </div>
              <span class="text-[12px] sm:text-[13px] font-bold text-[#222222] group-hover:text-[#00B0E1] transition">교과서 자료</span>
            </button>
            <button onclick="selectSubjectTab('통합과학')" class="visang-resource-btn group">
              <div class="visang-resource-icon">
                <i data-lucide="file-text" class="w-7 h-7 sm:w-8 sm:h-8 stroke-[1.75]"></i>
              </div>
              <span class="text-[12px] sm:text-[13px] font-bold text-[#222222] group-hover:text-[#00B0E1] transition">학교 내신기출</span>
            </button>
            <button onclick="selectSubjectTab('영어')" class="visang-resource-btn group">
              <div class="visang-resource-icon">
                <i data-lucide="layers" class="w-7 h-7 sm:w-8 sm:h-8 stroke-[1.75]"></i>
              </div>
              <span class="text-[12px] sm:text-[13px] font-bold text-[#222222] group-hover:text-[#00B0E1] transition">EBS 변형</span>
            </button>
            <button onclick="selectSubjectTab('사관학교·경찰대학')" class="visang-resource-btn group">
              <div class="visang-resource-icon">
                <i data-lucide="award" class="w-7 h-7 sm:w-8 sm:h-8 stroke-[1.75]"></i>
              </div>
              <span class="text-[12px] sm:text-[13px] font-bold text-[#222222] group-hover:text-[#00B0E1] transition">사관·경찰대</span>
            </button>
          </div>
        </div>

        <!-- Right (4 cols): 빠른 서비스 -->
        <div class="lg:col-span-4 visang-card p-7 sm:p-10 flex flex-col justify-between">
          <h2 class="text-[26px] sm:text-[28px] font-extrabold text-[#222222] tracking-tight mb-5">빠른 서비스</h2>
          <div class="divide-y divide-[#EEF2F3]">
            <button onclick="openQuestionBank()" class="w-full py-3.5 flex items-center justify-between text-left group">
              <span class="flex items-center gap-3 text-[14px] font-bold text-[#222222] group-hover:text-[#00B0E1] transition">
                <span class="w-8 h-8 rounded-full bg-[#E8F9FD] text-[#00B0E1] flex items-center justify-center"><i data-lucide="sparkles" class="w-4 h-4"></i></span>
                맞춤 문제은행 · 시험지 제작
              </span>
              <i data-lucide="chevron-right" class="w-4 h-4 text-[#98A3A7] group-hover:text-[#00B0E1] transition"></i>
            </button>
            <button onclick="openPassTeacher()" class="w-full py-3.5 flex items-center justify-between text-left group">
              <span class="flex items-center gap-3 text-[14px] font-bold text-[#222222] group-hover:text-[#00B0E1] transition">
                <span class="w-8 h-8 rounded-full bg-[#FFF0F0] text-[#F65C5C] flex items-center justify-center"><i data-lucide="ticket" class="w-4 h-4"></i></span>
                1318 패스 · 이용권 안내
              </span>
              <i data-lucide="chevron-right" class="w-4 h-4 text-[#98A3A7] group-hover:text-[#00B0E1] transition"></i>
            </button>
            <button onclick="openCashModal()" class="w-full pt-3.5 flex items-center justify-between text-left group">
              <span class="flex items-center gap-3 text-[14px] font-bold text-[#222222] group-hover:text-[#00B0E1] transition">
                <span class="w-8 h-8 rounded-full bg-[#FEF8E7] text-[#E6A200] flex items-center justify-center"><i data-lucide="coins" class="w-4 h-4"></i></span>
                1318 캐시 20% 할인 충전
              </span>
              <i data-lucide="chevron-right" class="w-4 h-4 text-[#98A3A7] group-hover:text-[#00B0E1] transition"></i>
            </button>
          </div>
        </div>
      </div>

      <!-- 4-column Quick Menu Cards -->
      <div class="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5 mt-5">
        <button onclick="openQuestionBank()" class="bg-[#F6F8F9] hover:bg-[#EEFBFE] border border-transparent hover:border-[#B7E9F7] rounded-[20px] px-5 py-6 flex items-center justify-between text-left transition group">
          <div>
            <div class="text-[15px] font-extrabold text-[#222222] group-hover:text-[#00B0E1] transition">맞춤형 문제은행</div>
            <div class="text-[12px] text-[#758185] mt-1">1·2·3단 시험지 생성</div>
          </div>
          <span class="text-3xl group-hover:scale-110 transition">📝</span>
        </button>
        <button onclick="openCashModal()" class="bg-[#F6F8F9] hover:bg-[#EEFBFE] border border-transparent hover:border-[#B7E9F7] rounded-[20px] px-5 py-6 flex items-center justify-between text-left transition group">
          <div>
            <div class="text-[15px] font-extrabold text-[#222222] group-hover:text-[#00B0E1] transition">1318 캐시 20% 할인</div>
            <div class="text-[12px] text-[#758185] mt-1">충전 시 전 자료 상시 할인</div>
          </div>
          <span class="text-3xl group-hover:scale-110 transition">🪙</span>
        </button>
        <button onclick="selectSubjectTab('국어')" class="bg-[#F6F8F9] hover:bg-[#EEFBFE] border border-transparent hover:border-[#B7E9F7] rounded-[20px] px-5 py-6 flex items-center justify-between text-left transition group">
          <div>
            <div class="text-[15px] font-extrabold text-[#222222] group-hover:text-[#00B0E1] transition">중·고등 문법 통합관</div>
            <div class="text-[12px] text-[#758185] mt-1">알기 쉬운 핵심 정리</div>
          </div>
          <span class="text-3xl group-hover:scale-110 transition">📘</span>
        </button>
        <button onclick="openPassTeacher()" class="bg-[#F6F8F9] hover:bg-[#EEFBFE] border border-transparent hover:border-[#B7E9F7] rounded-[20px] px-5 py-6 flex items-center justify-between text-left transition group">
          <div>
            <div class="text-[15px] font-extrabold text-[#222222] group-hover:text-[#00B0E1] transition">1318 패스 무제한</div>
            <div class="text-[12px] text-[#758185] mt-1">전 과목 자유 이용</div>
          </div>
          <span class="text-3xl group-hover:scale-110 transition">🎟️</span>
        </button>
      </div>
    </section>

    <!-- SECTION 3: 🏆 실시간 중·고 자료 순위 -->
    <section id="realtimeRankSection" class="bg-[#F8FAFA] border-y border-[#EEF2F3] py-16">
      <div id="realtimeRankSectionInner" class="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
        ${renderRealtimeRankInner()}
      </div>
    </section>

    <!-- SECTION 4: 1318이 추천하는 [모든 v] 자료 (비상교재 시그니처 쇼케이스) -->
    <section id="homeRecommendSection" class="relative overflow-hidden py-20 bg-white">
      <div class="visang-circle-deco absolute -left-40 top-10 w-[440px] h-[440px]"></div>
      <div id="homeRecommendSectionInner" class="relative z-10 max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
        ${renderHomeRecommendInner()}
      </div>
    </section>

    <!-- SECTION 5: 1318내신닷컴 소식 & 2열 대형 서비스 프로모션 카드 -->
    <section class="relative overflow-hidden pt-16 pb-6 bg-white">
      <div class="visang-circle-deco absolute -right-44 top-0 w-[420px] h-[420px]"></div>
      <div class="relative z-10 max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
        <div class="text-center mb-10">
          <h2 class="text-[32px] sm:text-[42px] font-extrabold text-[#222222] tracking-tight">1318내신닷컴 소식</h2>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-3 gap-5 mb-14">
          <div onclick="openQuestionBank()" class="visang-card visang-card-hover p-7 flex flex-col justify-between cursor-pointer min-h-[210px]">
            <div>
              <div class="flex items-center gap-2 text-[14px] font-extrabold text-[#222222] pb-4 border-b border-[#EEF2F3]">
                <i data-lucide="megaphone" class="w-4 h-4 text-[#00B0E1]"></i>
                <span>신규</span>
              </div>
              <h3 class="text-[16px] font-bold text-[#222222] mt-4 line-clamp-1">과학 문제은행 6,256문항 DB 업데이트!</h3>
              <p class="text-[13px] text-[#758185] mt-2 line-clamp-2 leading-relaxed">
                고해상도 그림·그래프가 포함된 2022 개정 교육과정 문항을 1·2·3단 맞춤 시험지로 즉시 생성하세요.
              </p>
            </div>
            <div class="text-[12px] text-[#98A3A7] mt-5">2026.12.21</div>
          </div>

          <div onclick="navigateTo('market')" class="visang-card visang-card-hover p-7 flex flex-col justify-between cursor-pointer min-h-[210px]">
            <div>
              <div class="flex items-center gap-2 text-[14px] font-extrabold text-[#222222] pb-4 border-b border-[#EEF2F3]">
                <i data-lucide="megaphone" class="w-4 h-4 text-[#00B0E1]"></i>
                <span>공지</span>
              </div>
              <h3 class="text-[16px] font-bold text-[#222222] mt-4 line-clamp-1">2022 개정 교과서 단원별 자료실 개편 안내</h3>
              <p class="text-[13px] text-[#758185] mt-2 line-clamp-2 leading-relaxed">
                국어·영어·수학·통합과학·통합사회·한국사 및 사관학교·경찰대학 전용 카테고리를 새롭게 정돈했습니다.
              </p>
            </div>
            <div class="text-[12px] text-[#98A3A7] mt-5">2026.12.18</div>
          </div>

          <div onclick="openPassTeacher()" class="visang-card visang-card-hover p-7 flex flex-col justify-between cursor-pointer min-h-[210px]">
            <div>
              <div class="flex items-center gap-2 text-[14px] font-extrabold text-[#222222] pb-4 border-b border-[#EEF2F3]">
                <i data-lucide="megaphone" class="w-4 h-4 text-[#00B0E1]"></i>
                <span>혜택</span>
              </div>
              <h3 class="text-[16px] font-bold text-[#222222] mt-4 line-clamp-1">1318 패스 · 캐시 20% 상시 할인 이벤트</h3>
              <p class="text-[13px] text-[#758185] mt-2 line-clamp-2 leading-relaxed">
                학원 선생님과 학생 모두 부담 없이 전 과목 내신 자료를 이용할 수 있는 멤버십 혜택을 확인하세요.
              </p>
            </div>
            <div class="text-[12px] text-[#98A3A7] mt-5">2026.12.15</div>
          </div>
        </div>

        <!-- 2-Column Editorial Promo Cards (SCONN / YES24 style) -->
        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div onclick="openQuestionBank()" class="bg-[#F4F6F8] hover:bg-[#EEFBFE] border border-transparent hover:border-[#B7E9F7] rounded-[24px] p-8 sm:p-10 min-h-[260px] flex items-center justify-between gap-6 cursor-pointer transition group overflow-hidden">
            <div class="flex flex-col justify-between h-full space-y-6">
              <div>
                <div class="inline-flex items-center gap-1.5 text-[#00B0E1] font-black text-lg tracking-tight mb-3">
                  <span>📝</span> <span>1318 맞춤 문제은행</span>
                </div>
                <h3 class="text-[22px] sm:text-[26px] font-extrabold text-[#222222] leading-snug">
                  중단원 선택부터 다단 인쇄까지<br>맞춤 시험지를 1분 만에
                </h3>
              </div>
              <span class="w-10 h-10 rounded-full bg-[#222222] group-hover:bg-[#00B0E1] text-white flex items-center justify-center transition">
                <i data-lucide="arrow-up-right" class="w-5 h-5"></i>
              </span>
            </div>
            <div class="hidden sm:flex flex-col gap-2 w-40 shrink-0 rotate-3 group-hover:rotate-0 transition-transform duration-300">
              <div class="bg-white rounded-2xl p-3.5 shadow-md border border-[#E0E5E6]">
                <div class="h-2 w-16 bg-[#00B0E1] rounded-full mb-2"></div>
                <div class="grid grid-cols-2 gap-1.5">
                  <div class="h-12 rounded-lg bg-[#F4F6F8]"></div>
                  <div class="h-12 rounded-lg bg-[#E8F9FD]"></div>
                </div>
                <div class="mt-2 h-1.5 w-24 bg-[#E0E5E6] rounded-full"></div>
                <div class="mt-1.5 h-1.5 w-20 bg-[#EEF2F3] rounded-full"></div>
              </div>
            </div>
          </div>

          <div onclick="openPassTeacher()" class="bg-[#F4F6F8] hover:bg-[#FFF5F5] border border-transparent hover:border-[#FCD2D2] rounded-[24px] p-8 sm:p-10 min-h-[260px] flex items-center justify-between gap-6 cursor-pointer transition group overflow-hidden">
            <div class="flex flex-col justify-between h-full space-y-6">
              <div>
                <div class="inline-flex items-center gap-1.5 text-[#F65C5C] font-black text-lg tracking-tight mb-3">
                  <span>🎟️</span> <span>1318 패스</span>
                </div>
                <h3 class="text-[22px] sm:text-[26px] font-extrabold text-[#222222] leading-snug">
                  중·고등 전 과목 내신 자료를<br>하나의 패스로 무제한 이용
                </h3>
              </div>
              <span class="w-10 h-10 rounded-full bg-[#222222] group-hover:bg-[#F65C5C] text-white flex items-center justify-center transition">
                <i data-lucide="arrow-up-right" class="w-5 h-5"></i>
              </span>
            </div>
            <div class="hidden sm:block w-44 shrink-0 -rotate-3 group-hover:rotate-0 transition-transform duration-300">
              <div class="rounded-2xl p-4 bg-gradient-to-br from-[#F65C5C] to-[#FF8A65] text-white shadow-xl">
                <div class="text-[10px] font-bold bg-black/20 inline-block px-2 py-0.5 rounded-full mb-3">ALL-PASS</div>
                <div class="text-lg font-black leading-tight">전과목 무제한<br>이용권</div>
                <div class="text-[10px] text-white/85 mt-2">교과서 · 기출 · EBS · 변형</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  `;
}

function renderRealtimeRankInner() {
  const tab = appState.homeRankTab || 'split';
  const subj = appState.homeRankSubject || '전체';
  const subjects = ['전체', '국어', '영어', '수학', '과학', '사회', '한국사'];
  const tabs = [
    { id: 'split', label: '중·고 한눈에' },
    { id: 'all', label: '전체 TOP 10' },
    { id: 'middle', label: '중등 순위' },
    { id: 'high', label: '고등 순위' }
  ];

  let bodyHtml = '';
  if (tab === 'split') {
    const mid = getRankedItems('middle', subj, 5);
    const high = getRankedItems('high', subj, 5);
    bodyHtml = `
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
        ${renderRankBoardCard('중등 실시간 자료 순위', '중1~중3', 'middle', mid.items, mid.isFallback, 'cyan')}
        ${renderRankBoardCard('고등 실시간 자료 순위', '고1~고3·수능', 'high', high.items, high.isFallback, 'navy')}
      </div>
    `;
  } else {
    const limit = tab === 'all' ? 10 : 5;
    const res = getRankedItems(tab, subj, limit);
    bodyHtml = `
      ${res.isFallback ? `<div class="mb-4 px-4 py-2.5 rounded-xl bg-[#EEFBFE] border border-[#B7E9F7] text-xs font-semibold text-[#0095C2]">선택하신 조건의 등록 자료가 아직 준비 중이어서 전체 인기 자료를 보여드립니다.</div>` : ''}
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5">
        ${res.items.map((item, idx) => renderTopProductCard(item, idx + 1)).join('')}
      </div>
    `;
  }

  return `
    <div class="text-center mb-9">
      <div class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E8F9FD] text-[#0095C2] text-xs font-extrabold mb-3">
        <span class="w-2 h-2 rounded-full bg-[#00B0E1] animate-pulse"></span>
        <span>LIVE 실시간 집계</span>
      </div>
      <h2 class="text-[32px] sm:text-[42px] font-extrabold text-[#222222] tracking-tight">실시간 중·고 자료 순위</h2>
      <p class="text-[14px] text-[#758185] mt-2">지금 선생님과 학생들이 가장 많이 찾는 중·고등 인기 내신 자료</p>
    </div>

    <!-- Filter Bar: Mode Pills + Subject Filter Pills -->
    <div class="flex flex-col md:flex-row md:items-center justify-between gap-3 mb-7">
      <div class="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
        ${tabs.map(t => `
          <button onclick="setHomeRankTab('${t.id}')" class="px-5 py-2 rounded-full text-[13px] font-bold border transition whitespace-nowrap shrink-0 ${tab === t.id ? 'bg-[#222222] border-[#222222] text-white shadow-xs' : 'bg-white border-[#E0E5E6] text-[#515B5E] hover:border-[#00B0E1] hover:text-[#00B0E1]'}">
            ${t.label}
          </button>
        `).join('')}
      </div>

      <div class="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
        ${subjects.map(s => `
          <button onclick="setHomeRankSubject('${s}')" class="px-3.5 py-1.5 rounded-full text-[12px] font-bold transition whitespace-nowrap shrink-0 ${subj === s ? 'bg-[#00B0E1] text-white shadow-xs' : 'bg-white border border-[#E0E5E6] text-[#515B5E] hover:border-[#00B0E1] hover:text-[#00B0E1]'}">
            ${s}
          </button>
        `).join('')}
      </div>
    </div>

    ${bodyHtml}
  `;
}

function renderRankBoardCard(title, badge, scope, items, isFallback, theme) {
  const isCyan = theme === 'cyan';
  return `
    <div class="visang-card overflow-hidden">
      <div class="px-6 sm:px-7 py-5 border-b border-[#EEF2F3] flex items-center justify-between bg-white">
        <div class="flex items-center gap-2.5">
          <span class="px-2.5 py-1 rounded-full text-[11px] font-extrabold ${isCyan ? 'bg-[#E8F9FD] text-[#0095C2]' : 'bg-[#EEF2F6] text-[#1A365D]'}">${badge}</span>
          <h3 class="text-[18px] sm:text-[20px] font-extrabold text-[#222222] tracking-tight">${title}</h3>
        </div>
        <button onclick="setHomeRankTab('${scope}')" class="text-xs font-bold text-[#758185] hover:text-[#00B0E1] flex items-center gap-0.5 transition shrink-0">
          더보기 <i data-lucide="chevron-right" class="w-4 h-4"></i>
        </button>
      </div>
      ${isFallback ? `
        <div class="px-6 py-2 bg-[#EEFBFE] text-[11px] font-semibold text-[#0095C2] border-b border-[#DFF4FA]">
          해당 학년군 신규 자료 준비 중으로, 전체 인기 자료를 참고 순위로 표시합니다.
        </div>
      ` : ''}
      <div class="divide-y divide-[#EEF2F3]">
        ${items.length > 0 ? items.map((item, idx) => renderRankRow(item, idx + 1, theme)).join('') : `
          <div class="p-10 text-center text-sm text-[#758185]">등록된 자료가 없습니다.</div>
        `}
      </div>
    </div>
  `;
}

function renderRankRow(item, rank, theme) {
  const discountRate = item.originalPrice > item.price
    ? Math.round(((item.originalPrice - item.price) / item.originalPrice) * 100)
    : 0;
  const isTop3 = rank <= 3;
  const badgeClass = isTop3
    ? (theme === 'cyan' ? 'bg-[#00B0E1] text-white' : 'bg-[#1A365D] text-white')
    : 'bg-[#F1F5F7] text-[#515B5E]';

  return `
    <div class="visang-rank-row px-5 sm:px-7 py-3.5 flex items-center gap-3.5 cursor-pointer" onclick="navigateTo('product-detail', '${item.id}')">
      <div class="w-7 h-7 rounded-lg ${badgeClass} flex items-center justify-center font-black text-xs shrink-0">
        ${rank}
      </div>
      <div class="w-12 h-14 rounded-lg overflow-hidden bg-[#F4F6F8] border border-[#EEF2F3] shrink-0">
        <img src="${item.thumbnail}" alt="${item.title}" class="w-full h-full object-cover">
      </div>
      <div class="flex-1 min-w-0">
        <div class="flex items-center gap-1.5 text-[11px] mb-0.5 flex-wrap">
          <span class="font-bold text-[#0095C2]">${item.grade || ''}</span>
          <span class="text-[#D0D7D9]">·</span>
          <span class="text-[#758185] font-medium">${item.subject || ''}${item.publisher ? ` · ${item.publisher}` : ''}</span>
          <span class="px-1.5 py-0 rounded text-[9px] font-extrabold ${item.format === 'HWP' ? 'bg-blue-50 text-blue-600' : 'bg-rose-50 text-rose-500'}">${item.format || 'PDF'}</span>
        </div>
        <div class="text-[13px] sm:text-[14px] font-bold text-[#222222] line-clamp-1">${item.title}</div>
      </div>
      <div class="flex items-center gap-2.5 shrink-0">
        <div class="text-right hidden sm:block">
          ${discountRate > 0 ? `<div class="text-[10px] font-extrabold text-[#F65C5C] leading-none mb-0.5">${discountRate}% OFF</div>` : ''}
          <div class="text-[13px] font-black text-[#222222]">${Number(item.price || 0).toLocaleString()}원</div>
        </div>
        <button onclick="addToCart('${item.id}', event)" title="장바구니 담기" class="w-8 h-8 rounded-full bg-[#F4F6F8] hover:bg-[#E8F9FD] text-[#515B5E] hover:text-[#00B0E1] flex items-center justify-center transition">
          <i data-lucide="shopping-cart" class="w-3.5 h-3.5"></i>
        </button>
      </div>
    </div>
  `;
}

function renderHomeRecommendInner() {
  const recSubj = appState.homeRecSubject || '모든';
  const items = getRecItems(recSubj);
  const subjects = ['모든', '국어', '영어', '수학', '과학', '사회', '한국사'];
  if (items.length === 0) {
    return `<div class="text-center py-12 text-[#758185]">추천 자료를 준비 중입니다.</div>`;
  }
  const safeIdx = ((appState.homeRecIndex % items.length) + items.length) % items.length;
  const active = items[safeIdx];
  const nextThumbs = [];
  const thumbCount = Math.min(3, Math.max(0, items.length - 1));
  for (let i = 1; i <= thumbCount; i++) {
    const tIdx = (safeIdx + i) % items.length;
    nextThumbs.push({ item: items[tIdx], idx: tIdx });
  }
  const features = (Array.isArray(active.tags) && active.tags.length > 0
    ? active.tags.slice(0, 4).map(t => t.startsWith('#') ? t : `${t} 완벽 대비`)
    : ['핵심 개념 요약 및 빈출 유형 분석', '학교 내신 1등급 대비 실전 문항', '정답 및 상세 해설 PDF/HWP 제공']);
  const dotCount = Math.min(7, items.length);

  return `
    <!-- Heading with inline cyan underlined dropdown -->
    <div class="flex flex-wrap items-center justify-center gap-2 sm:gap-3 text-center mb-12">
      <h2 class="text-[30px] sm:text-[44px] font-extrabold text-[#222222] tracking-tight">1318이 추천하는</h2>
      <div id="homeRecDropdownWrap" class="relative inline-block">
        <button onclick="toggleHomeRecDropdown(event)" class="text-[30px] sm:text-[44px] font-extrabold text-[#00B0E1] border-b-[3px] border-[#00B0E1] pb-0.5 inline-flex items-center gap-1 hover:text-[#0095C2] transition">
          <span>${recSubj}</span>
          <i data-lucide="chevron-down" class="w-7 h-7 sm:w-8 sm:h-8 stroke-[2.5]"></i>
        </button>
        ${appState.homeRecDropdownOpen ? `
          <div class="absolute left-1/2 -translate-x-1/2 top-full mt-2 w-36 bg-white rounded-2xl border border-[#E0E5E6] shadow-xl py-1.5 z-30 fade-in">
            ${subjects.map(s => `
              <button onclick="setHomeRecSubject('${s}')" class="w-full px-4 py-2 text-sm text-left font-bold transition ${s === recSubj ? 'text-[#00B0E1] bg-[#EEFBFE]' : 'text-[#515B5E] hover:bg-[#F8FAFA] hover:text-[#222222]'}">
                ${s}
              </button>
            `).join('')}
          </div>
        ` : ''}
      </div>
      <h2 class="text-[30px] sm:text-[44px] font-extrabold text-[#222222] tracking-tight">자료</h2>
    </div>

    <!-- Asymmetric 3-Column Showcase -->
    <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
      <!-- Left: Large Featured Cover -->
      <div class="lg:col-span-4 flex flex-col items-center">
        <div onclick="navigateTo('product-detail', '${active.id}')" class="w-full max-w-[300px] aspect-[3/4] rounded-[20px] overflow-hidden visang-book-shadow border border-[#EEF2F3] bg-white cursor-pointer group relative">
          <img src="${active.thumbnail}" alt="${active.title}" class="w-full h-full object-cover group-hover:scale-105 transition duration-500">
          <span class="absolute top-3 left-3 px-2.5 py-1 rounded-full text-[11px] font-extrabold bg-[#00B0E1] text-white shadow">추천 Pick</span>
          <span class="absolute top-3 right-3 px-2 py-0.5 rounded-full text-[10px] font-extrabold ${active.format === 'HWP' ? 'bg-blue-600 text-white' : 'bg-[#F65C5C] text-white'}">${active.format || 'PDF'}</span>
        </div>
        <div class="flex items-center gap-1.5 mt-5">
          ${Array.from({ length: dotCount }).map((_, i) => `
            <button onclick="selectHomeRec(${i})" aria-label="추천 ${i + 1}" class="h-2 rounded-full transition-all ${i === (safeIdx % dotCount) ? 'w-5 bg-[#222222]' : 'w-2 bg-[#D0D7D9]'}"></button>
          `).join('')}
        </div>
      </div>

      <!-- Center: Details -->
      <div class="lg:col-span-4 space-y-4">
        <div class="flex items-center gap-3 text-[13px] font-bold text-[#515B5E]">
          <span class="inline-flex items-center gap-1.5">
            <span class="w-5 h-5 rounded-full bg-[#00B0E1] text-white flex items-center justify-center text-[10px]">
              <i data-lucide="graduation-cap" class="w-3 h-3"></i>
            </span>
            ${active.grade || '중·고등'}
          </span>
          <span class="inline-flex items-center gap-1.5">
            <span class="w-5 h-5 rounded-full bg-[#1A365D] text-white flex items-center justify-center text-[10px]">
              <i data-lucide="book-open" class="w-3 h-3"></i>
            </span>
            ${active.subject || '전과목'}
          </span>
        </div>

        <h3 onclick="navigateTo('product-detail', '${active.id}')" class="text-[22px] sm:text-[26px] font-extrabold text-[#222222] leading-snug line-clamp-2 cursor-pointer hover:text-[#00B0E1] transition">
          ${active.title}
        </h3>

        <p class="text-[14px] font-extrabold text-[#00B0E1]">내신 1등급으로 이끄는 핵심 자료!</p>

        <ul class="space-y-1.5 text-[14px] text-[#364143] font-medium">
          ${features.map(f => `
            <li class="flex items-start gap-2">
              <span class="text-[#00B0E1] font-extrabold">#</span>
              <span>${f}</span>
            </li>
          `).join('')}
        </ul>

        <div class="pt-3 flex items-center gap-3">
          <button onclick="navigateTo('product-detail', '${active.id}')" class="px-5 py-2.5 rounded-full bg-[#222222] hover:bg-[#00B0E1] text-white text-xs sm:text-sm font-bold transition inline-flex items-center gap-1.5">
            자료 자세히 보기 <i data-lucide="arrow-right" class="w-4 h-4"></i>
          </button>
          <span class="text-lg font-black text-[#222222]">${Number(active.price || 0).toLocaleString()}원</span>
        </div>
      </div>

      <!-- Right: Next Thumbnails Carousel -->
      <div class="lg:col-span-4 space-y-4">
        <div class="flex items-center gap-2">
          <button onclick="prevHomeRec()" aria-label="이전 추천 자료" class="w-10 h-10 rounded-full border border-[#E0E5E6] bg-white hover:border-[#00B0E1] hover:text-[#00B0E1] text-[#222222] flex items-center justify-center transition">
            <i data-lucide="chevron-left" class="w-4 h-4"></i>
          </button>
          <button onclick="nextHomeRec()" aria-label="다음 추천 자료" class="w-10 h-10 rounded-full border border-[#E0E5E6] bg-white hover:border-[#00B0E1] hover:text-[#00B0E1] text-[#222222] flex items-center justify-center transition">
            <i data-lucide="chevron-right" class="w-4 h-4"></i>
          </button>
        </div>

        <div class="grid grid-cols-3 gap-3">
          ${nextThumbs.map(({ item, idx }) => `
            <div onclick="selectHomeRec(${idx})" class="cursor-pointer group">
              <div class="aspect-[3/4] rounded-xl overflow-hidden border border-[#EEF2F3] bg-[#F8FAFA] group-hover:border-[#00B0E1] group-hover:shadow-md transition">
                <img src="${item.thumbnail}" alt="${item.title}" class="w-full h-full object-cover group-hover:scale-105 transition duration-300">
              </div>
              <p class="mt-2 text-[11px] font-bold text-[#515B5E] group-hover:text-[#00B0E1] line-clamp-2 leading-snug transition">${item.title}</p>
            </div>
          `).join('')}
        </div>
      </div>
    </div>
  `;
}

// TOP 카드 렌더링 (비상 스타일 라운드 카드)
function renderTopProductCard(item, rank) {
  const discountRate = item.originalPrice > item.price
    ? Math.round(((item.originalPrice - item.price) / item.originalPrice) * 100)
    : 0;
  return `
    <div class="visang-card visang-card-hover overflow-hidden flex flex-col group relative hover:-translate-y-1">
      <!-- Rank Badge -->
      <div class="absolute top-3 left-3 z-10 w-7 h-7 rounded-full ${rank <= 3 ? 'bg-[#00B0E1] text-white shadow-sm' : 'bg-[#222222]/80 text-white'} flex items-center justify-center font-black text-xs">
        ${rank}
      </div>

      <!-- Format Tag -->
      <div class="absolute top-3 right-3 z-10 px-2 py-0.5 rounded-full text-[10px] font-extrabold ${item.format === 'HWP' ? 'bg-blue-600 text-white' : 'bg-[#F65C5C] text-white'} shadow-sm">
        ${item.format || 'PDF'}
      </div>

      <!-- Thumbnail image wrapper -->
      <div class="relative h-44 overflow-hidden bg-[#F4F6F8] cursor-pointer" onclick="navigateTo('product-detail', '${item.id}')">
        <img src="${item.thumbnail}" alt="${item.title}" class="w-full h-full object-cover group-hover:scale-105 transition duration-500">
      </div>

      <!-- Body -->
      <div class="p-4 flex-1 flex flex-col justify-between">
        <div>
          <div class="flex items-center gap-1.5 text-[11px] text-[#758185] mb-1.5 flex-wrap">
            <span class="px-2 py-0.5 rounded-full bg-[#E8F9FD] text-[#0095C2] font-bold">${item.grade || ''}</span>
            <span class="truncate">${item.subject || ''}${item.publisher ? ` · ${item.publisher}` : ''}</span>
          </div>

          <h3 onclick="navigateTo('product-detail', '${item.id}')" class="font-bold text-[#222222] text-[13px] line-clamp-2 leading-snug group-hover:text-[#00B0E1] transition cursor-pointer">
            ${item.title}
          </h3>
        </div>

        <div class="pt-3 mt-3 border-t border-[#EEF2F3]">
          <div class="flex items-center justify-between text-[11px] mb-1.5">
            <span class="text-amber-500 font-bold flex items-center">
              <i data-lucide="star" class="w-3 h-3 fill-amber-400 mr-0.5"></i>${item.rating || 0}
            </span>
            <span class="text-[#98A3A7]">다운 ${Number(item.downloads || 0).toLocaleString()}</span>
          </div>
          <div class="flex items-center justify-between">
            <div class="flex items-baseline gap-1">
              ${discountRate > 0 ? `<span class="text-[#F65C5C] font-black text-xs">${discountRate}%</span>` : ''}
              <span class="text-[15px] font-black text-[#222222]">${Number(item.price || 0).toLocaleString()}원</span>
            </div>
            <button onclick="addToCart('${item.id}', event)" title="장바구니 담기" class="w-8 h-8 rounded-full bg-[#F4F6F8] hover:bg-[#E8F9FD] text-[#515B5E] hover:text-[#00B0E1] flex items-center justify-center transition">
              <i data-lucide="shopping-cart" class="w-3.5 h-3.5"></i>
            </button>
          </div>
        </div>
      </div>
    </div>
  `;
}

// 저자 카드 렌더링
function renderAuthorCard(author) {
  return `
    <div class="bg-white rounded-2xl p-5 border border-slate-200/90 shadow-sm hover:shadow-md transition text-center flex flex-col items-center">
      <div class="relative mb-3">
        <img src="${author.avatar}" alt="${author.name}" class="w-20 h-20 rounded-full object-cover border-2 border-teal-500 p-0.5 shadow">
        <span class="absolute bottom-0 right-0 bg-teal-600 text-white text-[10px] px-1.5 py-0.5 rounded-full font-bold">PRO</span>
      </div>

      <div class="flex items-center gap-1.5 mb-1">
        <h4 class="font-extrabold text-slate-900 text-sm">${author.name}</h4>
        <span class="text-[10px] bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded font-medium">${author.role}</span>
      </div>

      <p class="text-[11px] font-semibold text-teal-600 mb-2">${author.subject}</p>
      <p class="text-xs text-slate-500 line-clamp-2 px-2 leading-relaxed mb-4">${author.intro}</p>

      <div class="w-full pt-3 border-t border-slate-100 grid grid-cols-2 gap-2 text-center text-xs mb-4">
        <div>
          <span class="text-[10px] text-slate-400 block">누적 판매</span>
          <span class="font-bold text-slate-800">${author.salesCount.toLocaleString()}건</span>
        </div>
        <div>
          <span class="text-[10px] text-slate-400 block">회원 만족도</span>
          <span class="font-bold text-amber-500">★ ${author.rating}</span>
        </div>
      </div>

      <button onclick="filterByAuthor('${author.id}')" class="w-full py-2 bg-slate-100 hover:bg-teal-50 text-slate-700 hover:text-teal-700 rounded-xl text-xs font-semibold transition flex items-center justify-center gap-1">
        <i data-lucide="book-open" class="w-3.5 h-3.5"></i> 대표 교재 보기
      </button>
    </div>
  `;
}

// 히어로 배너 슬라이드 (비상교재 스타일 3종)
const HERO_BANNERS = [
  {
    id: 'main_open',
    render: () => `
      <div class="relative min-h-[340px] sm:min-h-[380px] bg-[#FFD52E] flex items-center overflow-hidden">
        <!-- Diagonal royal blue accent -->
        <div class="hidden md:block absolute top-0 bottom-0 -right-12 w-[48%] bg-[#16337A]" style="clip-path: polygon(18% 0, 100% 0, 100% 100%, 0% 100%);"></div>

        <div class="relative z-10 w-full px-8 sm:px-14 lg:px-16 py-10 grid grid-cols-1 md:grid-cols-12 items-center gap-6">
          <div class="md:col-span-7 space-y-4">
            <span class="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-[#222222] text-white text-xs sm:text-[13px] font-bold">
              2022 개정 교육과정 완벽 반영
            </span>
            <h1 class="text-[28px] sm:text-[40px] lg:text-[44px] font-black text-[#1B1E23] tracking-tight leading-[1.18]">
              2026 내신·기출 마스터<br>
              1318내신닷컴 전과목 오픈!
            </h1>
            <p class="text-[14px] sm:text-[16px] text-[#333A40] font-semibold">
              교과서 본문 분석부터 학교 기출, 맞춤 문제은행까지<br class="hidden sm:inline">
              내신 1등급으로 이어지는 원스톱 학습 자료실
            </p>
            <div class="pt-2 flex flex-wrap items-center gap-3">
              <button onclick="navigateTo('market')" class="px-6 py-3 rounded-full bg-[#16337A] hover:bg-[#0F2459] text-white text-xs sm:text-sm font-extrabold shadow-md transition inline-flex items-center gap-1.5">
                전체 자료 보러가기 <i data-lucide="arrow-right" class="w-4 h-4"></i>
              </button>
              <button onclick="openQuestionBank()" class="px-5 py-3 rounded-full bg-white hover:bg-[#F8FAFA] text-[#16337A] text-xs sm:text-sm font-extrabold shadow-sm transition">
                📝 문제은행 바로가기
              </button>
            </div>
          </div>

          <div class="hidden md:flex md:col-span-5 items-center justify-center relative">
            <!-- Round Badge -->
            <div class="absolute -left-2 bottom-2 z-20 w-24 h-24 rounded-full bg-[#16337A] border-4 border-[#FFD52E] text-white flex flex-col items-center justify-center text-center shadow-xl">
              <span class="text-[15px] font-black text-[#FFD52E] leading-none">6,256+</span>
              <span class="text-[10px] font-bold leading-tight mt-1">기출 문항<br>DB 구축</span>
            </div>
            <!-- 3D Mockup Cards -->
            <div class="relative flex items-center">
              <div class="w-44 h-56 rounded-2xl bg-gradient-to-br from-[#00B0E1] to-[#007DC5] p-5 text-white shadow-2xl -rotate-6 border-2 border-white/40 flex flex-col justify-between">
                <div class="text-[10px] font-extrabold bg-white/20 px-2.5 py-0.5 rounded-full w-fit">2022 개정</div>
                <div>
                  <div class="text-[11px] font-bold text-[#E8F9FD]">고등 전과목</div>
                  <div class="text-2xl font-black leading-tight mt-1">내신 기출<br>완벽 정리</div>
                </div>
                <div class="text-[10px] font-semibold text-white/80">1318내신닷컴</div>
              </div>
              <div class="w-40 h-52 -ml-10 mt-6 rounded-2xl bg-gradient-to-br from-[#0E7A5F] to-[#1A365D] p-4 text-white shadow-2xl rotate-6 border-2 border-white/40 flex flex-col justify-between">
                <div class="text-[10px] font-extrabold bg-[#FFD52E] text-[#1A365D] px-2 py-0.5 rounded-full w-fit">NEW</div>
                <div>
                  <div class="text-[10px] font-bold text-teal-100">HWP · PDF</div>
                  <div class="text-xl font-black leading-tight mt-1">변형문제<br>마스터</div>
                </div>
                <div class="text-[10px] font-semibold text-white/80">중등 · 고등</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    `
  },
  {
    id: 'qbank',
    render: () => `
      <div class="relative min-h-[340px] sm:min-h-[380px] bg-gradient-to-r from-[#00B0E1] via-[#0095C2] to-[#1A365D] flex items-center overflow-hidden">
        <div class="absolute -right-20 -top-20 w-80 h-80 rounded-full bg-white/10"></div>
        <div class="absolute left-1/3 -bottom-24 w-72 h-72 rounded-full bg-white/10"></div>

        <div class="relative z-10 w-full px-8 sm:px-14 lg:px-16 py-10 grid grid-cols-1 md:grid-cols-12 items-center gap-6 text-white">
          <div class="md:col-span-7 space-y-4">
            <span class="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-white text-[#0095C2] text-xs sm:text-[13px] font-extrabold">
              선생님·학원 전용 맞춤 시험지 제작
            </span>
            <h1 class="text-[28px] sm:text-[40px] lg:text-[44px] font-black tracking-tight leading-[1.18]">
              클릭 몇 번으로 완성하는<br>
              1318 맞춤 문제은행
            </h1>
            <div class="flex flex-wrap gap-2 text-xs font-bold">
              <span class="px-3 py-1 rounded-full bg-white/20 backdrop-blur-xs">중단원 중복 선택</span>
              <span class="px-3 py-1 rounded-full bg-white/20 backdrop-blur-xs">1·2·3단 다단 인쇄</span>
              <span class="px-3 py-1 rounded-full bg-white/20 backdrop-blur-xs">디자인 5종</span>
              <span class="px-3 py-1 rounded-full bg-white/20 backdrop-blur-xs">해설지 분리 출력</span>
            </div>
            <div class="pt-2">
              <button onclick="openQuestionBank()" class="px-6 py-3 rounded-full bg-white hover:bg-[#E8F9FD] text-[#1A365D] text-xs sm:text-sm font-extrabold shadow-lg transition inline-flex items-center gap-1.5">
                문제은행 바로 체험하기 <i data-lucide="arrow-right" class="w-4 h-4"></i>
              </button>
            </div>
          </div>

          <div class="hidden md:flex md:col-span-5 items-center justify-center">
            <div class="w-64 rounded-2xl bg-white text-[#222222] p-5 shadow-2xl rotate-2">
              <div class="flex items-center justify-between pb-3 mb-3 border-b border-[#EEF2F3]">
                <span class="text-xs font-black text-[#1A365D]">2026 중간고사 대비</span>
                <span class="px-2 py-0.5 rounded-full bg-[#E8F9FD] text-[#0095C2] text-[10px] font-extrabold">2단 출력</span>
              </div>
              <div class="grid grid-cols-2 gap-3">
                <div class="space-y-1.5">
                  <div class="h-2 w-16 bg-[#1A365D] rounded-full"></div>
                  <div class="h-1.5 w-full bg-[#E0E5E6] rounded-full"></div>
                  <div class="h-1.5 w-5/6 bg-[#EEF2F3] rounded-full"></div>
                  <div class="h-12 rounded-lg bg-[#F8FAFA] border border-[#E0E5E6] mt-2"></div>
                </div>
                <div class="space-y-1.5">
                  <div class="h-2 w-14 bg-[#00B0E1] rounded-full"></div>
                  <div class="h-1.5 w-full bg-[#E0E5E6] rounded-full"></div>
                  <div class="h-1.5 w-4/5 bg-[#EEF2F3] rounded-full"></div>
                  <div class="h-12 rounded-lg bg-[#EEFBFE] border border-[#B7E9F7] mt-2"></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    `
  },
  {
    id: 'pass',
    render: () => `
      <div class="relative min-h-[340px] sm:min-h-[380px] bg-gradient-to-r from-[#FFF1F2] via-[#FFF8F6] to-[#E8F9FD] flex items-center overflow-hidden">
        <div class="relative z-10 w-full px-8 sm:px-14 lg:px-16 py-10 grid grid-cols-1 md:grid-cols-12 items-center gap-6">
          <div class="md:col-span-7 space-y-4">
            <span class="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-[#F65C5C] text-white text-xs sm:text-[13px] font-extrabold">
              전 자료 무제한 이용 혜택
            </span>
            <h1 class="text-[28px] sm:text-[40px] lg:text-[44px] font-black text-[#1A365D] tracking-tight leading-[1.18]">
              중·고등 전과목 내신 무제한<br>
              <span class="text-[#F65C5C]">1318 패스</span> 하나로 종결!
            </h1>
            <p class="text-[14px] sm:text-[16px] text-[#515B5E] font-semibold">
              국어·영어·수학·과학·사회·한국사 교과서 분석과 기출 자료를 합리적인 패스 하나로 자유롭게 이용하세요.
            </p>
            <div class="pt-2 flex flex-wrap gap-3">
              <button onclick="openPassTeacher()" class="px-6 py-3 rounded-full bg-[#F65C5C] hover:bg-[#E04A4A] text-white text-xs sm:text-sm font-extrabold shadow-md transition inline-flex items-center gap-1.5">
                1318 패스 보러가기 <i data-lucide="arrow-right" class="w-4 h-4"></i>
              </button>
              <button onclick="openCashModal()" class="px-5 py-3 rounded-full bg-white border border-[#E0E5E6] hover:border-[#00B0E1] text-[#222222] text-xs sm:text-sm font-bold transition">
                캐시 20% 할인 안내
              </button>
            </div>
          </div>

          <div class="hidden md:flex md:col-span-5 items-center justify-center">
            <div class="w-72 h-44 rounded-3xl bg-gradient-to-tr from-[#F65C5C] via-[#FF6F61] to-[#FFA07A] p-6 text-white shadow-2xl -rotate-3 flex flex-col justify-between">
              <div class="flex items-center justify-between">
                <span class="text-[11px] font-extrabold bg-black/20 px-2.5 py-0.5 rounded-full">1318 ALL-PASS</span>
                <span class="text-xs font-black bg-white text-[#F65C5C] px-2.5 py-0.5 rounded-full">20% OFF</span>
              </div>
              <div>
                <div class="text-2xl font-black tracking-tight">전과목 이용권</div>
                <div class="text-xs text-white/90 mt-1">교과서 · 내신기출 · EBS · 변형문제</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    `
  }
];

function renderHeroSlideHtml(idx) {
  const slide = HERO_BANNERS[idx % HERO_BANNERS.length];
  return `<div class="fade-in">${slide.render()}</div>`;
}

function initHomeCarousel() {
  updateCarouselSlide();
  if (appState.bannerTimer) clearInterval(appState.bannerTimer);
  appState.bannerTimer = setInterval(() => {
    nextBannerSlide();
  }, 6000);
}

function updateCarouselSlide() {
  const track = document.getElementById('heroBannerTrack');
  const dots = document.getElementById('heroBannerDots');
  if (!track) return;
  const idx = appState.currentBannerIndex % HERO_BANNERS.length;
  track.innerHTML = renderHeroSlideHtml(idx);
  if (dots) {
    dots.innerHTML = HERO_BANNERS.map((_, i) => `
      <button onclick="goHeroSlide(${i})" aria-label="${i + 1}번 배너" class="h-2 rounded-full transition-all ${i === idx ? 'w-6 bg-[#222222]' : 'w-2 bg-[#D0D7D9] hover:bg-[#98A3A7]'}"></button>
    `).join('');
  }
  if (window.lucide) lucide.createIcons();
}

function goHeroSlide(idx) {
  appState.currentBannerIndex = ((idx % HERO_BANNERS.length) + HERO_BANNERS.length) % HERO_BANNERS.length;
  updateCarouselSlide();
  if (appState.bannerTimer) clearInterval(appState.bannerTimer);
  appState.bannerTimer = setInterval(() => nextBannerSlide(), 6000);
}

function nextBannerSlide() {
  appState.currentBannerIndex = (appState.currentBannerIndex + 1) % HERO_BANNERS.length;
  updateCarouselSlide();
}

function prevBannerSlide() {
  appState.currentBannerIndex = (appState.currentBannerIndex - 1 + HERO_BANNERS.length) % HERO_BANNERS.length;
  updateCarouselSlide();
}

function filterByAuthor(authorId) {
  const author = MOCK_AUTHORS.find(a => a.id === authorId);
  if (author) {
    appState.filters.search = author.name;
    navigateTo('market');
  }
}

// ==========================================
// 2. 자료 마켓 리스트 화면 (Market List View)
// ==========================================
function renderMarketPage() {
  // 필터링 적용 로직
  let filtered = [...MOCK_PRODUCTS];

  filtered = marketApplyFilters(filtered);

  // 4) 검색어 필터
  if (appState.filters.search.trim()) {
    const q = appState.filters.search.toLowerCase().trim();
    filtered = filtered.filter(p => 
      p.title.toLowerCase().includes(q) ||
      p.publisher.toLowerCase().includes(q) ||
      p.subject.toLowerCase().includes(q) ||
      p.authorName.toLowerCase().includes(q) ||
      p.tags.some(t => t.toLowerCase().includes(q))
    );
  }

  // 5) 정렬
  if (appState.filters.sort === 'popular') {
    filtered.sort((a, b) => b.downloads - a.downloads);
  } else if (appState.filters.sort === 'latest') {
    filtered.sort((a, b) => b.id.localeCompare(a.id));
  } else if (appState.filters.sort === 'price-asc') {
    filtered.sort((a, b) => a.price - b.price);
  } else if (appState.filters.sort === 'rating') {
    filtered.sort((a, b) => b.rating - a.rating);
  }

  return `
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      
      <!-- Breadcrumb & Header -->
      <div class="mb-6">
        <div class="flex items-center gap-2 text-xs text-slate-400 mb-2">
          <button onclick="navigateTo('home')" class="hover:text-slate-700">홈</button>
          <span>/</span>
          <span class="text-slate-800 font-semibold">자료 마켓</span>
        </div>
        <div class="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 class="text-2xl font-black text-slate-900 tracking-tight">1318 통합자료 마켓</h1>
            <p class="text-xs sm:text-sm text-slate-500 mt-1">
              학년·내신 기출·EBS 자료를 한곳에서 (총 <span class="font-bold text-teal-600">${filtered.length}</span>개 자료)
            </p>
          </div>

          <!-- Active Filter tags -->
          <div class="flex items-center gap-2">
            ${appState.filters.subjects.length > 0 ? `
              <span class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-900 text-white text-xs font-semibold">
                과목: ${appState.filters.subjects.join(', ')}
                <button onclick="clearFilterCategory('subjects')"><i data-lucide="x" class="w-3 h-3"></i></button>
              </span>
            ` : ''}
            ${appState.filters.search ? `
              <span class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-teal-50 border border-teal-200 text-teal-700 text-xs font-semibold">
                검색: "${appState.filters.search}"
                <button onclick="clearSearchFilter()"><i data-lucide="x" class="w-3 h-3"></i></button>
              </span>
            ` : ''}
            <button onclick="resetAllFilters()" class="text-xs text-slate-500 hover:text-slate-800 underline underline-offset-2">
              필터 전체 초기화
            </button>
          </div>
        </div>
      </div>

      <!-- Main Layout: Sidebar Filter + Product Grid -->
      <div class="grid grid-cols-1 lg:grid-cols-4 gap-8">
        
        <!-- LEFT: FILTER BAR -->
        <div class="lg:col-span-1">
          <div class="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm sticky top-28 space-y-5">
            
            <div class="flex items-center justify-between pb-3 border-b border-slate-100">
              <span class="text-sm font-extrabold text-slate-900 flex items-center gap-1.5">
                <i data-lucide="sliders-horizontal" class="w-4 h-4 text-teal-600"></i>
                상세 필터 검색
              </span>
              <button onclick="resetAllFilters()" class="text-[11px] text-teal-600 font-semibold hover:underline">
                초기화
              </button>
            </div>

            ${renderMarketSidebar()}

          </div>
        </div>

        <!-- RIGHT: PRODUCT GRID -->
        <div class="lg:col-span-3 space-y-4">
          
          <!-- Top Sort & View count -->
          <div class="bg-white rounded-xl border border-slate-200 px-4 py-2.5 flex items-center justify-between text-xs">
            <span class="text-slate-600 font-medium">
              검색 결과: <strong class="text-slate-900">${filtered.length}</strong>개
            </span>

            <div class="flex items-center gap-2">
              <span class="text-slate-400">정렬:</span>
              <select 
                onchange="changeSort(this.value)" 
                class="bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1 text-xs font-semibold text-slate-700 focus:outline-none focus:ring-1 focus:ring-teal-500"
              >
                <option value="popular" ${appState.filters.sort === 'popular' ? 'selected' : ''}>인기순 (다운로드 많은순)</option>
                <option value="latest" ${appState.filters.sort === 'latest' ? 'selected' : ''}>최신 등록순</option>
                <option value="price-asc" ${appState.filters.sort === 'price-asc' ? 'selected' : ''}>낮은 가격순</option>
                <option value="rating" ${appState.filters.sort === 'rating' ? 'selected' : ''}>평점 높은순</option>
              </select>
            </div>
          </div>

          <!-- Grid items -->
          ${filtered.length > 0 ? `
            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              ${filtered.map(item => renderMarketProductCard(item)).join('')}
            </div>
          ` : `
            <div class="bg-white rounded-2xl border border-slate-200 p-12 text-center space-y-3">
              <div class="w-12 h-12 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
                <i data-lucide="search-x" class="w-6 h-6"></i>
              </div>
              <h3 class="font-bold text-slate-800 text-base">선택한 조건의 자료가 없습니다.</h3>
              <p class="text-xs text-slate-500">필터 조건을 재설정하거나 검색어를 변경해보세요.</p>
              <button onclick="resetAllFilters()" class="px-4 py-2 bg-teal-600 text-white rounded-xl text-xs font-bold">
                필터 전체 해제하기
              </button>
            </div>
          `}

        </div>

      </div>

    </div>
  `;
}

// 마켓 상품 카드
function renderMarketProductCard(item) {
  const discountRate = Math.round(((item.originalPrice - item.price) / item.originalPrice) * 100);

  return `
    <div class="bg-white rounded-2xl border border-slate-200 overflow-hidden hover:shadow-xl transition-all duration-300 hover:-translate-y-1 flex flex-col group">
      
      <!-- Thumbnail wrapper -->
      <div class="relative h-44 overflow-hidden bg-slate-100 cursor-pointer" onclick="navigateTo('product-detail', '${item.id}')">
        <img src="${item.thumbnail}" alt="${item.title}" class="w-full h-full object-cover group-hover:scale-105 transition duration-500">
        
        <!-- Format Badge -->
        <span class="absolute top-2.5 right-2.5 px-2 py-0.5 rounded text-[10px] font-extrabold ${item.format === 'HWP' ? 'bg-blue-600 text-white' : 'bg-red-500 text-white'} shadow-sm">
          ${item.format}
        </span>

        <!-- Preview Sample Hover Tag -->
        <div class="absolute inset-0 bg-slate-900/50 opacity-0 group-hover:opacity-100 transition flex items-center justify-center">
          <span class="px-3 py-1.5 rounded-full bg-white text-slate-900 text-xs font-bold shadow-lg flex items-center gap-1.5">
            <i data-lucide="file-search" class="w-3.5 h-3.5 text-teal-600"></i> 미리보기 샘플 확인
          </span>
        </div>
      </div>

      <!-- Info -->
      <div class="p-4 flex-1 flex flex-col justify-between">
        <div>
          <div class="flex items-center gap-1.5 text-[11px] text-slate-500 mb-1.5">
            <span class="px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 font-semibold">${item.grade}</span>
            ${item.category === 'EBS' ? `<span class="px-1.5 py-0.5 rounded bg-indigo-50 text-indigo-700 font-semibold">EBS ${item.ebsBook || ''}</span>` : item.category === '내신기출' ? `<span class="px-1.5 py-0.5 rounded bg-teal-50 text-teal-700 font-semibold">내신 기출</span>` : ''}
            ${item.school ? `<span class="text-slate-400 truncate">• ${item.school}</span>` : item.publisher ? `<span class="text-slate-400">• ${item.publisher}</span>` : ''}
          </div>

          <h3 onclick="navigateTo('product-detail', '${item.id}')" class="font-bold text-slate-900 text-sm line-clamp-2 leading-snug group-hover:text-teal-600 transition cursor-pointer">
            ${item.title}
          </h3>

          <div class="text-[11px] text-slate-400 mt-1.5 flex items-center gap-1">
            <i data-lucide="user-check" class="w-3 h-3 text-slate-400"></i> ${item.authorName}
          </div>
        </div>

        <div class="pt-3 mt-3 border-t border-slate-100">
          <div class="flex items-center justify-between text-xs mb-1.5">
            <div class="flex items-center text-amber-500 font-bold text-[11px]">
              <i data-lucide="star" class="w-3 h-3 fill-amber-400 mr-0.5"></i>
              ${item.rating}
              <span class="text-slate-400 font-normal ml-0.5">(${item.reviewCount})</span>
            </div>
            <div class="text-[11px] text-slate-400">
              다운 ${item.downloads.toLocaleString()}
            </div>
          </div>

          <div class="flex items-baseline justify-between">
            <div class="flex items-baseline gap-1.5">
              ${discountRate > 0 ? `<span class="text-red-500 font-black text-sm">${discountRate}%</span>` : ''}
              <span class="text-base font-black text-slate-900">${item.price.toLocaleString()}원</span>
            </div>
            <button onclick="addToCart('${item.id}', event)" title="장바구니 담기" class="p-2 rounded-lg bg-slate-100 hover:bg-teal-50 text-slate-600 hover:text-teal-600 transition">
              <i data-lucide="shopping-cart" class="w-3.5 h-3.5"></i>
            </button>
          </div>
        </div>

      </div>
    </div>
  `;
}

// 필터 토글 핸들러
function toggleFilter(type, value) {
  const arr = appState.filters[type];
  const idx = arr.indexOf(value);
  if (idx > -1) {
    arr.splice(idx, 1);
  } else {
    arr.push(value);
  }
  renderApp();
}

function changeSort(sortVal) {
  appState.filters.sort = sortVal;
  renderApp();
}

function clearSearchFilter() {
  appState.filters.search = '';
  renderApp();
}

function resetAllFilters() {
  mfResetAll();
  renderApp();
}

// ==========================================
// 3. 상품 상세 페이지 (Product Detail)
// ==========================================
function renderProductDetailPage() {
  const prod = MOCK_PRODUCTS.find(p => p.id === appState.selectedProductId) || MOCK_PRODUCTS[0];
  const author = prod.authorId === 'author_db'
    ? { id: 'author_db', name: prod.authorName, badge: '공식 자료', role: '1318내신닷컴', intro: '1318내신닷컴이 직접 제작·검수한 자료입니다.', avatar: 'data:image/svg+xml;utf8,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 48 48%22%3E%3Crect width=%2248%22 height=%2248%22 rx=%2224%22 fill=%22%231A365D%22/%3E%3Ctext x=%2224%22 y=%2230%22 font-size=%2216%22 text-anchor=%22middle%22 fill=%22white%22 font-family=%22sans-serif%22%3E1318%3C/text%3E%3C/svg%3E' }
    : (MOCK_AUTHORS.find(a => a.id === prod.authorId) || MOCK_AUTHORS[0]);
  const reviews = MOCK_REVIEWS.filter(r => r.productId === prod.id);
  const discountRate = Math.round(((prod.originalPrice - prod.price) / prod.originalPrice) * 100);

  const samplePageData = prod.samplePreview.find(s => s.page === appState.previewCurrentPage) || prod.samplePreview[0];

  return `
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      
      <!-- Breadcrumb -->
      <div class="flex items-center gap-2 text-xs text-slate-400 mb-6">
        <button onclick="navigateTo('home')" class="hover:text-slate-700">홈</button>
        <span>/</span>
        <button onclick="navigateTo('market')" class="hover:text-slate-700">자료 마켓</button>
        <span>/</span>
        <span class="text-slate-800 font-semibold truncate max-w-sm">${prod.title}</span>
      </div>

      <!-- TOP SECTION: Viewer Frame (Left) + Purchase Info (Right) -->
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-12">
        
        <!-- LEFT: PDF 1~2 PAGE SAMPLE PREVIEW VIEWER -->
        <div class="lg:col-span-7">
          <div class="bg-white rounded-2xl border border-slate-300 shadow-lg overflow-hidden flex flex-col h-full">
            
            <!-- Viewer Toolbar -->
            <div class="bg-slate-900 text-white px-4 py-3 flex items-center justify-between text-xs">
              <div class="flex items-center gap-2">
                <span class="px-2 py-0.5 rounded bg-teal-500 font-bold text-[11px] text-white">미리보기</span>
                <span class="text-slate-300 font-medium truncate max-w-xs">${prod.title}</span>
              </div>
              
              <!-- Page Controls -->
              <div class="flex items-center gap-2">
                <span class="text-slate-400 text-[11px]">샘플 페이지:</span>
                <button 
                  onclick="setPreviewPage(1)" 
                  class="px-2.5 py-1 rounded text-xs font-bold transition ${appState.previewCurrentPage === 1 ? 'bg-teal-500 text-white' : 'bg-slate-800 text-slate-400 hover:text-white'}"
                >
                  1 p
                </button>
                <button 
                  onclick="setPreviewPage(2)" 
                  class="px-2.5 py-1 rounded text-xs font-bold transition ${appState.previewCurrentPage === 2 ? 'bg-teal-500 text-white' : 'bg-slate-800 text-slate-400 hover:text-white'}"
                >
                  2 p
                </button>
                <button onclick="openFullPreviewModal('${prod.id}')" title="전체화면 크게보기" class="ml-2 p-1 text-slate-400 hover:text-white">
                  <i data-lucide="maximize-2" class="w-4 h-4"></i>
                </button>
              </div>
            </div>

            <!-- Viewer Paper Surface (Watermarked) -->
            <div class="p-6 md:p-8 bg-slate-100 flex-1 flex flex-col justify-center items-center">
              <div class="w-full max-w-xl bg-white shadow-xl rounded-lg border border-slate-200 p-6 md:p-8 min-h-[460px] sample-watermark relative flex flex-col justify-between select-none">
                
                <!-- Document Header -->
                <div>
                  <div class="flex justify-between items-center border-b pb-2 mb-4 text-[11px] text-slate-400 font-mono">
                    <span>1318내신닷컴 STUDY PAPER • [${prod.grade}] ${prod.subject}</span>
                    <span>PAGE 0${samplePageData.page} / 0${prod.samplePreview.length} (샘플본)</span>
                  </div>

                  ${samplePageData.title ? `
                  <h4 class="text-base font-extrabold text-[#1A365D] mb-4 pb-2 border-b-2 border-teal-500/30">
                    ${samplePageData.title}
                  </h4>` : ''}

                  ${samplePageData.image ? `
                  <img src="${samplePageData.image}" alt="미리보기 ${samplePageData.page}페이지" draggable="false" oncontextmenu="return false" class="w-full rounded border border-slate-200 pointer-events-none select-none mb-3">` : ''}

                  <!-- Document Text Body -->
                  ${samplePageData.text ? `
                  <div class="text-xs sm:text-sm text-slate-700 leading-relaxed font-sans whitespace-pre-line space-y-3">
                    ${samplePageData.text}
                  </div>` : ''}
                </div>

                <!-- Document Footer in Preview -->
                <div class="mt-8 pt-3 border-t border-slate-200 flex justify-between items-center text-[11px] text-slate-400">
                  <span>저작권 등록: 1318내신닷컴 License Verified</span>
                  <span class="text-red-500 font-semibold">※ 3페이지부터는 구매 후 전체 열람 및 다운로드가 가능합니다.</span>
                </div>

              </div>
            </div>

            <!-- Viewer Bottom Notice -->
            <div class="bg-slate-50 border-t border-slate-200 px-4 py-2.5 text-xs text-slate-500 flex items-center justify-between">
              <span class="flex items-center gap-1.5">
                <i data-lucide="lock" class="w-3.5 h-3.5 text-slate-400"></i>
                전체 ${prod.pages}페이지 중 샘플 2페이지만 무료로 열람 가능합니다.
              </span>
              <button onclick="setPreviewPage(${appState.previewCurrentPage === 1 ? 2 : 1})" class="text-teal-600 font-bold hover:underline">
                다음 샘플 페이지 보기 &rarr;
              </button>
            </div>

          </div>
        </div>

        <!-- RIGHT: PRODUCT PURCHASE INFO -->
        <div class="lg:col-span-5 flex flex-col justify-between space-y-6">
          <div class="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-5">
            
            <!-- Metadata badges -->
            <div class="flex flex-wrap items-center gap-2">
              <span class="px-2 py-0.5 rounded bg-teal-50 text-teal-700 font-bold text-xs">${prod.grade}</span>
              <span class="px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-semibold text-xs">${prod.subject}</span>
              <span class="px-2 py-0.5 rounded bg-blue-50 text-blue-700 font-semibold text-xs">${prod.publisher}</span>
              <span class="px-2 py-0.5 rounded ${prod.format === 'HWP' ? 'bg-blue-600 text-white' : 'bg-red-500 text-white'} font-black text-xs">
                ${prod.format} 포맷
              </span>
            </div>

            <!-- Title -->
            <h1 class="text-xl sm:text-2xl font-black text-slate-900 leading-snug">
              ${prod.title}
            </h1>

            <!-- Author Card Brief -->
            <div class="flex items-center gap-3 p-3 rounded-xl bg-slate-50 border border-slate-100">
              <img src="${author.avatar}" alt="${author.name}" class="w-12 h-12 rounded-full object-cover border border-teal-400">
              <div class="flex-1">
                <div class="flex items-center gap-1.5">
                  <span class="font-bold text-slate-900 text-sm">${author.name}</span>
                  <span class="text-[10px] bg-teal-600 text-white px-1.5 py-0.5 rounded font-bold">${author.badge}</span>
                </div>
                <p class="text-xs text-slate-500">${author.intro}</p>
              </div>
            </div>

            <!-- Details Table -->
            <div class="grid grid-cols-2 gap-3 text-xs bg-slate-50/70 p-3.5 rounded-xl border border-slate-100">
              <div>
                <span class="text-slate-400 block mb-0.5">총 분량</span>
                <span class="font-bold text-slate-800">${prod.pages} 페이지</span>
              </div>
              <div>
                <span class="text-slate-400 block mb-0.5">파일 형식</span>
                <span class="font-bold text-slate-800">${prod.format} 전자문서</span>
              </div>
              <div>
                <span class="text-slate-400 block mb-0.5">다운로드 허용 횟수</span>
                <span class="font-bold text-slate-800">구매일로부터 무제한</span>
              </div>
              <div>
                <span class="text-slate-400 block mb-0.5">누적 다운로드</span>
                <span class="font-bold text-teal-600">${prod.downloads.toLocaleString()}회</span>
              </div>
            </div>

            <!-- Pricing Section -->
            <div class="pt-2 border-t border-slate-100">
              <div class="flex items-center gap-2 text-xs text-slate-400 line-through">
                정상가 ${prod.originalPrice.toLocaleString()}원
              </div>
              <div class="flex items-baseline gap-2 mt-1">
                <span class="text-2xl font-black text-red-500">${discountRate}%</span>
                <span class="text-3xl font-black text-slate-900">${prod.price.toLocaleString()}</span>
                <span class="text-lg font-bold text-slate-800">원</span>
              </div>
            </div>

            <!-- Action Buttons -->
            <div class="grid grid-cols-2 gap-3 pt-2">
              <button onclick="addToCart('${prod.id}')" class="w-full py-3.5 bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold rounded-xl transition text-sm flex items-center justify-center gap-1.5 border border-slate-200">
                <i data-lucide="shopping-cart" class="w-4 h-4"></i>
                장바구니 담기
              </button>
              <button onclick="buyNow('${prod.id}')" class="w-full py-3.5 bg-[#1A365D] hover:bg-[#132a4a] text-white font-extrabold rounded-xl transition text-sm flex items-center justify-center gap-1.5 shadow-lg shadow-blue-950/20">
                <i data-lucide="zap" class="w-4 h-4 text-teal-300"></i>
                바로 구매하기
              </button>
            </div>

            <!-- Legal / Trust Notice -->
            <div class="flex items-center gap-2 text-[11px] text-slate-500 justify-center pt-1">
              <i data-lucide="shield-check" class="w-4 h-4 text-teal-600"></i>
              1318내신닷컴이 직접 제작·검수한 자료입니다
            </div>

          </div>
        </div>

      </div>

      <!-- BOTTOM TABS: Description / Reviews / Copyright Notice -->
      <div class="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        
        <!-- Tab Navigation Buttons -->
        <div class="flex border-b border-slate-200 bg-slate-50 text-sm font-bold">
          <button 
            onclick="setDetailTab('intro')" 
            class="flex-1 py-4 text-center border-b-2 transition ${appState.detailActiveTab === 'intro' ? 'border-teal-600 text-teal-700 bg-white' : 'border-transparent text-slate-500 hover:text-slate-800'}"
          >
            자료 소개 및 목차
          </button>
          <button 
            onclick="setDetailTab('reviews')" 
            class="flex-1 py-4 text-center border-b-2 transition ${appState.detailActiveTab === 'reviews' ? 'border-teal-600 text-teal-700 bg-white' : 'border-transparent text-slate-500 hover:text-slate-800'}"
          >
            사용자 리뷰 (${reviews.length})
          </button>
          <button 
            onclick="setDetailTab('copyright')" 
            class="flex-1 py-4 text-center border-b-2 transition ${appState.detailActiveTab === 'copyright' ? 'border-teal-600 text-teal-700 bg-white' : 'border-transparent text-slate-500 hover:text-slate-800'}"
          >
            저작권 안내 및 환불 규정
          </button>
        </div>

        <!-- Tab Body -->
        <div class="p-6 md:p-8">
          ${renderDetailTabContent(prod, reviews)}
        </div>

      </div>

    </div>
  `;
}

// 탭 콘텐츠 렌더링
function renderDetailTabContent(prod, reviews) {
  if (appState.detailActiveTab === 'intro') {
    return `
      <div class="space-y-8 max-w-4xl">
        <!-- Introduction -->
        <div>
          <h3 class="text-base font-extrabold text-slate-900 mb-3 flex items-center gap-2">
            <i data-lucide="file-text" class="w-5 h-5 text-teal-600"></i> 자료 상세 안내
          </h3>
          <p class="text-sm text-slate-700 leading-relaxed whitespace-pre-line bg-slate-50 p-5 rounded-xl border border-slate-100">
            ${prod.description}
          </p>
        </div>

        <!-- Table of Contents -->
        <div>
          <h3 class="text-base font-extrabold text-slate-900 mb-3 flex items-center gap-2">
            <i data-lucide="list-ordered" class="w-5 h-5 text-teal-600"></i> 상세 목차 및 구성
          </h3>
          <div class="divide-y divide-slate-100 border border-slate-200 rounded-xl overflow-hidden">
            ${prod.tableOfContents.map((toc, i) => `
              <div class="p-3.5 bg-white flex items-center gap-3 text-xs sm:text-sm text-slate-700 hover:bg-slate-50">
                <span class="w-6 h-6 rounded-full bg-slate-100 text-slate-500 font-bold flex items-center justify-center text-xs">${i + 1}</span>
                <span>${toc}</span>
              </div>
            `).join('')}
          </div>
        </div>

        <!-- Recommended Targets -->
        <div>
          <h3 class="text-base font-extrabold text-slate-900 mb-3 flex items-center gap-2">
            <i data-lucide="target" class="w-5 h-5 text-teal-600"></i> 이런 분들께 추천합니다
          </h3>
          <ul class="space-y-2 text-xs sm:text-sm text-slate-600">
            <li class="flex items-center gap-2">
              <i data-lucide="check-circle-2" class="w-4 h-4 text-teal-500"></i>
              학교 시험 직전 핵심 개념만 빠르게 단권화하고 싶은 중·고등학생
            </li>
            <li class="flex items-center gap-2">
              <i data-lucide="check-circle-2" class="w-4 h-4 text-teal-500"></i>
              수업 보충 프린트 및 모의고사 출제 시간을 획기적으로 줄이고 싶은 학교/학원 교사
            </li>
            <li class="flex items-center gap-2">
              <i data-lucide="check-circle-2" class="w-4 h-4 text-teal-500"></i>
              합법적이고 저작권 분쟁 없는 안전한 고품질 교육 콘텐츠가 필요한 모든 분
            </li>
          </ul>
        </div>
      </div>
    `;
  }

  if (appState.detailActiveTab === 'reviews') {
    return `
      <div class="space-y-6 max-w-4xl">
        <!-- Review Rating Summary -->
        <div class="bg-slate-50 rounded-2xl p-6 border border-slate-100 flex flex-col sm:flex-row items-center gap-6">
          <div class="text-center sm:text-left">
            <div class="text-4xl font-black text-slate-900">${prod.rating}</div>
            <div class="flex text-amber-400 justify-center sm:justify-start my-1">
              ★★★★★
            </div>
            <div class="text-xs text-slate-400">총 ${reviews.length}개의 실제 구매 후기</div>
          </div>
          <div class="flex-1 w-full space-y-1.5 text-xs text-slate-600">
            <div class="flex items-center gap-2">
              <span>5점</span>
              <div class="flex-1 bg-slate-200 rounded-full h-2 overflow-hidden">
                <div class="bg-amber-400 h-full w-[90%]"></div>
              </div>
              <span>90%</span>
            </div>
            <div class="flex items-center gap-2">
              <span>4점</span>
              <div class="flex-1 bg-slate-200 rounded-full h-2 overflow-hidden">
                <div class="bg-amber-400 h-full w-[10%]"></div>
              </div>
              <span>10%</span>
            </div>
          </div>
          <div>
            <button onclick="openReviewModal('${prod.id}')" class="px-4 py-2.5 bg-[#1A365D] text-white rounded-xl text-xs font-bold hover:bg-slate-800 transition">
              리뷰 작성하기
            </button>
          </div>
        </div>

        <!-- Review List -->
        <div class="space-y-4 pt-2">
          ${reviews.map(rev => `
            <div class="p-4 rounded-xl border border-slate-200 bg-white space-y-2">
              <div class="flex items-center justify-between text-xs">
                <div class="flex items-center gap-2">
                  <span class="font-bold text-slate-800">${rev.authorName}</span>
                  <span class="text-[10px] bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded font-medium">${rev.role}</span>
                  <span class="text-amber-500 font-bold">★ ${rev.rating}</span>
                </div>
                <span class="text-slate-400 text-[11px]">${rev.date}</span>
              </div>
              <p class="text-xs sm:text-sm text-slate-700 leading-relaxed">
                ${rev.content}
              </p>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  }

  if (appState.detailActiveTab === 'copyright') {
    return `
      <div class="space-y-6 max-w-4xl text-xs sm:text-sm text-slate-700 leading-relaxed">
        <!-- 쏠북 벤치마킹 저작권 가이드 -->
        <div class="p-5 rounded-2xl bg-teal-50 border border-teal-200 text-teal-950 space-y-2">
          <h4 class="font-extrabold text-teal-900 flex items-center gap-2 text-sm">
            <i data-lucide="shield-check" class="w-5 h-5 text-teal-600"></i>
            저작권 이용 안내
          </h4>
          <p>
            본 플랫폼 '1318내신닷컴'에 등록된 교육 콘텐츠는 교과서 출판사 및 원저작자와의 정식 디지털 라이선스 협약에 따라 판매됩니다.
            구매자는 구매한 자료를 <strong>개인 학습용(학생)</strong> 또는 <strong>소속 학급/강좌의 수업 보충 지도용(교사/강사)</strong>으로 합법적으로 활용하실 수 있습니다.
          </p>
        </div>

        <div class="space-y-4 pt-2">
          <div class="border-b pb-3">
            <h5 class="font-bold text-slate-900 mb-1">1. 저작권 침해 금지 조항</h5>
            <p class="text-slate-600 text-xs">
              구매한 파일(PDF, HWP)을 온라인 커뮤니티, 카페, P2P 사이트, SNS 등에 무단 유포하거나 제3자에게 유상 재판매하는 행위는 저작권법 제136조에 따라 최대 5년 이하의 징역 또는 5천만 원 이하의 벌금에 처해질 수 있습니다.
            </p>
          </div>

          <div class="border-b pb-3">
            <h5 class="font-bold text-slate-900 mb-1">2. 취소 및 환불 정책 (디지털 콘텐츠 규정)</h5>
            <p class="text-slate-600 text-xs">
              전자상거래 등에서의 소비자보호에 관한 법률 제17조 제2항에 따라, 결제 완료 후 <strong>파일을 다운로드(열람)한 즉시 콘텐츠 제공이 개시</strong>되므로 원칙적으로 단순 변심에 의한 환불이 불가합니다. 단, 파일에 기술적 오류가 있거나 설명과 중대한 차이가 있는 경우 7일 이내 고객센터 문의 시 환불 가능합니다.
            </p>
          </div>

          <div>
            <h5 class="font-bold text-slate-900 mb-1">3. 파일 다운로드 및 유효 기간</h5>
            <p class="text-slate-600 text-xs">
              구매 완료된 자료는 상단 메뉴의 [자료 보관함]에서 기간 제한 없이 언제든지 다시 다운로드하실 수 있습니다.
            </p>
          </div>
        </div>
      </div>
    `;
  }
}

function setPreviewPage(p) {
  appState.previewCurrentPage = p;
  renderApp();
}

function setDetailTab(tab) {
  appState.detailActiveTab = tab;
  renderApp();
}

// ==========================================
// 4. 창작자 전용 시스템 (Seller/Author Dashboard)
// ==========================================
function renderSellerDashboardPage() {
  const stats = MOCK_SELLER_STATS;

  return `
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      
      <!-- Dashboard Top Header -->
      <div class="bg-gradient-to-r from-[#1A365D] to-slate-900 text-white rounded-3xl p-6 sm:p-8 shadow-xl mb-8">
        <div class="flex flex-wrap items-center justify-between gap-4">
          <div class="flex items-center gap-4">
            <img src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80" class="w-16 h-16 rounded-2xl object-cover border-2 border-teal-400 p-0.5">
            <div>
              <div class="flex items-center gap-2">
                <span class="text-xl sm:text-2xl font-black">정원석T 창작자 스튜디오</span>
                <span class="bg-teal-500 text-white text-[10px] font-extrabold px-2 py-0.5 rounded-full">공인 저자</span>
              </div>
              <p class="text-xs text-slate-300 mt-1">대치동 과학전문 연구팀 • 1318내신닷컴 파트너</p>
            </div>
          </div>

          <div class="flex items-center gap-2">
            <button onclick="setSellerTab('upload')" class="px-4 py-2.5 bg-teal-500 hover:bg-teal-600 text-white rounded-xl text-xs font-bold transition flex items-center gap-1.5 shadow-md">
              <i data-lucide="plus-circle" class="w-4 h-4"></i> 신규 자료 등록
            </button>
            <button onclick="alert('이번 달 정산금 지급 신청이 접수되었습니다. (영업일 기준 2일 내 입금)')" class="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-xl text-xs font-semibold transition">
              정산금 출금 신청
            </button>
          </div>
        </div>

        <!-- 4 Summary KPI Cards -->
        <div class="grid grid-cols-2 lg:grid-cols-4 gap-4 mt-8 pt-6 border-t border-slate-700/80">
          <div class="bg-slate-800/60 p-4 rounded-2xl border border-slate-700/50">
            <span class="text-xs text-slate-400 block mb-1">이번 달 누적 판매액</span>
            <span class="text-xl sm:text-2xl font-black text-white">${stats.monthlyRevenue.toLocaleString()}원</span>
          </div>
          <div class="bg-slate-800/60 p-4 rounded-2xl border border-slate-700/50">
            <span class="text-xs text-slate-400 block mb-1">정산 예정 잔액 (수수료 제외)</span>
            <span class="text-xl sm:text-2xl font-black text-teal-400">${stats.pendingSettlement.toLocaleString()}원</span>
          </div>
          <div class="bg-slate-800/60 p-4 rounded-2xl border border-slate-700/50">
            <span class="text-xs text-slate-400 block mb-1">누적 판매 건수</span>
            <span class="text-xl sm:text-2xl font-black text-white">${stats.totalSalesVolume} 부</span>
          </div>
          <div class="bg-slate-800/60 p-4 rounded-2xl border border-slate-700/50">
            <span class="text-xs text-slate-400 block mb-1">등록 자료 수 / 평점</span>
            <span class="text-xl sm:text-2xl font-black text-amber-400">${appState.sellerItems.length}개 / ★ ${stats.averageRating}</span>
          </div>
        </div>
      </div>

      <!-- Dashboard Navigation Tabs -->
      <div class="flex border-b border-slate-200 mb-6 text-sm font-bold">
        <button 
          onclick="setSellerTab('stats')" 
          class="pb-3 px-4 border-b-2 transition flex items-center gap-1.5 ${appState.sellerActiveTab === 'stats' ? 'border-teal-600 text-teal-700' : 'border-transparent text-slate-500 hover:text-slate-800'}"
        >
          <i data-lucide="bar-chart-3" class="w-4 h-4"></i>
          판매 대금 정산 내역 및 통계
        </button>
        <button 
          onclick="setSellerTab('upload')" 
          class="pb-3 px-4 border-b-2 transition flex items-center gap-1.5 ${appState.sellerActiveTab === 'upload' ? 'border-teal-600 text-teal-700' : 'border-transparent text-slate-500 hover:text-slate-800'}"
        >
          <i data-lucide="file-up" class="w-4 h-4"></i>
          자료 업로드 (PDF/HWP)
        </button>
        <button 
          onclick="setSellerTab('manage')" 
          class="pb-3 px-4 border-b-2 transition flex items-center gap-1.5 ${appState.sellerActiveTab === 'manage' ? 'border-teal-600 text-teal-700' : 'border-transparent text-slate-500 hover:text-slate-800'}"
        >
          <i data-lucide="folder-cog" class="w-4 h-4"></i>
          내 자료 관리 및 가격 수정
        </button>
      </div>

      <!-- Dashboard Tab Content -->
      <div>
        ${renderSellerDashboardTabContent()}
      </div>

    </div>
  `;
}

function setSellerTab(tab) {
  appState.sellerActiveTab = tab;
  renderApp();
}

function renderSellerDashboardTabContent() {
  const stats = MOCK_SELLER_STATS;

  if (appState.sellerActiveTab === 'stats') {
    return `
      <div class="space-y-8">
        
        <!-- Chart Canvas Frame -->
        <div class="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
          <div class="flex items-center justify-between mb-4">
            <div>
              <h3 class="text-base font-bold text-slate-900">최근 6개월 판매 매출 추이 (원)</h3>
              <p class="text-xs text-slate-400">판매 정산 내역</p>
            </div>
            <span class="text-xs font-semibold text-teal-600 bg-teal-50 px-2.5 py-1 rounded-full">
              전월 대비 +18.4% 상승
            </span>
          </div>

          <div class="h-64 sm:h-72 w-full">
            <canvas id="sellerRevenueChart"></canvas>
          </div>
        </div>

        <!-- Recent Settlements Table -->
        <div class="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
          <div class="flex items-center justify-between mb-4">
            <h3 class="text-base font-bold text-slate-900">실시간 주문 & 정산 내역</h3>
            <span class="text-xs text-slate-400">플랫폼 중개 수수료 10% 제외 후 정산</span>
          </div>

          <div class="overflow-x-auto">
            <table class="w-full text-left text-xs">
              <thead class="bg-slate-50 text-slate-500 font-semibold border-y border-slate-100">
                <tr>
                  <th class="py-3 px-3">결제일시</th>
                  <th class="py-3 px-3">상품명</th>
                  <th class="py-3 px-3">단가</th>
                  <th class="py-3 px-3">수량</th>
                  <th class="py-3 px-3">수수료(10%)</th>
                  <th class="py-3 px-3 font-bold text-slate-700">실 정산금</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-100 text-slate-700">
                ${stats.recentSales.map(sale => `
                  <tr class="hover:bg-slate-50">
                    <td class="py-3 px-3 text-slate-400">${sale.date}</td>
                    <td class="py-3 px-3 font-medium text-slate-900">${sale.title}</td>
                    <td class="py-3 px-3">${sale.price.toLocaleString()}원</td>
                    <td class="py-3 px-3">${sale.qty}건</td>
                    <td class="py-3 px-3 text-red-500">-${sale.fee.toLocaleString()}원</td>
                    <td class="py-3 px-3 font-black text-teal-600">+${sale.net.toLocaleString()}원</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>

      </div>
    `;
  }

  if (appState.sellerActiveTab === 'upload') {
    return `
      <div class="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-sm max-w-3xl space-y-6">
        <div>
          <h3 class="text-lg font-black text-slate-900">새 교육 자료 업로드</h3>
          <p class="text-xs text-slate-500 mt-1">
            PDF 또는 HWP 한글 원본 파일을 첨부하고 자료 정보를 입력하세요. (등록 즉시 마켓 판매 개시)
          </p>
        </div>

        <form onsubmit="handleUploadSubmit(event)" class="space-y-5 text-xs sm:text-sm">
          
          <!-- File Dropzone -->
          <div>
            <label class="block font-bold text-slate-800 mb-2">원문 파일 첨부 (PDF / HWP)</label>
            <div 
              id="fileDropzone"
              class="border-2 border-dashed border-slate-300 hover:border-teal-500 rounded-2xl p-6 text-center bg-slate-50 hover:bg-teal-50/30 transition cursor-pointer"
              onclick="document.getElementById('fileUploadInput').click()"
              ondragover="event.preventDefault(); this.classList.add('border-teal-500','bg-teal-50/50');"
              ondragleave="this.classList.remove('border-teal-500','bg-teal-50/50');"
              ondrop="event.preventDefault(); this.classList.remove('border-teal-500','bg-teal-50/50'); handleFileDropped(event);"
            >
              <i data-lucide="upload-cloud" class="w-8 h-8 text-teal-600 mx-auto mb-2"></i>
              <div class="font-bold text-slate-700" id="uploadFileName">파일을 드래그하거나 클릭하여 업로드하세요</div>
              <p class="text-slate-400 text-xs mt-1">PDF, HWP, HWPX 파일 지원 (최대 50MB)</p>
              <input type="file" id="fileUploadInput" class="hidden" accept=".pdf,application/pdf,.hwp,.hwpx" onclick="event.stopPropagation()" onchange="handleFileSelected(this)">
            </div>
          </div>

          <!-- Title -->
          <div>
            <label class="block font-bold text-slate-800 mb-1">자료 제목</label>
            <input 
              type="text" 
              id="uploadTitle" 
              required 
              placeholder="예: [2025 중간고사] 고1 통합과학 역학 시스템 킬러 80제 (한글 원본)"
              class="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-teal-500 text-xs sm:text-sm"
            >
          </div>

          <!-- Category Grid -->
          <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label class="block font-bold text-slate-800 mb-1">대상 학년</label>
              <select id="uploadGrade" class="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs sm:text-sm">
                <option value="중1">중1</option>
                <option value="중2">중2</option>
                <option value="중3">중3</option>
                <option value="고1" selected>고1</option>
                <option value="고등">고등(수능)</option>
              </select>
            </div>
            <div>
              <label class="block font-bold text-slate-800 mb-1">영역</label>
              <select id="uploadArea" class="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs sm:text-sm">
                <option value="기출문제">기출문제</option>
                <option value="개념노트">개념노트</option>
                <option value="수행평가">수행평가</option>
              </select>
            </div>
            <div>
              <label class="block font-bold text-slate-800 mb-1">출판사</label>
              <select id="uploadPublisher" class="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs sm:text-sm">
                <option value="비상교육">비상교육</option>
                <option value="천재교육">천재교육</option>
                <option value="미래엔">미래엔</option>
                <option value="동아출판">동아출판</option>
                <option value="EBS">EBS</option>
              </select>
            </div>
          </div>

          <!-- Price & Format -->
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label class="block font-bold text-slate-800 mb-1">판매 희망 가격 (원)</label>
              <input 
                type="number" 
                id="uploadPrice" 
                required 
                value="5900" 
                step="100"
                class="w-full px-3.5 py-2 border border-slate-300 rounded-xl text-xs sm:text-sm"
              >
            </div>
            <div>
              <label class="block font-bold text-slate-800 mb-1">파일 포맷</label>
              <select id="uploadFormat" class="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs sm:text-sm">
                <option value="PDF">PDF 전용 (열람/인쇄)</option>
                <option value="HWP">HWP 한글 원본 (수정 가능)</option>
              </select>
            </div>
          </div>

          <!-- Description -->
          <div>
            <label class="block font-bold text-slate-800 mb-1">자료 상세 설명</label>
            <textarea 
              id="uploadDesc" 
              rows="3" 
              required
              placeholder="자료의 특징, 적중률, 출제 의도, 교사용 활용 팁을 상세히 적어주세요."
              class="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-teal-500 text-xs sm:text-sm"
            ></textarea>
          </div>

          <!-- Submit -->
          <button type="submit" class="w-full py-3.5 bg-teal-600 hover:bg-teal-700 text-white font-extrabold rounded-xl transition shadow-md flex items-center justify-center gap-2">
            <i data-lucide="check" class="w-4 h-4"></i> 자료 등록 및 판매 승인 신청
          </button>
        </form>
      </div>
    `;
  }

  if (appState.sellerActiveTab === 'manage') {
    return `
      <div class="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
        <div class="flex items-center justify-between pb-3 border-b border-slate-100">
          <div>
            <h3 class="text-base font-bold text-slate-900">등록 자료 관리 및 실시간 가격 수정</h3>
            <p class="text-xs text-slate-400">판매 가격을 직접 수정하면 마켓플레이스에 즉시 반영됩니다.</p>
          </div>
          <span class="text-xs text-slate-500">총 ${appState.sellerItems.length}개 등록됨</span>
        </div>

        <div class="overflow-x-auto">
          <table class="w-full text-left text-xs">
            <thead class="bg-slate-50 text-slate-500 font-semibold border-b border-slate-100">
              <tr>
                <th class="py-3 px-3">포맷</th>
                <th class="py-3 px-3">자료 제목</th>
                <th class="py-3 px-3">과정/영역</th>
                <th class="py-3 px-3">판매가 (직접 수정)</th>
                <th class="py-3 px-3">다운로드</th>
                <th class="py-3 px-3 text-center">관리</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100 text-slate-700">
              ${appState.sellerItems.map(item => `
                <tr class="hover:bg-slate-50">
                  <td class="py-3 px-3">
                    <span class="px-1.5 py-0.5 rounded text-[10px] font-bold ${item.format === 'HWP' ? 'bg-blue-600 text-white' : 'bg-red-500 text-white'}">
                      ${item.format}
                    </span>
                  </td>
                  <td class="py-3 px-3 font-medium text-slate-900 max-w-xs truncate">
                    ${item.title}
                  </td>
                  <td class="py-3 px-3 text-slate-500">
                    ${item.grade} • ${item.area}
                  </td>
                  <td class="py-3 px-3">
                    <div class="flex items-center gap-1">
                      <input 
                        type="number" 
                        value="${item.price}" 
                        id="price_input_${item.id}"
                        class="w-20 px-2 py-1 border border-slate-300 rounded text-xs font-bold"
                      >
                      <button onclick="updateItemPrice('${item.id}')" class="px-2 py-1 bg-teal-600 text-white rounded text-[11px] font-semibold hover:bg-teal-700">
                        저장
                      </button>
                    </div>
                  </td>
                  <td class="py-3 px-3 text-slate-500">
                    ${item.downloads.toLocaleString()}회
                  </td>
                  <td class="py-3 px-3 text-center">
                    <button onclick="deleteSellerItem('${item.id}')" class="text-red-500 hover:text-red-700 text-xs font-semibold">
                      삭제
                    </button>
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }
}

// Chart.js 초기화
function initSellerChart() {
  const ctx = document.getElementById('sellerRevenueChart');
  if (!ctx) return;

  const chartData = MOCK_SELLER_STATS.monthlyChart;

  new Chart(ctx, {
    type: 'line',
    data: {
      labels: chartData.labels,
      datasets: [{
        label: '월별 정산 매출액 (원)',
        data: chartData.revenues,
        borderColor: '#0D9488',
        backgroundColor: 'rgba(13, 148, 136, 0.1)',
        borderWidth: 3,
        fill: true,
        tension: 0.35,
        pointBackgroundColor: '#1A365D',
        pointRadius: 5
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false }
      },
      scales: {
        y: {
          ticks: {
            callback: value => (value / 10000).toLocaleString() + '만 원'
          },
          grid: { color: '#f1f5f9' }
        },
        x: {
          grid: { display: false }
        }
      }
    }
  });
}

function handleFileSelected(input) {
  if (input.files && input.files[0]) {
    document.getElementById('uploadFileName').textContent = `선택된 파일: ${input.files[0].name} (${(input.files[0].size / 1024 / 1024).toFixed(1)}MB)`;
  }
}

function handleFileDropped(e) {
  const f = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
  if (!f) return;
  const input = document.getElementById('fileUploadInput');
  if (input) {
    try {
      const dt = new DataTransfer();
      dt.items.add(f);
      input.files = dt.files;
    } catch (_err) {}
  }
  const label = document.getElementById('uploadFileName');
  if (label) label.textContent = `선택된 파일: ${f.name} (${(f.size / 1024 / 1024).toFixed(1)}MB)`;
}

function handleUploadSubmit(e) {
  e.preventDefault();
  if (typeof isAdminUser === 'function' && isAdminUser()) {
    showToast('실제 판매 파일 등록은 상단 [관리자] 페이지에서 진행해주세요.', 'info');
    navigateTo('admin');
    return;
  }
  const title = document.getElementById('uploadTitle').value;
  const grade = document.getElementById('uploadGrade').value;
  const area = document.getElementById('uploadArea').value;
  const publisher = document.getElementById('uploadPublisher').value;
  const price = parseInt(document.getElementById('uploadPrice').value, 10);
  const format = document.getElementById('uploadFormat').value;
  const desc = document.getElementById('uploadDesc').value;

  const newItem = {
    id: 'prod_' + (Date.now()),
    title: title,
    grade: grade,
    subject: grade.startsWith('중') ? '과학' : '통합과학',
    publisher: publisher,
    area: area,
    price: price,
    originalPrice: Math.round(price * 1.3),
    rating: 5.0,
    reviewCount: 0,
    authorId: 'author_1',
    authorName: '정원석T',
    format: format,
    pages: 35,
    downloads: 1,
    isPopular: false,
    thumbnail: 'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?auto=format&fit=crop&w=600&q=80',
    tags: [grade, area, publisher],
    description: desc,
    tableOfContents: ['1장: 핵심 단원 총정리', '2장: 실전 대비 문항 50선', '3장: 정답 및 해설'],
    samplePreview: [
      { page: 1, title: '등록 자료 1페이지 샘플', text: '방금 업로드된 ' + title + ' 미리보기 본문입니다.' },
      { page: 2, title: '등록 자료 2페이지 샘플', text: '정답 및 상세 해설 문항이 포함되어 있습니다.' }
    ]
  };

  MOCK_PRODUCTS.unshift(newItem);
  appState.sellerItems.unshift(newItem);

  showToast('신규 자료가 성공적으로 등록되었습니다!', 'success');
  setSellerTab('manage');
}

function updateItemPrice(id) {
  const input = document.getElementById(`price_input_${id}`);
  const newPrice = parseInt(input.value, 10);
  const item = MOCK_PRODUCTS.find(p => p.id === id);
  if (item) {
    item.price = newPrice;
    showToast(`"${item.title.substring(0, 15)}..." 가격이 ${newPrice.toLocaleString()}원으로 변경되었습니다.`, 'success');
    renderApp();
  }
}

function deleteSellerItem(id) {
  if (confirm('정말로 이 자료를 마켓에서 삭제하시겠습니까?')) {
    const idx = MOCK_PRODUCTS.findIndex(p => p.id === id);
    if (idx > -1) MOCK_PRODUCTS.splice(idx, 1);
    appState.sellerItems = appState.sellerItems.filter(i => i.id !== id);
    showToast('자료가 삭제되었습니다.', 'info');
    renderApp();
  }
}

// ==========================================
// 5. 자료 보관함 화면 (Purchased Library)
// ==========================================
function renderLibraryPage() {
  if (!authState.user) return renderLibraryLoginNotice();
  const purchased = MOCK_PRODUCTS.filter(p => appState.purchasedProducts.includes(p.id));

  return `
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      
      <div class="mb-6">
        <h1 class="text-2xl font-black text-slate-900">내 자료 보관함</h1>
        <p class="text-xs sm:text-sm text-slate-500 mt-1">
          구매 완료된 교육 자료는 언제든지 열람 및 무제한 다운로드가 가능합니다.
        </p>
      </div>

      ${purchased.length > 0 ? `
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          ${purchased.map(item => `
            <div class="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4 flex flex-col justify-between">
              <div>
                <div class="flex items-center justify-between text-xs mb-2">
                  <span class="px-2 py-0.5 rounded font-bold ${item.format === 'HWP' ? 'bg-blue-600 text-white' : 'bg-red-500 text-white'}">
                    ${item.format}
                  </span>
                  <span class="text-teal-600 font-semibold flex items-center gap-1">
                    <i data-lucide="check-circle" class="w-3.5 h-3.5"></i> 평생 소장
                  </span>
                </div>
                <h3 class="font-bold text-slate-900 text-sm leading-snug line-clamp-2">${item.title}</h3>
                <p class="text-xs text-slate-400 mt-1">${item.authorName} • 총 ${item.pages}페이지</p>
              </div>

              <div class="pt-3 border-t border-slate-100 flex items-center gap-2">
                <button onclick="downloadMaterialFile('${item.id}', '${item.format}')" class="flex-1 py-2.5 bg-[#1A365D] hover:bg-slate-800 text-white rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 shadow">
                  <i data-lucide="download" class="w-4 h-4"></i> 다운로드 (${item.format})
                </button>
                <button onclick="navigateTo('product-detail', '${item.id}')" class="px-3 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold transition" title="자료 상세 보기">
                  <i data-lucide="eye" class="w-4 h-4"></i>
                </button>
              </div>
            </div>
          `).join('')}
        </div>
      ` : `
        <div class="bg-white rounded-2xl border border-slate-200 p-12 text-center space-y-3">
          <i data-lucide="folder-open" class="w-12 h-12 text-slate-300 mx-auto"></i>
          <h3 class="font-bold text-slate-800 text-base">보관함에 보관된 자료가 없습니다.</h3>
          <p class="text-xs text-slate-500">마켓에서 필요한 자료를 구매하시면 여기에 보관됩니다.</p>
          <button onclick="navigateTo('market')" class="px-5 py-2.5 bg-[#1A365D] text-white rounded-xl text-xs font-bold">
            자료 마켓 둘러보기
          </button>
        </div>
      `}

    </div>
  `;
}

function downloadMaterialFile(id, format) {
  downloadPurchased(id);
}

// ==========================================
// 장바구니 & 모달 인터랙션 (Cart & Checkout)
// ==========================================
function addToCart(prodId, event) {
  if (event) event.stopPropagation();

  const prod = MOCK_PRODUCTS.find(p => p.id === prodId);
  if (!prod) return;

  const existing = appState.cart.find(c => c.id === prodId);
  if (existing) {
    showToast('이미 장바구니에 담긴 자료입니다.', 'info');
  } else {
    appState.cart.push({ ...prod, qty: 1 });
    showToast(`"${prod.title.substring(0, 18)}..." 장바구니에 담겼습니다.`, 'success');
  }

  updateCartBadge();
  renderCartDrawer();
}

function buyNow(prodId) {
  addToCart(prodId);
  toggleCartDrawer(true);
}

function updateCartBadge() {
  if (typeof saveCartIds === 'function') saveCartIds();
  const badge = document.getElementById('cartCountBadge');
  const count = appState.cart.length;
  if (badge) {
    badge.textContent = count;
    badge.className = count > 0 
      ? 'absolute -top-1 -right-1 bg-red-500 text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center shadow'
      : 'hidden';
  }
}

function toggleCartDrawer(show) {
  const drawer = document.getElementById('cartDrawer');
  if (show) {
    drawer.classList.remove('opacity-0', 'pointer-events-none', 'invisible');
    renderCartDrawer();
  } else {
    drawer.classList.add('opacity-0', 'pointer-events-none', 'invisible');
  }
}

function renderCartDrawer() {
  const container = document.getElementById('cartItemList');
  const countSpan = document.getElementById('cartDrawerCount');
  const subtotalEl = document.getElementById('cartSubtotal');
  const discountEl = document.getElementById('cartDiscount');
  const totalEl = document.getElementById('cartTotal');

  if (countSpan) countSpan.textContent = appState.cart.length;

  if (appState.cart.length === 0) {
    container.innerHTML = `
      <div class="text-center py-12 space-y-3">
        <i data-lucide="shopping-bag" class="w-12 h-12 text-slate-300 mx-auto"></i>
        <p class="text-xs text-slate-500">장바구니가 비어 있습니다.</p>
        <button onclick="toggleCartDrawer(false); navigateTo('market')" class="px-4 py-2 bg-slate-100 hover:bg-slate-200 rounded-lg text-xs font-bold text-slate-700">
          인기 자료 구경하러 가기
        </button>
      </div>
    `;
    subtotalEl.textContent = '0원';
    discountEl.textContent = '-0원';
    totalEl.textContent = '0원';
    lucide.createIcons();
    return;
  }

  let totalOriginal = 0;
  let totalFinal = 0;

  container.innerHTML = appState.cart.map(item => {
    totalOriginal += item.originalPrice;
    totalFinal += item.price;
    return `
      <div class="flex gap-3 pb-3 border-b border-slate-100 items-start">
        <div class="w-14 h-14 bg-slate-100 rounded-lg overflow-hidden flex-shrink-0">
          <img src="${item.thumbnail}" class="w-full h-full object-cover">
        </div>
        <div class="flex-1 min-w-0">
          <h4 class="text-xs font-bold text-slate-900 truncate">${item.title}</h4>
          <div class="text-[11px] text-slate-400 mt-0.5">${item.grade} • ${item.format}</div>
          <div class="flex items-baseline justify-between mt-1">
            <span class="text-xs font-extrabold text-teal-700">${item.price.toLocaleString()}원</span>
            <button onclick="removeFromCart('${item.id}')" class="text-[11px] text-red-500 hover:underline">삭제</button>
          </div>
        </div>
      </div>
    `;
  }).join('');

  subtotalEl.textContent = totalOriginal.toLocaleString() + '원';
  discountEl.textContent = '-' + (totalOriginal - totalFinal).toLocaleString() + '원';
  totalEl.textContent = totalFinal.toLocaleString() + '원';

  lucide.createIcons();
}

function removeFromCart(id) {
  appState.cart = appState.cart.filter(c => c.id !== id);
  updateCartBadge();
  renderCartDrawer();
}

function checkoutCart() {
  startCheckout();
}

// ==========================================
// 모달 & 토스트 유틸리티 (Modals & Toast)
// ==========================================
function openFullPreviewModal(prodId) {
  const prod = MOCK_PRODUCTS.find(p => p.id === prodId);
  alert(`[전체화면 뷰어] "${prod.title}"\n워터마크가 적용된 고해상도 PDF 뷰어가 실행되었습니다.`);
}

function openReviewModal(prodId) {
  const content = prompt('자료에 대한 솔직한 후기를 남겨주세요:');
  if (content && content.trim()) {
    MOCK_REVIEWS.unshift({
      id: 'rev_' + Date.now(),
      productId: prodId,
      authorName: '김선생님',
      role: appState.userMode === 'teacher' ? '선생님' : '학생',
      rating: 5,
      date: '2025-04-12',
      content: content.trim()
    });
    showToast('소중한 후기가 등록되었습니다!', 'success');
    renderApp();
  }
}

function showToast(message, type = 'info') {
  const container = document.getElementById('toastContainer');
  if (!container) return;

  const toast = document.createElement('div');
  const bgClass = type === 'success' ? 'bg-teal-700' : (type === 'error' ? 'bg-red-600' : 'bg-slate-900');
  
  toast.className = `${bgClass} text-white px-4 py-3 rounded-xl shadow-2xl text-xs font-semibold flex items-center gap-2 slide-up pointer-events-auto`;
  toast.innerHTML = `
    <i data-lucide="${type === 'success' ? 'check-circle' : 'info'}" class="w-4 h-4 text-teal-300"></i>
    <span>${message}</span>
  `;

  container.appendChild(toast);
  lucide.createIcons();

  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transition = 'opacity 0.3s ease';
    setTimeout(() => toast.remove(), 300);
  }, 3200);
}

// ==========================================
// 1318패스, 캐시, 엑스퍼트, 웰컴 팝업 핸들러
// ==========================================
function openChasaPassModal() {
  navigateTo('pass');
}

function closeChasaPassModal() {
  const modal = document.getElementById('chasaPassModal');
  if (modal) modal.classList.add('hidden');
}

function buyPass(passName) {
  closeChasaPassModal();
  showToast('이용권 결제는 정식 오픈 후 제공됩니다.', 'info');
}

function openCashModal() {
  if (typeof passState !== 'undefined') passState.tab = 'cash';
  navigateTo('pass');
}

function closeCashModal() {
  const modal = document.getElementById('cashModal');
  if (modal) modal.classList.add('hidden');
}

function chargeCash(amount, bonus) {
  closeCashModal();
  showToast('캐시 충전은 정식 오픈 후 제공됩니다.', 'info');
}

function closeBenefitModal(dontShowToday) {
  const modal = document.getElementById('welcomeBenefitModal');
  if (modal) {
    modal.classList.add('hidden');
    modal.style.display = 'none';
  }
  if (dontShowToday) {
    const expireTime = new Date().getTime() + (24 * 60 * 60 * 1000);
    localStorage.setItem('hide_benefit_popup', expireTime.toString());
  }
}

function claimWelcomeBenefit() {
  closeBenefitModal(false);
  toggleAuthModal(true);
  showToast('신규 가입 6종 쿠폰팩이 발급 대기 중입니다! 회원가입을 완료해 주세요.', 'info');
}

function clearFilterCategory(key) {
  if (appState.filters[key]) {
    appState.filters[key] = [];
    renderApp();
  }
}
