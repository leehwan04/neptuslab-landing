import { Canvas, useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'

type Props = { progress: React.MutableRefObject<number>; active: boolean; callouts?: React.RefObject<HTMLUListElement> }

const TEAL = '#087F83'
const MINT = '#83D5CF'
const MIST = '#C9D1DE'
const NAVY = '#14182B'

// 각 레이어 상판에 그려지는 패턴 (런타임 생성 → 별도 텍스처 다운로드 없음)
function makeTexture(kind: number) {
  const S = 512
  const c = document.createElement('canvas')
  c.width = c.height = S
  const g = c.getContext('2d')!
  const grad = g.createLinearGradient(0, 0, S, S)
  grad.addColorStop(0, '#0c1424')
  grad.addColorStop(1, NAVY)
  g.fillStyle = grad
  g.fillRect(0, 0, S, S)
  const rnd = mulberry(kind * 97 + 13)

  if (kind === 0) {
    // 엣지 네트워크: 점 격자 위로 거점과 호(arc)
    for (let x = 16; x < S; x += 22) for (let y = 16; y < S; y += 22) {
      g.fillStyle = `rgba(131,213,207,${0.12 + rnd() * 0.2})`
      g.fillRect(x, y, 3, 3)
    }
    const hubs = [...Array(9)].map(() => [60 + rnd() * 390, 60 + rnd() * 390])
    g.strokeStyle = 'rgba(131,213,207,.7)'
    g.lineWidth = 2
    hubs.forEach((a, i) => {
      const b = hubs[(i + 3) % hubs.length]
      g.beginPath(); g.moveTo(a[0], a[1])
      g.quadraticCurveTo((a[0] + b[0]) / 2, Math.min(a[1], b[1]) - 60, b[0], b[1]); g.stroke()
    })
    hubs.forEach(([x, y]) => { glow(g, x, y, 26, MINT); g.fillStyle = '#fff'; g.beginPath(); g.arc(x, y, 5, 0, 7); g.fill() })
  } else if (kind === 1) {
    // 통합 인증: 동심원 + 권한 셀
    for (let r = 40; r < 260; r += 34) { g.strokeStyle = `rgba(131,213,207,${0.55 - r / 600})`; g.lineWidth = 2; g.beginPath(); g.arc(S / 2, S / 2, r, 0, 7); g.stroke() }
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
      const on = rnd() > 0.45
      g.fillStyle = on ? 'rgba(131,213,207,.85)' : 'rgba(201,209,222,.12)'
      g.fillRect(146 + i * 58, 146 + j * 58, 44, 44)
    }
    glow(g, S / 2, S / 2, 120, TEAL)
  } else if (kind === 2) {
    // API 연동: 노드 그래프
    const n = [...Array(14)].map(() => [50 + rnd() * 410, 50 + rnd() * 410])
    g.strokeStyle = 'rgba(201,209,222,.45)'; g.lineWidth = 1.5
    n.forEach((a, i) => n.slice(i + 1).forEach((b) => { if (Math.hypot(a[0] - b[0], a[1] - b[1]) < 170) { g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke() } }))
    n.forEach(([x, y], i) => { glow(g, x, y, 18, i % 3 ? MINT : MIST); g.fillStyle = i % 3 ? MINT : '#fff'; g.fillRect(x - 6, y - 6, 12, 12) })
  } else if (kind === 3) {
    // 클라우드 네이티브: 와이어프레임 그리드 + 컨테이너 블록
    g.strokeStyle = 'rgba(131,213,207,.35)'; g.lineWidth = 1
    for (let i = 0; i <= S; i += 32) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, S); g.stroke(); g.beginPath(); g.moveTo(0, i); g.lineTo(S, i); g.stroke() }
    for (let k = 0; k < 16; k++) {
      const x = Math.floor(rnd() * 15) * 32, y = Math.floor(rnd() * 15) * 32
      g.fillStyle = k % 4 === 0 ? 'rgba(201,209,222,.8)' : 'rgba(8,127,131,.9)'
      g.fillRect(x + 4, y + 4, 56, 24)
    }
  } else {
    // AI: 그라데이션 위로 떠오르는 입자
    const r = g.createRadialGradient(S * 0.6, S * 0.4, 10, S / 2, S / 2, S * 0.7)
    r.addColorStop(0, 'rgba(131,213,207,.75)'); r.addColorStop(0.5, 'rgba(8,127,131,.45)'); r.addColorStop(1, 'rgba(20,24,43,0)')
    g.fillStyle = r; g.fillRect(0, 0, S, S)
    for (let i = 0; i < 240; i++) { g.fillStyle = `rgba(255,255,255,${rnd() * 0.8})`; g.beginPath(); g.arc(rnd() * S, rnd() * S, rnd() * 2.4 + 0.6, 0, 7); g.fill() }
  }
  g.strokeStyle = 'rgba(201,209,222,.5)'; g.lineWidth = 3; g.strokeRect(1.5, 1.5, S - 3, S - 3)
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 4
  return t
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
    const geo = new THREE.BoxGeometry(3.2, 0.14, 3.2)
    const edges = new THREE.EdgesGeometry(geo)
    return [0, 1, 2, 3, 4].map((k) => {
      const top = new THREE.MeshBasicMaterial({ map: makeTexture(k), transparent: true })
      const side = new THREE.MeshBasicMaterial({ color: k % 2 ? '#0d3b47' : '#0a2a36', transparent: true })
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
    const z = Math.min(state.size.width * 0.9, state.size.height) / 5.6
    if (Math.abs(cam.zoom - z) > 0.5) { cam.zoom = z; cam.updateProjectionMatrix() }
    const p = progress.current
    const steps = Math.min(p / 0.8, 1) * 5 // 0~5
    const fin = smooth(0.8, 0.96, p) // 최종: 분해된 스택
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
