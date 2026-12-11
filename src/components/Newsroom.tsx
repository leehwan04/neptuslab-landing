import { useLayoutEffect, useRef } from 'react'
import { NEWS, SITE } from '../data'
import { gsap, staticMode } from '../lib/motion'

export default function Newsroom() {
  const root = useRef<HTMLElement>(null)

  useLayoutEffect(() => {
    if (staticMode()) return
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: { trigger: '.news_list', start: 'top 85%', end: 'top 35%', scrub: 0.6 }
      })
      gsap.utils.toArray<HTMLElement>('.news_item').forEach((item, i) => {
        tl.fromTo(item.querySelector('.thumb'), { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', ease: 'power2.out', duration: 1 }, i * 0.18)
          .fromTo(item.querySelector('.thumb img'), { scale: 1.3 }, { scale: 1, ease: 'power2.out', duration: 1.2 }, i * 0.18)
          .fromTo(item.querySelectorAll('.text > *'), { yPercent: 80, opacity: 0 }, { yPercent: 0, opacity: 1, stagger: 0.05, duration: 0.7 }, i * 0.18 + 0.4)
      })
    }, root)
    return () => ctx.revert()
  }, [])

  return (
    <section ref={root} id="newsroom" className="news section" aria-labelledby="news-title">
      <div className="inner">
        <div className="title_box news_head">
          <h2 id="news-title" className="section_title" data-no="06" data-label="Newsroom">넵터스랩의 최신 소식을 전합니다.</h2>
          <a className="link_more" href={`${SITE}/updates`} target="_blank" rel="noopener">더 보기</a>
        </div>
        <ul className="news_list">
          {NEWS.map((n) => (
            <li className="news_item" key={n.href}>
              <a href={n.href} target="_blank" rel="noopener">
                <div className="thumb">
                  <img src={n.image} alt="" loading="lazy" decoding="async" />
                </div>
                <div className="text">
                  <span className="date">{n.date} · {n.type}</span>
                  <strong className="headline">{n.title}</strong>
                  <span className="tags">{n.tags.map((t) => <em key={t}>{t}</em>)}</span>
                </div>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
