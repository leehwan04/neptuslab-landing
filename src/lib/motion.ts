import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'

gsap.registerPlugin(ScrollTrigger)

export const EASE_OUT = 'expo.out'
// 레퍼런스 CSS의 cubic-bezier(.22,1,.36,1)과 cubic-bezier(.2,.7,.2,1)에 대응
export const EASE_QUINT = 'power4.out'

export const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

// 스크롤 연동 연출은 사용자의 스크롤 입력에 직접 반응하므로 Reduced Motion에서도 유지하고,
// 자동 재생 루프·관성 스크롤만 줄입니다. 완전 정적 모드는 ?static=1 로 확인할 수 있습니다.
export const staticMode = () =>
  typeof window !== 'undefined' && new URLSearchParams(window.location.search).has('static')

let lenis: Lenis | null = null

export function initSmoothScroll() {
  if (prefersReducedMotion() || staticMode()) return null
  lenis = new Lenis({ lerp: 0.11, wheelMultiplier: 0.95, smoothWheel: true })
  lenis.on('scroll', ScrollTrigger.update)
  gsap.ticker.add((t) => lenis?.raf(t * 1000))
  gsap.ticker.lagSmoothing(0)
  return lenis
}

export function getLenis() {
  return lenis
}

export function scrollToTarget(target: string | number) {
  if (lenis) {
    lenis.scrollTo(target as never, { duration: 1.4, easing: (t: number) => 1 - Math.pow(1 - t, 4) })
  } else if (typeof target === 'number') {
    window.scrollTo({ top: target })
  } else {
    document.querySelector(target)?.scrollIntoView()
  }
}

export { gsap, ScrollTrigger }
