import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { BUSINESS_INFO, FAMILY_SITES, POLICIES, SITE } from '../data'
import { gsap, ScrollTrigger, staticMode, scrollToTarget } from '../lib/motion'

export default function Footer() {
  const root = useRef<HTMLElement>(null)
  const fam = useRef<HTMLDivElement>(null)
  const inner = useRef<HTMLDivElement>(null)
  const [open, setOpen] = useState(false)
  const [height, setHeight] = useState(0)
  const [unpinned, setUnpinned] = useState(false)

  // ref: footer .inner 는 position:fixed, .footer_space 높이 = var(--footer-height) (JS로 측정)
  // 푸터가 뷰포트보다 높으면 고정 시 위쪽이 잘리므로 그때만 일반 흐름으로 되돌립니다.
  useLayoutEffect(() => {
    const el = inner.current
    if (!el) return
    const measure = () => {
      const h = Math.ceil(el.getBoundingClientRect().height)
      setHeight(h)
      setUnpinned(h > window.innerHeight)
    }
    measure()
    const ro = new ResizeObserver(() => { measure(); requestAnimationFrame(() => ScrollTrigger.refresh()) })
    ro.observe(el)
    window.addEventListener('resize', measure)
    return () => { ro.disconnect(); window.removeEventListener('resize', measure) }
  }, [])

  useEffect(() => {
    if (!open) return
    const onDown = (e: MouseEvent) => { if (fam.current && !fam.current.contains(e.target as Node)) setOpen(false) }
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false) }
    document.addEventListener('mousedown', onDown)
    document.addEventListener('keydown', onKey)
    return () => { document.removeEventListener('mousedown', onDown); document.removeEventListener('keydown', onKey) }
  }, [open])

  useLayoutEffect(() => {
    if (staticMode()) return
    const ctx = gsap.context(() => {
      gsap.from('.cta .mask > span', {
        yPercent: 110, duration: 1.2, stagger: 0.08, ease: 'expo.out',
        scrollTrigger: { trigger: '.footer_space', start: 'top 80%', toggleActions: 'play none none reverse' }
      })
      gsap.from('.cta .btn_link', {
        y: 20, opacity: 0, duration: 1, ease: 'expo.out', delay: 0.2,
        scrollTrigger: { trigger: '.footer_space', start: 'top 80%', toggleActions: 'play none none reverse' }
      })
      gsap.fromTo('.footer_wordmark img', { yPercent: 40, clipPath: 'inset(0 0 100% 0)' }, {
        yPercent: 0, clipPath: 'inset(0 0 0% 0)', ease: 'none',
        scrollTrigger: { trigger: '.footer_space', start: 'top 35%', end: 'bottom bottom', scrub: true }
      })
    }, root)
    return () => ctx.revert()
  }, [])

  return (
    <footer ref={root} className={`site_footer footer${unpinned ? ' is_unpinned' : ''}`} style={{ '--footer-height': `${height}px` } as React.CSSProperties}>
      {/* ref .footer_space: 고정된 푸터 높이만큼의 자리 — 본문이 이 위로 올라가며 푸터가 드러납니다 */}
      <div className="footer_space" aria-hidden />
      <div className="footer_inner" ref={inner}>
        <section className="cta cta_box" aria-labelledby="cta-title">
          <h2 id="cta-title" className="footer_title">
            <span className="mask"><span>Ready when you are.</span></span>
            <span className="mask"><span>디지털 서비스의 시작을 <br className="mo_br" />넵터스랩과 함께 준비하세요.</span></span>
          </h2>
          <a className="btn_link" href={`${SITE}/contact`} target="_blank" rel="noopener">CONTACT</a>
        </section>
        <div className="footer_wrap">
          <div className="footer_info">
            <div className="footer_wordmark">
              <img src="/brand/neptus-lab_horizontal_white.svg" alt="NEPTUS LAB" width="543" height="100" loading="lazy" />
            </div>
            <img className="footer_ko" src="/brand/neptus-lab-ko_horizontal_white.svg" alt="넵터스랩" loading="lazy" />
          </div>
          <address className="biz_info" aria-label="사업자 정보">
            {BUSINESS_INFO.map(([k, v]) => (
              <span key={k}><b>{k}</b> {v}</span>
            ))}
          </address>
          <div className="footer_menu">
            <div className="footer_service">
              <span className="corp">© NEPTUS LAB. All rights reserved.</span>
              <ul className="policy">
                {POLICIES.map(([l, h]) => (
                  <li key={h}><a href={SITE + h} target="_blank" rel="noopener">{l}<em aria-hidden>↗</em></a></li>
                ))}
              </ul>
            </div>
            <div className={`family${open ? ' is_open' : ''}`} ref={fam}>
              <button className="family_btn" aria-expanded={open} aria-controls="family-list" onClick={() => setOpen((v) => !v)}>
                <span>패밀리 사이트</span><i aria-hidden />
              </button>
              <ul id="family-list" className="family_list" hidden={!open}>
                {FAMILY_SITES.map(([n, d, h]) => (
                  <li key={n}><a href={h} target="_blank" rel="noopener"><b>{n}</b><span>{d}</span><em aria-hidden>↗</em></a></li>
                ))}
              </ul>
            </div>
          </div>
          <button className="btn_top" onClick={() => scrollToTarget(0)} aria-label="맨 위로 이동">
            <span aria-hidden>↑</span>
          </button>
        </div>
      </div>
    </footer>
  )
}
