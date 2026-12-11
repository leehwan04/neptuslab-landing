import { useLayoutEffect, useRef, useState } from 'react'
import { ROADMAP } from '../data'
import { gsap, staticMode } from '../lib/motion'

const W = 1728
const H = 500
const bars = ROADMAP.map((_, i) => ({ w: W * (0.24 + 0.19 * i), h: H * (0.26 + 0.155 * i) }))

function barPath(w: number, h: number, r = 22) {
  // 상단·우측만 그리는 계단형 막대 (좌하단 원점)
  return `M0,${H - h} H${w - r} Q${w},${H - h} ${w},${H - h + r} V${H}`
}

export default function Roadmap() {
  const root = useRef<HTMLElement>(null)
  const [cur, setCur] = useState(-1)

  useLayoutEffect(() => {
    if (staticMode()) {
      setCur(ROADMAP.length - 1)
      return
    }
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: root.current,
          pin: '.roadmap_pin',
          start: 'top top',
          end: '+=220%',
          scrub: 0.6,
          anticipatePin: 1,
          onUpdate: (s) => setCur(Math.min(ROADMAP.length - 1, Math.floor(s.progress * 1.12 * ROADMAP.length) - 1))
        }
      })
      tl.fromTo('.graph_frame', { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.8 }, 0)
      ROADMAP.forEach((_, i) => {
        const at = 0.5 + i * 0.9
        tl.fromTo(`.bar_${i} .bar_line`, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.8 }, at)
          .fromTo(`.bar_${i} .bar_fill`, { scaleX: 0, opacity: 0 }, { scaleX: 1, opacity: 1, duration: 0.8, transformOrigin: '0% 100%' }, at)
          .fromTo(`.graph_label_${i}`, { yPercent: 100, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.4 }, at + 0.35)
      })
      tl.fromTo('.graph_glow', { scale: 0.4, opacity: 0 }, { scale: 1, opacity: 1, duration: 1.6, transformOrigin: '50% 100%' }, 3.2)
      gsap.from('.title_box > *', {
        yPercent: 50, opacity: 0, stagger: 0.1, duration: 1, ease: 'expo.out',
        scrollTrigger: { trigger: root.current, start: 'top 75%', toggleActions: 'play none none reverse' }
      })
    }, root)
    return () => ctx.revert()
  }, [])

  return (
    <section ref={root} id="roadmap" className="roadmap" aria-labelledby="roadmap-title">
      <div className="roadmap_pin">
        <div className="inner">
          <div className="title_box">
            <h2 id="roadmap-title" className="section_title" data-no="05" data-label="Roadmap">작은 단위로 검증하며 단계적으로 성장합니다.</h2>
            <p className="desc">디지털 솔루션, 도메인, 통합 인증, 교육 서비스에 집중합니다.<br />추진 계획이며 출시 일정과 협력 관계는 확정되지 않았습니다.</p>
          </div>

          <div className="expansion_graph">
            <div className="graph_visual">
              <svg className="graph_art" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" aria-hidden>
                <defs>
                  <radialGradient id="glowA" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="#83D5CF" stopOpacity=".9" />
                    <stop offset="45%" stopColor="#087F83" stopOpacity=".55" />
                    <stop offset="100%" stopColor="#14182B" stopOpacity="0" />
                  </radialGradient>
                  <linearGradient id="fillA" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#087F83" stopOpacity="0" />
                    <stop offset="100%" stopColor="#087F83" stopOpacity=".22" />
                  </linearGradient>
                </defs>
                <ellipse className="graph_glow" cx={W * 0.88} cy={H} rx={W * 0.5} ry={H * 1.05} fill="url(#glowA)" />
                {bars.map((b, i) => (
                  <g key={i} className={`bar bar_${i}${i <= cur ? ' is_on' : ''}`}>
                    <rect className="bar_fill" x="0" y={H - b.h} width={b.w} height={b.h} fill="url(#fillA)" />
                    <path className="bar_line" d={barPath(b.w, b.h)} pathLength={1} vectorEffect="non-scaling-stroke" />
                  </g>
                ))}
                <rect className="graph_frame" x="1" y="1" width={W - 2} height={H - 2} rx="20" pathLength={1} vectorEffect="non-scaling-stroke" />
              </svg>
              {ROADMAP.map((r, i) => {
                const left = i === 0 ? 1.6 : (bars[i - 1].w / W) * 100 + 1.2
                const top = ((H - bars[i].h) / H) * 100 + 4.5
                return (
                  <div key={r.period} className={`graph_label graph_label_${i}${i === cur ? ' on' : ''}`} style={{ left: `${left}%`, top: `${top}%` }}>
                    <span className="phase">{r.period}</span>
                    <strong>{r.title}</strong>
                  </div>
                )
              })}
            </div>
            <ol className="graph_years">
              {ROADMAP.map((r, i) => {
                const x0 = i === 0 ? 0 : bars[i - 1].w
                const center = ((x0 + bars[i].w) / 2 / W) * 100
                return (
                  <li key={r.period} className={i === cur ? 'on' : ''} style={{ left: `${center}%` }}>{r.period}</li>
                )
              })}
            </ol>
          </div>

          <div className="roadmap_detail" aria-live="polite">
            {cur >= 0 && (
              <p key={cur}><b>{ROADMAP[cur].period} · {ROADMAP[cur].title}</b>{ROADMAP[cur].body}</p>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
