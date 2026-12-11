import { useLayoutEffect, useRef, useState } from 'react'
import { SERVICES } from '../data'
import { gsap, staticMode } from '../lib/motion'

const POS: Record<string, [number, number]> = {
  accounts: [400, 400],
  nuvio: [400, 128],
  livnori: [664, 306],
  payments: [604, 628],
  namjeongsan: [180, 586]
}

// 단계별로 그려지는 연결선: [시작, 끝, 단계]
const LINKS: [string, string, number][] = [
  ['accounts', 'nuvio', 1],
  ['accounts', 'payments', 2],
  ['payments', 'nuvio', 2],
  ['accounts', 'livnori', 3],
  ['livnori', 'payments', 3],
  ['accounts', 'namjeongsan', 4]
]

function curve(a: [number, number], b: [number, number]) {
  const mx = (a[0] + b[0]) / 2
  const my = (a[1] + b[1]) / 2
  // 중심에서 바깥으로 살짝 휘는 곡선
  const dx = mx - 400
  const dy = my - 400
  const k = 0.18
  return `M${a[0]},${a[1]} Q${mx + dx * k},${my + dy * k} ${b[0]},${b[1]}`
}

export default function Ecosystem() {
  const root = useRef<HTMLElement>(null)
  const [step, setStep] = useState(0)
  const reduced = typeof window !== 'undefined' && staticMode()

  useLayoutEffect(() => {
    if (reduced) {
      setStep(SERVICES.length - 1)
      return
    }
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: root.current,
          pin: '.eco_pin',
          start: 'top top',
          end: '+=420%',
          scrub: 0.7,
          anticipatePin: 1,
          onUpdate: (s) => setStep(Math.min(SERVICES.length - 1, Math.floor(s.progress * SERVICES.length * 0.999)))
        }
      })
      tl.fromTo('.eco_orbit', { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.8, stagger: 0.15 }, 0)
        .fromTo('.eco_map', { rotate: -18, scale: 0.86 }, { rotate: 0, scale: 1, duration: 5, transformOrigin: '50% 50%' }, 0)
        .fromTo('.eco_node[data-id="accounts"]', { scale: 0.4, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.6, transformOrigin: '50% 50%' }, 0.1)
      SERVICES.slice(1).forEach((s, i) => {
        const at = i + 1
        tl.fromTo(`.eco_node[data-id="${s.id}"]`, { scale: 0.5, opacity: 0.12 }, { scale: 1, opacity: 1, duration: 0.5, transformOrigin: '50% 50%' }, at)
      })
      LINKS.forEach(([a, b, st]) => {
        tl.fromTo(`.eco_link[data-l="${a}-${b}"]`, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.7 }, st - 0.35)
      })
      tl.to({}, { duration: 0.6 })
    }, root)
    return () => ctx.revert()
  }, [reduced])

  const s = SERVICES[step]

  return (
    <section ref={root} id="ecosystem" className="eco" aria-labelledby="eco-title">
      <div className="eco_pin">
        <div className="inner eco_grid">
          <div className="eco_text">
            <h2 id="eco-title" className="section_title" data-no="03" data-label="Ecosystem">하나의 계정 위에서<br />연결되는 서비스 생태계</h2>
            <p className="desc">NEPTUS Accounts를 중심으로 도메인, 결제, 라이브 스트리밍, 교육 서비스가 같은 인증과 청구 구조를 공유하도록 설계합니다.</p>

            <ol className="eco_steps" aria-label="생태계 서비스">
              {SERVICES.map((x, i) => (
                <li key={x.id} className={i === step ? 'on' : i < step ? 'done' : ''}>
                  <span>{String(i + 1).padStart(2, '0')}</span>{x.name}
                </li>
              ))}
            </ol>

            <div className="eco_detail" aria-live="polite">
              <div className="eco_detail_in" key={s.id} style={{ '--accent': s.accent } as React.CSSProperties}>
                <div className="eco_brand">
                  {s.logo ? (
                    <img src={s.logo} alt={s.name} height="34" />
                  ) : (
                    <span className="eco_lockup"><img src={s.symbol} alt="" height="30" width="30" /><b>NEPTUS</b> {s.wordmark}</span>
                  )}
                </div>
                <strong className="eco_role">{s.role}</strong>
                <p className="eco_body">{s.body}</p>
                <span className="eco_status"><i />{s.status}</span>
              </div>
            </div>
          </div>

          <div className="eco_visual" aria-hidden>
            <svg className="eco_map" viewBox="0 0 800 800">
              <defs>
                <radialGradient id="ecoGlow" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#087F83" stopOpacity="0.45" />
                  <stop offset="100%" stopColor="#087F83" stopOpacity="0" />
                </radialGradient>
              </defs>
              <circle cx="400" cy="400" r="330" fill="url(#ecoGlow)" opacity={0.35 + step * 0.12} />
              <circle className="eco_orbit" cx="400" cy="400" r="280" pathLength={1} />
              <circle className="eco_orbit o2" cx="400" cy="400" r="160" pathLength={1} />
              <g className="eco_grid_lines">
                {[...Array(9)].map((_, i) => (
                  <line key={i} x1={80 + i * 80} y1="40" x2={80 + i * 80} y2="760" />
                ))}
              </g>
              {LINKS.map(([a, b, st]) => {
                const d = curve(POS[a], POS[b])
                return (
                  <g key={`${a}-${b}`} className={step >= st ? 'is_live' : ''}>
                    <path className="eco_link" data-l={`${a}-${b}`} d={d} pathLength={1} />
                    <path className="eco_flow" d={d} pathLength={1} />
                  </g>
                )
              })}
              {SERVICES.map((x, i) => {
                const [cx, cy] = POS[x.id]
                const r = x.id === 'accounts' ? 70 : 50
                return (
                  <g key={x.id} className={`eco_node${i === step ? ' is_active' : ''}`} data-id={x.id} style={{ '--accent': x.accent } as React.CSSProperties}>
                    <circle className="pulse" cx={cx} cy={cy} r={r + 14} />
                    <circle className="body" cx={cx} cy={cy} r={r} />
                    <image href={x.symbol} x={cx - r * 0.42} y={cy - r * 0.42} width={r * 0.84} height={r * 0.84} />
                    <text x={cx} y={cy + r + 30} textAnchor="middle">{x.name}</text>
                  </g>
                )
              })}
            </svg>
          </div>
        </div>
      </div>
    </section>
  )
}
