import { lazy, Suspense, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { TECH_LAYERS } from '../data'
import { gsap, ScrollTrigger, staticMode } from '../lib/motion'
import { hasWebGL, SceneBoundary } from '../lib/webgl'
import { makeLayerCard } from '../lib/plateArt'

// ref 모바일 분기점(max-width:1024px)
const MQ = '(max-width: 1024px)'
function useMobile() {
  const [m, setM] = useState(() => typeof window !== 'undefined' && window.matchMedia(MQ).matches)
  useEffect(() => {
    const mq = window.matchMedia(MQ)
    const on = () => setM(mq.matches)
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [])
  return m
}

const TechScene = lazy(() => import('./TechScene'))

export default function Technology() {
  const root = useRef<HTMLElement>(null)
  const progress = useRef(0)
  const callouts = useRef<HTMLUListElement>(null)
  const [step, setStep] = useState(0)
  const [final, setFinal] = useState(false)
  const [active, setActive] = useState(false)
  const [webgl, setWebgl] = useState(true)
  const mobile = useMobile()

  useEffect(() => {
    setWebgl(hasWebGL())
    const io = new IntersectionObserver(([e]) => setActive(e.isIntersecting), { rootMargin: '200px' })
    io.observe(root.current!)
    return () => io.disconnect()
  }, [])

  useLayoutEffect(() => {
    if (mobile) {
      // ref 모바일: 핀 없이 제목 + 레이어 카드 스와이퍼
      if (staticMode()) return
      const ctx = gsap.context(() => {
        gsap.from('.stack_head > *', {
          yPercent: 60, opacity: 0, stagger: 0.1, duration: 1.1, ease: 'expo.out',
          scrollTrigger: { trigger: root.current, start: 'top 70%', toggleActions: 'play none none reverse' }
        })
      }, root)
      requestAnimationFrame(() => ScrollTrigger.refresh())
      return () => ctx.revert()
    }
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
    requestAnimationFrame(() => ScrollTrigger.refresh())
    return () => ctx.revert()
  }, [mobile])

  const layer = TECH_LAYERS[step]

  const head = (
    <div className="stack_head title_box">
      <h2 id="tech-title" className="section_title">넵터스랩의 서비스는 다섯 개의 기술 계층 위에서 만들어집니다.</h2>
      <p className="desc">각 계층의 현재 상태를 그대로 표기합니다. 준비 중인 기술은 구현 완료로 소개하지 않습니다.</p>
    </div>
  )

  if (mobile) {
    return (
      <section ref={root} id="technology" className="stack is_mobile" aria-labelledby="tech-title">
        <div className="stack_pin">
          <div className="inner stack_inner">
            {head}
            <StackSwiper />
          </div>
        </div>
      </section>
    )
  }

  return (
    <section ref={root} id="technology" className="stack" aria-labelledby="tech-title">
      <div className={`stack_pin${final ? ' is_final' : ''}`}>
        <div className="inner stack_inner">
          {head}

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

// ref .stack_swiper.mo_show: 5개 레이어 카드의 가로 스와이퍼 (CSS scroll-snap + 터치 네이티브 스크롤, 마우스는 포인터 드래그)
function StackSwiper() {
  const list = useRef<HTMLUListElement>(null)
  const [idx, setIdx] = useState(0)
  const [imgs, setImgs] = useState<string[]>([])

  useEffect(() => {
    try {
      setImgs(TECH_LAYERS.map((_, i) => makeLayerCard(i).toDataURL('image/png')))
    } catch {
      setImgs([])
    }
  }, [])

  useEffect(() => {
    const el = list.current!
    let raf = 0
    const onScroll = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => setIdx(Math.round(el.scrollLeft / Math.max(1, el.clientWidth))))
    }
    el.addEventListener('scroll', onScroll, { passive: true })
    // 마우스 드래그 (터치는 브라우저 기본 스크롤 + scroll-snap)
    let down = false, sx = 0, sl = 0
    const pd = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      down = true; sx = e.clientX; sl = el.scrollLeft
      el.classList.add('is_drag')
    }
    const pm = (e: PointerEvent) => { if (down) el.scrollLeft = sl - (e.clientX - sx) }
    const pu = (e: PointerEvent) => {
      if (!down) return
      down = false
      el.classList.remove('is_drag')
      const dx = e.clientX - sx
      const cur = Math.round(sl / el.clientWidth)
      const next = Math.abs(dx) > 40 ? cur + (dx < 0 ? 1 : -1) : cur
      go(next)
    }
    el.addEventListener('pointerdown', pd)
    window.addEventListener('pointermove', pm)
    window.addEventListener('pointerup', pu)
    return () => {
      el.removeEventListener('scroll', onScroll)
      el.removeEventListener('pointerdown', pd)
      window.removeEventListener('pointermove', pm)
      window.removeEventListener('pointerup', pu)
    }
  }, [])

  const go = (i: number) => {
    const el = list.current
    if (!el) return
    const n = Math.max(0, Math.min(TECH_LAYERS.length - 1, i))
    el.scrollTo({ left: n * el.clientWidth, behavior: 'smooth' })
  }

  return (
    <div className="stack_swiper" role="region" aria-roledescription="carousel" aria-label="기술 계층">
      <ul ref={list} className="stack_list">
        {TECH_LAYERS.map((l, i) => (
          <li key={l.key} className="stack_item" aria-roledescription="slide" aria-label={`${l.no} / ${TECH_LAYERS.length}`} aria-hidden={i !== idx}>
            <div className="img_box">
              {imgs[i] ? <img src={imgs[i]} alt="" draggable={false} /> : <span className="img_ph" />}
            </div>
            <div className="item_title_box">
              <span className="level">L {l.no}</span>
              <strong className="box_title">{l.key}</strong>
            </div>
            <div className="detail_box">
              <strong className="detail_title">{l.en}</strong>
              <p className="info_text">{l.title}</p>
              <ul className="detail_list">
                {l.points.map((p) => <li key={p}>{p}</li>)}
              </ul>
              <span className="stack_status">현재 상태 · {l.status}</span>
            </div>
          </li>
        ))}
      </ul>
      <div className="swiper_pagination" aria-hidden>
        {TECH_LAYERS.map((l, i) => (
          <button key={l.key} type="button" tabIndex={-1} className={`bullet${i === idx ? ' on' : ''}`} onClick={() => go(i)} />
        ))}
      </div>
      <div className="stack_navigation">
        <button type="button" className="btn_stack_prev" aria-label="이전 슬라이드" hidden={idx === 0} onClick={() => go(idx - 1)} />
        <button type="button" className="btn_stack_next" aria-label="다음 슬라이드" hidden={idx === TECH_LAYERS.length - 1} onClick={() => go(idx + 1)} />
      </div>
    </div>
  )
}
