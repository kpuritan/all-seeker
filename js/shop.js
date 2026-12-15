/**
 * 1318내신닷컴 - 장바구니 저장 / 구매(보관함) / 구매자 전용 다운로드
 * - 결제(PG) 연동 전: 일반 회원은 구매할 수 없고, 관리자만 '테스트 구매'가 됩니다.
 * - 구매 기록은 DB(purchases)에 저장되고, 파일은 구매자에게만 임시 링크로 제공됩니다.
 */
const CART_STORAGE_KEY = 'cart_ids_v1';
let cartRestored = false;

function saveCartIds() {
  if (!cartRestored) return; // 복원 전에 빈 장바구니로 덮어쓰지 않도록
  try {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(appState.cart.map(c => c.id)));
  } catch (e) { /* 저장소 사용 불가 시 무시 */ }
}

function restoreCartIds() {
  try {
    const ids = JSON.parse(localStorage.getItem(CART_STORAGE_KEY) || '[]');
    appState.cart = ids
      .map(id => MOCK_PRODUCTS.find(p => p.id === id))
      .filter(Boolean)
      .map(p => ({ ...p, qty: 1 }));
  } catch (e) {
    appState.cart = [];
  }
  cartRestored = true;
  updateCartBadge();
  if (typeof renderCartDrawer === 'function') renderCartDrawer();
}

// 로그인 사용자의 구매 내역을 DB에서 불러옵니다.
async function syncShopState() {
  restoreCartIds();
  const client = authState && authState.client;
  if (!client || !authState.user || catalogState.source !== 'db') {
    appState.purchasedProducts = [];
    return;
  }
  const { data, error } = await client.from('purchases').select('product_id');
  if (error) {
    console.error('구매 내역 불러오기 실패:', error.message);
    appState.purchasedProducts = [];
    return;
  }
  appState.purchasedProducts = (data || []).map(r => r.product_id);
  if (appState.currentPage === 'library') renderApp();
}

function renderLibraryLoginNotice() {
  return `
    <div class="max-w-xl mx-auto px-4 py-20 text-center space-y-3">
      <div class="text-lg font-bold text-slate-800">로그인 후 내 자료 보관함을 볼 수 있습니다.</div>
      <button onclick="toggleAuthModal(true, 'login')" class="px-5 py-2.5 bg-[#1A365D] text-white rounded-xl text-sm font-bold">로그인</button>
    </div>`;
}

async function startCheckout() {
  if (appState.cart.length === 0) {
    alert('장바구니가 비어 있습니다.');
    return;
  }
  if (!authState.client) {
    showToast('로그인 서버가 연결되지 않았습니다.', 'error');
    return;
  }
  if (!authState.user) {
    toggleCartDrawer(false);
    showToast('구매하려면 먼저 로그인해주세요.', 'info');
    toggleAuthModal(true, 'login');
    return;
  }
  if (catalogState.source !== 'db') {
    showToast('아직 구매할 수 있는 자료가 없습니다.', 'info');
    return;
  }
  const isAdmin = authState.profile && authState.profile.role === 'admin';
  if (!isAdmin) {
    alert('결제 기능을 준비 중입니다.\n정식 오픈 후 이용해주세요.');
    return;
  }
  if (!confirm('[관리자 테스트] 실제 결제 없이 구매 처리됩니다. 진행할까요?')) return;

  const client = authState.client;
  const items = appState.cart.filter(c => !appState.purchasedProducts.includes(c.id));
  if (items.length === 0) {
    showToast('이미 모두 구매한 자료입니다.', 'info');
    return;
  }

  try {
    const total = items.reduce((sum, i) => sum + i.price, 0);
    const { data: order, error: oErr } = await client
      .from('orders')
      .insert({ user_id: authState.user.id, total_amount: total, status: 'paid', payment_method: 'test' })
      .select('id')
      .single();
    if (oErr) throw new Error(oErr.message);

    const { error: iErr } = await client
      .from('order_items')
      .insert(items.map(i => ({ order_id: order.id, product_id: i.id, price: i.price })));
    if (iErr) throw new Error(iErr.message);

    const { error: pErr } = await client
      .from('purchases')
      .insert(items.map(i => ({ user_id: authState.user.id, product_id: i.id, order_id: order.id })));
    if (pErr) throw new Error(pErr.message);

    appState.cart = [];
    updateCartBadge();
    toggleCartDrawer(false);
    await syncShopState();
    showToast(`테스트 구매 완료 (${items.length}건). 보관함에서 받을 수 있습니다.`, 'success');
    navigateTo('library');
  } catch (e) {
    console.error('구매 처리 실패:', e.message || e);
    showToast('구매 처리에 실패했습니다: ' + (e.message || e), 'error');
  }
}

async function downloadPurchased(productId) {
  const client = authState && authState.client;
  if (!client || !authState.user) {
    showToast('로그인이 필요합니다.', 'info');
    return;
  }
  try {
    const { data, error } = await client.rpc('get_download_path', { p_product_id: productId });
    if (error) throw new Error(error.message);
    const row = Array.isArray(data) ? data[0] : data;
    if (!row || !row.file_path) {
      showToast('아직 파일이 등록되지 않았거나 구매 내역이 없습니다.', 'info');
      return;
    }
    const { data: signed, error: sErr } = await client.storage
      .from('materials')
      .createSignedUrl(row.file_path, 60);
    if (sErr) throw new Error(sErr.message);

    // 파일을 받은 뒤 원래 이름(한글 포함)으로 저장합니다.
    const res = await fetch(signed.signedUrl);
    if (!res.ok) throw new Error('파일 요청 실패 (' + res.status + ')');
    const blob = await res.blob();
    const fileName = row.file_name || ('material.' + (row.file_path.split('.').pop() || 'pdf'));
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 10000);
    showToast('다운로드를 시작합니다.', 'success');
  } catch (e) {
    console.error('다운로드 실패:', e.message || e);
    showToast('다운로드에 실패했습니다: ' + (e.message || e), 'error');
  }
}
