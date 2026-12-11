import { Canvas, useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { makePlateCanvas, MINT } from '../lib/plateArt'

type Props = { progress: React.MutableRefObject<number>; active: boolean; callouts?: React.RefObject<HTMLUListElement> }

function makeTexture(kind: number) {
  const t = new THREE.CanvasTexture(makePlateCanvas(kind))
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 4
  return t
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
