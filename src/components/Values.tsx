import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { VALUES, VALUES_TITLE } from '../data'
import { gsap, prefersReducedMotion, staticMode, ScrollTrigger } from '../lib/motion'

const TAB_MS = 5000

export default function Values() {
  const root = useRef<HTMLElement>(null)
  const track = useRef<HTMLUListElement>(null)
  const [tab, setTab] = useState(0)
  const [inView, setInView] = useState(false)
  // 자동 회전은 무한 루프이므로 Reduced Motion·정적 모드에서는 끕니다 (탭 클릭은 유지)
  const [auto, setAuto] = useState(false)

  useEffect(() => {
    setAuto(!prefersReducedMotion() && !staticMode())
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.2 })
    io.observe(root.current!)
    return () => io.disconnect()
  }, [])

  useLayoutEffect(() => {
    if (staticMode()) return
    const mm = gsap.matchMedia()
    mm.add('(min-width: 1025px)', () => {
      const distance = () => track.current!.scrollWidth - window.innerWidth + parseFloat(getComputedStyle(track.current!).paddingLeft)
      // 세로 스크롤 → 가로 이동. 패널 폭은 레퍼런스처럼 최대 1600px, 다음 패널이 오른쪽에 걸쳐 보입니다.
      const pan = gsap.to(track.current, {
        x: () => -distance(),
        ease: 'none',
        scrollTrigger: {
          trigger: root.current,
          pin: '.values_pin',
          start: 'top top',
          end: () => `+=${distance() * 1.15}`,
          scrub: 0.8,
          invalidateOnRefresh: true,
          anticipatePin: 1
        }
      })
      gsap.utils.toArray<HTMLElement>('.values_item').forEach((item) => {
        gsap.fromTo(item.querySelectorAll('.media .bg'), { xPercent: 6 }, {
          xPercent: -6,
          ease: 'none',
          scrollTrigger: { trigger: item, containerAnimation: pan, start: 'left right', end: 'right left', scrub: true }
        })
        gsap.from(item.querySelectorAll('.info_box > *:not(.tab_panel)'), {
          yPercent: 60,
          opacity: 0,
          stagger: 0.06,
          ease: 'power3.out',
          scrollTrigger: { trigger: item, containerAnimation: pan, start: 'left 85%', end: 'left 45%', scrub: true }
        })
      })
      return () => ScrollTrigger.getAll().forEach((t) => t.vars.containerAnimation === pan && t.kill())
    })
    mm.add('(max-width: 1024px)', () => {
      gsap.utils.toArray<HTMLElement>('.values_item').forEach((item) => {
        gsap.from(item, { y: 60, opacity: 0, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: item, start: 'top 88%', toggleActions: 'play none none reverse' } })
      })
    })
    return () => mm.revert()
  }, [])

  const last = VALUES[VALUES.length - 1]
  const tabs = last.tabs ?? []
  const next = () => setTab((t) => (t + 1) % tabs.length)

  return (
    <section ref={root} className="values section_service" aria-labelledby="values-title">
      <div className="values_pin">
        <div className="inner values_head">
          <h2 id="values-title" className="section_title">
            {VALUES_TITLE[0]}<br />
            {VALUES_TITLE[1]}
          </h2>
        </div>
        <ul ref={track} className="values_track">
          {VALUES.map((v) => (
            <li className={`values_item${v.tabs ? ' has_tabs' : ''}`} key={v.en} aria-label={v.label}>
              <div className="values_text">
                <div className="info_box">
                  <strong className="label">{v.en}</strong>
                  <h3 className="title">{v.title}</h3>
                  <p className="info_text">{v.body}</p>
                </div>
                {v.tabs && (
                  <div className="values_tabs info_box">
                    <ul className="tab_list" role="tablist" aria-label={v.label}>
                      {v.tabs.map((t, ti) => (
                        <li key={t.t} role="tab" tabIndex={0} aria-selected={tab === ti} className={`tab_item${tab === ti ? ' on' : ''}`}
                          onClick={() => setTab(ti)} onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && setTab(ti)}>
                          {t.t}
                          <span className="tab_bar" aria-hidden>
                            <span
                              key={`${tab}-${inView}`}
                              className={`tab_progress${auto && inView && tab === ti ? ' run' : ''}`}
                              style={{ animationDuration: `${TAB_MS}ms` }}
                              onAnimationEnd={next}
                            />
                          </span>
                        </li>
                      ))}
                    </ul>
                    <p className="tab_panel" role="tabpanel" key={tab}>{v.tabs[tab].b}</p>
                  </div>
                )}
              </div>
              <div className="media">
                {v.tabs
                  ? v.tabs.map((t, ti) => (
                      <img key={t.t} className={`bg${tab === ti ? ' on' : ''}`} src={t.image} alt="" loading="lazy" decoding="async" width="1280" height="800" />
                    ))
                  : <img className="bg on" src={v.image} alt="" loading="lazy" decoding="async" width="1280" height="800" />}
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
