/**
 * 1318내신닷컴 - 2022 개정 교육과정 국어·영어 출판사별 단원 데이터
 */

const CURRICULUM_DATA = {
  '국어': {
    // 중1~중3: 출판사별 1학기 / 2학기 단원
    '중1': {
      '비상교육': {
        '1학기': ['1단원 문학의 빛깔', '2단원 읽고 요약하기', '3단원 언어의 본질', '4단원 공감하며 말하기'],
        '2학기': ['1단원 삶과 문학', '2단원 매체와 읽기', '3단원 어휘의 체계', '4단원 설득하는 글쓰기']
      },
      '천재교육(노)': {
        '1학기': ['1단원 문학의 즐거움', '2단원 생각하며 읽기', '3단원 언어의 특성', '4단원 소통하는 말하기'],
        '2학기': ['1단원 작품 속 세상', '2단원 매체 자료 읽기', '3단원 어휘의 세계', '4단원 주장과 근거']
      },
      '천재교육(박)': {
        '1학기': ['1단원 문학으로 여는 세상', '2단원 요약하며 읽기', '3단원 국어의 음운', '4단원 경청과 공감'],
        '2학기': ['1단원 갈래의 이해', '2단원 정보와 매체', '3단원 단어의 짜임', '4단원 논리적 글쓰기']
      },
      '미래엔': {
        '1학기': ['1단원 문학의 감동', '2단원 핵심 파악하며 읽기', '3단원 언어와 인간', '4단원 배려하는 대화'],
        '2학기': ['1단원 상상의 날개', '2단원 매체 읽기의 눈', '3단원 어휘의 양상', '4단원 설득의 힘']
      },
      '동아출판': {
        '1학기': ['1단원 문학의 이해', '2단원 요약과 정리', '3단원 언어의 본질과 기능', '4단원 공감적 듣기'],
        '2학기': ['1단원 삶의 이야기', '2단원 매체와 소통', '3단원 어휘와 표현', '4단원 타당한 주장']
      },
      '지학사': {
        '1학기': ['1단원 문학의 표현', '2단원 읽기의 전략', '3단원 국어의 기초', '4단원 대화의 예절'],
        '2학기': ['1단원 문학과 삶', '2단원 매체 활용', '3단원 어휘의 확장', '4단원 설득 글쓰기']
      },
      '창비': {
        '1학기': ['1단원 문학의 숨결', '2단원 깊이 읽기', '3단원 말과 글의 본질', '4단원 마음을 여는 대화'],
        '2학기': ['1단원 세상과 문학', '2단원 매체 비평', '3단원 우리말 어휘', '4단원 함께 쓰는 글']
      },
      '교학사': {
        '1학기': ['1단원 문학의 아름다움', '2단원 요약하며 읽기', '3단원 언어의 특성', '4단원 공감하며 듣기'],
        '2학기': ['1단원 문학의 공감', '2단원 매체 읽기', '3단원 어휘의 분류', '4단원 설득하는 글']
      }
    },
    '중2': {
      '비상교육': {
        '1학기': ['1단원 문학의 재구성', '2단원 설명하는 글 읽기', '3단원 올바른 발음과 표기', '4단원 대화의 원리'],
        '2학기': ['1단원 풍자와 해학', '2단원 추론하며 읽기', '3단원 품사의 이해', '4단원 보고서 쓰기']
      },
      '천재교육(노)': {
        '1학기': ['1단원 새로운 시선으로 보기', '2단원 설명 방법 파악', '3단원 정확한 발음과 표기', '4단원 소통과 공감'],
        '2학기': ['1단원 웃음과 풍자', '2단원 논증과 추론', '3단원 단어의 품사', '4단원 매체와 보고서']
      },
      '천재교육(박)': {
        '1학기': ['1단원 작품의 재창조', '2단원 정보 전달 글쓰기', '3단원 음운과 표기', '4단원 배려하며 말하기'],
        '2학기': ['1단원 해학의 미학', '2단원 비판적 읽기', '3단원 품사의 특성', '4단원 탐구 보고서']
      },
      '미래엔': {
        '1학기': ['1단원 다시 쓰는 문학', '2단원 설명 전략', '3단원 올바른 국어생활', '4단원 원활한 소통'],
        '2학기': ['1단원 풍자의 세계', '2단원 추론적 읽기', '3단원 품사 탐구', '4단원 매체 제작']
      },
      '동아출판': {
        '1학기': ['1단원 문학의 변용', '2단원 설명하는 글', '3단원 발음과 표기법', '4단원 대화의 전략'],
        '2학기': ['1단원 시와 소설의 풍자', '2단원 논리적 읽기', '3단원 품사의 분류', '4단원 보고와 발표']
      },
      '지학사': {
        '1학기': ['1단원 문학의 해석', '2단원 설명과 이해', '3단원 표준 발음법', '4단원 듣기·말하기'],
        '2학기': ['1단원 해학과 풍자', '2단원 추론 읽기', '3단원 품사와 어휘', '4단원 매체 글쓰기']
      },
      '창비': {
        '1학기': ['1단원 문학 다시 읽기', '2단원 알기 쉽게 설명하기', '3단원 바른 말 바른 글', '4단원 소통의 기술'],
        '2학기': ['1단원 웃음 속의 진실', '2단원 따져보며 읽기', '3단원 우리말 품사', '4단원 매체와 표현']
      },
      '교학사': {
        '1학기': ['1단원 문학의 재구성', '2단원 설명 방법', '3단원 발음과 맞춤법', '4단원 대화의 원리'],
        '2학기': ['1단원 풍자와 해학', '2단원 추론적 읽기', '3단원 품사의 이해', '4단원 보고서 작성']
      }
    },
    '중3': {
      '비상교육': {
        '1학기': ['1단원 문학의 가치', '2단원 주장과 근거 평가', '3단원 음운 체계와 변동', '4단원 토론과 설득'],
        '2학기': ['1단원 고전 문학의 멋', '2단원 통합적 읽기', '3단원 문장의 짜임', '4단원 성찰하는 글쓰기']
      },
      '천재교육(노)': {
        '1학기': ['1단원 문학과 시대', '2단원 타당성 평가하며 읽기', '3단원 국어의 음운', '4단원 논리적 토론'],
        '2학기': ['1단원 고전의 지혜', '2단원 문제 해결적 읽기', '3단원 문장 구조와 표현', '4단원 발표와 성찰']
      },
      '천재교육(박)': {
        '1학기': ['1단원 문학 작품의 해석', '2단원 비판적 읽기와 쓰기', '3단원 음운 변동 원리', '4단원 설득과 토론'],
        '2학기': ['1단원 옛글의 향기', '2단원 통합적 사고', '3단원 문장의 확장', '4단원 삶을 담은 글']
      },
      '미래엔': {
        '1학기': ['1단원 시대를 읽는 문학', '2단원 논증 평가', '3단원 음운 체계', '4단원 합리적 토론'],
        '2학기': ['1단원 고전과 오늘', '2단원 창의적 읽기', '3단원 문장의 짜임새', '4단원 성찰과 소통']
      },
      '동아출판': {
        '1학기': ['1단원 문학의 의미', '2단원 근거의 타당성', '3단원 음운과 변동', '4단원 토론의 절차'],
        '2학기': ['1단원 고전 문학 감상', '2단원 통합적 독서', '3단원 문장 성분과 짜임', '4단원 성찰적 글쓰기']
      },
      '지학사': {
        '1학기': ['1단원 문학과 사회', '2단원 설득과 평가', '3단원 국어의 음운론', '4단원 토론 전략'],
        '2학기': ['1단원 고전의 재발견', '2단원 독서와 문제 해결', '3단원 문법과 문장', '4단원 발표와 글쓰기']
      },
      '창비': {
        '1학기': ['1단원 문학으로 세상 보기', '2단원 주장 따져 읽기', '3단원 말소리의 원리', '4단원 함께 하는 토론'],
        '2학기': ['1단원 고전 문학의 즐거움', '2단원 깊이 있는 읽기', '3단원 문장의 구조', '4단원 나를 돌아보는 글']
      },
      '교학사': {
        '1학기': ['1단원 문학의 가치', '2단원 주장과 근거', '3단원 음운 체계', '4단원 토론하기'],
        '2학기': ['1단원 고전 문학', '2단원 통합적 읽기', '3단원 문장의 짜임', '4단원 성찰과 발표']
      }
    },
    // 고1: 공통국어1 / 공통국어2
    '고1': {
      '비상교육(박)': {
        '공통국어1': ['1단원 문학의 빛을 따라', '2단원 생각의 힘을 기르는 읽기', '3단원 우리말의 체계와 규범', '4단원 소통과 공감의 화법·작문'],
        '공통국어2': ['1단원 한국 문학의 흐름', '2단원 비판적 읽기와 논증', '3단원 국어의 역사와 문법 요소', '4단원 매체 문화와 글쓰기']
      },
      '비상교육(강)': {
        '공통국어1': ['1단원 소통으로 커지는 세상', '2단원 문학이 그린 네 가지 색깔', '3단원 일상을 보는 예리한 눈', '4단원 빛나는 언어생활'],
        '공통국어2': ['1단원 시야를 넓히는 말과 글', '2단원 우리 삶을 비추는 한국 문학', '3단원 함께 쓰는 보고서', '4단원 변화하는 국어와 매체']
      },
      '천재교육(박)': {
        '공통국어1': ['1단원 문학의 수용과 창작', '2단원 독서의 방법과 성찰', '3단원 음운 변동과 맞춤법', '4단원 화법과 작문의 원리'],
        '공통국어2': ['1단원 갈래별 한국 문학', '2단원 창의적·비판적 읽기', '3단원 문법 요소와 국어사', '4단원 매체 소통의 실제']
      },
      '천재교육(이)': {
        '공통국어1': ['1단원 문학으로 만나는 세계', '2단원 논리적 읽기와 쓰기', '3단원 국어의 음운과 표기', '4단원 대화와 설득'],
        '공통국어2': ['1단원 한국 문학의 전통', '2단원 통합적 독서와 토론', '3단원 문장 표현과 중세 국어', '4단원 매체와 언어문화']
      },
      '미래엔': {
        '공통국어1': ['1단원 문학의 이해와 감상', '2단원 주체적 읽기', '3단원 정확한 발음과 표기', '4단원 맥락을 고려한 소통'],
        '공통국어2': ['1단원 한국 문학의 변천', '2단원 타당한 근거와 논증', '3단원 문법 요소의 활용', '4단원 매체 자료의 비판적 수용']
      },
      '신사고': {
        '공통국어1': ['1단원 문학의 아름다움', '2단원 깊이 있는 독서', '3단원 음운과 한글 맞춤법', '4단원 공감적 화법과 작문'],
        '공통국어2': ['1단원 한국 문학의 맥', '2단원 문제 해결적 읽기와 쓰기', '3단원 국어 문법과 역사', '4단원 매체와 현대 사회']
      },
      '창비': {
        '공통국어1': ['1단원 삶과 문학의 대화', '2단원 세상과 만나는 읽기', '3단원 말과 글의 규칙', '4단원 함께 나누는 말과 글'],
        '공통국어2': ['1단원 한국 문학의 숲', '2단원 비판적으로 읽고 쓰기', '3단원 우리말의 문법과 역사', '4단원 매체 시대의 소통']
      },
      '해냄에듀': {
        '공통국어1': ['1단원 문학의 울림', '2단원 능동적 읽기와 쓰기', '3단원 국어 규범의 이해', '4단원 설득과 소통'],
        '공통국어2': ['1단원 한국 문학의 전개', '2단원 논증적 글쓰기', '3단원 문법 요소와 국어의 변천', '4단원 매체와 표현']
      },
      '지학사': {
        '공통국어1': ['1단원 문학의 본질', '2단원 읽기의 전략', '3단원 음운과 표기법', '4단원 화법과 작문'],
        '공통국어2': ['1단원 한국 문학의 흐름', '2단원 비판적 독서', '3단원 문법과 국어사', '4단원 매체 소통']
      },
      '동아출판': {
        '공통국어1': ['1단원 문학의 표현과 감상', '2단원 독서의 원리', '3단원 음운 변동과 규범', '4단원 소통의 화법·작문'],
        '공통국어2': ['1단원 한국 문학의 갈래', '2단원 논리적 읽기와 쓰기', '3단원 문법 요소와 국어사', '4단원 매체 제작과 비평']
      },
      '금성출판사': {
        '공통국어1': ['1단원 문학과 삶', '2단원 생각 키우는 읽기', '3단원 바른 국어 생활', '4단원 공감과 설득'],
        '공통국어2': ['1단원 한국 문학의 이해', '2단원 통합적 읽기와 쓰기', '3단원 국어의 변천과 문법', '4단원 매체 문화']
      }
    },
    // 고2: 문학 / 독서와 작문 / 화법과 언어 (서브과목 -> 출판사 -> 단원)
    '고2': {
      '문학': {
        '비상교육': ['1단원 문학의 본질과 기능', '2단원 서정·서사·극·교술 갈래', '3단원 한국 문학의 전개', '4단원 문학과 삶·세계'],
        '천재교육': ['1단원 문학의 수용과 생산', '2단원 문학의 갈래별 탐구', '3단원 한국 문학의 역사와 성격', '4단원 문학과 현대 사회'],
        '미래엔': ['1단원 문학의 가치와 즐거움', '2단원 갈래에 따른 문학 감상', '3단원 한국 문학의 흐름과 비평', '4단원 문학으로 여는 세상'],
        '신사고': ['1단원 문학의 이해', '2단원 서정·서사 문학의 감상', '3단원 극·교술 및 한국 문학사', '4단원 문학의 창조적 수용'],
        '창비': ['1단원 문학이란 무엇인가', '2단원 네 갈래 문학의 깊이', '3단원 한국 문학의 어제와 오늘', '4단원 문학과 공동체'],
        '해냄에듀': ['1단원 문학의 본질', '2단원 갈래별 작품 감상', '3단원 한국 문학의 전통과 계승', '4단원 문학의 주체적 수용'],
        '지학사': ['1단원 문학과 인간', '2단원 문학 갈래의 이해', '3단원 한국 문학의 전개', '4단원 문학과 매체'],
        '동아출판': ['1단원 문학의 기능', '2단원 갈래별 감상과 비평', '3단원 한국 문학의 변천', '4단원 문학의 생활화']
      },
      '독서와 작문': {
        '비상교육': ['1단원 독서와 작문의 본질', '2단원 사실적·추론적·비판적 독서', '3단원 정보 전달·설득·성찰 작문', '4단원 주제 통합적 독서와 작문'],
        '천재교육': ['1단원 읽고 쓰는 삶의 힘', '2단원 분야별 글 읽기와 이해', '3단원 목적에 따른 글쓰기', '4단원 융합 독서와 작문'],
        '미래엔': ['1단원 독서와 작문의 기초', '2단원 깊이 있는 독해 전략', '3단원 논리적이고 창의적인 쓰기', '4단원 매체 시대의 독서와 작문'],
        '신사고': ['1단원 독서와 작문의 원리', '2단원 인문·사회·과학·예술 독서', '3단원 작문의 과정과 윤리', '4단원 통합적 읽기와 쓰기'],
        '창비': ['1단원 읽기와 쓰기의 만남', '2단원 비판적 독해와 성찰', '3단원 설득과 공감의 글쓰기', '4단원 세상과 소통하는 독서·작문'],
        '지학사': ['1단원 독서와 작문의 이해', '2단원 영역별 독서', '3단원 유형별 작문', '4단원 독서·작문 프로젝트']
      },
      '화법과 언어': {
        '비상교육': ['1단원 화법과 언어의 본질', '2단원 음운·단어·문장·담화', '3단원 대화·토론·협상·발표', '4단원 국어의 규범과 변천'],
        '천재교육': ['1단원 말과 언어의 탐구', '2단원 국어 음운과 품사·문장', '3단원 상황과 목적에 맞는 화법', '4단원 바른 국어 생활과 국어사'],
        '미래엔': ['1단원 화법과 언어의 원리', '2단원 국어 문법의 체계', '3단원 소통과 설득의 화법', '4단원 언어문화와 국어의 역사'],
        '신사고': ['1단원 언어와 화법의 이해', '2단원 음운·형태·통사·의미', '3단원 공적 말하기와 대화', '4단원 국어 규범과 매체 언어'],
        '창비': ['1단원 말하기와 우리말', '2단원 우리말 문법의 깊이', '3단원 민주적 토론과 협상', '4단원 국어의 변화와 언어 예절'],
        '지학사': ['1단원 화법과 언어의 기초', '2단원 국어 문법 탐구', '3단원 효과적인 화법 전략', '4단원 국어 규범과 역사']
      }
    }
  },

  '영어': {
    '중1': {
      '동아출판(윤)': {
        '1학기': ['Lesson 1. Welcome to My World', 'Lesson 2. Enjoy Your Hobby', 'Lesson 3. Healthy Habits', 'Lesson 4. Nature Around Us'],
        '2학기': ['Lesson 5. Different Cultures', 'Lesson 6. Smart Future', 'Lesson 7. Inspiring Stories', 'Lesson 8. Save the Earth']
      },
      '동아출판(이)': {
        '1학기': ['Lesson 1. My New School', 'Lesson 2. Fun Daily Life', 'Lesson 3. Food & Health', 'Lesson 4. Animals & Nature'],
        '2학기': ['Lesson 5. World Festivals', 'Lesson 6. Science in Life', 'Lesson 7. Warm Hearts', 'Lesson 8. Green Planet']
      },
      '천재교육(이)': {
        '1학기': ['Lesson 1. Hello, Middle School!', 'Lesson 2. My Favorite Things', 'Lesson 3. Good Habits', 'Lesson 4. Together in Nature'],
        '2학기': ['Lesson 5. Around the Globe', 'Lesson 6. Future Technology', 'Lesson 7. Great Ideas', 'Lesson 8. Our Environment']
      },
      '천재교육(정)': {
        '1학기': ['Lesson 1. New Friends', 'Lesson 2. After School', 'Lesson 3. Stay Healthy', 'Lesson 4. Wonderful Earth'],
        '2학기': ['Lesson 5. Travel & Culture', 'Lesson 6. Digital World', 'Lesson 7. Helping Others', 'Lesson 8. Eco Life']
      },
      '미래엔': {
        '1학기': ['Lesson 1. Start Happy', 'Lesson 2. My Special Day', 'Lesson 3. Eat Well, Live Well', 'Lesson 4. Love Nature'],
        '2학기': ['Lesson 5. Global Village', 'Lesson 6. Future Life', 'Lesson 7. Kindness Matters', 'Lesson 8. Clean Earth']
      },
      '비상교육': {
        '1학기': ['Lesson 1. Express Yourself', 'Lesson 2. Happy Moments', 'Lesson 3. Body & Mind', 'Lesson 4. Green World'],
        '2학기': ['Lesson 5. Culture Trip', 'Lesson 6. Smart Tech', 'Lesson 7. Stories of Hope', 'Lesson 8. Earth First']
      },
      'YBM(박)': {
        '1학기': ['Lesson 1. New Beginnings', 'Lesson 2. Hobbies & Fun', 'Lesson 3. Healthy Living', 'Lesson 4. Nature Friends'],
        '2학기': ['Lesson 5. World Foods', 'Lesson 6. Future Science', 'Lesson 7. Dream Big', 'Lesson 8. Protect Nature']
      },
      'YBM(송)': {
        '1학기': ['Lesson 1. Meet My Class', 'Lesson 2. Weekend Plans', 'Lesson 3. Stay Fit', 'Lesson 4. Amazing Nature'],
        '2학기': ['Lesson 5. Global Friends', 'Lesson 6. Tech & Us', 'Lesson 7. Share & Care', 'Lesson 8. Go Green']
      },
      '능률(김)': {
        '1학기': ['Lesson 1. My School Life', 'Lesson 2. What I Love', 'Lesson 3. Healthy Choices', 'Lesson 4. Living with Nature'],
        '2학기': ['Lesson 5. World Cultures', 'Lesson 6. Tomorrow World', 'Lesson 7. True Courage', 'Lesson 8. Eco-Friendly']
      },
      '능률(양)': {
        '1학기': ['Lesson 1. Open Your Mind', 'Lesson 2. Daily Joy', 'Lesson 3. Health First', 'Lesson 4. Earth & Life'],
        '2학기': ['Lesson 5. Around the World', 'Lesson 6. AI & Future', 'Lesson 7. Small Steps', 'Lesson 8. Save Our Home']
      },
      '지학사': {
        '1학기': ['Lesson 1. Hello Everyone', 'Lesson 2. My Free Time', 'Lesson 3. Good Health', 'Lesson 4. Nature & Us'],
        '2학기': ['Lesson 5. Cultural Mix', 'Lesson 6. Future City', 'Lesson 7. Helpful Hands', 'Lesson 8. Green Future']
      }
    },
    '중2': {
      '동아출판(윤)': {
        '1학기': ['Lesson 1. Expressing Yourself', 'Lesson 2. Food & Culture', 'Lesson 3. Smart Living', 'Lesson 4. Understanding Differences'],
        '2학기': ['Lesson 5. Environment & Us', 'Lesson 6. World Festivals', 'Lesson 7. Creative Thinking', 'Lesson 8. Looking Ahead']
      },
      '미래엔': {
        '1학기': ['Lesson 1. My Voice', 'Lesson 2. Tasty Stories', 'Lesson 3. Digital Life', 'Lesson 4. Respect Others'],
        '2학기': ['Lesson 5. Eco Action', 'Lesson 6. Global Heritage', 'Lesson 7. Problem Solving', 'Lesson 8. Future Dreams']
      },
      '비상교육': {
        '1학기': ['Lesson 1. Connect with Others', 'Lesson 2. World Kitchen', 'Lesson 3. Tech in Daily Life', 'Lesson 4. Diverse World'],
        '2학기': ['Lesson 5. Green Earth', 'Lesson 6. Festivals & Art', 'Lesson 7. New Ideas', 'Lesson 8. Next Step']
      },
      '천재교육(이)': {
        '1학기': ['Lesson 1. Talk & Share', 'Lesson 2. Culture on a Plate', 'Lesson 3. Smart Choices', 'Lesson 4. Together We Grow'],
        '2학기': ['Lesson 5. Save Our Planet', 'Lesson 6. World Traditions', 'Lesson 7. Think Outside', 'Lesson 8. Bright Tomorrow']
      },
      'YBM(박)': {
        '1학기': ['Lesson 1. Speak Up', 'Lesson 2. Food Journey', 'Lesson 3. Living Smart', 'Lesson 4. Open Hearts'],
        '2학기': ['Lesson 5. Nature Care', 'Lesson 6. Cultural Wonders', 'Lesson 7. Creative Minds', 'Lesson 8. Future Ready']
      },
      '능률(김)': {
        '1학기': ['Lesson 1. Know Yourself', 'Lesson 2. Taste the World', 'Lesson 3. Tech & Society', 'Lesson 4. Beyond Borders'],
        '2학기': ['Lesson 5. Earth Matters', 'Lesson 6. Art & Culture', 'Lesson 7. Innovation', 'Lesson 8. Your Future']
      }
    },
    '중3': {
      '동아출판(윤)': {
        '1학기': ['Lesson 1. Communication & Empathy', 'Lesson 2. Science in Everyday Life', 'Lesson 3. Art & Imagination', 'Lesson 4. Global Citizenship'],
        '2학기': ['Lesson 5. History & Heritage', 'Lesson 6. AI & Digital Society', 'Lesson 7. Challenges & Growth', 'Lesson 8. High School Ahead']
      },
      '미래엔': {
        '1학기': ['Lesson 1. True Communication', 'Lesson 2. Wonders of Science', 'Lesson 3. Creative Arts', 'Lesson 4. World Citizens'],
        '2학기': ['Lesson 5. Lessons from History', 'Lesson 6. Digital Future', 'Lesson 7. Overcoming Limits', 'Lesson 8. New Chapter']
      },
      '비상교육': {
        '1학기': ['Lesson 1. Listen & Connect', 'Lesson 2. Everyday Science', 'Lesson 3. Power of Art', 'Lesson 4. One World'],
        '2학기': ['Lesson 5. Past & Present', 'Lesson 6. AI World', 'Lesson 7. Never Give Up', 'Lesson 8. Ready to Fly']
      },
      '천재교육(이)': {
        '1학기': ['Lesson 1. Empathy First', 'Lesson 2. Science Around Us', 'Lesson 3. Art & Life', 'Lesson 4. Global Community'],
        '2학기': ['Lesson 5. Our Heritage', 'Lesson 6. Smart Technology', 'Lesson 7. Growing Stronger', 'Lesson 8. Looking Forward']
      },
      'YBM(박)': {
        '1학기': ['Lesson 1. Meaningful Talk', 'Lesson 2. Science & Discovery', 'Lesson 3. Imagination', 'Lesson 4. Together in the World'],
        '2학기': ['Lesson 5. History Matters', 'Lesson 6. Future Tech', 'Lesson 7. Courage to Try', 'Lesson 8. Next Journey']
      },
      '능률(김)': {
        '1학기': ['Lesson 1. Bridge of Words', 'Lesson 2. Scientific Minds', 'Lesson 3. Art Inspires', 'Lesson 4. Global Responsibility'],
        '2학기': ['Lesson 5. Timeless Stories', 'Lesson 6. Living with AI', 'Lesson 7. Rise Above', 'Lesson 8. Step Into Tomorrow']
      }
    },
    // 고1: 공통영어1 / 공통영어2
    '고1': {
      '능률(김)': {
        '공통영어1': ['Lesson 1. New Beginnings', 'Lesson 2. Empathy & Cooperation', 'Lesson 3. Environment & Ecology', 'Lesson 4. Science & Innovation'],
        '공통영어2': ['Lesson 5. Culture & Diversity', 'Lesson 6. Media Literacy', 'Lesson 7. Economy & Society', 'Lesson 8. Future & Career']
      },
      '능률(양)': {
        '공통영어1': ['Lesson 1. Start Your Journey', 'Lesson 2. Better Together', 'Lesson 3. Nature & Balance', 'Lesson 4. Tech & Change'],
        '공통영어2': ['Lesson 5. Cultural Harmony', 'Lesson 6. Critical Thinking', 'Lesson 7. Smart Economy', 'Lesson 8. Design Your Future']
      },
      'YBM(박)': {
        '공통영어1': ['Lesson 1. Welcome to High School', 'Lesson 2. Power of Kindness', 'Lesson 3. Green Solutions', 'Lesson 4. Future Science'],
        '공통영어2': ['Lesson 5. Global Cultures', 'Lesson 6. Digital Citizens', 'Lesson 7. Social Value', 'Lesson 8. Dream & Career']
      },
      'YBM(한)': {
        '공통영어1': ['Lesson 1. Fresh Start', 'Lesson 2. Shared Values', 'Lesson 3. Save the Planet', 'Lesson 4. Creative Tech'],
        '공통영어2': ['Lesson 5. World Heritage', 'Lesson 6. Media & Truth', 'Lesson 7. Fair Society', 'Lesson 8. Path Ahead']
      },
      '천재교육(이)': {
        '공통영어1': ['Lesson 1. New Horizons', 'Lesson 2. Helping Hands', 'Lesson 3. Eco Living', 'Lesson 4. Innovation'],
        '공통영어2': ['Lesson 5. Diverse Voices', 'Lesson 6. Information Age', 'Lesson 7. Community', 'Lesson 8. Tomorrow']
      },
      '비상교육(홍)': {
        '공통영어1': ['Lesson 1. Step Forward', 'Lesson 2. Together We Can', 'Lesson 3. Earth & Us', 'Lesson 4. Science Wonders'],
        '공통영어2': ['Lesson 5. Culture Connect', 'Lesson 6. Smart Media', 'Lesson 7. Global Economy', 'Lesson 8. Future Goals']
      },
      '미래엔': {
        '공통영어1': ['Lesson 1. Open the Door', 'Lesson 2. Empathy Matters', 'Lesson 3. Sustainable World', 'Lesson 4. Tech Revolution'],
        '공통영어2': ['Lesson 5. Art & Culture', 'Lesson 6. Media & Society', 'Lesson 7. Economics in Life', 'Lesson 8. Career Path']
      },
      '동아출판(이)': {
        '공통영어1': ['Lesson 1. Aim High', 'Lesson 2. Cooperation', 'Lesson 3. Green Future', 'Lesson 4. Digital Innovation'],
        '공통영어2': ['Lesson 5. Global Culture', 'Lesson 6. Critical Media', 'Lesson 7. Society & Law', 'Lesson 8. Your Calling']
      },
      '지학사': {
        '공통영어1': ['Lesson 1. New Chapter', 'Lesson 2. Care & Share', 'Lesson 3. Nature Care', 'Lesson 4. Science & Life'],
        '공통영어2': ['Lesson 5. Cultural Bridge', 'Lesson 6. News & Media', 'Lesson 7. Shared Economy', 'Lesson 8. Future Plan']
      },
      '금성출판사': {
        '공통영어1': ['Lesson 1. Begin Again', 'Lesson 2. Warm Community', 'Lesson 3. Ecology', 'Lesson 4. Smart World'],
        '공통영어2': ['Lesson 5. World Arts', 'Lesson 6. Digital Literacy', 'Lesson 7. Social Issues', 'Lesson 8. Career Vision']
      }
    },
    // 고2: 영어1 / 영어2 / 독해와 작문
    '고2': {
      '영어1': {
        '능률(김)': ['Lesson 1. The Power of Attitude', 'Lesson 2. Embracing Diversity', 'Lesson 3. Protecting Nature', 'Lesson 4. History & Heritage'],
        '비상교육': ['Lesson 1. A New Perspective', 'Lesson 2. Culture & Society', 'Lesson 3. Science & Ethics', 'Lesson 4. Global Issues'],
        '미래엔': ['Lesson 1. Beyond Limits', 'Lesson 2. Living Together', 'Lesson 3. Eco Innovation', 'Lesson 4. Art & Humanities'],
        'YBM(박)': ['Lesson 1. Growth Mindset', 'Lesson 2. Cultural Tapestry', 'Lesson 3. Sustainable Earth', 'Lesson 4. Future Tech'],
        '천재교육(이)': ['Lesson 1. Think Deeply', 'Lesson 2. Human Connection', 'Lesson 3. Environment', 'Lesson 4. Ideas That Changed Us'],
        '동아출판': ['Lesson 1. Path to Success', 'Lesson 2. Global Citizens', 'Lesson 3. Nature & Science', 'Lesson 4. Culture & Art']
      },
      '영어2': {
        '능률(김)': ['Lesson 1. Literature & Life', 'Lesson 2. Economy & Choice', 'Lesson 3. Psychology & Mind', 'Lesson 4. AI & Humanity'],
        '비상교육': ['Lesson 1. Critical Reading', 'Lesson 2. Society & Justice', 'Lesson 3. Technology & Future', 'Lesson 4. Global Cooperation'],
        '미래엔': ['Lesson 1. Deep Insights', 'Lesson 2. Behavioral Economics', 'Lesson 3. Science Frontiers', 'Lesson 4. World Literature'],
        'YBM(박)': ['Lesson 1. Understanding Minds', 'Lesson 2. Global Economy', 'Lesson 3. Digital Era', 'Lesson 4. Cultural Heritage'],
        '천재교육(이)': ['Lesson 1. Humanities & Art', 'Lesson 2. Social Issues', 'Lesson 3. Future Innovation', 'Lesson 4. One World'],
        '동아출판': ['Lesson 1. Reading the World', 'Lesson 2. Ethics & Law', 'Lesson 3. Science & Society', 'Lesson 4. Tomorrow']
      },
      '독해와 작문': {
        '능률(김)': ['Lesson 1. Academic Reading Skills', 'Lesson 2. Argumentative Writing', 'Lesson 3. Humanities & Social Texts', 'Lesson 4. Science & Essay Writing'],
        '비상교육': ['Lesson 1. Logical Reading', 'Lesson 2. Paragraph & Essay Structure', 'Lesson 3. Critical Analysis', 'Lesson 4. Persuasive Writing'],
        '미래엔': ['Lesson 1. Discourse Analysis', 'Lesson 2. Summary & Paraphrasing', 'Lesson 3. Research & Report Writing', 'Lesson 4. Creative Composition'],
        'YBM(박)': ['Lesson 1. Reading Strategies', 'Lesson 2. Structured Writing', 'Lesson 3. Topic-Based Reading', 'Lesson 4. Opinion Essays'],
        '천재교육': ['Lesson 1. Deep Comprehension', 'Lesson 2. Writing with Evidence', 'Lesson 3. Global Topics', 'Lesson 4. Practical Writing']
      }
    }
  }
};
