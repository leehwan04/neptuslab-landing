import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { FAMILY_SITES, POLICIES, SITE } from '../data'
import { gsap, staticMode, scrollToTarget } from '../lib/motion'

export default function Footer() {
  const root = useRef<HTMLElement>(null)
  const fam = useRef<HTMLDivElement>(null)
  const [open, setOpen] = useState(false)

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
      // 배경이 블랙 → 파운데이션 네이비로 부드럽게 전환
      gsap.fromTo('.cta', { '--cta-mix': 0 }, {
        '--cta-mix': 1, ease: 'none',
        scrollTrigger: { trigger: '.cta', start: 'top bottom', end: 'top 30%', scrub: true }
      })
      gsap.from('.cta .mask > span', {
        yPercent: 110, duration: 1.2, stagger: 0.08, ease: 'expo.out',
        scrollTrigger: { trigger: '.cta', start: 'top 70%', toggleActions: 'play none none reverse' }
      })
      gsap.fromTo('.footer_wordmark img', { yPercent: 40, clipPath: 'inset(0 0 100% 0)' }, {
        yPercent: 0, clipPath: 'inset(0 0 0% 0)', ease: 'none',
        scrollTrigger: { trigger: '.footer_wordmark', start: 'top bottom', end: 'bottom 85%', scrub: true }
      })
    }, root)
    return () => ctx.revert()
  }, [])

  return (
    <footer ref={root} className="site_footer">
      <section className="cta" aria-labelledby="cta-title">
        <div className="inner">
          <h2 id="cta-title" className="footer_title">
            <span className="mask"><span>Ready when you are.</span></span>
            <span className="mask"><span>디지털 서비스의 시작을</span></span>
            <span className="mask"><span>넵터스랩과 함께 준비하세요.</span></span>
          </h2>
          <a className="pill pill_solid pill_lg" href={`${SITE}/contact`} target="_blank" rel="noopener">CONTACT</a>
        </div>
      </section>
      <div className="footer_main inner">
        <div className="footer_wrap">
          <div className="footer_info">
            <div className="footer_wordmark">
              <img src="/brand/neptus-lab_horizontal_white.svg" alt="NEPTUS LAB" width="543" height="100" loading="lazy" />
            </div>
            <img className="footer_ko" src="/brand/neptus-lab-ko_horizontal_white.svg" alt="넵터스랩" loading="lazy" />
          </div>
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
        </div>
      </div>
      <button className="to_top" onClick={() => scrollToTarget(0)} aria-label="맨 위로 이동">
        <span aria-hidden>↑</span>
      </button>
    </footer>
  )
}
