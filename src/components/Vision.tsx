import { useLayoutEffect, useRef } from 'react'
import { VISION_CARDS } from '../data'
import { gsap, staticMode } from '../lib/motion'

export default function Vision() {
  const root = useRef<HTMLElement>(null)

  useLayoutEffect(() => {
    if (staticMode()) return
    const ctx = gsap.context(() => {
      gsap.from('.section_title .mask > span', {
        yPercent: 110,
        duration: 1.2,
        ease: 'expo.out',
        stagger: 0.08,
        scrollTrigger: { trigger: '.title_box', start: 'top 85%', toggleActions: 'play none none reverse' }
      })
      // 카드: 아래에서 위로 열리는 클립 마스크 + 내부 이미지 역방향 패럴랙스
      gsap.utils.toArray<HTMLElement>('.vision_item').forEach((card, i) => {
        gsap.fromTo(
          card,
          { clipPath: 'inset(18% 0% 0% 0%)', y: 80 },
          { clipPath: 'inset(0% 0% 0% 0%)', y: 0, ease: 'none', scrollTrigger: { trigger: card, start: `top ${100 - i * 4}%`, end: 'top 45%', scrub: 0.5 } }
        )
        gsap.fromTo(
          card.querySelector('.bg'),
          { yPercent: -10, scale: 1.18 },
          { yPercent: 10, scale: 1.05, ease: 'none', scrollTrigger: { trigger: card, start: 'top bottom', end: 'bottom top', scrub: true } }
        )
      })
    }, root)
    return () => ctx.revert()
  }, [])

  return (
    <section ref={root} id="vision" className="vision section" aria-labelledby="vision-title">
      <div className="inner">
        <div className="title_box">
          <h2 id="vision-title" className="section_title" data-no="01" data-label="Vision">
            <span className="mask"><span>기술의 기반을 만들고,</span></span>
            <span className="mask"><span>새로운 시작을 지원합니다.</span></span>
          </h2>
        </div>
        <ul className="vision_list">
          {VISION_CARDS.map((c) => (
            <li className="vision_item" key={c.key}>
              <img className="bg" src={c.image} alt="" loading="lazy" decoding="async" width="1280" height="800" />
              <div className="shade" />
              <a href={c.href} target="_blank" rel="noopener" aria-label={`${c.label}: ${c.title}`} />
              <div className="info_box">
                <span className="info_label">{c.label}</span>
                <strong className="info_title">{c.title}</strong>
                <p className="info_content">{c.body}</p>
                <span className="arrow_link">자세히 보기</span>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
