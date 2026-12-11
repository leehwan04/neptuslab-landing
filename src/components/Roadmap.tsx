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
    let tl: gsap.core.Timeline | null = null
    const ctx = gsap.context(() => {
      try {
        // ref section_expansion: 화면 진입 시 is_active 로 한 번 재생되는 시간 기반 연출(스크롤 스크럽 아님).
        // 값은 ref의 transition delay/duration(초)을 그대로 쓰고 --graph_time_scale(.4)을 timeScale(2.5)로 적용합니다.
        // Reduced Motion에서도 재생합니다. 기본 CSS는 완성 상태이며, 아래에서 진입 전일 때만 초기 상태로 되돌립니다.
        const E = 'power3.out' // ≈ cubic-bezier(.2,.7,.2,1)
        const rise = (sel: string, at: number, d = 0.9) =>
          tl!.fromTo(sel, { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: d, ease: E }, at)
        tl = gsap.timeline({ paused: true })
        tl.fromTo('.graph_frame', { opacity: 0 }, { opacity: 1, duration: 0.9, ease: 'none' }, 0)
          .fromTo('.glow_1', { '--g': 0 }, { '--g': 1, duration: 2.4, ease: E }, 0.3)
        rise('.step_01 .phase', 0.1)
        BARS.forEach((_, i) => {
          const at = 0.2 + i * 0.5 // ref --step_delay .2s / .7s
          tl!.fromTo(`.capacity_${i} .shape`, { scale: 0 }, { scale: 1, duration: 1.3, ease: E, transformOrigin: '0% 100%' }, at)
          rise(`.capacity_${i} .label`, at + 0.8)
          rise(`.year_label_${i}`, at + 0.4)
        })
        tl.fromTo('.step_02 .split', { scaleY: 0 }, { scaleY: 1, duration: 0.9, ease: E, transformOrigin: '50% 100%' }, 1.2)
          .fromTo('.glow_2', { '--g': 0 }, { '--g': 1, duration: 2.6, ease: E }, 1.4)
        rise('.step_02 .phase', 1.5)
        rise('.year_label_3', 1.5)
        tl.fromTo('.step_02 .label', { opacity: 0, y: 12, scale: 0.9 }, { opacity: 1, y: 0, scale: 1, duration: 1.4, ease: E, transformOrigin: '0% 100%' }, 1.9)
        rise('.year_label_4', 2)
        // 완성 후 PHASE 2 글로우의 느린 호흡 (ref: 4s * time scale 뒤 무한 alternate)
        tl.call(() => root.current?.classList.add('is_live'), undefined, 4)
        tl.timeScale(2.5)
        const reset = () => { tl!.pause(0); root.current?.classList.remove('is_live') }
        const st = ScrollTrigger.create({
          trigger: '.graph_visual',
          start: 'top 80%',
          onEnter: () => tl!.restart(),
          onEnterBack: () => { if (tl!.progress() === 0) tl!.restart() },
          onLeaveBack: reset
        })
        // 이미 지나온 위치(새로고침·해시 이동)에서 열리면 완성 상태로 둡니다. 그 외(아직 아래)는 초기 상태로 대기.
        if (st.progress > 0 || window.scrollY > st.start) tl.progress(1)
        else tl.pause(0)
      } catch (e) {
        tl?.progress(1)
        console.warn('[roadmap] motion disabled', e)
      }
      gsap.from('.title_box > *', {
        yPercent: 50, opacity: 0, stagger: 0.1, duration: 1, ease: 'expo.out',
        scrollTrigger: { trigger: root.current, start: 'top 80%', toggleActions: 'play none none reverse' }
      })
    }, root)
    // 안전장치: 트리거 위치 계산이 어긋나도 그래프가 보이는데 비어 있는 상태로 남지 않게 합니다.
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && tl && tl.progress() === 0 && !tl.isActive()) tl.restart()
    }, { threshold: 0.35 })
    const g = root.current?.querySelector('.graph_visual')
    if (g) io.observe(g)
    return () => { io.disconnect(); ctx.revert() }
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
