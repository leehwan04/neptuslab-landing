// 뉴스룸 썸네일 중계: 공식 사이트의 뉴스 이미지 경로만 허용합니다.
const ORIGIN = 'https://www.neptuslab.com'
const ALLOW = /^\/(api\/newsroom\/media\/[a-f0-9]{16,64}|assets\/news-default\.svg|visual\/[a-z0-9/_-]+\.(webp|jpg|jpeg|png))$/i

export const onRequestGet: PagesFunction = async (ctx) => {
  const p = new URL(ctx.request.url).searchParams.get('p') ?? ''
  if (!ALLOW.test(p)) return new Response('not allowed', { status: 400 })
  const cache = caches.default
  const key = new Request(new URL('/api/news-img?p=' + encodeURIComponent(p), ctx.request.url).toString())
  const hit = await cache.match(key)
  if (hit) return hit
  const r = await fetch(ORIGIN + p)
  if (!r.ok) return new Response('upstream ' + r.status, { status: 502 })
  const res = new Response(r.body, {
    headers: { 'content-type': r.headers.get('content-type') ?? 'application/octet-stream', 'cache-control': 'public, max-age=3600', 'x-content-type-options': 'nosniff' }
  })
  ctx.waitUntil(cache.put(key, res.clone()))
  return res
}
