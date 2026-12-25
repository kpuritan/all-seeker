/**
 * 1318내신닷컴 - 전과목 핵심 개념 SVG 인포그래픽 엔진 (js/concept_infographics.js)
 * - DB의 concept_card 컬럼이 있으면 우선 사용하고, 없으면 과목·단원·키워드 기반으로 자동 매칭
 * - 라이트 모드 및 칠판모드(다크) 모두에서 선명하게 보이도록 설계
 */

const CONCEPT_INFOGRAPHICS = {
  // ==================== 과학 (통합과학1/2) ====================
  sci_projectile: {
    title: '수평 투사 & 자유 낙하 운동 분해',
    subtitle: '수평(등속 직선) + 연직(자유 낙하) 독립 운동의 핵심',
    badge: '통합과학 · 역학적 시스템',
    formula: '수평: vₓ = 일정 (aₓ = 0)  |  연직: vᵧ = g·t (aᵧ = g)',
    keyPoints: [
      '수평 방향으로 던진 물체와 자유 낙하하는 물체는 같은 높이에서 동시에 바닥에 도달합니다.',
      '수평 방향으로는 힘이 작용하지 않아 속력이 일정(등속 직선 운동)하고 가속도가 0입니다.',
      '연직 방향으로는 중력만 작용해 매초 약 9.8 m/s씩 속력이 일정하게 증가합니다.'
    ],
    compareRows: [
      ['구분', '수평 방향 (x축)', '연직 방향 (y축)'],
      ['작용하는 힘', '없음 (공기저항 무시)', '중력 (mg, 일정)'],
      ['가속도', '0', '중력 가속도 g (일정)'],
      ['운동 형태', '등속 직선 운동', '자유 낙하 (등가속도)']
    ],
    examTrap: '수평 속력을 2배로 세게 던져도 "바닥에 떨어지는 시간"은 변하지 않습니다! 수평 이동 거리만 2배가 됩니다.',
    svg: `
      <svg viewBox="0 0 680 230" xmlns="http://www.w3.org/2000/svg" class="w-full h-auto">
        <rect x="0" y="0" width="680" height="230" rx="16" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.5"/>
        <!-- 발사대 & 지면 -->
        <rect x="28" y="42" width="54" height="148" fill="#cbd5e1" rx="4"/>
        <line x1="20" y1="190" x2="650" y2="190" stroke="#334155" stroke-width="2.5"/>
        <!-- 포물선 궤적 -->
        <path d="M 82 42 Q 260 42 420 190" fill="none" stroke="#0284c7" stroke-width="3" stroke-dasharray="6,5"/>
        <!-- 자유낙하 기준선 -->
        <line x1="82" y1="42" x2="82" y2="190" stroke="#0d9488" stroke-width="2" stroke-dasharray="4,4"/>
        <!-- 시간 단계 점 & 벡터 -->
        <circle cx="82" cy="42" r="8" fill="#0d9488"/>
        <circle cx="195" cy="56" r="8" fill="#0284c7"/>
        <line x1="195" y1="56" x2="255" y2="56" stroke="#e11d48" stroke-width="3"/>
        <polygon points="260,56 250,51 250,61" fill="#e11d48"/>
        <line x1="195" y1="56" x2="195" y2="88" stroke="#0d9488" stroke-width="3"/>
        <polygon points="195,93 190,83 200,83" fill="#0d9488"/>
        <text x="228" y="47" font-size="12" font-weight="700" fill="#e11d48" text-anchor="middle">vₓ 일정</text>

        <circle cx="308" cy="100" r="8" fill="#0284c7"/>
        <line x1="308" y1="100" x2="368" y2="100" stroke="#e11d48" stroke-width="3"/>
        <polygon points="373,100 363,95 363,105" fill="#e11d48"/>
        <line x1="308" y1="100" x2="308" y2="152" stroke="#0d9488" stroke-width="3"/>
        <polygon points="308,157 303,147 313,147" fill="#0d9488"/>
        <text x="338" y="91" font-size="12" font-weight="700" fill="#e11d48" text-anchor="middle">vₓ 일정</text>
        <text x="292" y="136" font-size="12" font-weight="700" fill="#0d9488" text-anchor="end">vᵧ 증가</text>

        <!-- 자유낙하 비교 공 -->
        <circle cx="82" cy="56" r="6" fill="#0d9488" opacity="0.8"/>
        <circle cx="82" cy="100" r="6" fill="#0d9488" opacity="0.9"/>
        <circle cx="82" cy="190" r="7" fill="#0d9488"/>
        <line x1="82" y1="56" x2="195" y2="56" stroke="#94a3b8" stroke-width="1" stroke-dasharray="3,3"/>
        <line x1="82" y1="100" x2="308" y2="100" stroke="#94a3b8" stroke-width="1" stroke-dasharray="3,3"/>
        <!-- 우측 핵심 요약 -->
        <rect x="450" y="28" width="206" height="146" rx="12" fill="#eff6ff" stroke="#93c5fd" stroke-width="1.5"/>
        <text x="553" y="54" font-size="14" font-weight="800" fill="#1e3a8a" text-anchor="middle">동시 도달 법칙</text>
        <text x="468" y="84" font-size="12.5" font-weight="700" fill="#0f172a">• 같은 높이(h)에서 출발</text>
        <text x="468" y="108" font-size="12.5" font-weight="700" fill="#0f172a">• 질량·수평 속력과 무관</text>
        <text x="468" y="132" font-size="12.5" font-weight="700" fill="#e11d48">• t(자유낙하) = t(수평투사)</text>
        <text x="468" y="156" font-size="12" font-weight="600" fill="#475569">• 수평 이동 거리 = vₓ × t</text>
      </svg>`
  },

  sci_bigbang: {
    title: '빅뱅 우주론 타임라인 & 우주배경복사',
    subtitle: '쿼크·전자 생성 → 약 3분(헬륨핵, 3:1) → 약 38만 년(원자·빛 방출)',
    badge: '통합과학 · 물질과 규칙성',
    formula: '빅뱅 직후: 양성자:중성자 = 7:1  →  약 3분: H:He 질량비 = 3:1',
    keyPoints: [
      '빅뱅 직후 우주가 급격히 팽창하며 온도가 내려가 쿼크가 결합해 양성자·중성자를 형성했습니다.',
      '빅뱅 후 약 3분: 양성자와 중성자 개수비가 7:1이 된 상태에서 헬륨 원자핵이 만들어져 수소:헬륨 질량비가 약 3:1이 되었습니다.',
      '빅뱅 후 약 38만 년(약 3,000K): 원자가 형성되며 빛이 자유롭게 직진(투명한 우주)해 현재 약 2.7K 우주배경복사로 관측됩니다.'
    ],
    compareRows: [
      ['시기', '온도', '핵심 사건'],
      ['초기(10⁻⁶초)', '매우 높음', '쿼크 → 양성자·중성자 형성'],
      ['빅뱅 약 3분', '약 10억 K', '헬륨 원자핵 생성 (H:He 질량비 3:1)'],
      ['빅뱅 약 38만 년', '약 3,000 K', '원자 형성 · 우주배경복사 방출(현재 2.7K)']
    ],
    examTrap: '개수비(7:1, 12:1)와 질량비(3:1), 그리고 시기(약 3분 vs 약 38만 년)를 절대 뒤바꾸어 외우지 마세요!',
    svg: `
      <svg viewBox="0 0 680 220" xmlns="http://www.w3.org/2000/svg" class="w-full h-auto">
        <rect x="0" y="0" width="680" height="220" rx="16" fill="#0f172a"/>
        <line x1="50" y1="108" x2="630" y2="108" stroke="#38bdf8" stroke-width="4"/>
        <polygon points="642,108 626,98 626,118" fill="#38bdf8"/>
        <!-- Node 1 -->
        <circle cx="90" cy="108" r="14" fill="#f43f5e"/>
        <text x="90" y="78" font-size="13" font-weight="800" fill="#fda4af" text-anchor="middle">빅뱅 폭발</text>
        <text x="90" y="144" font-size="11.5" font-weight="600" fill="#e2e8f0" text-anchor="middle">초고온·초고밀도</text>
        <text x="90" y="162" font-size="11" fill="#94a3b8" text-anchor="middle">우주 팽창 시작</text>
        <!-- Node 2 -->
        <circle cx="240" cy="108" r="14" fill="#fbbf24"/>
        <text x="240" y="78" font-size="13" font-weight="800" fill="#fde68a" text-anchor="middle">쿼크→핵자</text>
        <text x="240" y="144" font-size="11.5" font-weight="600" fill="#e2e8f0" text-anchor="middle">양성자(uud)·중성자(udd)</text>
        <text x="240" y="162" font-size="11" fill="#fde68a" text-anchor="middle">개수비 약 7 : 1</text>
        <!-- Node 3 -->
        <circle cx="400" cy="108" r="16" fill="#34d399"/>
        <text x="400" y="62" font-size="13" font-weight="800" fill="#6ee7b7" text-anchor="middle">약 3분</text>
        <text x="400" y="80" font-size="11.5" font-weight="700" fill="#a7f3d0" text-anchor="middle">헬륨 원자핵 생성</text>
        <text x="400" y="146" font-size="12" font-weight="700" fill="#6ee7b7" text-anchor="middle">H : He 질량비 = 3 : 1</text>
        <text x="400" y="164" font-size="11" fill="#94a3b8" text-anchor="middle">(아직 불투명한 우주)</text>
        <!-- Node 4 -->
        <circle cx="565" cy="108" r="18" fill="#38bdf8"/>
        <text x="565" y="62" font-size="13" font-weight="800" fill="#7dd3fc" text-anchor="middle">약 38만 년</text>
        <text x="565" y="80" font-size="11.5" font-weight="700" fill="#bae6fd" text-anchor="middle">원자 형성·빛 직진</text>
        <text x="565" y="146" font-size="12" font-weight="700" fill="#7dd3fc" text-anchor="middle">우주배경복사 방출</text>
        <text x="565" y="164" font-size="11" fill="#94a3b8" text-anchor="middle">3,000K → 현재 2.7K</text>
        <text x="340" y="200" font-size="12" font-weight="700" fill="#38bdf8" text-anchor="middle">※ 우주가 팽창할수록 온도 ↓ · 빛의 파장 ↑ (적색 편이)</text>
      </svg>`
  },

  sci_star: {
    title: '질량별 별의 진화 & 원소의 기원',
    subtitle: '태양 질량 별 vs 태양보다 매우 큰 별(10배 이상)',
    badge: '통합과학 · 별과 원소 생성',
    formula: '주계열성(H→He) · 적색거성(→C,O) · 초거성(→Fe) · 초신성(Fe보다 무거운 원소)',
    keyPoints: [
      '모든 주계열성은 중심에서 수소 핵융합으로 헬륨을 만들며 크기가 일정하게 유지됩니다(중력 수축 = 내부 기체 압력).',
      '질량이 태양과 비슷한 별: 적색 거성(탄소·산소까지) → 행성상 성운 + 백색 왜성.',
      '질량이 태양보다 매우 큰 별: 초거성(철 Fe까지 생성) → 초신성 폭발(금·우라늄 등 철보다 무거운 원소 생성) → 중성자별/블랙홀.'
    ],
    compareRows: [
      ['구분', '태양 비슷한 별', '매우 무거운 별 (10배↑)'],
      ['거성 단계', '적색 거성', '초거성'],
      ['최종 합성 원소', '탄소(C)·산소(O)', '철(Fe) [초신성 때 Au·U]'],
      ['진화 말기', '행성상 성운 + 백색 왜성', '초신성 + 중성자별/블랙홀']
    ],
    examTrap: '철(Fe)보다 무거운 원소(금, 우라늄 등)는 별 내부 핵융합이 아니라 "초신성 폭발" 순간에 만들어집니다!',
    svg: `
      <svg viewBox="0 0 680 230" xmlns="http://www.w3.org/2000/svg" class="w-full h-auto">
        <rect x="0" y="0" width="680" height="230" rx="16" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.5"/>
        <!-- 상단: 태양 질량 별 -->
        <text x="26" y="42" font-size="12.5" font-weight="800" fill="#0f766e">① 태양 정도 질량</text>
        <rect x="24" y="54" width="106" height="44" rx="10" fill="#fef3c7" stroke="#f59e0b" stroke-width="1.5"/>
        <text x="77" y="80" font-size="12.5" font-weight="800" fill="#92400e" text-anchor="middle">주계열성 (H→He)</text>
        <line x1="130" y1="76" x2="162" y2="76" stroke="#64748b" stroke-width="2.5"/>
        <polygon points="168,76 159,71 159,81" fill="#64748b"/>
        <rect x="170" y="54" width="118" height="44" rx="10" fill="#ffedd5" stroke="#ea580c" stroke-width="1.5"/>
        <text x="229" y="75" font-size="12.5" font-weight="800" fill="#9a3412" text-anchor="middle">적색 거성</text>
        <text x="229" y="90" font-size="10.5" font-weight="700" fill="#c2410c" text-anchor="middle">C · O까지 생성</text>
        <line x1="288" y1="76" x2="320" y2="76" stroke="#64748b" stroke-width="2.5"/>
        <polygon points="326,76 317,71 317,81" fill="#64748b"/>
        <rect x="328" y="54" width="144" height="44" rx="10" fill="#e0f2fe" stroke="#0284c7" stroke-width="1.5"/>
        <text x="400" y="80" font-size="12" font-weight="800" fill="#075985" text-anchor="middle">행성상 성운·백색 왜성</text>

        <!-- 하단: 매우 큰 별 -->
        <text x="26" y="138" font-size="12.5" font-weight="800" fill="#1e3a8a">② 태양보다 매우 큰 별</text>
        <rect x="24" y="150" width="106" height="44" rx="10" fill="#dbeafe" stroke="#2563eb" stroke-width="1.5"/>
        <text x="77" y="176" font-size="12.5" font-weight="800" fill="#1e3a8a" text-anchor="middle">주계열성</text>
        <line x1="130" y1="172" x2="162" y2="172" stroke="#64748b" stroke-width="2.5"/>
        <polygon points="168,172 159,167 159,177" fill="#64748b"/>
        <rect x="170" y="150" width="118" height="44" rx="10" fill="#fee2e2" stroke="#dc2626" stroke-width="1.5"/>
        <text x="229" y="171" font-size="12.5" font-weight="800" fill="#991b1b" text-anchor="middle">초거성</text>
        <text x="229" y="186" font-size="10.5" font-weight="700" fill="#b91c1c" text-anchor="middle">철(Fe)까지 생성</text>
        <line x1="288" y1="172" x2="320" y2="172" stroke="#dc2626" stroke-width="2.5"/>
        <polygon points="326,172 317,167 317,177" fill="#dc2626"/>
        <rect x="328" y="150" width="144" height="44" rx="10" fill="#fef2f2" stroke="#b91c1c" stroke-width="2"/>
        <text x="400" y="171" font-size="12" font-weight="800" fill="#991b1b" text-anchor="middle">초신성 폭발</text>
        <text x="400" y="186" font-size="10.5" font-weight="700" fill="#dc2626" text-anchor="middle">금(Au)·우라늄(U)</text>

        <!-- 초거성 내부 양파 구조 -->
        <circle cx="578" cy="122" r="76" fill="#e2e8f0" stroke="#475569" stroke-width="1.5"/>
        <circle cx="578" cy="122" r="60" fill="#cbd5e1"/>
        <circle cx="578" cy="122" r="44" fill="#fed7aa"/>
        <circle cx="578" cy="122" r="28" fill="#fca5a5"/>
        <circle cx="578" cy="122" r="14" fill="#dc2626"/>
        <text x="578" y="60" font-size="11" font-weight="800" fill="#1e293b" text-anchor="middle">H</text>
        <text x="578" y="76" font-size="10.5" font-weight="800" fill="#334155" text-anchor="middle">He</text>
        <text x="578" y="92" font-size="10" font-weight="800" fill="#9a3412" text-anchor="middle">C·O</text>
        <text x="578" y="106" font-size="9.5" font-weight="800" fill="#7f1d1d" text-anchor="middle">Si</text>
        <text x="578" y="126" font-size="11" font-weight="800" fill="#ffffff" text-anchor="middle">Fe</text>
        <text x="578" y="214" font-size="11.5" font-weight="800" fill="#1e3a8a" text-anchor="middle">초거성 내부 층상 구조</text>
      </svg>`
  },

  sci_cell: {
    title: '세포 소기관 · 세포막 이동(확산·삼투)',
    subtitle: '단백질 합성·분비 경로 & 단순 확산 vs 촉진 확산 비교',
    badge: '통합과학 · 생명 시스템',
    formula: '단백질 경로: 핵(DNA) → 리보솜 → 소포체 → 골지체 → 세포막 밖',
    keyPoints: [
      '리보솜(막 없음)에서 단백질 합성 → 소포체로 운반 → 골지체에서 변형·포장 후 세포 밖으로 분비됩니다.',
      '단순 확산은 인지질 2중층을 직접 통과(농도차 비례 직선 증가), 촉진 확산은 막 단백질 이용(일정 속도에서 포화).',
      '식물 세포를 고장액에 넣으면 물이 빠져 원형질 분리, 저장액에 넣으면 물이 유입돼 팽윤 상태가 됩니다.'
    ],
    compareRows: [
      ['이동 방식', '통과 경로', '이동 속도 그래프', '예시'],
      ['단순 확산', '인지질 2중층 직접', '직선 계속 증가', '폐포 기체 교환(O₂, CO₂)'],
      ['촉진 확산', '막 단백질(통로·운반)', '포화(일정값 수렴)', '포도당, 아미노산, 이온']
    ],
    examTrap: '리보솜과 세포벽은 "인지질 2중층 막 구조"가 없습니다! 선택적 투과성은 세포벽이 아니라 세포막의 성질입니다.',
    svg: `
      <svg viewBox="0 0 680 220" xmlns="http://www.w3.org/2000/svg" class="w-full h-auto">
        <rect x="0" y="0" width="680" height="220" rx="16" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.5"/>
        <!-- 좌측: 단백질 분비 경로 -->
        <text x="170" y="32" font-size="13.5" font-weight="800" fill="#0f766e" text-anchor="middle">단백질 합성 · 분비 경로</text>
        <rect x="30" y="54" width="90" height="44" rx="10" fill="#dbeafe" stroke="#2563eb" stroke-width="1.5"/>
        <text x="75" y="75" font-size="12" font-weight="800" fill="#1e3a8a" text-anchor="middle">리보솜</text>
        <text x="75" y="90" font-size="10" fill="#1e40af" text-anchor="middle">단백질 합성</text>
        <line x1="120" y1="76" x2="146" y2="76" stroke="#0f766e" stroke-width="2.5"/>
        <polygon points="152,76 143,71 143,81" fill="#0f766e"/>
        <rect x="154" y="54" width="90" height="44" rx="10" fill="#ccfbf1" stroke="#0d9488" stroke-width="1.5"/>
        <text x="199" y="75" font-size="12" font-weight="800" fill="#115e59" text-anchor="middle">소포체</text>
        <text x="199" y="90" font-size="10" fill="#0f766e" text-anchor="middle">가공·운반</text>
        <line x1="199" y1="98" x2="199" y2="128" stroke="#0f766e" stroke-width="2.5"/>
        <polygon points="199,134 194,125 204,125" fill="#0f766e"/>
        <rect x="154" y="136" width="90" height="44" rx="10" fill="#fef3c7" stroke="#d97706" stroke-width="1.5"/>
        <text x="199" y="157" font-size="12" font-weight="800" fill="#92400e" text-anchor="middle">골지체</text>
        <text x="199" y="172" font-size="10" fill="#b45309" text-anchor="middle">변형·분비</text>
        <line x1="154" y1="158" x2="126" y2="158" stroke="#d97706" stroke-width="2.5"/>
        <polygon points="120,158 129,153 129,163" fill="#d97706"/>
        <rect x="30" y="136" width="90" height="44" rx="10" fill="#f1f5f9" stroke="#475569" stroke-width="1.5"/>
        <text x="75" y="157" font-size="12" font-weight="800" fill="#0f172a" text-anchor="middle">세포막 밖</text>
        <text x="75" y="172" font-size="10" fill="#475569" text-anchor="middle">분비 소낭</text>

        <!-- 구분선 -->
        <line x1="305" y1="24" x2="305" y2="198" stroke="#cbd5e1" stroke-width="1.5" stroke-dasharray="4,4"/>

        <!-- 우측: 확산 속도 그래프 -->
        <text x="492" y="32" font-size="13.5" font-weight="800" fill="#1e3a8a" text-anchor="middle">단순 확산 vs 촉진 확산</text>
        <line x1="355" y1="176" x2="625" y2="176" stroke="#1e293b" stroke-width="2"/>
        <line x1="355" y1="176" x2="355" y2="54" stroke="#1e293b" stroke-width="2"/>
        <path d="M 355 176 Q 395 86 465 80 L 615 80" fill="none" stroke="#0d9488" stroke-width="3.5"/>
        <line x1="355" y1="176" x2="615" y2="112" stroke="#2563eb" stroke-width="3" stroke-dasharray="7,4"/>
        <text x="530" y="72" font-size="12" font-weight="800" fill="#0f766e">촉진 확산 (포화!)</text>
        <text x="520" y="140" font-size="12" font-weight="800" fill="#1d4ed8">단순 확산 (직선)</text>
        <text x="490" y="198" font-size="11.5" font-weight="700" fill="#334155" text-anchor="middle">세포 안팎의 농도 차 →</text>
        <text x="338" y="116" font-size="11" font-weight="700" fill="#334155" text-anchor="middle" transform="rotate(-90 338 116)">이동 속도</text>
      </svg>`
  },

  sci_periodic: {
    title: '주기율표 · 알칼리 금속 · 할로젠 · 반도체',
    subtitle: '같은 족(원자가 전자 수 동일 → 화학적 성질 유사)',
    badge: '통합과학 · 화학 결합과 신소재',
    formula: '알칼리 금속(1족): 반응성 Li < Na < K  |  할로젠(17족): 녹는점·끓는점 F < Cl < Br < I',
    keyPoints: [
      '알칼리 금속(1족, 수소 제외): 물과 격렬히 반응해 수소(H₂) 기체 발생, 수용액은 염기성! 원자 번호 클수록 반응성↑.',
      '할로젠(17족): 원자 번호가 클수록 녹는점·끓는점이 높아집니다(F₂·Cl₂ 기체, Br₂ 액체, I₂ 고체).',
      '규소(Si, 14족)에 원자가 전자 5개(As·P) 첨가 → n형 반도체(자유 전자), 3개(B·Al) 첨가 → p형 반도체(양공).'
    ],
    compareRows: [
      ['구분', '알칼리 금속 (1족)', '할로젠 (17족)'],
      ['원자가 전자 수', '1개 (전자 1개 잃어 +1가)', '7개 (전자 1개 얻어 −1가)'],
      ['반응성 경향', '원자 번호 ↑ → 반응성 ↑', '원자 번호 ↓ → 반응성 ↑'],
      ['수용액 성질', '물과 반응 → 염기성', '수소화물(HX) → 산성']
    ],
    examTrap: '다이오드는 p-n 접합으로 교류→직류(정류 작용), 트랜지스터는 약한 신호 증폭 작용! 둘을 바꿔 외우는 실수를 주의하세요.',
    svg: `
      <svg viewBox="0 0 680 215" xmlns="http://www.w3.org/2000/svg" class="w-full h-auto">
        <rect x="0" y="0" width="680" height="215" rx="16" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.5"/>
        <!-- 알칼리 -->
        <rect x="24" y="28" width="196" height="160" rx="14" fill="#ecfdf5" stroke="#10b981" stroke-width="1.5"/>
        <text x="122" y="54" font-size="14" font-weight="800" fill="#065f46" text-anchor="middle">알칼리 금속 (1족)</text>
        <text x="122" y="80" font-size="12.5" font-weight="700" fill="#0f172a" text-anchor="middle">Li  →  Na  →  K</text>
        <line x1="62" y1="92" x2="176" y2="92" stroke="#059669" stroke-width="3"/>
        <polygon points="184,92 174,86 174,98" fill="#059669"/>
        <text x="122" y="114" font-size="11.5" font-weight="700" fill="#047857" text-anchor="middle">반응성 점점 커짐 ↑</text>
        <text x="122" y="142" font-size="11" fill="#334155" text-anchor="middle">물+반응 → H₂ 기체 + 염기성</text>
        <text x="122" y="164" font-size="11" fill="#dc2626" font-weight="700" text-anchor="middle">석유·파라핀 속 보관</text>

        <!-- 할로젠 -->
        <rect x="242" y="28" width="196" height="160" rx="14" fill="#eff6ff" stroke="#3b82f6" stroke-width="1.5"/>
        <text x="340" y="54" font-size="14" font-weight="800" fill="#1e3a8a" text-anchor="middle">할로젠 (17족)</text>
        <text x="340" y="80" font-size="12.5" font-weight="700" fill="#0f172a" text-anchor="middle">F₂ → Cl₂ → Br₂ → I₂</text>
        <text x="340" y="102" font-size="11" font-weight="700" fill="#1d4ed8" text-anchor="middle">(기체) (기체) (액체) (고체)</text>
        <text x="340" y="130" font-size="11.5" font-weight="700" fill="#1e40af" text-anchor="middle">녹는점·끓는점 ↑ (아래로)</text>
        <text x="340" y="156" font-size="11.5" font-weight="700" fill="#e11d48" text-anchor="middle">반응성 ↑ (위로, F 최대)</text>

        <!-- 반도체 -->
        <rect x="460" y="28" width="196" height="160" rx="14" fill="#fef3c7" stroke="#f59e0b" stroke-width="1.5"/>
        <text x="558" y="54" font-size="14" font-weight="800" fill="#92400e" text-anchor="middle">불순물 반도체</text>
        <rect x="480" y="70" width="156" height="44" rx="8" fill="#ffffff" stroke="#0284c7" stroke-width="1.5"/>
        <text x="558" y="89" font-size="12" font-weight="800" fill="#0369a1" text-anchor="middle">n형 (Si + 15족 As·P)</text>
        <text x="558" y="105" font-size="10.5" fill="#475569" text-anchor="middle">자유 전자(−) 전류 운반</text>
        <rect x="480" y="124" width="156" height="44" rx="8" fill="#ffffff" stroke="#e11d48" stroke-width="1.5"/>
        <text x="558" y="143" font-size="12" font-weight="800" fill="#be123c" text-anchor="middle">p형 (Si + 13족 B·Al)</text>
        <text x="558" y="159" font-size="10.5" fill="#475569" text-anchor="middle">양공(+) 전류 운반</text>
      </svg>`
  },

  sci_measure: {
    title: 'SI 기본량 7종 & 신호·정보·센서',
    subtitle: '기본량(독립 정의) vs 유도량(기본량의 조합)',
    badge: '통합과학 · 과학의 기초',
    formula: '기본량 7종: 길이(m) · 질량(kg) · 시간(s) · 전류(A) · 온도(K) · 물질량(mol) · 광도(cd)',
    keyPoints: [
      '속력(m/s), 부피(m³), 압력(N/m²), 힘(N), 전하량(C, mAh) 등은 모두 기본량을 조합한 유도량입니다.',
      '아날로그(연속 신호) → 표본화·양자화 → 디지털(0·1 이진수, 복사·편집·왜곡 없는 전송 유리).',
      '센서는 자연의 빛·소리·열·가스 등 다양한 신호를 전기 신호로 바꾸는 장치입니다.'
    ],
    compareRows: [
      ['구분', 'SI 기본량 예시', '유도량 예시'],
      ['역학', '길이(m), 질량(kg), 시간(s)', '속력(m/s), 밀도(kg/m³), 힘(N)'],
      ['전기·열', '전류(A), 온도(K), 광도(cd)', '전압(V), 전력(W), 전하량(mAh)']
    ],
    examTrap: '비접촉형 체온계는 자외선이 아니라 "적외선"을 감지하며, g·cm·℃는 SI 기본 단위가 아닌 점에 주의하세요!',
    svg: `
      <svg viewBox="0 0 680 205" xmlns="http://www.w3.org/2000/svg" class="w-full h-auto">
        <rect x="0" y="0" width="680" height="205" rx="16" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.5"/>
        <text x="340" y="34" font-size="14" font-weight="800" fill="#1a365d" text-anchor="middle">SI 기본량 7가지 핵심 지도</text>
        ${[
          { x: 26, name: '길이', unit: 'm', c: '#0284c7' },
          { x: 118, name: '질량', unit: 'kg', c: '#0d9488' },
          { x: 210, name: '시간', unit: 's', c: '#2563eb' },
          { x: 302, name: '전류', unit: 'A', c: '#7c3aed' },
          { x: 394, name: '온도', unit: 'K', c: '#e11d48' },
          { x: 486, name: '물질량', unit: 'mol', c: '#d97706' },
          { x: 578, name: '광도', unit: 'cd', c: '#059669' }
        ].map(b => `
          <rect x="${b.x}" y="52" width="76" height="66" rx="12" fill="#ffffff" stroke="${b.c}" stroke-width="2"/>
          <text x="${b.x + 38}" y="79" font-size="13" font-weight="800" fill="#0f172a" text-anchor="middle">${b.name}</text>
          <text x="${b.x + 38}" y="102" font-size="14" font-weight="800" fill="${b.c}" text-anchor="middle">${b.unit}</text>
        `).join('')}
        <rect x="26" y="136" width="628" height="48" rx="12" fill="#eff6ff" stroke="#93c5fd" stroke-width="1.5"/>
        <text x="340" y="165" font-size="13" font-weight="800" fill="#1e3a8a" text-anchor="middle">유도량 = 기본량의 조합  →  속력(m/s) · 힘(kg·m/s²) · 압력(N/m²) · 전하량(A·s)</text>
      </svg>`
  },

  sci_dna_protein: {
    title: '단백질 · 핵산(DNA / RNA) 핵심 비교',
    subtitle: '단위체의 결합 & 상보적 염기쌍 (A-T, G-C)',
    badge: '통합과학 · 생명체 구성 물질',
    formula: '단백질: 아미노산 n개 → 펩타이드 결합 (n−1)개 + 물 (n−1)분자 방출',
    keyPoints: [
      'DNA: 이중 나선, 당=디옥시라이보스, 염기=A·T·G·C, 유전 정보 저장 (A=T, G=C → (A+G)/(C+T)=1).',
      'RNA: 단일 가닥, 당=라이보스, 염기=A·U·G·C, 유전 정보 전달 및 단백질 합성 관여.',
      '규산염 사면체(SiO₄⁴⁻): 독립형(감람석) → 단사슬(휘석) → 복사슬(각섬석) → 판상(흑운모) → 망상(석영·장석).'
    ],
    compareRows: [
      ['구분', 'DNA', 'RNA'],
      ['가닥 수', '2중 나선', '단일 가닥'],
      ['당', '디옥시라이보스', '라이보스'],
      ['염기', 'A, T, G, C', 'A, U, G, C']
    ],
    examTrap: '아미노산이 9개 연결되면 펩타이드 결합과 빠져나가는 물 분자 수는 각각 8개(n−1)입니다!',
    svg: `
      <svg viewBox="0 0 680 205" xmlns="http://www.w3.org/2000/svg" class="w-full h-auto">
        <rect x="0" y="0" width="680" height="205" rx="16" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.5"/>
        <rect x="28" y="30" width="295" height="145" rx="14" fill="#eef2ff" stroke="#6366f1" stroke-width="1.5"/>
        <text x="175" y="56" font-size="14" font-weight="800" fill="#3730a3" text-anchor="middle">DNA 이중 나선 (상보 결합)</text>
        <text x="175" y="88" font-size="13" font-weight="800" fill="#0f172a" text-anchor="middle">A  ═══  T   (수소결합 2)</text>
        <text x="175" y="114" font-size="13" font-weight="800" fill="#0f172a" text-anchor="middle">G  ═══  C   (수소결합 3)</text>
        <text x="175" y="146" font-size="12" font-weight="700" fill="#4338ca" text-anchor="middle">항상 (A + G) / (T + C) = 1</text>

        <rect x="357" y="30" width="295" height="145" rx="14" fill="#ecfdf5" stroke="#10b981" stroke-width="1.5"/>
        <text x="504" y="56" font-size="14" font-weight="800" fill="#065f46" text-anchor="middle">단백질 형성 (펩타이드 결합)</text>
        <circle cx="408" cy="102" r="20" fill="#0d9488"/>
        <text x="408" y="106" font-size="10.5" font-weight="800" fill="#fff" text-anchor="middle">아미노</text>
        <line x1="428" y1="102" x2="466" y2="102" stroke="#0f172a" stroke-width="3"/>
        <circle cx="486" cy="102" r="20" fill="#0284c7"/>
        <text x="486" y="106" font-size="10.5" font-weight="800" fill="#fff" text-anchor="middle">아미노</text>
        <line x1="506" y1="102" x2="544" y2="102" stroke="#0f172a" stroke-width="3"/>
        <circle cx="564" cy="102" r="20" fill="#6366f1"/>
        <text x="564" y="106" font-size="10.5" font-weight="800" fill="#fff" text-anchor="middle">아미노</text>
        <text x="504" y="150" font-size="12" font-weight="700" fill="#047857" text-anchor="middle">단위체 n개 → 결합 (n−1)개 + H₂O (n−1)개</text>
      </svg>`
  },

  sci_earth_sys: {
    title: '지구 시스템과 상호작용 · 판의 경계',
    subtitle: '권역 간 에너지·물질 순환(물·탄소)과 발산·수렴·보존형 경계',
    badge: '통합과학 · 지구 시스템',
    formula: '에너지원: 태양 에너지 > 지구 내부 에너지 > 조력 에너지',
    keyPoints: [
      '지권·수권·기권·생물권·외권은 물질과 에너지를 주고받으며 상호작용합니다(예: 태풍, 화산재 냉각, 석회암 형성).',
      '물 순환은 태양 에너지가 주원동력이며, 육지와 해양 각각에서 물의 총량은 평형을 유지합니다.',
      '판의 경계: 발산형(해령·열곡대, 천발 지진) · 수렴형(해구·습곡산맥, 천~심발 지진·화산) · 보존형(변환단층, 천발 지진).'
    ],
    compareRows: [
      ['판의 경계', '대표 지형', '지진 · 화산'],
      ['발산형(↔)', '해령, 동아프리카 열곡대', '천발 지진 · 화산'],
      ['수렴형(→←)', '해구, 호상열도, 습곡산맥', '천~심발 지진 · 화산(충돌형 제외)'],
      ['보존형(⇅)', '변환단층(산안드레아스)', '천발 지진 · 화산 없음']
    ],
    examTrap: '대륙판끼리 충돌하는 습곡산맥(히말라야)에서는 지진은 활발하지만 화산 활동은 거의 일어나지 않습니다!',
    svg: `
      <svg viewBox="0 0 680 200" xmlns="http://www.w3.org/2000/svg" class="w-full h-auto">
        <rect x="0" y="0" width="680" height="200" rx="16" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.5"/>
        <rect x="24" y="24" width="196" height="152" rx="12" fill="#eff6ff" stroke="#3b82f6" stroke-width="1.8"/>
        <text x="122" y="50" font-size="13.5" font-weight="800" fill="#1d4ed8" text-anchor="middle">발산형 경계 (해령)</text>
        <path d="M52 126 L108 110 L122 128 L136 110 L192 126" fill="none" stroke="#1e3a8a" stroke-width="4"/>
        <text x="122" y="102" font-size="13" font-weight="800" fill="#e11d48" text-anchor="middle">←  ↑  →</text>
        <text x="122" y="156" font-size="11.5" font-weight="700" fill="#334155" text-anchor="middle">새로운 지각 생성 · 천발</text>

        <rect x="242" y="24" width="196" height="152" rx="12" fill="#fef2f2" stroke="#ef4444" stroke-width="1.8"/>
        <text x="340" y="50" font-size="13.5" font-weight="800" fill="#b91c1c" text-anchor="middle">수렴형 경계 (해구)</text>
        <path d="M268 108 L330 112 L364 150" fill="none" stroke="#475569" stroke-width="4"/>
        <path d="M336 112 L412 104" fill="none" stroke="#991b1b" stroke-width="4"/>
        <text x="340" y="92" font-size="13" font-weight="800" fill="#b91c1b" text-anchor="middle">→  ← (섭입)</text>
        <text x="340" y="162" font-size="11.5" font-weight="700" fill="#334155" text-anchor="middle">지각 소멸 · 천~심발·화산</text>

        <rect x="460" y="24" width="196" height="152" rx="12" fill="#f0fdf4" stroke="#10b981" stroke-width="1.8"/>
        <text x="558" y="50" font-size="13.5" font-weight="800" fill="#047857" text-anchor="middle">보존형 경계 (변환단층)</text>
        <line x1="558" y1="68" x2="558" y2="140" stroke="#059669" stroke-width="3" stroke-dasharray="5,4"/>
        <text x="526" y="108" font-size="16" font-weight="800" fill="#0f766e" text-anchor="middle">↑</text>
        <text x="590" y="108" font-size="16" font-weight="800" fill="#0f766e" text-anchor="middle">↓</text>
        <text x="558" y="158" font-size="11.5" font-weight="700" fill="#334155" text-anchor="middle">천발 지진 · 화산 없음</text>
      </svg>`
  },

  sci_evolution: {
    title: '지질 시대와 대멸종 · 자연선택 진화',
    subtitle: '선캄브리아·고생대·중생대·신생대 표준 화석과 생물 다양성',
    badge: '통합과학 · 변화와 다양성',
    formula: '변이(유전적) → 생존 경쟁 → 자연선택(적자생존) → 유전·진화',
    keyPoints: [
      '지질 시대 순서는 선캄브리아 시대(약 88%) → 고생대(삼엽충·방추충) → 중생대(암모나이트·공룡) → 신생대(화폐석·매머드).',
      '대멸종은 총 5회이며 가장 큰 규모는 고생대 말(3차, 판게아 형성), 공룡 멸종은 중생대 말(5차, 소행성 충돌).',
      '자연선택은 환경에 유리한 형질의 개체가 더 많이 살아남아 자손에게 유전자를 물려주는 과정입니다.'
    ],
    compareRows: [
      ['시대', '대표 표준 화석', '기후 · 특징'],
      ['고생대', '삼엽충, 필석, 방추충, 고사리', '오존층 형성 · 말기 판게아(최대 멸종)'],
      ['중생대', '암모나이트, 공룡, 시조새, 겉씨식물', '빙하기 없음 · 말기 소행성 충돌'],
      ['신생대', '화폐석, 매머드, 속씨식물', '빙하기·간빙기 반복 · 인류 출현']
    ],
    examTrap: '표준 화석은 "넓은 면적 · 짧은 생존 기간", 시상 화석은 "좁은 환경 · 긴 생존 기간"입니다. 절대 반대로 고르지 마세요!',
    svg: `
      <svg viewBox="0 0 680 190" xmlns="http://www.w3.org/2000/svg" class="w-full h-auto">
        <rect x="0" y="0" width="680" height="190" rx="16" fill="#0f172a"/>
        <rect x="26" y="64" width="216" height="58" rx="10" fill="#334155"/>
        <text x="134" y="88" font-size="13" font-weight="800" fill="#e2e8f0" text-anchor="middle">선캄브리아 시대</text>
        <text x="134" y="108" font-size="11" fill="#cbd5e1" text-anchor="middle">스트로마톨라이트 · 남세균</text>
        <rect x="250" y="64" width="142" height="58" rx="10" fill="#0f766e"/>
        <text x="321" y="88" font-size="13" font-weight="800" fill="#fff" text-anchor="middle">고생대</text>
        <text x="321" y="108" font-size="11" fill="#ccfbf1" text-anchor="middle">삼엽충 · 방추충</text>
        <rect x="400" y="64" width="132" height="58" rx="10" fill="#b45309"/>
        <text x="466" y="88" font-size="13" font-weight="800" fill="#fff" text-anchor="middle">중생대</text>
        <text x="466" y="108" font-size="11" fill="#fef3c7" text-anchor="middle">암모나이트 · 공룡</text>
        <rect x="540" y="64" width="114" height="58" rx="10" fill="#1d4ed8"/>
        <text x="597" y="88" font-size="13" font-weight="800" fill="#fff" text-anchor="middle">신생대</text>
        <text x="597" y="108" font-size="11" fill="#dbeafe" text-anchor="middle">화폐석 · 매머드</text>
        <text x="396" y="46" font-size="11.5" font-weight="800" fill="#fb7185" text-anchor="middle">▼ 3차 대멸종(최대)</text>
        <text x="536" y="46" font-size="11.5" font-weight="800" fill="#fbbf24" text-anchor="middle">▼ 5차 대멸종</text>
        <text x="340" y="156" font-size="12.5" font-weight="700" fill="#38bdf8" text-anchor="middle">생물 다양성 = 유전적 다양성 + 종 다양성 + 생태계 다양성</text>
      </svg>`
  },

  sci_redox_acid: {
    title: '산화·환원 & 산·염기 중화 반응',
    subtitle: '산소·전자의 이동 방향과 알짜 이온 반응식 H⁺ + OH⁻ → H₂O',
    badge: '통합과학 · 변화와 다양성',
    formula: '산화: 산소 얻음·전자 잃음  |  중화: H⁺ + OH⁻ → H₂O (발열)',
    keyPoints: [
      '산화와 환원은 항상 동시에 일어납니다(전자 잃는 쪽=산화, 전자 얻는 쪽=환원).',
      '금속 반응성: Mg > Zn > Fe > Cu > Ag (반응성 큰 금속이 이온이 되며 산화!).',
      '산(H⁺)+염기(OH⁻) 중화 반응 시 물이 생성되고 열(중화열)이 발생해 완전 중화점에서 온도가 가장 높습니다.'
    ],
    compareRows: [
      ['구분', '산화', '환원'],
      ['산소 이동', '산소를 얻음', '산소를 잃음'],
      ['전자 이동', '전자를 잃음', '전자를 얻음'],
      ['금속·이온 예', 'Mg → Mg²⁺ + 2e⁻', 'Cu²⁺ + 2e⁻ → Cu']
    ],
    examTrap: '전체 이온 수는 1가 산에 1가 염기를 넣을 때 중화점까지 일정하다가 중화점 이후 증가합니다(온도 최고점 = 중화점).',
    svg: `
      <svg viewBox="0 0 680 195" xmlns="http://www.w3.org/2000/svg" class="w-full h-auto">
        <rect x="0" y="0" width="680" height="195" rx="16" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.5"/>
        <rect x="24" y="24" width="308" height="147" rx="12" fill="#eff6ff" stroke="#3b82f6" stroke-width="1.8"/>
        <text x="178" y="50" font-size="14" font-weight="800" fill="#1e3a8a" text-anchor="middle">산화 · 환원 동시성</text>
        <rect x="46" y="72" width="88" height="46" rx="10" fill="#dbeafe" stroke="#2563eb" stroke-width="1.5"/>
        <text x="90" y="100" font-size="13" font-weight="800" fill="#1e40af" text-anchor="middle">Zn(산화)</text>
        <rect x="222" y="72" width="88" height="46" rx="10" fill="#fee2e2" stroke="#dc2626" stroke-width="1.5"/>
        <text x="266" y="100" font-size="13" font-weight="800" fill="#991b1b" text-anchor="middle">Cu²⁺(환원)</text>
        <line x1="138" y1="95" x2="216" y2="95" stroke="#0f172a" stroke-width="2.5"/>
        <polygon points="220,95 210,89 210,101" fill="#0f172a"/>
        <text x="178" y="84" font-size="11.5" font-weight="800" fill="#0369a1" text-anchor="middle">전자 2e⁻ 이동</text>
        <text x="178" y="148" font-size="11.5" font-weight="700" fill="#334155" text-anchor="middle">광합성·세포 호흡·철 제련 모두 산화·환원</text>

        <rect x="348" y="24" width="308" height="147" rx="12" fill="#fef3c7" stroke="#f59e0b" stroke-width="1.8"/>
        <text x="502" y="50" font-size="14" font-weight="800" fill="#92400e" text-anchor="middle">중화 반응 온도 그래프</text>
        <line x1="382" y1="142" x2="626" y2="142" stroke="#475569" stroke-width="2"/>
        <line x1="382" y1="68" x2="382" y2="142" stroke="#475569" stroke-width="2"/>
        <polyline points="386,134 504,76 620,130" fill="none" stroke="#e11d48" stroke-width="3.2"/>
        <circle cx="504" cy="76" r="5.5" fill="#e11d48"/>
        <line x1="504" y1="76" x2="504" y2="142" stroke="#94a3b8" stroke-width="1.5" stroke-dasharray="4,3"/>
        <text x="504" y="158" font-size="11.5" font-weight="800" fill="#be123c" text-anchor="middle">중화점 (최고 온도 · 중성)</text>
      </svg>`
  },

  sci_ecology: {
    title: '생태계 평형 · 먹이 그물 & 엘니뇨',
    subtitle: '에너지 피라미드(상위로 약 10% 전달)와 무역풍 약화(엘니뇨)',
    badge: '통합과학 · 환경과 에너지',
    formula: '생태계 안정성: 먹이 그물이 복잡할수록 평형 유지 유리',
    keyPoints: [
      '영양 단계가 올라갈수록 개체 수·생물량·에너지량은 피라미드처럼 감소합니다(대부분 열에너지로 방출).',
      '일시적으로 1차 소비자가 늘어나면 생산자는 감소하고 2차 소비자는 증가한 뒤 서서히 평형을 회복합니다.',
      '엘니뇨: 무역풍 약화 → 동태평양 용승 약화, 표층 수온↑, 해수면 높이↑, 동태평양 강수량↑(홍수).'
    ],
    compareRows: [
      ['구분', '평상시', '엘니뇨', '라니냐'],
      ['무역풍 세기', '보통', '약화', '강화'],
      ['동태평양 수온', '차가움(용승 활발)', '상승(용승 약화)', '더 하강'],
      ['동태평양 기상', '건조', '강수량↑(홍수)', '건조·가뭄']
    ],
    examTrap: '에너지와 물질을 구분하세요! 에너지는 "흐름(한 방향·열 방출)"이고, 탄소·질소 같은 물질은 "순환"합니다.',
    svg: `
      <svg viewBox="0 0 680 190" xmlns="http://www.w3.org/2000/svg" class="w-full h-auto">
        <rect x="0" y="0" width="680" height="190" rx="16" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.5"/>
        <!-- 생태 피라미드 -->
        <text x="175" y="34" font-size="13.5" font-weight="800" fill="#065f46" text-anchor="middle">생태 피라미드 (에너지 흐름)</text>
        <polygon points="175,48 136,80 214,80" fill="#f43f5e"/>
        <text x="175" y="72" font-size="10.5" font-weight="800" fill="#fff" text-anchor="middle">2차 소비자</text>
        <polygon points="130,85 220,85 246,118 104,118" fill="#f59e0b"/>
        <text x="175" y="106" font-size="11.5" font-weight="800" fill="#fff" text-anchor="middle">1차 소비자</text>
        <polygon points="98,123 252,123 280,158 70,158" fill="#10b981"/>
        <text x="175" y="145" font-size="12" font-weight="800" fill="#fff" text-anchor="middle">생산자 (에너지 최대)</text>

        <!-- 엘니뇨 비교 -->
        <rect x="344" y="24" width="312" height="144" rx="12" fill="#eff6ff" stroke="#3b82f6" stroke-width="1.8"/>
        <text x="500" y="50" font-size="13.5" font-weight="800" fill="#1e3a8a" text-anchor="middle">엘니뇨 (무역풍 약화)</text>
        <text x="372" y="78" font-size="11.5" font-weight="800" fill="#0369a1">서태평양</text>
        <text x="628" y="78" font-size="11.5" font-weight="800" fill="#b91c1c" text-anchor="end">동태평양</text>
        <line x1="590" y1="90" x2="412" y2="90" stroke="#64748b" stroke-width="2.5" stroke-dasharray="6,4"/>
        <polygon points="408,90 418,84 418,96" fill="#64748b"/>
        <text x="500" y="110" font-size="11.5" font-weight="700" fill="#334155" text-anchor="middle">따뜻한 해수 동쪽 이동 → 용승 약화</text>
        <text x="372" y="142" font-size="11.5" font-weight="800" fill="#d97706">하강 기류(가뭄)</text>
        <text x="628" y="142" font-size="11.5" font-weight="800" fill="#2563eb" text-anchor="end">상승 기류(홍수)</text>
      </svg>`
  },

  sci_em_energy: {
    title: '전자기 유도 · 전력 수송 · 에너지 전환',
    subtitle: '패러데이 법칙, 손실 전력 P = I²R, 발전 방식과 신재생 에너지',
    badge: '통합과학 · 환경과 에너지',
    formula: 'P_송전 = V·I  |  P_손실 = I²·R  |  V₁ : V₂ = N₁ : N₂',
    keyPoints: [
      '코일 속 자기 선속이 변할 때 유도 전류가 흐릅니다(자석 빠르게 · 세게 · 감은 수↑ → 전류↑).',
      '송전 전압(V)을 n배 높이면 송전 전류(I)가 1/n배가 되어 손실 전력(P_손실=I²R)이 1/n²배로 급감합니다.',
      '화력·핵발전은 터빈을 돌려 전자기 유도로 발전하고, 태양광 발전은 광전 효과로 직접 전기 에너지를 생산합니다.'
    ],
    compareRows: [
      ['핵심 공식', '의미', '감점 주의'],
      ['V₁/V₂ = N₁/N₂', '변압기 전압비 = 감은 수비', '전력(V₁I₁ = V₂I₂)은 일정'],
      ['P_손실 = I²R', '송전선 열손실 전력', 'V²/R에는 송전 전압 대입 금지!'],
      ['에너지 효율', '유용한 에너지 / 공급 에너지', '항상 100% 미만(열손실)']
    ],
    examTrap: '손실 전력 P=V²/R에서 V는 "송전선 양단에 걸리는 전압 강하(IR)"이지 변전소의 송전 전압이 아닙니다! 항상 P=I²R을 먼저 쓰세요.',
    svg: `
      <svg viewBox="0 0 680 190" xmlns="http://www.w3.org/2000/svg" class="w-full h-auto">
        <rect x="0" y="0" width="680" height="190" rx="16" fill="#0f172a"/>
        ${[
          { x: 26, w: 126, t: '발전소', d: '전자기 유도', c: '#0d9488' },
          { x: 182, w: 136, t: '초고압 변전소', d: 'V n배 ↑ · I 1/n', c: '#2563eb' },
          { x: 348, w: 148, t: '송전선 (저항 R)', d: '손실 I²R = 1/n²', c: '#dc2626' },
          { x: 526, w: 128, t: '가정 · 학교', d: '220 V 강압', c: '#d97706' }
        ].map(b => `
          <rect x="${b.x}" y="54" width="${b.w}" height="74" rx="12" fill="${b.c}"/>
          <text x="${b.x + b.w/2}" y="84" font-size="13" font-weight="800" fill="#fff" text-anchor="middle">${b.t}</text>
          <text x="${b.x + b.w/2}" y="108" font-size="11.5" font-weight="700" fill="#f1f5f9" text-anchor="middle">${b.d}</text>
        `).join('')}
        <text x="167" y="96" font-size="18" font-weight="800" fill="#38bdf8" text-anchor="middle">→</text>
        <text x="333" y="96" font-size="18" font-weight="800" fill="#38bdf8" text-anchor="middle">→</text>
        <text x="511" y="96" font-size="18" font-weight="800" fill="#38bdf8" text-anchor="middle">→</text>
        <text x="340" y="158" font-size="12.5" font-weight="700" fill="#fde047" text-anchor="middle">태양광(터빈 없음 · 광전 효과) vs 풍력·수력·화력·핵(터빈 → 전자기 유도)</text>
      </svg>`
  },

  // ==================== 국어 ====================
  kr_phonology: {
    title: '국어 음운 변동 4유형 핵심 파이프라인',
    subtitle: '교체 · 탈락 · 첨가 · 축약 판별 공식',
    badge: '공통국어 · 음운과 규범',
    formula: '음운 개수 변화: 교체(0) · 탈락(−1) · 축약(−1) · 첨가(+1)',
    keyPoints: [
      '교체: 끝소리 규칙, 비음화(ㄱ·ㄷ·ㅂ+ㅁ·ㄴ→ㅇ·ㄴ·ㅁ), 유음화(ㄴ+ㄹ→ㄹ+ㄹ), 구개음화, 된소리되기.',
      '탈락: 자음군 단순화, ㅎ 탈락, ㄹ 탈락, ㅡ 탈락 / 첨가: ㄴ 첨가(예: 낯익다→[난닉따]).',
      '축약: 거센소리되기(ㄱ·ㄷ·ㅂ·ㅈ + ㅎ → ㅋ·ㅌ·ㅍ·ㅊ).'
    ],
    compareRows: [
      ['변동 유형', '음운 수 변화', '대표 예시'],
      ['교체', '변화 없음 (0)', '국물[궁물], 신라[실라], 같이[가치]'],
      ['탈락', '1개 감소 (−1)', '좋아[조아], 값[갑], 써(쓰+어)'],
      ['첨가', '1개 증가 (+1)', '솜이불[솜니불], 낯익다[난닉따]'],
      ['축약', '1개 감소 (−1)', '입학[이팍], 닫히다[다치다]']
    ],
    examTrap: '복합 변동(예: 낯익다 = 끝소리 규칙 → ㄴ 첨가 → 비음화)에서는 한 단계만 적용하고 멈추면 반드시 오답을 고르게 됩니다!',
    svg: `
      <svg viewBox="0 0 680 200" xmlns="http://www.w3.org/2000/svg" class="w-full h-auto">
        <rect x="0" y="0" width="680" height="200" rx="16" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.5"/>
        ${[
          { x: 24, t: '교체', s: 'A → B (0)', ex: '비음화·유음화', c: '#2563eb', bg: '#eff6ff' },
          { x: 186, t: '탈락', s: 'AB → A (−1)', ex: 'ㅎ탈락·자음군', c: '#0d9488', bg: '#f0fdfa' },
          { x: 348, t: '첨가', s: 'A → AB (+1)', ex: 'ㄴ 첨가', c: '#d97706', bg: '#fffbeb' },
          { x: 510, t: '축약', s: 'A+B → C (−1)', ex: '거센소리되기', c: '#e11d48', bg: '#fff1f2' }
        ].map(b => `
          <rect x="${b.x}" y="30" width="146" height="106" rx="14" fill="${b.bg}" stroke="${b.c}" stroke-width="2"/>
          <text x="${b.x + 73}" y="62" font-size="16" font-weight="800" fill="${b.c}" text-anchor="middle">${b.t}</text>
          <text x="${b.x + 73}" y="90" font-size="13" font-weight="800" fill="#0f172a" text-anchor="middle">${b.s}</text>
          <text x="${b.x + 73}" y="116" font-size="11.5" font-weight="600" fill="#475569" text-anchor="middle">${b.ex}</text>
        `).join('')}
        <text x="340" y="170" font-size="12.5" font-weight="800" fill="#1e3a8a" text-anchor="middle">단계별 판별 Tip: 표기 → 1차(끝소리/첨가) → 2차(비음화/구개음화/축약) → 최종 발음</text>
      </svg>`
  },

  kr_literature: {
    title: '문학 감상 & 독서·화법 핵심 구조도',
    subtitle: '화자의 정서·어조·표현법 + 논증의 3요소',
    badge: '공통국어 · 문학/독서/화법',
    formula: '문학: 화자·상황 → 정서·태도 → 표현법  |  논증: 신뢰성 · 관련성 · 충분성',
    keyPoints: [
      '영탄적 어조(~이여!, ~구나!), 반복법, 설의법, 역설·반어의 효과를 화자의 정서와 반드시 연결해 판단하세요.',
      '논증 평가 3기준: 근거가 사실인가(신뢰성), 주장과 연결되는가(관련성), 양·질이 충분한가(충분성).',
      '대화의 협력 원리 4격률: 양(적절한 정보량), 질(진실성), 관련성(맥락 적합), 태도(명료성).'
    ],
    compareRows: [
      ['영역', '핵심 판별 기준', '오답 함정 패턴'],
      ['문학', '시어 대립·어조·태도', '비탄을 달관·재회 확신으로 왜곡'],
      ['독서', '신뢰·관련·충분성', '"사실과 달라도 ~면 타당"류 극단 표현']
    ],
    examTrap: '반어(겉과 속이 반대)와 역설(표면적 모순 속에 진리)은 내신 최빈출 구분 포인트입니다.',
    svg: `
      <svg viewBox="0 0 680 185" xmlns="http://www.w3.org/2000/svg" class="w-full h-auto">
        <rect x="0" y="0" width="680" height="185" rx="16" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.5"/>
        <rect x="34" y="48" width="160" height="86" rx="14" fill="#eff6ff" stroke="#2563eb" stroke-width="2"/>
        <text x="114" y="84" font-size="14" font-weight="800" fill="#1e3a8a" text-anchor="middle">시적 화자 · 상황</text>
        <text x="114" y="108" font-size="11.5" fill="#475569" text-anchor="middle">누가 · 어떤 상황에서</text>
        <line x1="194" y1="91" x2="250" y2="91" stroke="#2563eb" stroke-width="3"/>
        <polygon points="258,91 247,85 247,97" fill="#2563eb"/>
        <rect x="260" y="48" width="160" height="86" rx="14" fill="#f0fdfa" stroke="#0d9488" stroke-width="2"/>
        <text x="340" y="84" font-size="14" font-weight="800" fill="#0f766e" text-anchor="middle">정서 · 태도</text>
        <text x="340" y="108" font-size="11.5" fill="#475569" text-anchor="middle">그리움·비탄·의지·성찰</text>
        <line x1="420" y1="91" x2="476" y2="91" stroke="#0d9488" stroke-width="3"/>
        <polygon points="484,91 473,85 473,97" fill="#0d9488"/>
        <rect x="486" y="48" width="160" height="86" rx="14" fill="#fffbeb" stroke="#d97706" stroke-width="2"/>
        <text x="566" y="84" font-size="14" font-weight="800" fill="#92400e" text-anchor="middle">표현상 특징</text>
        <text x="566" y="108" font-size="11.5" fill="#475569" text-anchor="middle">영탄·반복·반어·역설</text>
      </svg>`
  },

  kr_narrative: {
    title: '소설·수필·극 갈래 서술 & 갈등 구조도',
    subtitle: '서술자 시점 · 인물 제시 방식 · 갈등 양상 한눈에 보기',
    badge: '공통국어 · 서사/극/수필',
    formula: '시점(위치×서술 범위) + 제시 방식(말하기 vs 보여주기) → 인물의 성격·주제',
    keyPoints: [
      '1인칭(나): 주인공 시점(내면 집중) vs 관찰자 시점(객관적 거리 유지, 궁금증 유발).',
      '3인칭(그/그녀): 작가 관찰자 시점(외면 행동만 묘사) vs 전지적 작가 시점(모든 내면·사건 파악).',
      '직접 제시(말하기): 서술자가 성격을 요약 설명 / 간접 제시(보여주기): 대화·행동·표정으로 독자가 추론.'
    ],
    compareRows: [
      ['구분', '1인칭 (작품 안)', '3인칭 (작품 밖)'],
      ['내면 모두/직접 서술', '1인칭 주인공 시점', '전지적 작가 시점'],
      ['외면/관찰 중심', '1인칭 관찰자 시점', '3인칭 관찰자 시점'],
      ['수필 vs 극 갈래', '글쓴이의 직접 경험·성찰', '서술자 없이 대사·행동으로 전개']
    ],
    examTrap: '“대화·행동을 통해 인물의 성격을 직접 요약 제시한다”는 틀린 선지입니다! 대화·행동은 간접 제시(보여주기)입니다.',
    svg: `
      <svg viewBox="0 0 680 195" xmlns="http://www.w3.org/2000/svg" class="w-full h-auto">
        <rect x="0" y="0" width="680" height="195" rx="16" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.5"/>
        <text x="190" y="30" font-size="13.5" font-weight="800" fill="#1e3a8a" text-anchor="middle">서술자 시점 4유형 매트릭스</text>
        <rect x="28" y="42" width="155" height="62" rx="10" fill="#eff6ff" stroke="#2563eb" stroke-width="1.8"/>
        <text x="105" y="68" font-size="12.5" font-weight="800" fill="#1e3a8a" text-anchor="middle">1인칭 주인공</text>
        <text x="105" y="88" font-size="11" fill="#475569" text-anchor="middle">‘나’의 내면·심리 집중</text>
        <rect x="195" y="42" width="155" height="62" rx="10" fill="#f0fdfa" stroke="#0d9488" stroke-width="1.8"/>
        <text x="272" y="68" font-size="12.5" font-weight="800" fill="#0f766e" text-anchor="middle">1인칭 관찰자</text>
        <text x="272" y="88" font-size="11" fill="#475569" text-anchor="middle">‘나’가 타인을 관찰</text>
        <rect x="28" y="114" width="155" height="62" rx="10" fill="#fffbeb" stroke="#d97706" stroke-width="1.8"/>
        <text x="105" y="140" font-size="12.5" font-weight="800" fill="#92400e" text-anchor="middle">전지적 작가</text>
        <text x="105" y="160" font-size="11" fill="#475569" text-anchor="middle">모든 인물 속마음 서술</text>
        <rect x="195" y="114" width="155" height="62" rx="10" fill="#fff1f2" stroke="#e11d48" stroke-width="1.8"/>
        <text x="272" y="140" font-size="12.5" font-weight="800" fill="#9f1239" text-anchor="middle">작가 관찰자</text>
        <text x="272" y="160" font-size="11" fill="#475569" text-anchor="middle">객관적 행동·대화만</text>
        <rect x="378" y="42" width="274" height="134" rx="12" fill="#0f172a"/>
        <text x="515" y="70" font-size="13.5" font-weight="800" fill="#38bdf8" text-anchor="middle">인물 제시 방식 비교</text>
        <text x="398" y="102" font-size="12" font-weight="700" fill="#fde047">• 직접 제시 (말하기 / 요약적)</text>
        <text x="410" y="122" font-size="11" fill="#cbd5e1">서술자가 성격·심리를 단정 설명</text>
        <text x="398" y="148" font-size="12" font-weight="700" fill="#6ee7b7">• 간접 제시 (보여주기 / 극적)</text>
        <text x="410" y="166" font-size="11" fill="#cbd5e1">행동·대화·묘사로 독자가 스스로 추론</text>
      </svg>`
  },

  kr_word_grammar: {
    title: '품사 5기능 분류 & 단어 형성·형태소 트리',
    subtitle: '형태(불변/가변) · 기능(체·용·수·관·독) · 합성어 vs 파생어',
    badge: '공통국어 · 문법과 규범',
    formula: '형태소(실질/형식 · 자립/의존) → 어근+어근(합성어) | 어근+접사(파생어)',
    keyPoints: [
      '불변어: 체언(명사·대명사·수사), 수식언(관형사·부사), 관계언(조사), 독립언(감탄사) / 가변어: 용언(동사·형용사), 서술격 조사(이다).',
      '동사 vs 형용사 구별: 현재 시제 선어말 어미 ‘-는-/-ㄴ-’, 명령형 ‘-아라/-어라’, 청유형 ‘-자’ 결합 가능하면 동사!',
      '품사(단어의 고유 성질: 명사·동사 등)와 문장 성분(문장 내 역할: 주어·서술어·관형어 등)을 반드시 구분하세요.'
    ],
    compareRows: [
      ['기능', '포함 품사', '핵심 판별 팁'],
      ['체언 / 관계언', '명사·대명사·수사 / 조사', '조사는 자립성 없으나 단어로 인정'],
      ['용언 (가변)', '동사 · 형용사', '‘먹는다(O) 동사’ vs ‘예쁜다(X) 형용사’'],
      ['수식언 / 독립언', '관형사·부사 / 감탄사', '관형사(체언 수식), 부사(용언 등 수식)']
    ],
    examTrap: '‘이다’는 조사(관계언)이지만 예외적으로 활용을 하는 가변어입니다. ‘관형사(새, 헌)’와 ‘관형어(예쁜, 나의)’도 혼동 금지!',
    svg: `
      <svg viewBox="0 0 680 195" xmlns="http://www.w3.org/2000/svg" class="w-full h-auto">
        <rect x="0" y="0" width="680" height="195" rx="16" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.5"/>
        <text x="340" y="30" font-size="14" font-weight="800" fill="#1e3a8a" text-anchor="middle">국어 9품사 · 5기능 한눈에 정리</text>
        ${[
          { x: 20, w: 120, t: '체언', d: '명사·대명사·수사', s: '불변어', c: '#2563eb', bg: '#eff6ff' },
          { x: 150, w: 120, t: '용언', d: '동사 · 형용사', s: '가변어', c: '#e11d48', bg: '#fff1f2' },
          { x: 280, w: 120, t: '수식언', d: '관형사 · 부사', s: '불변어', c: '#0d9488', bg: '#f0fdfa' },
          { x: 410, w: 120, t: '관계언', d: '조사 (이다: 가변)', s: '의존·단어', c: '#d97706', bg: '#fffbeb' },
          { x: 540, w: 120, t: '독립언', d: '감탄사', s: '불변어', c: '#7c3aed', bg: '#f5f3ff' }
        ].map(b => `
          <rect x="${b.x}" y="44" width="${b.w}" height="82" rx="12" fill="${b.bg}" stroke="${b.c}" stroke-width="2"/>
          <text x="${b.x + b.w/2}" y="70" font-size="14" font-weight="800" fill="${b.c}" text-anchor="middle">${b.t}</text>
          <text x="${b.x + b.w/2}" y="94" font-size="11" font-weight="700" fill="#0f172a" text-anchor="middle">${b.d}</text>
          <text x="${b.x + b.w/2}" y="113" font-size="10.5" fill="#475569" text-anchor="middle">${b.s}</text>
        `).join('')}
        <rect x="20" y="138" width="640" height="40" rx="10" fill="#0f172a"/>
        <text x="340" y="163" font-size="12.5" font-weight="800" fill="#fde047" text-anchor="middle">단어 형성: 어근 + 어근 = 합성어 (밤낮, 뛰놀다)  |  어근 + 접사 = 파생어 (풋사과, 지우개)</text>
      </svg>`
  },

  kr_reading_speech: {
    title: '독서 논증 · 화법 대화 원리 · 작문 고쳐쓰기',
    subtitle: '사실·추론·비판 읽기 / 협력·공손성 원리 / 매체 비평',
    badge: '공통국어 · 독서/화법/작문/매체',
    formula: '협력(양·질·관련·태도)  |  공손(요령·관용·칭찬·겸양·동의)  |  논증(타당·신뢰·공정)',
    keyPoints: [
      '독서 3단계: 사실적(명시 정보 확인) → 추론적(생략·함축 내용 파악) → 비판적(타당성·신뢰성·공정성 평가).',
      '대화의 원리: 협력(양·질·관련성·태도) + 공손성(요령·관용·칭찬·겸양·동의의 격률).',
      '작문 고쳐쓰기: 글의 수준(주제·통일성) → 문단 수준(연결·배열) → 문장·단어 수준(호응·중의성·맞춤법).'
    ],
    compareRows: [
      ['원리', '핵심 내용', '위반/함정 사례'],
      ['양 / 질의 격률', '적절한 정보량 / 진실성', '지나친 TMI·과장·거짓 근거'],
      ['요령 / 관용 격률', '상대 부담↓ / 내 부담↓', '명령조 요청 / 자기 혜택만 강조'],
      ['통일성 / 응집성', '주제 일관성 / 형식적 연결', '주제 벗어난 문장 삭제 문제']
    ],
    examTrap: '공손성의 원리에서 “상대의 체면과 이익을 높여 주는 것”은 칭찬·요령, “내 이익을 줄이고 부담을 떠안는 것”은 관용·겸양입니다.',
    svg: `
      <svg viewBox="0 0 680 185" xmlns="http://www.w3.org/2000/svg" class="w-full h-auto">
        <rect x="0" y="0" width="680" height="185" rx="16" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.5"/>
        <rect x="24" y="34" width="196" height="118" rx="14" fill="#eff6ff" stroke="#2563eb" stroke-width="2"/>
        <text x="122" y="64" font-size="14" font-weight="800" fill="#1e3a8a" text-anchor="middle">독서 · 논증 평가</text>
        <text x="122" y="92" font-size="12" font-weight="700" fill="#0f172a" text-anchor="middle">사실 → 추론 → 비판</text>
        <text x="122" y="116" font-size="11.5" fill="#475569" text-anchor="middle">타당성 · 신뢰성 · 충분성</text>
        <text x="122" y="136" font-size="11" fill="#2563eb" font-weight="700" text-anchor="middle">극단적 양보·인과 역전 주의</text>
        <rect x="242" y="34" width="196" height="118" rx="14" fill="#f0fdfa" stroke="#0d9488" stroke-width="2"/>
        <text x="340" y="64" font-size="14" font-weight="800" fill="#0f766e" text-anchor="middle">화법 · 대화의 원리</text>
        <text x="340" y="92" font-size="12" font-weight="700" fill="#0f172a" text-anchor="middle">협력 원리 (4격률)</text>
        <text x="340" y="116" font-size="11.5" fill="#475569" text-anchor="middle">공손성 원리 (5격률)</text>
        <text x="340" y="136" font-size="11" fill="#0d9488" font-weight="700" text-anchor="middle">체면 유지 · 듣기 전략</text>
        <rect x="460" y="34" width="196" height="118" rx="14" fill="#fffbeb" stroke="#d97706" stroke-width="2"/>
        <text x="558" y="64" font-size="14" font-weight="800" fill="#92400e" text-anchor="middle">작문 · 매체 비평</text>
        <text x="558" y="92" font-size="12" font-weight="700" fill="#0f172a" text-anchor="middle">글 → 문단 → 문장 → 단어</text>
        <text x="558" y="116" font-size="11.5" fill="#475569" text-anchor="middle">통일성 · 응집성 · 호응</text>
        <text x="558" y="136" font-size="11" fill="#d97706" font-weight="700" text-anchor="middle">복합양식 · 출처·편향 점검</text>
      </svg>`
  },

  // ==================== 영어 ====================
  en_grammar: {
    title: '고등 내신 영어 핵심 어법 & 연결어 공식',
    subtitle: '수일치 · 조건절 시제 · 역접/인과 연결어',
    badge: '공통영어 · 핵심 어법/독해',
    formula: 'the number of + 복수명사 + 단수동사  |  If절 현재시제, 주절 will + 동사원형',
    keyPoints: [
      'the number of + 복수명사(~의 수)는 단수 취급, a number of + 복수명사(많은 ~)는 복수 취급!',
      '시간·조건의 부사절(if, when 등) 안에서는 미래의 일이라도 현재 시제를 씁니다.',
      '연결어 문제는 앞뒤 문장의 의미 방향(+ / −)을 먼저 표시한 뒤 인과·역접·추가 중 고릅니다.'
    ],
    compareRows: [
      ['핵심 표현', '동사 수일치 / 시제', '함정 포인트'],
      ['the number of students', '단수 동사 (is / has)', 'students 보고 are 쓰기 ×'],
      ['a number of students', '복수 동사 (are / have)', 'a 보고 is 쓰기 ×'],
      ['If we practice, ~ will', 'if절 현재 / 주절 will', 'if we will practice ×']
    ],
    examTrap: '독해 요지 문제에서는 본문의 Rather than / Not A but B 뒤쪽(진짜 필자의 주장)을 반대로 서술한 오답을 조심하세요!',
    svg: `
      <svg viewBox="0 0 680 185" xmlns="http://www.w3.org/2000/svg" class="w-full h-auto">
        <rect x="0" y="0" width="680" height="185" rx="16" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.5"/>
        <rect x="28" y="32" width="295" height="120" rx="14" fill="#ecfdf5" stroke="#10b981" stroke-width="2"/>
        <text x="175" y="64" font-size="14" font-weight="800" fill="#065f46" text-anchor="middle">the number of vs a number of</text>
        <text x="175" y="96" font-size="12.5" font-weight="700" fill="#0f172a" text-anchor="middle">the number of + N(s) → IS (단수)</text>
        <text x="175" y="124" font-size="12.5" font-weight="700" fill="#059669" text-anchor="middle">a number of + N(s) → ARE (복수)</text>
        <rect x="357" y="32" width="295" height="120" rx="14" fill="#eff6ff" stroke="#2563eb" stroke-width="2"/>
        <text x="504" y="64" font-size="14" font-weight="800" fill="#1e3a8a" text-anchor="middle">조건 부사절 시제 공식</text>
        <text x="504" y="96" font-size="12.5" font-weight="700" fill="#0f172a" text-anchor="middle">If + 주어 + 현재시제 ,</text>
        <text x="504" y="124" font-size="12.5" font-weight="700" fill="#dc2626" text-anchor="middle">주어 + will + V  (if절 will 금지!)</text>
      </svg>`
  },

  // ==================== 수학 ====================
  ma_core: {
    title: '공통수학 핵심 공식 & 판별식 그래프',
    subtitle: '나머지정리 · 판별식 D · 순열(P) vs 조합(C)',
    badge: '공통수학 · 핵심 개념',
    formula: 'P(x) ÷ (x−a) 나머지 = P(a)  |  x³+y³ = (x+y)³ − 3xy(x+y)',
    keyPoints: [
      '나머지정리: 일차식 (x−a)로 나눈 나머지는 x=a를 대입한 P(a)입니다 (부호 반대 대입 주의!).',
      '판별식 D = b²−4ac: D > 0 (서로 다른 두 실근), D = 0 (중근), D < 0 (허근).',
      '순서 있게 나열하면 순열(ₙPᵣ), 순서 없이 뽑기만 하면 조합(ₙCᵣ).'
    ],
    compareRows: [
      ['판별식 조건', '이차방정식의 근', 'y = ax²+bx+c x축 교점'],
      ['D > 0', '서로 다른 두 실근', '2점'],
      ['D = 0', '중근 (서로 같은 두 실근)', '1점 (접함)'],
      ['D < 0', '서로 다른 두 허근', '0점 (만나지 않음)']
    ],
    examTrap: '“서로 다른 두 실근”은 D > 0 (등호 없음!), “실근을 가질 조건”은 D ≥ 0 (등호 포함!)입니다.',
    svg: `
      <svg viewBox="0 0 680 190" xmlns="http://www.w3.org/2000/svg" class="w-full h-auto">
        <rect x="0" y="0" width="680" height="190" rx="16" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.5"/>
        <!-- D > 0 -->
        <line x1="36" y1="110" x2="210" y2="110" stroke="#334155" stroke-width="2"/>
        <path d="M 58 46 Q 123 185 188 46" fill="none" stroke="#2563eb" stroke-width="3.5"/>
        <circle cx="88" cy="110" r="5" fill="#e11d48"/>
        <circle cx="158" cy="110" r="5" fill="#e11d48"/>
        <text x="123" y="160" font-size="13.5" font-weight="800" fill="#1e3a8a" text-anchor="middle">D &gt; 0 (교점 2개)</text>
        <!-- D = 0 -->
        <line x1="252" y1="110" x2="426" y2="110" stroke="#334155" stroke-width="2"/>
        <path d="M 274 36 Q 339 184 404 36" fill="none" stroke="#0d9488" stroke-width="3.5"/>
        <circle cx="339" cy="110" r="5" fill="#e11d48"/>
        <text x="339" y="160" font-size="13.5" font-weight="800" fill="#0f766e" text-anchor="middle">D = 0 (접함·중근)</text>
        <!-- D < 0 -->
        <line x1="468" y1="110" x2="642" y2="110" stroke="#334155" stroke-width="2"/>
        <path d="M 490 28 Q 555 138 620 28" fill="none" stroke="#d97706" stroke-width="3.5"/>
        <text x="555" y="160" font-size="13.5" font-weight="800" fill="#b45309" text-anchor="middle">D &lt; 0 (교점 없음)</text>
      </svg>`
  },

  // ==================== 사회 & 한국사 ====================
  so_core: {
    title: '통합사회 4대 관점 & 기본권 핵심 도식',
    subtitle: '시간·공간·사회·윤리 관점 / 자유권·사회권·참정권',
    badge: '통합사회 · 핵심 개념',
    formula: '시간(과거·변화) · 공간(위치·분포) · 사회(제도·구조) · 윤리(가치·규범)',
    keyPoints: [
      '통합적 관점 4가지: 시간적(역사), 공간적(지리), 사회적(제도·법), 윤리적(도덕·가치).',
      '기본권: 자유권(국가 간섭 배제), 평등권(불합리 차별 금지), 참정권(선거권 등), 사회권(인간다운 생활 적극 요구).',
      '고산 기후는 적도 근처라도 해발 고도가 높아 연중 서늘한 상춘 기후가 나타납니다.'
    ],
    compareRows: [
      ['기본권', '핵심 성격', '대표 권리'],
      ['자유권', '국가 간섭 배제 (소극적)', '신체·언론·출판·종교의 자유'],
      ['참정권', '국정 참여 (능동적)', '선거권, 피선거권, 공무담임권'],
      ['사회권', '국가 보호 요구 (적극적)', '교육권, 근로권, 환경권']
    ],
    examTrap: '기후·지형 문제에서는 위도가 낮아도 해발 고도가 높으면 기온이 낮아진다는 고산 기후 함정을 주의하세요.',
    svg: `
      <svg viewBox="0 0 680 185" xmlns="http://www.w3.org/2000/svg" class="w-full h-auto">
        <rect x="0" y="0" width="680" height="185" rx="16" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.5"/>
        ${[
          { x: 24, t: '시간적 관점', d: '과거 배경·변화', c: '#d97706', bg: '#fffbeb' },
          { x: 186, t: '공간적 관점', d: '위치·분포·환경', c: '#0d9488', bg: '#f0fdfa' },
          { x: 348, t: '사회적 관점', d: '제도·법·구조', c: '#2563eb', bg: '#eff6ff' },
          { x: 510, t: '윤리적 관점', d: '가치·규범·정의', c: '#e11d48', bg: '#fff1f2' }
        ].map(b => `
          <rect x="${b.x}" y="42" width="146" height="98" rx="14" fill="${b.bg}" stroke="${b.c}" stroke-width="2"/>
          <text x="${b.x + 73}" y="82" font-size="14" font-weight="800" fill="${b.c}" text-anchor="middle">${b.t}</text>
          <text x="${b.x + 73}" y="110" font-size="12" font-weight="700" fill="#334155" text-anchor="middle">${b.d}</text>
        `).join('')}
      </svg>`
  },

  hi_core: {
    title: '한국사 핵심 왕권 강화 & 근현대 개혁 연표',
    subtitle: '신문왕 · 광종 · 갑오개혁(1894) · 을사늑약(1905)',
    badge: '한국사 · 핵심 연표',
    formula: '신문왕(관료전·국학) → 광종(노비안검·과거) → 갑오개혁(1894) → 을사늑약(1905)',
    keyPoints: [
      '통일신라 신문왕: 관료전 지급·녹읍 폐지·국학 설립으로 왕권 강화(경덕왕 때 녹읍 부활!).',
      '고려 광종: 노비안검법 + 쌍기 건의 과거제로 호족 세력 약화 및 왕권 안정.',
      '근대사 순서: 동학농민(1894) → 갑오개혁(1894, 신분제·과거제 폐지) → 광무개혁(1897~) → 을사늑약(1905, 통감부 설치).'
    ],
    compareRows: [
      ['시대·인물', '핵심 정책', '혼동 주의'],
      ['신라 신문왕', '녹읍 폐지, 관료전, 국학', '경덕왕(녹읍 부활)과 구분'],
      ['고려 광종', '노비안검법, 과거제', '성종(12목), 공민왕(전민변정도감)'],
      ['갑오개혁(1894)', '신분제·과거제 폐지, 군국기무처', '통감부는 1905년 을사늑약!']
    ],
    examTrap: '한국사는 "폐지 vs 부활"과 "사건의 연도 선후 관계"를 바꿔 놓는 오답이 가장 많이 출제됩니다.',
    svg: `
      <svg viewBox="0 0 680 185" xmlns="http://www.w3.org/2000/svg" class="w-full h-auto">
        <rect x="0" y="0" width="680" height="185" rx="16" fill="#0f172a"/>
        <line x1="60" y1="96" x2="620" y2="96" stroke="#fb7185" stroke-width="4"/>
        ${[
          { x: 100, y: '통일신라', t: '신문왕', d: '관료전·국학' },
          { x: 260, y: '고려', t: '광종', d: '노비안검·과거' },
          { x: 420, y: '1894', t: '갑오개혁', d: '신분·과거 폐지' },
          { x: 580, y: '1905', t: '을사늑약', d: '통감부 설치' }
        ].map(n => `
          <circle cx="${n.x}" cy="96" r="12" fill="#fbbf24"/>
          <text x="${n.x}" y="68" font-size="11.5" font-weight="700" fill="#fda4af" text-anchor="middle">${n.y}</text>
          <text x="${n.x}" y="130" font-size="13.5" font-weight="800" fill="#f8fafc" text-anchor="middle">${n.t}</text>
          <text x="${n.x}" y="150" font-size="11.5" fill="#cbd5e1" text-anchor="middle">${n.d}</text>
        `).join('')}
      </svg>`
  }
};

function getConceptInfographicForQuestion(q) {
  if (!q) return CONCEPT_INFOGRAPHICS.sci_measure;
  if (q.concept_card && typeof q.concept_card === 'object' && q.concept_card.title) {
    const base = CONCEPT_INFOGRAPHICS[q.concept_card.svgKey] || CONCEPT_INFOGRAPHICS.sci_measure;
    return { ...base, ...q.concept_card, svg: q.concept_card.svg || base.svg };
  }

  const subj = String(q.subject || '');
  const txt = `${q.unit || ''} ${q.sub_unit || ''} ${q.stem || ''} ${q.explanation || ''}`;

  if (subj === '국어') {
    if (/음운|비음화|유음화|구개음화|된소리|반모음|첨가|탈락|축약|발음|맞춤법|띄어쓰기|사이시옷|표준\s*발음/.test(txt)) return CONCEPT_INFOGRAPHICS.kr_phonology;
    if (/품사|명사|대명사|수사|관형사|부사|조사|동사|형용사|형태소|합성어|파생어|어근|접사|어간|어미|높임|피동|사동|시제|문장\s*성분|중세\s*국어/.test(txt)) return CONCEPT_INFOGRAPHICS.kr_word_grammar;
    if (/독서|논증|전개\s*방식|비판적|추론적|매체|카드\s*뉴스|협력\s*원리|공손성|발표|토론|협상|고쳐\s*쓰|초고|작문/.test(txt)) return CONCEPT_INFOGRAPHICS.kr_reading_speech;
    if (/소설|서술자|시점|인물|갈등|직접\s*제시|간접\s*제시|수필|글쓴이|희곡|시나리오|대사|지시문|서사/.test(txt)) return CONCEPT_INFOGRAPHICS.kr_narrative;
    return CONCEPT_INFOGRAPHICS.kr_literature;
  }
  if (subj === '영어') return CONCEPT_INFOGRAPHICS.en_grammar;
  if (subj === '수학') return CONCEPT_INFOGRAPHICS.ma_core;
  if (subj === '사회') return CONCEPT_INFOGRAPHICS.so_core;
  if (subj === '한국사') return CONCEPT_INFOGRAPHICS.hi_core;

  // 과학 세부 키워드 매칭
  if (/전자기\s*유도|변압기|송전|손실\s*전력|태양광|풍력|핵발전|화력\s*발전|열효율|신재생/.test(txt)) return CONCEPT_INFOGRAPHICS.sci_em_energy;
  if (/생태계|먹이\s*그물|피라미드|생산자|소비자|엘니뇨|라니냐|무역풍|용승|온실/.test(txt)) return CONCEPT_INFOGRAPHICS.sci_ecology;
  if (/산화|환원|중화|산과\s*염기|pH|BTB|페놀프탈레인|지시약|알짜\s*이온/.test(txt)) return CONCEPT_INFOGRAPHICS.sci_redox_acid;
  if (/지질\s*시대|화석|삼엽충|암모나이트|화폐석|대멸종|자연\s*선택|진화|생물\s*다양성/.test(txt)) return CONCEPT_INFOGRAPHICS.sci_evolution;
  if (/지구\s*시스템|판의\s*경계|해령|해구|변환\s*단층|습곡\s*산맥|물\s*순환|탄소\s*순환|기권|수권|지권/.test(txt)) return CONCEPT_INFOGRAPHICS.sci_earth_sys;
  if (/수평|자유\s*낙하|중력\s*가속도|포물선|역학적|관성|충격량|운동량/.test(txt)) return CONCEPT_INFOGRAPHICS.sci_projectile;
  if (/빅뱅|우주배경복사|헬륨\s*원자핵|쿼크|스펙트럼|38만/.test(txt)) return CONCEPT_INFOGRAPHICS.sci_bigbang;
  if (/주계열|초거성|적색\s*거성|백색\s*왜성|초신성|핵융합|중성자별|블랙홀|별의\s*진화/.test(txt)) return CONCEPT_INFOGRAPHICS.sci_star;
  if (/세포|리보솜|라이보솜|소포체|골지체|확산|삼투|세포막|미토콘드리아|물질대사|효소/.test(txt)) return CONCEPT_INFOGRAPHICS.sci_cell;
  if (/알칼리|할로젠|주기율|공유\s*결합|이온\s*결합|반도체|다이오드|트랜지스터|규소/.test(txt)) return CONCEPT_INFOGRAPHICS.sci_periodic;
  if (/DNA|RNA|핵산|단백질|아미노산|펩타이드|뉴클레오|규산염|감람석|석영/.test(txt)) return CONCEPT_INFOGRAPHICS.sci_dna_protein;
  return CONCEPT_INFOGRAPHICS.sci_measure;
}
