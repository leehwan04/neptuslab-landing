import { useLayoutEffect, useRef, useState } from 'react'
import { VALUES } from '../data'
import { gsap, staticMode, ScrollTrigger } from '../lib/motion'

export default function Values() {
  const root = useRef<HTMLElement>(null)
  const track = useRef<HTMLUListElement>(null)
  const [tab, setTab] = useState(0)
  const [current, setCurrent] = useState(0)

  useLayoutEffect(() => {
    if (staticMode()) return
    const mm = gsap.matchMedia()
    mm.add('(min-width: 0px)', () => {
      const distance = () => track.current!.scrollWidth - window.innerWidth + parseFloat(getComputedStyle(track.current!).paddingLeft)
      // 세로 스크롤 → 가로 이동 (타이틀은 고정된 채 패널이 오른쪽에서 왼쪽으로 이동)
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
          anticipatePin: 1,
          onUpdate: (s) => setCurrent(Math.min(VALUES.length - 1, Math.round(s.progress * (VALUES.length - 1))))
        }
      })
      gsap.utils.toArray<HTMLElement>('.values_item').forEach((item) => {
        gsap.fromTo(item.querySelector('.bg'), { xPercent: 8 }, {
          xPercent: -8,
          ease: 'none',
          scrollTrigger: { trigger: item, containerAnimation: pan, start: 'left right', end: 'right left', scrub: true }
        })
        gsap.from(item.querySelectorAll('.info_box > *'), {
          yPercent: 60,
          opacity: 0,
          stagger: 0.06,
          ease: 'power3.out',
          scrollTrigger: { trigger: item, containerAnimation: pan, start: 'left 70%', end: 'left 30%', scrub: true }
        })
      })
      return () => ScrollTrigger.getAll().forEach((t) => t.vars.containerAnimation === pan && t.kill())
    })
    return () => mm.revert()
  }, [])

  return (
    <section ref={root} className="values" aria-labelledby="values-title">
      <div className="values_pin">
        <div className="inner values_head">
          <h2 id="values-title" className="section_title" data-no="02" data-label="Values">
            명확한 정보와 실제 문제 해결,<br />
            검증 가능한 기술과 책임 있는 운영.
          </h2>
          <p className="desc">넵터스랩이 서비스를 만들고 운영하는 네 가지 기준입니다.</p>
          <div className="values_count" aria-hidden>
            <b>{String(current + 1).padStart(2, '0')}</b> / {String(VALUES.length).padStart(2, '0')}
          </div>
        </div>
        <ul ref={track} className="values_track">
          {VALUES.map((v, i) => (
            <li className="values_item" key={v.label} aria-label={`${i + 1} / ${VALUES.length}`}>
              <div className="media">
                <img className="bg" src={v.image} alt="" loading="lazy" decoding="async" width="1280" height="800" />
              </div>
              <div className="shade" />
              <div className="info_box">
                {v.tabs && (
                  <div className="tab_list" role="tablist" aria-label="검증 원칙">
                    {v.tabs.map((t, ti) => (
                      <button key={t.t} role="tab" aria-selected={tab === ti} className={`tab_item${tab === ti ? ' on' : ''}`} onClick={() => setTab(ti)}>
                        {t.t}
                      </button>
                    ))}
                  </div>
                )}
                <strong className="label">{v.label}</strong>
                <span className="title">{v.title}</span>
                <p className="info_text">{v.body}</p>
                {v.tabs && <p className="tab_panel" role="tabpanel" key={tab}>{v.tabs[tab].b}</p>}
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
