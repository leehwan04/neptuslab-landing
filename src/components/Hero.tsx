import { lazy, Suspense, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { gsap, staticMode, scrollToTarget } from '../lib/motion'
import { hasWebGL, SceneBoundary } from '../lib/webgl'

const HeroScene = lazy(() => import('./HeroScene'))

const DESC = ['디지털 서비스의', '시작부터 운영까지,', '기술의 기반을 만듭니다.']

export default function Hero() {
  const root = useRef<HTMLElement>(null)
  const progress = useRef(0)
  const [active, setActive] = useState(true)
  const [webgl, setWebgl] = useState(false)

  useEffect(() => {
    // WebGL 지원 시에만 3D 씬을 지연 로드
    setWebgl(hasWebGL())
    const io = new IntersectionObserver(([e]) => setActive(e.isIntersecting), { rootMargin: '0px' })
    io.observe(root.current!)
    return () => io.disconnect()
  }, [])

  useLayoutEffect(() => {
    const reduced = staticMode()
    const ctx = gsap.context(() => {
      if (reduced) return
      const intro = gsap.timeline({ defaults: { ease: 'expo.out' } })
      intro.from('.spot_title .mask > span', { yPercent: 112, duration: 1.6, stagger: 0.12 }, 0.15)
        .from('.spot_desc .word > span', { yPercent: 110, duration: 1.2, stagger: 0.06 }, 0.55)
        .fromTo(root.current, { '--shine': -40 }, { '--shine': 140, duration: 2.4, ease: 'power2.inOut' }, 0.6)
        .from('.spot_meta > *', { autoAlpha: 0, y: 12, duration: 1, stagger: 0.08 }, 1)

      // 스크롤 연동: 대형 타이틀 축소·이동, 카메라 이동, 오버레이 암전
      gsap.timeline({
        scrollTrigger: {
          trigger: root.current,
          start: 'top top',
          end: 'bottom top',
          scrub: true,
          onUpdate: (s) => (progress.current = s.progress)
        }
      })
        .to('.spot_title .l1', { scale: 0.84, yPercent: -18, ease: 'none' }, 0)
        .to('.spot_title .l2', { xPercent: 22, yPercent: -30, ease: 'none' }, 0)
        .to('.spot_desc', { yPercent: -60, opacity: 0, ease: 'none' }, 0)
        .to('.spot_dim', { opacity: 0.85, ease: 'none' }, 0)
    }, root)
    return () => ctx.revert()
  }, [])

  return (
    <section ref={root} id="top" className="spot" aria-labelledby="spot-title">
      <div className="spot_bg" aria-hidden>
        {webgl ? (
          <SceneBoundary fallback={<div className="spot_fallback" />}>
            <Suspense fallback={null}>
              <HeroScene progress={progress} active={active} />
            </Suspense>
          </SceneBoundary>
        ) : (
          <div className="spot_fallback" />
        )}
        <div className="spot_dim" />
      </div>
      <div className="spot_inner">
        <div className="spot_box">
          <p className="spot_kicker">NEPTUS LAB · 넵터스랩</p>
          <h1 id="spot-title" className="spot_title" aria-label="NEPTUS LAB">
            <span className="mask l1" data-text="NEPTUS"><span>NEPTUS</span></span>
            <span className="mask l2" data-text="LAB"><span>LAB</span></span>
          </h1>
          <p className="spot_desc">
            {DESC.map((w) => (
              <span className="word" key={w}><span>{w}</span></span>
            ))}
          </p>
        </div>
      </div>
      <div className="spot_meta">
        <span>디지털 솔루션 · 도메인 · 통합 인증 · 교육 기술</span>
        <span className="spot_coord">34.84°N 127.89°E · NAMHAE, KR</span>
        <button className="scroll_hint" onClick={() => scrollToTarget('#manifesto')} aria-label="다음 섹션으로">
          <span>SCROLL</span><i />
        </button>
      </div>
    </section>
  )
}
