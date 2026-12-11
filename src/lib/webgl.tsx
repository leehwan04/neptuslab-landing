import { Component, ReactNode } from 'react'

let cached: boolean | null = null
export function hasWebGL() {
  if (cached !== null) return cached
  try {
    const c = document.createElement('canvas')
    const gl = (c.getContext('webgl2') || c.getContext('webgl')) as WebGLRenderingContext | null
    cached = !!gl && !gl.isContextLost()
    gl?.getExtension('WEBGL_lose_context')?.loseContext()
  } catch {
    cached = false
  }
  return cached
}

// WebGL 컨텍스트 생성 실패 등 3D 씬 오류가 페이지 전체를 중단시키지 않도록 격리
export class SceneBoundary extends Component<{ fallback: ReactNode; children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  componentDidCatch(e: unknown) {
    console.warn('3D scene disabled:', e)
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children
  }
}
