import { useLayoutEffect, useRef } from 'react'
import { MANIFESTO } from '../data'
import { gsap, prefersReducedMotion } from '../lib/motion'

export default function Manifesto() {
  const root = useRef<HTMLElement>(null)

  useLayoutEffect(() => {
    if (prefersReducedMotion()) return
    const ctx = gsap.context(() => {
      // 각 줄이 왼쪽에서 오른쪽으로 마스킹되며 채워지는 스크럽 Reveal
      const tl = gsap.timeline({
        scrollTrigger: { trigger: root.current, start: 'top 72%', end: 'bottom 55%', scrub: 0.6 }
      })
      gsap.utils.toArray<HTMLElement>('.manifesto_line').forEach((line, i) => {
        tl.fromTo(line.querySelector('.fill'), { clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)', ease: 'none', duration: 1 }, i * 0.7)
          .fromTo(line, { yPercent: 40 }, { yPercent: 0, ease: 'power2.out', duration: 1 }, i * 0.7)
      })
    }, root)
    return () => ctx.revert()
  }, [])

  return (
    <section ref={root} id="manifesto" className="manifesto" aria-label="넵터스랩 소개">
      <div className="inner">
        <p className="manifesto_text">
          {MANIFESTO.map((l) => (
            <span className="manifesto_line" key={l}>
              <span className="base" aria-hidden>{l}</span>
              <span className="fill">{l}</span>
            </span>
          ))}
        </p>
        <p className="manifesto_sub">
          디지털 인프라와 교육 기술은 서로 다른 영역이지만, 기술을 실제로 활용할 수 있는 기반을 만든다는 공통된 방향을 갖습니다.
        </p>
      </div>
    </section>
  )
}
