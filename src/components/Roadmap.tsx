import { useLayoutEffect, useRef } from 'react'
import { ROADMAP } from '../data'
import { gsap, ScrollTrigger, staticMode } from '../lib/motion'

// 레퍼런스 section_expansion 구조: PHASE 1의 계단형 막대 + PHASE 2의 대형 라벨, 컨테이너 아래 연도 축.
// 내용은 data.ts의 로드맵(추진 계획)만 사용합니다. 수치(규모·매출 등)는 표기하지 않습니다.
const PHASE1 = ROADMAP.slice(0, 3) // 2026.12 사업 집중 · 2027 Q1 지역 협력 · 2027 Q2 서비스 검증
const PHASE2 = ROADMAP.slice(3) // 2027 Q3 개선 · 2027 Q4 성과 검토
const BARS = [
  { w: 22, h: 20 },
  { w: 38, h: 36 },
  { w: 53, h: 52 }
]
const SPLIT = 67.16
const YEARS = [...BARS.map((b) => b.w), SPLIT, 85.3]

export default function Roadmap() {
  const root = useRef<HTMLElement>(null)

  useLayoutEffect(() => {
    if (staticMode()) return
    const ctx = gsap.context(() => {
      // 핀 없이, 그래프가 화면에 들어오는 동안 스크롤에 맞춰 순서대로 그려집니다.
      // 글로우는 SVG 변환 대신 CSS 변수(--g)로 스케일·투명도를 제어합니다 (transform-box: view-box).
      // (기본 CSS 상태가 완성 상태이므로 트리거 밖에서도 빈 그래프가 되지 않습니다)
      const tl = gsap.timeline({
        defaults: { ease: 'power2.out' },
        scrollTrigger: { trigger: '.graph_visual', start: 'top 92%', end: 'bottom 55%', scrub: 0.6 }
      })
      tl.fromTo('.graph_frame', { opacity: 0 }, { opacity: 1, duration: 0.4 }, 0)
        .fromTo('.glow_1', { '--g': 0 }, { '--g': 1, duration: 1.6 }, 0.1)
        .fromTo('.step_01 .phase', { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.5 }, 0.1)
      BARS.forEach((_, i) => {
        const at = 0.25 + i * 0.45
        tl.fromTo(`.capacity_${i} .shape`, { scale: 0 }, { scale: 1, duration: 0.8, transformOrigin: '0% 100%' }, at)
          .fromTo(`.capacity_${i} .label`, { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.5 }, at + 0.5)
          .fromTo(`.year_label_${i}`, { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.4 }, at + 0.4)
      })
      tl.fromTo('.step_02 .split', { scaleY: 0 }, { scaleY: 1, duration: 0.6, transformOrigin: '50% 100%' }, 1.3)
        .fromTo('.step_02 .phase', { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.5 }, 1.5)
        .fromTo('.glow_2', { '--g': 0 }, { '--g': 1, duration: 1.6 }, 1.4)
        .fromTo('.step_02 .label', { opacity: 0, y: 12, scale: 0.9 }, { opacity: 1, y: 0, scale: 1, duration: 0.9, transformOrigin: '0% 100%' }, 1.8)
        .fromTo('.year_label_3', { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.4 }, 1.6)
        .fromTo('.year_label_4', { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.4 }, 2.1)
      // 완성 후 PHASE 2 글로우의 느린 호흡(무한 루프 → Reduced Motion에서는 CSS로 정지)
      ScrollTrigger.create({ trigger: '.graph_visual', start: 'bottom 60%', end: 'bottom top', toggleClass: { targets: root.current, className: 'is_live' } })
      gsap.from('.title_box > *', {
        yPercent: 50, opacity: 0, stagger: 0.1, duration: 1, ease: 'expo.out',
        scrollTrigger: { trigger: root.current, start: 'top 80%', toggleActions: 'play none none reverse' }
      })
    }, root)
    return () => ctx.revert()
  }, [])

  return (
    <section ref={root} id="roadmap" className="roadmap section_expansion section" aria-labelledby="roadmap-title">
      <div className="inner">
        <div className="title_box">
          <h2 id="roadmap-title" className="section_title">작은 단위로 검증하며 단계적으로 성장합니다.</h2>
          <p className="desc">디지털 솔루션, 도메인, 통합 인증, 교육 서비스에 집중합니다.<br />추진 계획이며 출시 일정과 협력 관계는 확정되지 않았습니다.</p>
        </div>

        <div className="expansion_graph">
          <div className="graph_visual">
            <svg className="graph_art" viewBox="0 0 1728 500" preserveAspectRatio="none" aria-hidden focusable="false">
              <defs>
                <radialGradient id="rm_glow_1" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(483.8 500) scale(950.4 500)">
                  <stop stopColor="#1f2c4f" stopOpacity=".8" />
                  <stop offset=".52" stopColor="#14182b" stopOpacity=".65" />
                  <stop offset=".9" stopColor="#14182b" stopOpacity="0" />
                </radialGradient>
                <radialGradient id="rm_glow_2" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(1520.6 500) scale(777.6 550)">
                  <stop stopColor="#e6fbf9" />
                  <stop offset=".16" stopColor="#83d5cf" />
                  <stop offset=".46" stopColor="#087f83" stopOpacity=".7" />
                  <stop offset=".8" stopColor="#087f83" stopOpacity="0" />
                </radialGradient>
              </defs>
              <rect className="graph_glow glow_1" x="-3096" y="-1762" width="7000" height="2262" fill="url(#rm_glow_1)" />
              <g className="glow_pulse">
                <rect className="graph_glow glow_2" x="-2096" y="-1762" width="6000" height="2262" fill="url(#rm_glow_2)" />
              </g>
            </svg>
            <div className="graph_step step_01">
              <div className="phase">PHASE 1<span className="phase_sub"> · 집중과 검증</span></div>
              {PHASE1.map((r, i) => (
                <div key={r.period} className={`capacity capacity_${i}`} style={{ width: `${BARS[i].w}%`, height: `${BARS[i].h}%`, zIndex: BARS.length - i } as React.CSSProperties}>
                  <i className="shape" />
                  <span className="label">{r.title}</span>
                </div>
              ))}
            </div>
            <div className="graph_step step_02" style={{ left: `${SPLIT}%` }}>
              <i className="split" />
              <div className="phase">PHASE 2<span className="phase_sub"> · {PHASE2.map((r) => r.title).join(' → ')}</span></div>
              <span className="label">{PHASE2[PHASE2.length - 1].title}</span>
            </div>
            <i className="graph_frame" />
          </div>
          <ul className="graph_years">
            {ROADMAP.map((r, i) => (
              <li key={r.period} className={`year_label year_label_${i}${i === ROADMAP.length - 1 ? ' highlight' : ''}`} style={{ left: `${YEARS[i]}%` }}>
                {r.period}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}
