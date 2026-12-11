// 공식 홈페이지 뉴스룸(https://www.neptuslab.com/updates) 목록을 읽어 최신 글을 JSON으로 제공합니다.
// 썸네일은 뉴스룸 목록에 표시되는 이미지 그대로이며, 교차 출처 정책 때문에 /api/news-img 로 중계합니다.
const ORIGIN = 'https://www.neptuslab.com'
const TTL = 60 // 초 — 새 글이 올라오면 최대 1분 안에 반영

type Post = { href: string; image: string; category: string; type: string; date: string; title: string; summary: string; tags: string[] }

const decode = (s: string) =>
  s.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#x27;|&#39;/g, "'").trim()

function parse(html: string): Post[] {
  const out: Post[] = []
  const re = /<article class="newsroom-entry">([\s\S]*?)<\/article>/g
  let m: RegExpExecArray | null
  while ((m = re.exec(html))) {
    const a = m[1]
    const href = a.match(/href="([^"]+)"/)?.[1] ?? ''
    const img = a.match(/<img[^>]*src="([^"]+)"/)?.[1] ?? '/assets/news-default.svg'
    const meta = a.match(/class="newsroom-entry-meta">([\s\S]*?)<\/div>/)?.[1] ?? ''
    const category = decode(meta.match(/<strong>([\s\S]*?)<\/strong>/)?.[1] ?? '')
    const type = decode(meta.match(/<span>([\s\S]*?)<\/span>/)?.[1] ?? '')
    const date = decode(meta.match(/<time[^>]*>([\s\S]*?)<\/time>/)?.[1] ?? '')
    const title = decode(a.match(/<h2>([\s\S]*?)<\/h2>/)?.[1] ?? '')
    const summary = decode(a.match(/<p>([\s\S]*?)<\/p>/)?.[1] ?? '')
    const tagBox = a.match(/class="newsroom-tags">([\s\S]*?)<\/div>/)?.[1] ?? ''
    const tags = [...tagBox.matchAll(/<span>([\s\S]*?)<\/span>/g)].map((t) => decode(t[1]).replace(/^#/, '')).filter(Boolean)
    if (!href || !title) continue
    out.push({ href: ORIGIN + href, image: '/api/news-img?p=' + encodeURIComponent(img), category, type, date, title, summary, tags })
  }
  return out
}

export const onRequestGet: PagesFunction = async (ctx) => {
  const cache = caches.default
  const key = new Request(new URL('/api/news', ctx.request.url).toString())
  const hit = await cache.match(key)
  if (hit) return hit
  let posts: Post[] = []
  try {
    const r = await fetch(ORIGIN + '/updates', { headers: { 'user-agent': 'neptuslab-landing/1.0', accept: 'text/html' } })
    if (r.ok) posts = parse(await r.text())
  } catch { /* 공식 사이트에 닿지 않으면 빈 목록 → 프런트가 내장 데이터를 사용 */ }
  const res = new Response(JSON.stringify({ posts, source: ORIGIN + '/updates', fetchedAt: new Date().toISOString() }), {
    status: posts.length ? 200 : 502,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': `public, max-age=${TTL}` }
  })
  if (posts.length) ctx.waitUntil(cache.put(key, res.clone()))
  return res
}
