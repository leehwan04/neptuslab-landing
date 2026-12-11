import { useLayoutEffect, useRef } from 'react'
import { ROADMAP_GROWTH as STEPS } from '../data'
import { gsap, ScrollTrigger, staticMode } from '../lib/motion'

// 성장(확장) 차트: 왼쪽에서 오른쪽으로 단계마다 더 넓고 높아지는 계단형 영역이 밝은 민트 정점으로 이어집니다.
// 내용은 data.ts의 ROADMAP_GROWTH(사이트 로드맵 문구)만 사용합니다. 규모·매출 등 수치는 표기하지 않습니다.
const W = [22, 46, 72, 97] // 각 단계의 오른쪽 끝(%)
const H = [22, 41, 61, 80] // 각 단계의 높이(%)
// 추세선: 각 단계의 왼쪽 위 모서리를 잇고 마지막 단계 위의 정점(PEAK)으로 올라갑니다(라벨과 겹치지 않게).
const PEAK = { x: W[3], y: 100 - H[3] - 12 }
const TREND = [`0,${100 - H[0]}`, ...W.slice(0, 3).map((w, i) => `${w},${100 - H[i + 1]}`), `${PEAK.x},${PEAK.y}`].join(' ')

export default function Roadmap() {
  const root = useRef<HTMLElement>(null)

  useLayoutEffect(() => {
    if (staticMode()) return
    let tl: gsap.core.Timeline | null = null
    const ctx = gsap.context(() => {
      try {
        // 화면 진입 시 한 번 재생되는 시간 기반 연출(스크롤 스크럽 아님). 기본 CSS는 완성 상태입니다.
        const E = 'power3.out'
        const rise = (sel: string, at: number, d = 0.9) =>
          tl!.fromTo(sel, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: d, ease: E }, at)
        tl = gsap.timeline({ paused: true })
        tl.fromTo('.graph_frame', { opacity: 0 }, { opacity: 1, duration: 0.9, ease: 'none' }, 0)
          .fromTo('.glow_1', { '--g': 0 }, { '--g': 1, duration: 2.4, ease: E }, 0.2)
        STEPS.forEach((_, i) => {
          const at = 0.2 + i * 0.45
          tl!.fromTo(`.grow_${i} .shape`, { scaleX: 0, scaleY: 0 }, { scaleX: 1, scaleY: 1, duration: 1.3, ease: E, transformOrigin: '0% 100%' }, at)
          rise(`.grow_${i} .label`, at + 0.75)
          rise(`.grow_legend li:nth-child(${i + 1})`, at + 0.55)
        })
        tl.fromTo('.grow_line', { clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)', duration: 1.8, ease: 'power2.inOut' }, 0.7)
          .fromTo('.glow_2', { '--g': 0 }, { '--g': 1, duration: 2.4, ease: E }, 1.5)
          .fromTo('.grow_peak', { opacity: 0, scale: 0 }, { opacity: 1, scale: 1, duration: 0.8, ease: 'back.out(2)' }, 2.3)
        tl.call(() => root.current?.classList.add('is_live'), undefined, 3.4)
        tl.timeScale(2)
        const reset = () => { tl!.pause(0); root.current?.classList.remove('is_live') }
        const st = ScrollTrigger.create({
          trigger: '.graph_visual',
          start: 'top 80%',
          onEnter: () => tl!.restart(),
          onEnterBack: () => { if (tl!.progress() === 0) tl!.restart() },
          onLeaveBack: reset
        })
        // 이미 지나온 위치(새로고침·해시 이동)에서 열리면 완성 상태로 둡니다.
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
    // 안전장치: 트리거 계산이 어긋나도 그래프가 빈 상태로 남지 않게 합니다.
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
          <p className="desc">출범에서 서비스 확장, 지역 교육 협력으로 한 단계씩 넓혀 갑니다.<br />추진 계획이며 출시 일정과 협력 관계는 확정되지 않았습니다.</p>
        </div>

        <div className="expansion_graph grow_graph">
          <div className="graph_visual" aria-hidden>
            <svg className="graph_art" viewBox="0 0 1728 500" preserveAspectRatio="none" focusable="false">
              <defs>
                <radialGradient id="rm_glow_1" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(420 500) scale(900 460)">
                  <stop stopColor="#1f2c4f" stopOpacity=".8" />
                  <stop offset=".52" stopColor="#14182b" stopOpacity=".6" />
                  <stop offset=".9" stopColor="#14182b" stopOpacity="0" />
                </radialGradient>
                <radialGradient id="rm_glow_2" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(1676 60) scale(700 520)">
                  <stop stopColor="#e6fbf9" />
                  <stop offset=".14" stopColor="#83d5cf" stopOpacity=".95" />
                  <stop offset=".45" stopColor="#087f83" stopOpacity=".6" />
                  <stop offset=".85" stopColor="#087f83" stopOpacity="0" />
                </radialGradient>
              </defs>
              <rect className="graph_glow glow_1" x="-3096" y="-1762" width="7000" height="2262" fill="url(#rm_glow_1)" />
              <g className="glow_pulse">
                <rect className="graph_glow glow_2" x="-2096" y="-1762" width="6000" height="2262" fill="url(#rm_glow_2)" />
              </g>
            </svg>
            {STEPS.map((s, i) => (
              <div key={s.period} className={`grow grow_${i}`} style={{ '--w': `${W[i]}%`, '--h': `${H[i]}%`, '--x': `${i ? W[i - 1] : 0}%`, zIndex: STEPS.length - i } as React.CSSProperties}>
                <i className="shape" />
                <span className="label"><em>{String(i + 1).padStart(2, '0')}</em><b>{s.title}</b></span>
              </div>
            ))}
            <svg className="grow_line" viewBox="0 0 100 100" preserveAspectRatio="none" focusable="false">
              <polyline className="grow_trend" points={TREND} />
            </svg>
            <i className="grow_peak" style={{ left: `${PEAK.x}%`, top: `${PEAK.y}%` }} />
            <i className="graph_frame" />
          </div>
          <ol className="grow_legend">
            {STEPS.map((s, i) => (
              <li key={s.period} className={i === STEPS.length - 1 ? 'is_next' : ''} style={{ '--span': W[i] - (i ? W[i - 1] : 0) } as React.CSSProperties}>
                <span className="period">{s.period}</span>
                <strong className="title"><em>{String(i + 1).padStart(2, '0')}</em>{s.title}</strong>
                <p className="body">{s.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  )
}
