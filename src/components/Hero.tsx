import { lazy, Suspense, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { gsap, staticMode } from '../lib/motion'
import { hasWebGL, SceneBoundary } from '../lib/webgl'

const HeroScene = lazy(() => import('./HeroScene'))

// 레퍼런스 desc_item/desc_word 구조: 단어 단위로 분리해 순차 노출
const DESC = '디지털 서비스의 시작부터 운영까지, 기술의 기반을 만듭니다.'.split(' ')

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
        .from('.spot_rule', { scaleX: 0, duration: 1.2, ease: 'expo.inOut' }, 0.55)
        .from('.spot_desc .desc_word', { yPercent: 100, opacity: 0, filter: 'blur(6px)', duration: 1.1, stagger: 0.09 }, 0.7)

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
        .to('.spot_title', { scale: 0.86, yPercent: -22, ease: 'none' }, 0)
        .to('.spot_title .l1', { xPercent: -4, ease: 'none' }, 0)
        .to('.spot_title .l2', { xPercent: 4, ease: 'none' }, 0)
        .to('.spot_rule', { scaleX: 3, opacity: 0, ease: 'none' }, 0)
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
        <div className="spot_vignette" />
        <div className="spot_dim" />
      </div>
      <div className="spot_inner">
        <div className="spot_box">
          <h1 id="spot-title" className="spot_title" aria-label="NEPTUS LAB">
            <span className="mask l1"><span>NEPTUS</span></span>
            <span className="mask l2"><span>LAB</span></span>
          </h1>
          <span className="spot_rule" aria-hidden />
          <p className="spot_desc">
            {DESC.map((w, i) => (
              <span className="desc_item" key={i}><span className={`desc_word${i === DESC.length - 1 ? ' tint' : ''}`}>{w}</span></span>
            ))}
          </p>
        </div>
      </div>
    </section>
  )
}
