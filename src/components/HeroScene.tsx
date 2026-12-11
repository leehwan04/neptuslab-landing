import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'

type Props = { progress: React.MutableRefObject<number>; active: boolean }

const vertex = /* glsl */ `
  uniform float uTime;
  uniform float uProgress;
  uniform vec2 uPointer;
  uniform float uPixelRatio;
  varying float vH;
  varying float vFog;
  varying float vScan;

  void main() {
    vec3 p = position;
    float t = uTime;
    float h = sin(p.x * 0.32 + t * 0.55) * 0.55
            + sin(p.z * 0.48 + t * 0.42) * 0.38
            + sin((p.x + p.z) * 0.18 - t * 0.28) * 0.85
            + sin(length(p.xz - vec2(uPointer.x * 9.0, -4.0)) * 0.9 - t * 1.6) * 0.12;
    h *= 1.0 + uProgress * 0.9;
    p.y += h;
    vH = h;

    // 남해의 물결 위를 지나가는 데이터 스캔 밴드
    float band = mod(t * 3.2, 46.0) - 32.0;
    vScan = smoothstep(2.4, 0.0, abs(p.z - band));

    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    float size = 3.6 + vScan * 3.6 + max(h, 0.0) * 1.3;
    gl_PointSize = size * uPixelRatio * (9.0 / -mv.z);
    vFog = smoothstep(40.0, 4.0, -mv.z);
  }
`

const fragment = /* glsl */ `
  uniform vec3 uTeal;
  uniform vec3 uMint;
  uniform vec3 uMist;
  varying float vH;
  varying float vFog;
  varying float vScan;

  void main() {
    vec2 c = gl_PointCoord - 0.5;
    float d = length(c);
    if (d > 0.5) discard;
    float a = smoothstep(0.5, 0.05, d);
    vec3 col = mix(uTeal, uMint, smoothstep(-1.2, 1.4, vH));
    col = mix(col, uMist, vScan * 0.85);
    gl_FragColor = vec4(col, a * vFog * (0.85 + vScan * 0.15));
  }
`

function Field({ progress }: { progress: Props['progress'] }) {
  const { size, viewport } = useThree()
  const mobile = size.width < 768
  const geo = useMemo(() => {
    const cols = mobile ? 120 : 210
    const rows = mobile ? 90 : 140
    const pos = new Float32Array(cols * rows * 3)
    let i = 0
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        pos[i++] = (c / (cols - 1) - 0.5) * 44
        pos[i++] = 0
        pos[i++] = -(r / (rows - 1)) * 44 + 8
      }
    }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3))
    return g
  }, [mobile])

  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: vertex,
        fragmentShader: fragment,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        uniforms: {
          uTime: { value: 0 },
          uProgress: { value: 0 },
          uPointer: { value: new THREE.Vector2() },
          uPixelRatio: { value: Math.min(window.devicePixelRatio, 2) },
          uTeal: { value: new THREE.Color('#087F83') },
          uMint: { value: new THREE.Color('#83D5CF') },
          uMist: { value: new THREE.Color('#C9D1DE') }
        }
      }),
    []
  )

  const pointer = useRef(new THREE.Vector2())
  useFrame((state, dt) => {
    const p = progress.current
    mat.uniforms.uTime.value += Math.min(dt, 0.05)
    mat.uniforms.uProgress.value = p
    pointer.current.lerp(state.pointer, 0.04)
    mat.uniforms.uPointer.value.copy(pointer.current)
    const cam = state.camera
    // 스크롤 진행도에 따라 카메라가 수면 쪽으로 내려가며 전진하고 살짝 회전
    cam.position.set(pointer.current.x * 0.9, 5.2 - p * 3.4 + pointer.current.y * 0.3, 8 - p * 6.5)
    cam.lookAt(0, -2.6 + p * 2.2, -10 - p * 4)
    cam.rotation.z = pointer.current.x * -0.025 + p * 0.06
  })

  void viewport
  return <points geometry={geo} material={mat} frustumCulled={false} />
}

// 글로벌 엣지 네트워크를 상징하는 와이어프레임 구체 (스크롤에 따라 회전·확대)
function Globe({ progress }: { progress: Props['progress'] }) {
  const ref = useRef<THREE.Group>(null)
  const { lines, dots } = useMemo(() => {
    const ico = new THREE.IcosahedronGeometry(4.6, 3)
    const lines = new THREE.LineSegments(
      new THREE.WireframeGeometry(ico),
      new THREE.LineBasicMaterial({ color: '#087F83', transparent: true, opacity: 0.32, blending: THREE.AdditiveBlending, depthWrite: false })
    )
    const dots = new THREE.Points(
      ico,
      new THREE.PointsMaterial({ color: '#83D5CF', size: 0.09, transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending, depthWrite: false })
    )
    return { lines, dots }
  }, [])
  useFrame((state, dt) => {
    const g = ref.current
    if (!g) return
    const p = progress.current
    g.rotation.y += Math.min(dt, 0.05) * 0.08
    g.rotation.x = 0.35 + p * 0.6
    const s = 1 + p * 0.5
    g.scale.setScalar(s)
    g.position.set(7.5 - p * 4, 3.2 + p * 0.5, -12 + p * 3)
  })
  return (
    <group ref={ref}>
      <primitive object={lines} />
      <primitive object={dots} />
    </group>
  )
}

export default function HeroScene({ progress, active }: Props) {
  return (
    <Canvas
      className="spot_canvas"
      dpr={[1, 1.75]}
      frameloop={active ? 'always' : 'never'}
      gl={{ antialias: false, alpha: false, powerPreference: 'high-performance' }}
      camera={{ fov: 50, near: 0.1, far: 60, position: [0, 3.4, 9] }}
      onCreated={({ gl }) => gl.setClearColor('#070912')}
      aria-hidden
    >
      <Field progress={progress} />
      <Globe progress={progress} />
    </Canvas>
  )
}
