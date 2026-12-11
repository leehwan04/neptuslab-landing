# NEPTUS LAB — Interactive Corporate Landing

넵터스랩 서비스 생태계를 소개하는 독립 인터랙티브 랜딩페이지입니다. 기존 공식 홈페이지(neptuslab.com)와 분리된 별도 프로젝트입니다.

## Stack
- React 18 + TypeScript + Vite 5
- GSAP 3 + ScrollTrigger (스크롤 진행도 기반 타임라인, Pin, 가로 스크롤, containerAnimation)
- Lenis (스무스 스크롤, ScrollTrigger와 동기화)
- Three.js + React Three Fiber (히어로 GLSL 포인트 웨이브, 기술 계층 등각 3D 플레이트)
- SVG 경로 애니메이션 (생태계 연결선, 로드맵 그래프)
- Pretendard Variable (dynamic subset)
- Cloudflare Pages (Git 연동 자동 배포)

## Sections
1. Hero — WebGL 물결 포인트 필드 + 대형 타이포그래피(mix-blend difference, 광택 스윕), 스크롤 연동 카메라 이동
2. Manifesto — 줄 단위 클립 마스크 스크럽 Reveal
3. Our Vision — 미션/비전 미디어 패널, 클립 오픈 + 패럴랙스
4. Values — 헤드라인 고정 + 세로→가로 스크롤 패널
5. Our Ecosystem — Pin 인포그래픽, NEPTUS Accounts 허브와 서비스 노드/연결선 단계별 드로잉
6. Technology — 5단계 Pin, 스테퍼 + 등각 3D 플레이트 + 최종 분해 스택과 콜아웃
7. Our Roadmap — 계단형 SVG 그래프 스크럽 드로잉 (공식 로드맵 기준, 수치 없음)
8. Newsroom — 공식 뉴스룸 실제 게시글
9. CTA / Footer — 네이비 배경 전환, 공식 링크·정책

## Content policy
모든 문구는 neptuslab.com 및 공식 브랜드 저장소(Brand Identity v4.2)에 공개된 내용을 기준으로 하며, 준비 중인 서비스·기술은 현재 상태를 함께 표기합니다. 매출·고객 수·투자 금액 등 미확인 수치는 사용하지 않습니다.

## Develop
```bash
npm ci
npm run dev
npm run build   # dist/
```

## Deploy
Cloudflare Pages — Build command `npm run build`, output `dist`, Node 22.
