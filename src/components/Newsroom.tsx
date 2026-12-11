import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { NEWS, SITE } from '../data'
import { gsap, ScrollTrigger, staticMode } from '../lib/motion'

type Item = { title: string; date: string; type: string; tags: string[]; image: string; href: string }
type Live = { href: string; image: string; category: string; type: string; date: string; title: string; tags: string[] }
const hangul = /[\uAC00-\uD7A3]/

// 공식 뉴스룸 목록을 Pages Function(/api/news)으로 받아 최신 3건을 표시. 실패 시 내장 데이터 사용.
function useLatestNews(): Item[] {
  const [items, setItems] = useState<Item[]>(NEWS)
  useEffect(() => {
    let alive = true
    fetch('/api/news', { headers: { accept: 'application/json' } })
      .then((r) => (r.ok ? r.json() : null))
      .then((d: { posts?: Live[] } | null) => {
        if (!alive || !d?.posts?.length) return
        setItems(d.posts.slice(0, 3).map((p) => ({
          title: p.title, date: p.date, type: p.type, image: p.image, href: p.href,
          tags: [p.category, ...p.tags.filter((t) => hangul.test(t) && t !== p.category)].filter(Boolean)
        })))
        requestAnimationFrame(() => ScrollTrigger.refresh())
      })
      .catch(() => {})
    return () => { alive = false }
  }, [])
  return items
}

export default function Newsroom() {
  const root = useRef<HTMLElement>(null)
  const items = useLatestNews()

  useLayoutEffect(() => {
    if (staticMode()) return
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: { trigger: '.news_list', start: 'top 85%', end: 'top 35%', scrub: 0.6 }
      })
      gsap.utils.toArray<HTMLElement>('.news_item').forEach((item, i) => {
        tl.fromTo(item.querySelector('.card_img_box'), { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', ease: 'power2.out', duration: 1 }, i * 0.18)
          .fromTo(item.querySelector('.card_img_box img'), { scale: 1.3 }, { scale: 1, ease: 'power2.out', duration: 1.2 }, i * 0.18)
          .fromTo(item.querySelectorAll('.card_info > *'), { yPercent: 80, opacity: 0 }, { yPercent: 0, opacity: 1, stagger: 0.05, duration: 0.7 }, i * 0.18 + 0.4)
      })
    }, root)
    return () => ctx.revert()
  }, [])

  return (
    <section ref={root} id="newsroom" className="news section" aria-labelledby="news-title">
      <div className="inner">
        <div className="title_box news_head">
          <h2 id="news-title" className="section_title">넵터스랩의 최신 소식을 전합니다.</h2>
          <a className="link_more" href={`${SITE}/updates`} target="_blank" rel="noopener">더 보기</a>
        </div>
        <ul className="news_list content_list">
          {items.map((n, i) => (
            <li className="news_item item" key={i}>
              <a className="card_info_box" href={n.href} target="_blank" rel="noopener">
                <div className="card_img_box">
                  <img className="card_poster" src={n.image} alt="" loading="lazy" decoding="async" />
                </div>
                <div className="card_info">
                  <span className="date">{n.date} · {n.type}</span>
                  <strong className="card_title">{n.title}</strong>
                  <span className="label_list">{n.tags.map((t) => <em className="label_item" key={t}>{t}</em>)}</span>
                </div>
              </a>
            </li>
          ))}
        </ul>
        <div className="btn_box">
          <a className="link_more" href={`${SITE}/updates`} target="_blank" rel="noopener">더 보기</a>
        </div>
      </div>
    </section>
  )
}
