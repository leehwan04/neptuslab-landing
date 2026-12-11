import { useLayoutEffect, useRef } from 'react'
import { MANIFESTO } from '../data'
import { gsap, staticMode } from '../lib/motion'

// 각 줄의 핵심 구절(data.ts 문장 그대로의 일부)을 민트로 강조합니다.
const KEY = ['NEPTUS LAB', '복잡한 준비 과정', '자신의 문제에 집중', '그 기반을 만듭니다']
function mark(line: string, key?: string) {
  const at = key ? line.indexOf(key) : -1
  if (at < 0) return line
  return <>{line.slice(0, at)}<mark>{key}</mark>{line.slice(at + key!.length)}</>
}

// 레퍼런스 section_intro: 4개 문단, 첫 줄은 밝게 고정하고 나머지 줄이 스크롤에 따라 한 줄씩 드러납니다.
export default function Manifesto() {
  const root = useRef<HTMLElement>(null)

  useLayoutEffect(() => {
    if (staticMode()) return
    const ctx = gsap.context(() => {
      const lines = gsap.utils.toArray<HTMLElement>('.intro_text p')
      gsap.from(lines[0], {
        yPercent: 40, opacity: 0, duration: 1.2, ease: 'expo.out',
        scrollTrigger: { trigger: root.current, start: 'top 75%', toggleActions: 'play none none reverse' }
      })
      const tl = gsap.timeline({
        scrollTrigger: { trigger: '.intro_text', start: 'top 70%', end: 'bottom 45%', scrub: 0.6 }
      })
      lines.slice(1).forEach((line, i) => {
        tl.fromTo(line, { opacity: 0, yPercent: 30 }, { opacity: 1, yPercent: 0, ease: 'power2.out', duration: 1 }, i * 0.8)
      })
    }, root)
    return () => ctx.revert()
  }, [])

  return (
    <section ref={root} id="manifesto" className="section_intro" aria-label="넵터스랩 소개">
      <div className="inner">
        <div className="intro_text">
          {MANIFESTO.map((l, i) => (
            <p key={l} className={i === 0 ? 'lead' : undefined}>{mark(l, KEY[i])}</p>
          ))}
        </div>
      </div>
    </section>
  )
}
