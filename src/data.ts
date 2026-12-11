// 모든 콘텐츠는 넵터스랩 공식 홈페이지(neptuslab.com)와 공식 브랜드 저장소(leehwan04/Neptus-Lab)에 공개된 내용을 기준으로 합니다.
// 확인되지 않은 수치(매출·고객 수·투자 금액)는 사용하지 않습니다.

export const SITE = 'https://www.neptuslab.com'

export const NAV = [
  { id: 'vision', label: '비전' },
  { id: 'technology', label: '기술' },
  { id: 'roadmap', label: '로드맵' },
  { id: 'newsroom', label: '뉴스룸' }
] as const

// 레퍼런스 인트로와 같은 4줄 구성 (첫 줄 강조)
export const MANIFESTO = [
  '디지털 서비스의 시작부터 운영까지, NEPTUS LAB.',
  '기술을 사용하려는 개인과 조직이 복잡한 준비 과정에 얽매이지 않고',
  '자신의 문제에 집중할 수 있도록,',
  '넵터스랩은 그 기반을 만듭니다.'
]

export const VISION_CARDS = [
  {
    key: 'mission',
    label: '미션',
    title: '기술 활용과 서비스 개발에 필요한 기반을 제공합니다.',
    body: '도메인과 인프라를 준비하는 과정의 복잡함을 줄이고, 교육 현장에서는 아이디어가 실제 구현으로 이어지도록 지원합니다.',
    image: '/visual/page-company.webp',
    href: `${SITE}/company/vision`
  },
  {
    key: 'vision',
    label: '비전',
    title: '아이디어가 운영 가능한 디지털 서비스가 되도록.',
    body: '사업 규모보다 이용자가 자신의 목적을 달성했는지, 운영 가능한 결과를 만들었는지를 판단 기준으로 삼습니다.',
    image: '/visual/namhae-office-desktop.webp',
    href: `${SITE}/company/vision`
  }
]

// 가로 패널 3장 (레퍼런스 CAPACITY / OPERATION / INDUSTRY 구성에 대응)
// '명확한 정보' 원칙은 섹션 제목에 통합했습니다.
export const VALUES_TITLE = ['실제 문제 해결, 책임 있는 운영, 검증 가능한 기술.', '준비 중인 서비스는 현재 상태를 그대로 알립니다.']

export const VALUES = [
  {
    en: 'PRACTICE',
    label: '실제 문제 해결',
    title: '홈페이지 제작부터 도메인 관리까지, 필요한 기반을 만듭니다.',
    body: '남해 지역 기업과 소상공인을 위한 홈페이지 제작·유지보수와 맞춤형 웹 솔루션을 추진합니다.',
    image: '/visual/home-services.webp'
  },
  {
    en: 'RESPONSIBILITY',
    label: '책임 있는 운영',
    title: '배움과 학교생활에 기술을 더합니다.',
    body: '학교 협의와 승인을 전제로, 학생이 문제를 발견하고 해결하는 교육 활동을 준비합니다.',
    image: '/visual/page-education.webp'
  },
  {
    en: 'VERIFICATION',
    label: '검증 가능한 기술',
    title: '계정과 서비스를 안전하게 연결합니다.',
    body: '공통 로그인과 서비스별 접근 권한, 배포 전 오류 및 서비스 연동 검증을 원칙으로 합니다.',
    image: '/visual/detail-identity.webp',
    tabs: [
      { t: '통합 인증', b: '계정·서비스 인증과 권한 분리', image: '/visual/detail-identity.webp' },
      { t: '접근 제어', b: '최소 권한과 세션 보호, 안전한 보관과 복구', image: '/visual/accounts-screen.webp' },
      { t: '배포 전 검증', b: '배포 전 오류 및 서비스 연동 검증', image: '/visual/detail-infrastructure.webp' }
    ]
  }
]

export type Service = {
  id: string
  name: string
  role: string
  body: string
  status: string
  logo?: string
  symbol: string
  wordmark?: string
  accent: string
  href: string
}

// 생태계 순서: 허브(Accounts) → 연결되는 서비스
export const SERVICES: Service[] = [
  {
    id: 'accounts',
    name: 'NEPTUS Accounts',
    role: '통합 계정 및 인증',
    body: '하나의 계정으로 공통 로그인과 서비스별 접근 권한을 함께 다룹니다. 모든 서비스가 이 계정 위에서 연결됩니다.',
    status: '개발·검증 중 · 공개 가입 전',
    symbol: '/brand/neptus-lab_symbol_reverse.svg',
    wordmark: 'Accounts',
    accent: '#83D5CF',
    href: `${SITE}/technology/identity`
  },
  {
    id: 'nuvio',
    name: 'NUVIO',
    role: '도메인 및 DNS 관리',
    body: '도메인 검색과 등록, 갱신·이전, DNS 관리의 복잡함을 줄이는 도메인 브랜드입니다.',
    status: '개발·검증 단계 · 실제 등록·결제 미제공',
    logo: '/brand/nuvio_horizontal_reverse.svg',
    symbol: '/brand/nuvio_symbol_reverse.svg',
    accent: '#83D5CF',
    href: `${SITE}/services/nuvio`
  },
  {
    id: 'payments',
    name: 'NEPTUS Payments',
    role: '통합 결제 인프라',
    body: '통합 계정을 통한 청구서 조회, 결제수단 안내, 크레딧 관리를 지원합니다. 카드번호와 CVC는 직접 저장하지 않습니다.',
    status: '테스트 환경 · 상용 결제 미개시',
    symbol: '/brand/neptus-lab_symbol_reverse.svg',
    wordmark: 'Payments',
    accent: '#C9D1DE',
    href: `${SITE}/privacy-policies`
  },
  {
    id: 'livnori',
    name: 'LIVNORI',
    role: '라이브 스트리밍 플랫폼',
    body: '리브노리는 넵터스랩의 통합 라이브 스트리밍 플랫폼 브랜드입니다. 계정과 결제 인프라를 함께 사용하도록 설계합니다.',
    status: '브랜드 공개 · 서비스 준비 중',
    logo: '/brand/livnori_horizontal_reverse.svg',
    symbol: '/brand/livnori_symbol_reverse.svg',
    accent: '#FF642F',
    href: `${SITE}/company/brand`
  },
  {
    id: 'namjeongsan',
    name: '프로젝트 남정산',
    role: '교육 디지털 서비스',
    body: '학교생활에 필요한 웹서비스와 학생 주도 교육 활동을 준비합니다. 학교 서비스는 개인정보 보호 중심으로 접근을 제어합니다.',
    status: '재추진 준비 · 학교 협의 후 진행',
    logo: '/brand/project-namjeongsan_horizontal_reverse.svg',
    symbol: '/brand/project-namjeongsan_symbol_reverse.svg',
    accent: '#C9D1DE',
    href: `${SITE}/education`
  }
]

export const TECH_LAYERS = [
  {
    no: 1,
    key: 'EDGE',
    title: '글로벌 엣지 네트워크',
    en: 'Global Edge Delivery',
    points: ['Cloudflare 글로벌 엣지 위에서 홈페이지와 서비스 페이지를 배포·운영', '자체 네트워크가 아닌 검증된 엣지 인프라를 활용']
  },
  {
    no: 2,
    key: 'IDENTITY',
    title: '통합 인증 및 보안',
    en: 'Unified Identity & Security',
    points: ['NEPTUS Accounts: 공통 로그인과 서비스별 권한 분리', '최소 권한, 세션 보호, 안전한 보관과 복구 원칙']
  },
  {
    no: 3,
    key: 'API',
    title: '서비스 간 API 연동',
    en: 'Inter-service Integration',
    points: ['Accounts · Payments · NUVIO 간 인증과 청구 연동 설계', '등록기관 및 DNS 연동 검증']
  },
  {
    no: 4,
    key: 'CLOUD NATIVE',
    title: '클라우드 네이티브 아키텍처',
    en: 'Cloud-native Architecture',
    points: ['서버리스·엣지 런타임 기반의 웹 서비스 운영', '신규 클라우드 상품 개발은 보류']
  },
  {
    no: 5,
    key: 'AI',
    title: 'AI 기반 디지털 서비스',
    en: 'AI-assisted Digital Services',
    points: ['서비스 개발과 운영 과정의 AI 활용 방안 검토', '출시된 AI 서비스는 아직 없습니다']
  }
]

// 성장 로드맵(홈 #roadmap): 출범 → 서비스 확장 → 지역 교육 협력 → 더 넓은 디지털 기반.
// 문구는 사이트의 2027년 사업 방향·실행 로드맵(/updates#roadmap)과 비전 문구만 사용합니다. 수치·협력사·확정 일정은 표기하지 않습니다.
export const ROADMAP_GROWTH = [
  { period: '2026.12', title: '넵터스랩 출범', body: '남해 지역 수요 파악, 도메인·통합 인증 및 교육 서비스 우선 추진' },
  { period: '2027 상반기', title: '서비스 확장', body: '도메인 등록·관리(NUVIO)와 통합 인증(NEPTUS Accounts) SSO 검증' },
  { period: '2027 하반기', title: '지역 교육 협력', body: '학교 승인 시 남해 교육 파일럿, 지역 이용자 피드백과 교육 활동 평가' },
  { period: 'NEXT', title: '더 넓은 디지털 기반', body: '개인과 소규모 조직이 아이디어를 디지털 서비스로 구현할 수 있도록 기반을 넓혀 갑니다.' }
]

export const NEWS = [
  {
    title: '넵터스랩 이지환 대표, 일상의 불편에서 기술의 새로운 가능성을 찾다',
    date: '2026.11.26',
    type: '보도자료',
    tags: ['넵터스랩'],
    image: '/visual/news-ceo.jpg',
    href: `${SITE}/updates/news/news-20261126-8a3a24d83d4941628610be951a369bc8`
  },
  {
    title: '넵터스랩, 12월 초 공식 출범 예정… 기술 기반의 새로운 가능성 연다',
    date: '2026.11.26',
    type: '사업 소식',
    tags: ['넵터스랩'],
    image: '/visual/news-default.svg',
    href: `${SITE}/updates/news/news-20261126-2a6c549e21b3492a98395eab25d39c29`
  },
  {
    title: '넵터스랩, 도메인 브랜드 ‘누비오’ 운영 방향 소개',
    date: '2026.11.26',
    type: '사업 소식',
    tags: ['누비오', '도메인'],
    image: '/visual/news-default.svg',
    href: `${SITE}/updates/news/neptus-cloud-development-direction`
  }
]

export const FAMILY_SITES: [string, string, string][] = [
  ['넵터스랩', '공식 홈페이지', 'https://www.neptuslab.com'],
  ['NUVIO', '도메인·DNS', 'https://nuvio.kr'],
  ['NEPTUS Accounts', '통합 계정', 'https://accounts.neptuslab.com'],
  ['NEPTUS Payments', '결제 관리', 'https://payments.neptuslab.com'],
  ['LIVNORI', '라이브 스트리밍', 'https://www.neptuslab.com/services'],
  ['프로젝트 남정산', '교육', 'https://www.neptuslab.com/education']
]

export const FOOTER_LINKS = [
  { title: '회사', items: [['회사소개', '/company'], ['미션과 비전', '/company/vision'], ['뉴스룸', '/updates'], ['채용', '/careers']] },
  { title: '사업', items: [['디지털 솔루션', '/services/digital-solutions'], ['누비오', '/services/nuvio'], ['통합 인증', '/technology/identity'], ['프로젝트 남정산', '/education']] },
  { title: '자료', items: [['포트폴리오', '/portfolio'], ['브랜드 가이드', '/company/brand'], ['지속가능성', '/sustainability']] },
  { title: '지원', items: [['협력 및 문의', '/contact'], ['제작 견적 요청', '/contact?inquiry=website_quote#overview'], ['제휴 및 협력', '/contact/partnership']] }
] as const

// 사업자 정보 (사업자등록증 기준 공개 항목)
export const BUSINESS_INFO: [string, string][] = [
  ['상호', '넵터스랩 (NEPTUS LAB)'],
  ['대표', '이지환'],
  ['사업자등록번호', '132-30-02113'],
  ['주소', '경상남도 남해군 남해읍 화전로78번가길 25-10, 창생센터 2호']
]

export const POLICIES = [
  ['개인정보 처리방침', '/privacy-policies/website-privacy'],
  ['홈페이지 이용약관', '/privacy-policies/website-terms'],
  ['전체 정책 보기', '/privacy-policies']
] as const
