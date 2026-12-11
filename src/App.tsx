import { useEffect } from 'react'
import Header from './components/Header'
import Hero from './components/Hero'
import Manifesto from './components/Manifesto'
import Vision from './components/Vision'
import Values from './components/Values'
import Ecosystem from './components/Ecosystem'
import Technology from './components/Technology'
import Roadmap from './components/Roadmap'
import Newsroom from './components/Newsroom'
import Footer from './components/Footer'
import { initSmoothScroll, prefersReducedMotion, ScrollTrigger } from './lib/motion'
import { hasWebGL } from './lib/webgl'

export default function App() {
  useEffect(() => {
    const lenis = initSmoothScroll()
    const refresh = () => ScrollTrigger.refresh()
    // 폰트 로딩 후 레이아웃이 확정되면 트리거 위치를 다시 계산
    document.fonts?.ready.then(refresh)
    window.addEventListener('load', refresh)
    return () => {
      window.removeEventListener('load', refresh)
      lenis?.destroy()
    }
  }, [])

  return (
    <>
      <a className="skip" href="#main">본문 바로가기</a>
      <Header />
      <main id="main" className="main">
        <Hero />
        <Manifesto />
        <Vision />
        <Values />
        <Ecosystem />
        <Technology />
        <Roadmap />
        <Newsroom />
      </main>
      <Footer />
      {typeof window !== 'undefined' && new URLSearchParams(location.search).has('debug') && (
        <div className="debug">WebGL: {String(hasWebGL())} · reduced-motion: {String(prefersReducedMotion())} · UA: {navigator.userAgent.slice(0, 60)}</div>
      )}
    </>
  )
}
