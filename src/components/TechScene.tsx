import { Canvas, useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'

type Props = { progress: React.MutableRefObject<number>; active: boolean; callouts?: React.RefObject<HTMLUListElement> }

const TEAL = '#087F83'
const MINT = '#83D5CF'

// 각 레이어 상판에 채워지는 일러스트 (레퍼런스 스택처럼 면 전체를 채운 그래픽, 런타임 생성)
// 1 EDGE: 방사형 에너지 글로우 · 2 IDENTITY: 다이아몬드 칩 격자 · 3 API: 와이어프레임 그리드
// 4 CLOUD NATIVE: 도트 매트릭스 · 5 AI: 둥근 다이아몬드 4개
function makeTexture(kind: number) {
  const S = 512
  const c = document.createElement('canvas')
  c.width = c.height = S
  const g = c.getContext('2d')!
  const base = g.createLinearGradient(0, 0, S, S)
  base.addColorStop(0, '#0e3a45')
  base.addColorStop(1, '#0a1f30')
  g.fillStyle = base
  g.fillRect(0, 0, S, S)
  const rnd = mulberry(kind * 97 + 13)

  if (kind === 0) {
    const r = g.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S * 0.62)
    r.addColorStop(0, '#ffffff')
    r.addColorStop(0.12, '#c8f3ef')
    r.addColorStop(0.32, MINT)
    r.addColorStop(0.62, TEAL)
    r.addColorStop(1, '#0a2a36')
    g.fillStyle = r
    g.fillRect(0, 0, S, S)
    g.strokeStyle = 'rgba(255,255,255,.22)'; g.lineWidth = 2
    for (let k = 1; k < 6; k++) { g.beginPath(); g.arc(S / 2, S / 2, k * 46, 0, 7); g.stroke() }
  } else if (kind === 1) {
    g.save(); g.translate(S / 2, S / 2); g.rotate(Math.PI / 4)
    const n = 6, cell = 58, gap = 10, off = -((n * cell + (n - 1) * gap) / 2)
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
      const d = Math.hypot(i - 2.5, j - 2.5)
      const lum = Math.max(0, 1 - d / 4)
      const gr = g.createLinearGradient(0, 0, cell, cell)
      gr.addColorStop(0, `rgba(131,213,207,${0.35 + lum * 0.65})`)
      gr.addColorStop(1, `rgba(8,127,131,${0.5 + lum * 0.5})`)
      g.fillStyle = gr
      g.save(); g.translate(off + i * (cell + gap), off + j * (cell + gap)); g.fillRect(0, 0, cell, cell); g.restore()
    }
    g.restore()
    glow(g, S / 2, S / 2, 150, '#ffffff')
  } else if (kind === 2) {
    const r = g.createRadialGradient(S / 2, S / 2, 20, S / 2, S / 2, S * 0.7)
    r.addColorStop(0, 'rgba(131,213,207,.55)'); r.addColorStop(1, 'rgba(8,127,131,.25)')
    g.fillStyle = r; g.fillRect(0, 0, S, S)
    g.strokeStyle = 'rgba(220,250,247,.75)'; g.lineWidth = 2
    for (let i = 0; i <= S; i += 32) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, S); g.stroke(); g.beginPath(); g.moveTo(0, i); g.lineTo(S, i); g.stroke() }
    g.fillStyle = '#ffffff'
    for (let k = 0; k < 18; k++) { const x = Math.floor(rnd() * 16) * 32, y = Math.floor(rnd() * 16) * 32; g.fillRect(x - 4, y - 4, 8, 8) }
  } else if (kind === 3) {
    g.fillStyle = '#0b2f3a'; g.fillRect(0, 0, S, S)
    for (let x = 16; x < S; x += 24) for (let y = 16; y < S; y += 24) {
      const d = Math.hypot(x - S / 2, y - S / 2) / (S / 2)
      const a = Math.max(0.25, 1 - d * 0.75)
      g.fillStyle = `rgba(131,213,207,${a})`
      g.beginPath(); g.arc(x, y, 5.5 + (1 - d) * 2.5, 0, 7); g.fill()
    }
  } else {
    const r = g.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S * 0.7)
    r.addColorStop(0, 'rgba(131,213,207,.45)'); r.addColorStop(1, 'rgba(10,42,54,1)')
    g.fillStyle = r; g.fillRect(0, 0, S, S)
    const pts = [[S * 0.5, S * 0.27], [S * 0.73, S * 0.5], [S * 0.5, S * 0.73], [S * 0.27, S * 0.5]]
    pts.forEach(([x, y], i) => {
      g.save(); g.translate(x, y); g.rotate(Math.PI / 4)
      const gr = g.createLinearGradient(-70, -70, 70, 70)
      gr.addColorStop(0, i % 2 ? '#ffffff' : '#c8f3ef'); gr.addColorStop(1, i % 2 ? MINT : TEAL)
      g.fillStyle = gr
      roundRect(g, -62, -62, 124, 124, 26); g.fill()
      g.restore()
    })
  }
  g.strokeStyle = 'rgba(201,209,222,.55)'; g.lineWidth = 3; g.strokeRect(1.5, 1.5, S - 3, S - 3)
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 4
  return t
}

function roundRect(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  g.beginPath()
  g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r)
  g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath()
}

function glow(g: CanvasRenderingContext2D, x: number, y: number, r: number, color: string) {
  const gr = g.createRadialGradient(x, y, 0, x, y, r)
  gr.addColorStop(0, color + 'cc'); gr.addColorStop(1, color + '00')
  g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill()
}

function mulberry(a: number) {
  return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 }
}

const smooth = (e0: number, e1: number, x: number) => { const t = Math.min(1, Math.max(0, (x - e0) / (e1 - e0))); return t * t * (3 - 2 * t) }

const tmp = new THREE.Vector3()

function Plates({ progress, callouts }: { progress: Props['progress']; callouts?: Props['callouts'] }) {
  const group = useRef<THREE.Group>(null)
  const plates = useMemo(() => {
    const geo = new THREE.BoxGeometry(3.2, 0.18, 3.2)
    const edges = new THREE.EdgesGeometry(geo)
    return [0, 1, 2, 3, 4].map((k) => {
      const top = new THREE.MeshBasicMaterial({ map: makeTexture(k), transparent: true })
      const side = new THREE.MeshBasicMaterial({ color: k % 2 ? '#0f5560' : '#0c4450', transparent: true })
      // BoxGeometry 면 순서: +x, -x, +y, -y, +z, -z
      const mesh = new THREE.Mesh(geo, [side, side, top, side, side, side])
      const line = new THREE.LineSegments(edges, new THREE.LineBasicMaterial({ color: MINT, transparent: true }))
      const g = new THREE.Group()
      g.add(mesh, line)
      return { g, mats: [top, side, line.material as THREE.LineBasicMaterial] }
    })
  }, [])

  useFrame((state) => {
    const cam = state.camera as THREE.OrthographicCamera
    const p = progress.current
    const steps = Math.min(p / 0.8, 1) * 5 // 0~5
    const fin = smooth(0.8, 0.96, p) // 최종: 분해된 스택
    // ref --stack_fit_scale: 완성 스택이 핀 높이를 채우도록 최종 단계에서 확대 (아래 빈 띠 방지)
    const z = (Math.min(state.size.width * 0.9, state.size.height) / 5.6) * THREE.MathUtils.lerp(1, state.size.width > 600 ? 1.6 : 1.1, fin)
    if (Math.abs(cam.zoom - z) > 0.5) { cam.zoom = z; cam.updateProjectionMatrix() }
    const t = state.clock.elapsedTime
    plates.forEach(({ g, mats }, i) => {
      const local = steps - i - 0.5
      const vis = 1 - smooth(0.35, 0.55, Math.abs(local)) // 활성 단계 근처에서만 보임
      const enter = smooth(-0.55, 0, local)
      const alpha = Math.max(vis, fin)
      const sc = THREE.MathUtils.lerp(0.9 + enter * 0.1, 0.72, fin)
      g.scale.setScalar(sc)
      g.position.y = THREE.MathUtils.lerp((1 - enter) * -0.6 + (local > 0 ? local * 0.5 : 0), (i - 2) * 0.72, fin) + Math.sin(t * 0.8 + i) * 0.03
      g.rotation.y = THREE.MathUtils.lerp(local * 0.35, 0, fin)
      mats.forEach((m) => (m.opacity = alpha))
      g.visible = alpha > 0.01
    })
    if (group.current) group.current.rotation.y = Math.sin(t * 0.2) * 0.06 + state.pointer.x * 0.08
    // 최종 분해 스택: 각 레이어의 화면 좌표를 계산해 HTML 콜아웃 라벨을 정렬
    const ul = callouts?.current
    if (ul && fin > 0.01) {
      plates.forEach(({ g }, i) => {
        g.getWorldPosition(tmp).project(state.camera)
        const li = ul.querySelector<HTMLElement>(`[data-i="${i}"]`)
        if (li) li.style.setProperty('--y', `${((1 - tmp.y) / 2) * 100}%`)
      })
    }
  })

  return (
    <group ref={group}>
      {plates.map(({ g }, i) => <primitive key={i} object={g} />)}
    </group>
  )
}

export default function TechScene({ progress, active, callouts }: Props) {
  return (
    <Canvas
      orthographic
      dpr={[1, 1.75]}
      frameloop={active ? 'always' : 'never'}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      camera={{ position: [10, 8.2, 10], zoom: 86, near: 0.1, far: 100 }}
      onCreated={({ camera }) => camera.lookAt(0, 0, 0)}
      aria-hidden
    >
      <Plates progress={progress} callouts={callouts} />
    </Canvas>
  )
}
