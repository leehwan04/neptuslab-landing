import { lazy, Suspense, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { TECH_LAYERS } from '../data'
import { gsap, staticMode } from '../lib/motion'
import { hasWebGL, SceneBoundary } from '../lib/webgl'

const TechScene = lazy(() => import('./TechScene'))

export default function Technology() {
  const root = useRef<HTMLElement>(null)
  const progress = useRef(0)
  const callouts = useRef<HTMLUListElement>(null)
  const [step, setStep] = useState(0)
  const [final, setFinal] = useState(false)
  const [active, setActive] = useState(false)
  const [webgl, setWebgl] = useState(true)

  useEffect(() => {
    setWebgl(hasWebGL())
    const io = new IntersectionObserver(([e]) => setActive(e.isIntersecting), { rootMargin: '200px' })
    io.observe(root.current!)
    return () => io.disconnect()
  }, [])

  useLayoutEffect(() => {
    if (staticMode()) {
      progress.current = 1
      setFinal(true)
      setStep(4)
      return
    }
    const ctx = gsap.context(() => {
      gsap.timeline({
        scrollTrigger: {
          trigger: root.current,
          pin: '.stack_pin',
          start: 'top top',
          end: '+=600%',
          scrub: 0.6,
          anticipatePin: 1,
          onUpdate: (s) => {
            progress.current = s.progress
            setStep(Math.min(4, Math.floor(Math.min(s.progress / 0.8, 0.999) * 5)))
            setFinal(s.progress > 0.84)
          }
        }
      })
      gsap.from('.stack_head > *', {
        yPercent: 60,
        opacity: 0,
        stagger: 0.1,
        duration: 1.1,
        ease: 'expo.out',
        scrollTrigger: { trigger: root.current, start: 'top 70%', toggleActions: 'play none none reverse' }
      })
    }, root)
    return () => ctx.revert()
  }, [])

  const layer = TECH_LAYERS[step]

  return (
    <section ref={root} id="technology" className="stack" aria-labelledby="tech-title">
      <div className={`stack_pin${final ? ' is_final' : ''}`}>
        <div className="inner stack_inner">
          <div className="stack_head title_box">
            <h2 id="tech-title" className="section_title">넵터스랩의 서비스는 다섯 개의 기술 계층 위에서 만들어집니다.</h2>
            <p className="desc">각 계층의 현재 상태를 그대로 표기합니다. 준비 중인 기술은 구현 완료로 소개하지 않습니다.</p>
          </div>

          <div className="stack_body">
            <ol className="stack_steps" aria-label="기술 계층">
              {[...TECH_LAYERS].reverse().map((l) => {
                const i = l.no - 1
                return (
                  <li key={l.key} className={i === step ? 'on' : i < step ? 'done' : ''}>
                    {l.no} · {l.key}
                  </li>
                )
              })}
            </ol>

            <div className="stack_visual">
              {webgl ? (
                <SceneBoundary fallback={<StackFallback step={step} final={final} />}>
                  <Suspense fallback={null}>
                    <TechScene progress={progress} active={active} callouts={callouts} />
                  </Suspense>
                </SceneBoundary>
              ) : (
                <StackFallback step={step} final={final} />
              )}
              <ul ref={callouts} className="stack_callouts" aria-hidden={!final}>
                {[...TECH_LAYERS].reverse().map((l, i) => (
                  <li key={l.key} data-i={l.no - 1} className={i % 2 ? 'right' : 'left'} style={{ '--i': i, '--y': `${16 + i * 17}%` } as React.CSSProperties}>
                    <span className="stack_label">{l.no} · {l.key}<em>{l.status}</em></span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="stack_info" aria-live="polite">
              <dl className="detail_box" key={layer.key}>
                <dt>{layer.key}</dt>
                <dd>
                  <strong className="detail_title">{layer.en}</strong>
                  <p className="info_text">{layer.title}</p>
                  <ul className="detail_list">
                    {layer.points.map((p) => <li key={p}>{p}</li>)}
                  </ul>
                  <span className="stack_status">현재 상태 · {layer.status}</span>
                </dd>
              </dl>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

// WebGL을 사용할 수 없는 환경을 위한 CSS 등각 스택
function StackFallback({ step, final }: { step: number; final: boolean }) {
  return (
    <div className={`stack_fallback${final ? ' is_final' : ''}`} aria-hidden>
      {TECH_LAYERS.map((l, i) => (
        <span key={l.key} className={i === step ? 'on' : ''} style={{ '--i': i } as React.CSSProperties} />
      ))}
    </div>
  )
}
