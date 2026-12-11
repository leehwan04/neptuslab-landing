import { useEffect, useRef, useState } from 'react'
import { NAV, SITE } from '../data'
import { scrollToTarget, ScrollTrigger } from '../lib/motion'

export default function Header() {
  const ref = useRef<HTMLElement>(null)
  const [open, setOpen] = useState(false)

  useEffect(() => {
    const el = ref.current!
    let last = 0
    // 히어로 구간: 투명 / 아래로 스크롤: 숨김 / 위로 스크롤: 다크 블러 바
    const st = ScrollTrigger.create({
      start: 0,
      end: 'max',
      onUpdate: (self) => {
        const y = self.scroll()
        const inSpot = y < window.innerHeight * 0.85
        el.classList.toggle('is_spot', inSpot)
        document.documentElement.classList.toggle('past_spot', !inSpot)
        if (y > 80 && self.direction === 1 && y - last > 2) el.classList.add('is_hidden')
        else if (self.direction === -1) el.classList.remove('is_hidden')
        last = y
      }
    })
    return () => st.kill()
  }, [])

  useEffect(() => {
    document.documentElement.classList.toggle('menu_open', open)
  }, [open])

  const go = (id: string) => (e: React.MouseEvent) => {
    e.preventDefault()
    setOpen(false)
    scrollToTarget(`#${id}`)
  }

  return (
    <header ref={ref} className={`header is_spot${open ? ' menu_active' : ''}`}>
      <div className="header_inner">
        <a className="header_logo" href="#top" onClick={go('top')} aria-label="NEPTUS LAB 처음으로">
          <img src="/brand/neptus-lab_horizontal_white.svg" alt="NEPTUS LAB" width="186" height="34" />
        </a>
        <nav className="gnb" aria-label="주요 메뉴">
          <ul>
            {NAV.map((n) => (
              <li key={n.id}>
                <a href={`#${n.id}`} onClick={go(n.id)}>{n.label}</a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="header_btns">
          <a className="pill pill_line" href={SITE} target="_blank" rel="noopener">공식 홈페이지</a>
          <a className="pill pill_solid" href={`${SITE}/contact`} target="_blank" rel="noopener">CONTACT</a>
          <button
            className="menu_btn"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? '메뉴 닫기' : '메뉴 열기'}
            onClick={() => setOpen((v) => !v)}
          >
            <span /><span />
          </button>
        </div>
      </div>
      <div id="mobile-menu" className="mobile_menu" hidden={!open}>
        <ul>
          {NAV.map((n) => (
            <li key={n.id}><a href={`#${n.id}`} onClick={go(n.id)}>{n.label}</a></li>
          ))}
        </ul>
        <a className="pill pill_solid" href={`${SITE}/contact`} target="_blank" rel="noopener">CONTACT</a>
      </div>
    </header>
  )
}
