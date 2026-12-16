/**
 * 1318내신닷컴 - 자료/리뷰를 Supabase DB에서 불러오기
 * - DB에 공개된 자료가 1개 이상 있으면 DB 자료만 보여줍니다.
 * - DB가 비어 있거나 연결 실패 시에는 data.js의 데모 데이터를 그대로 보여줍니다.
 */
const catalogState = {
  source: 'demo',     // 'demo' | 'db'
  loading: false,
  dbProducts: []      // 관리자 화면용 (DB에 있는 자료 전체)
};

const PLACEHOLDER_THUMB = 'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?auto=format&fit=crop&w=600&q=80';

function mapProductRow(r) {
  const price = Number(r.price) || 0;
  const samples = Array.isArray(r.sample_preview) ? r.sample_preview : [];
  return {
    id: r.id,
    title: r.title,
    grade: r.grade,
    subject: r.subject,
    publisher: r.publisher || '',
    category: r.category || '',
    semester: r.semester || '',
    unit: r.unit || '',
    region: r.region || '',
    school: r.school || '',
    ebsBook: r.ebs_book || '',
    ebsPart: r.ebs_part || '',
    area: r.area || '',
    price: price,
    originalPrice: r.original_price != null ? Number(r.original_price) : price,
    rating: Number(r.rating) || 0,
    reviewCount: Number(r.review_count) || 0,
    authorId: 'author_db',
    authorName: r.author_name || '1318내신닷컴',
    format: r.format || 'PDF',
    pages: Number(r.pages) || 0,
    downloads: Number(r.downloads) || 0,
    isPopular: !!r.is_popular,
    isRecommended: !!r.is_recommended,
    isPublished: r.is_published !== false,
    thumbnail: r.thumbnail || PLACEHOLDER_THUMB,
    tags: Array.isArray(r.tags) ? r.tags : [],
    description: r.description || '',
    tableOfContents: Array.isArray(r.table_of_contents) ? r.table_of_contents : [],
    samplePreview: samples.length
      ? samples
      : [{ page: 1, title: '미리보기 준비 중', text: '이 자료의 미리보기는 준비 중입니다.' }]
  };
}

function mapReviewRow(r) {
  return {
    id: r.id,
    productId: r.product_id,
    authorName: r.author_name,
    role: r.role_label || '',
    rating: r.rating,
    date: (r.created_at || '').slice(0, 10),
    content: r.content
  };
}

function setCatalogLoading(on) {
  catalogState.loading = on;
  let el = document.getElementById('catalogLoadingBar');
  if (on) {
    if (!el) {
      el = document.createElement('div');
      el.id = 'catalogLoadingBar';
      el.className = 'fixed top-0 left-0 right-0 z-[60] h-1 bg-gradient-to-r from-teal-400 via-sky-400 to-teal-400 animate-pulse';
      document.body.appendChild(el);
    }
  } else if (el) {
    el.remove();
  }
}

async function loadCatalog() {
  const client = authState && authState.client;
  if (!client) return;
  setCatalogLoading(true);
  try {
    const { data: prods, error } = await client
      .from('products')
      .select('*')
      .order('created_at', { ascending: false });
    if (error) throw error;

    catalogState.dbProducts = (prods || []).map(mapProductRow);
    const published = catalogState.dbProducts.filter(p => p.isPublished);

    if (published.length > 0) {
      MOCK_PRODUCTS.splice(0, MOCK_PRODUCTS.length, ...published);
      const { data: revs } = await client
        .from('reviews')
        .select('*')
        .order('created_at', { ascending: false });
      MOCK_REVIEWS.splice(0, MOCK_REVIEWS.length, ...(revs || []).map(mapReviewRow));
      catalogState.source = 'db';
    } else {
      catalogState.source = 'demo';
    }
  } catch (e) {
    console.error('자료 불러오기 실패:', e && e.message ? e.message : e);
    catalogState.source = 'demo';
  } finally {
    setCatalogLoading(false);
    if (typeof syncShopState === 'function') await syncShopState();
    if (typeof renderApp === 'function') renderApp();
  }
}
