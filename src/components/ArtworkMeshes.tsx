import { useMemo } from 'react'
import * as THREE from 'three'
import { ThreeEvent } from '@react-three/fiber'
import {
  getBronzeBumpTexture,
  getCeladonTextures,
  getImpastoTextures,
} from '../utils/proceduralTextures'

function createLabelTexture(
  lines: { text: string; color: string; font: string; y: number }[],
  bg: string,
  width = 512,
  height = 256
) {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')!
  ctx.fillStyle = bg
  ctx.fillRect(0, 0, width, height)
  ctx.textAlign = 'center'
  lines.forEach((l) => {
    ctx.fillStyle = l.color
    ctx.font = l.font
    ctx.fillText(l.text, width / 2, l.y)
  })
  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

interface MeshProps {
  onSurfaceClick?: (e: ThreeEvent<MouseEvent>) => void
  isPinMode: boolean
}

/**
 * 1. 天青釉冰裂紋十瓣蓮花溫碗 (含圈足五枚芝麻支釘痕)
 */
export function CeladonLotusBowl({ onSurfaceClick, isPinMode }: MeshProps) {
  const { map, bumpMap } = useMemo(() => getCeladonTextures(), [])

  const bowlGeometry = useMemo(() => {
    const radialSegments = 160
    const heightSegments = 72
    // Profile points from inner center -> inner wall -> lotus rim -> outer wall -> foot ring
    const profile: [number, number][] = [
      [0.0, -0.62],
      [0.25, -0.61],
      [0.52, -0.52],
      [0.78, -0.28],
      [0.98, 0.12],
      [1.1, 0.56],
      [1.18, 0.88],
      [1.2, 0.94], // thin rim top
      [1.16, 0.88],
      [1.06, 0.54],
      [0.93, 0.1],
      [0.72, -0.31],
      [0.46, -0.58],
      [0.43, -0.68],
      [0.45, -0.84], // foot ring outer
      [0.39, -0.86], // foot ring bottom
      [0.36, -0.72], // recessed base
      [0.0, -0.72],
    ]

    const curve = new THREE.SplineCurve(
      profile.map(([r, y]) => new THREE.Vector2(r, y))
    )
    const sampled = curve.getPoints(heightSegments)
    const geom = new THREE.LatheGeometry(sampled, radialSegments)

    // Deform upper wall gently into 10 lotus petals (十瓣蓮口)
    const pos = geom.attributes.position
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i)
      const y = pos.getY(i)
      const z = pos.getZ(i)
      const r = Math.hypot(x, z)
      if (r > 0.25 && y > -0.45) {
        const theta = Math.atan2(z, x)
        const heightFactor = THREE.MathUtils.clamp((y + 0.45) / 1.4, 0, 1)
        // 10-lobed subtle lotus undulation
        const petalWave = Math.cos(theta * 10) * 0.036 * Math.pow(heightFactor, 1.35)
        const rimWaveY = Math.cos(theta * 10) * 0.032 * Math.pow(heightFactor, 2.4)
        const scale = (r + petalWave) / r
        pos.setXYZ(i, x * scale, y + rimWaveY, z * scale)
      }
    }
    geom.computeVertexNormals()
    return geom
  }, [])

  // 5 sesame spur marks (五枚芝麻支釘痕) arranged on foot base
  const spurMarks = useMemo(() => {
    return Array.from({ length: 5 }, (_, idx) => {
      const angle = (idx / 5) * Math.PI * 2 + 0.3
      return [Math.cos(angle) * 0.25, -0.725, Math.sin(angle) * 0.25] as [
        number,
        number,
        number,
      ]
    })
  }, [])

  return (
    <group
      onClick={onSurfaceClick}
      onPointerOver={() => {
        if (isPinMode) document.body.style.cursor = 'crosshair'
      }}
      onPointerOut={() => {
        document.body.style.cursor = 'auto'
      }}
    >
      <mesh geometry={bowlGeometry} castShadow receiveShadow>
        <meshPhysicalMaterial
          map={map}
          bumpMap={bumpMap}
          bumpScale={0.008}
          roughness={0.16}
          metalness={0.02}
          clearcoat={1.0}
          clearcoatRoughness={0.09}
          ior={1.54}
          reflectivity={0.85}
          sheen={0.35}
          sheenColor="#d9ece8"
        />
      </mesh>

      {/* 五枚芝麻支釘燒製痕 (翻轉至底部可見) */}
      {spurMarks.map((pos, i) => (
        <mesh key={i} position={pos} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.018, 0.024, 0.012, 12]} />
          <meshStandardMaterial color="#6f6256" roughness={0.88} />
        </mesh>
      ))}

      {/* 圈足底部中心窯印 */}
      <mesh position={[0, -0.722, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.075, 0.088, 4]} />
        <meshBasicMaterial color="#4e5f5b" side={THREE.DoubleSide} />
      </mesh>

      {/* 博物館深胡桃木底座 */}
      <mesh position={[0, -0.98, 0]} receiveShadow castShadow>
        <cylinderGeometry args={[0.72, 0.78, 0.22, 64]} />
        <meshStandardMaterial color="#191615" roughness={0.55} metalness={0.1} />
      </mesh>
    </group>
  )
}

/**
 * 2. 無盡之環・脫蠟青銅與局部 24K 鎏金雕塑
 */
export function BronzeFluidSculpture({ onSurfaceClick, isPinMode }: MeshProps) {
  const bumpMap = useMemo(() => getBronzeBumpTexture(), [])
  const plaqueTex = useMemo(
    () =>
      createLabelTexture(
        [
          {
            text: 'CYT 2026 · EDITION 2/6',
            color: '#d4af63',
            font: 'bold 34px Georgia, serif',
            y: 76,
          },
        ],
        '#141418',
        512,
        128
      ),
    []
  )

  return (
    <group
      onClick={onSurfaceClick}
      onPointerOver={() => {
        if (isPinMode) document.body.style.cursor = 'crosshair'
      }}
      onPointerOut={() => {
        document.body.style.cursor = 'auto'
      }}
    >
      {/* 主體鎏金青銅拓撲流體 */}
      <mesh position={[0, 0.14, 0]} rotation={[0.25, 0.4, 0]} castShadow receiveShadow>
        <torusKnotGeometry args={[0.64, 0.21, 260, 48, 2, 3]} />
        <meshPhysicalMaterial
          color="#c59b48"
          bumpMap={bumpMap}
          bumpScale={0.012}
          metalness={0.9}
          roughness={0.22}
          clearcoat={0.45}
          clearcoatRoughness={0.18}
        />
      </mesh>

      {/* 內層古銅火烤綠鏽對比結構 */}
      <mesh position={[0, 0.14, 0]} rotation={[0.25, 0.4, 0]} scale={0.955}>
        <torusKnotGeometry args={[0.64, 0.16, 180, 32, 2, 3]} />
        <meshStandardMaterial
          color="#2c463f"
          bumpMap={bumpMap}
          bumpScale={0.02}
          metalness={0.62}
          roughness={0.58}
        />
      </mesh>

      {/* 不鏽鋼支撐柱 */}
      <mesh position={[0, -0.78, 0]} castShadow>
        <cylinderGeometry args={[0.045, 0.045, 0.46, 24]} />
        <meshStandardMaterial color="#2a2a2e" metalness={0.92} roughness={0.2} />
      </mesh>

      {/* 黑曜石收藏基座 + 版數銘牌 */}
      <mesh position={[0, -1.06, 0]} receiveShadow castShadow>
        <boxGeometry args={[1.25, 0.28, 1.05]} />
        <meshPhysicalMaterial
          color="#111114"
          roughness={0.18}
          metalness={0.15}
          clearcoat={0.7}
        />
      </mesh>
      <mesh position={[0, -1.06, 0.527]}>
        <planeGeometry args={[0.62, 0.12]} />
        <meshBasicMaterial map={plaqueTex} />
      </mesh>
    </group>
  )
}

/**
 * 3. 厚塗金箔油彩畫作（正面 6mm 立體刀觸肌理 + 翻轉背面可檢視亞麻內框與畫廊防偽背標！）
 */
export function ImpastoOilPainting({ onSurfaceClick, isPinMode }: MeshProps) {
  const { map, bumpMap, roughnessMap } = useMemo(() => getImpastoTextures(), [])
  const backStickerTex = useMemo(
    () =>
      createLabelTexture(
        [
          {
            text: 'ISLAND LIGHT GALLERY',
            color: '#1c1917',
            font: 'bold 30px Georgia, serif',
            y: 75,
          },
          {
            text: 'COA #ILG-2026-089 · 30F (72.5×91cm)',
            color: '#57534e',
            font: '22px sans-serif',
            y: 132,
          },
          {
            text: '✓ NFC VERIFIED ORIGINAL WORK',
            color: '#b45309',
            font: 'bold 22px sans-serif',
            y: 192,
          },
        ],
        '#f5f0e6',
        512,
        256
      ),
    []
  )

  return (
    <group
      onClick={onSurfaceClick}
      onPointerOver={() => {
        if (isPinMode) document.body.style.cursor = 'crosshair'
      }}
      onPointerOut={() => {
        document.body.style.cursor = 'auto'
      }}
    >
      {/* 胡桃木懸浮外框 (Floater Frame) */}
      <mesh position={[0, 0, -0.03]} castShadow receiveShadow>
        <boxGeometry args={[1.56, 1.94, 0.11]} />
        <meshStandardMaterial color="#241914" roughness={0.62} metalness={0.05} />
      </mesh>

      {/* 內層黑色懸浮陰影槽 */}
      <mesh position={[0, 0, -0.005]}>
        <boxGeometry args={[1.48, 1.86, 0.08]} />
        <meshStandardMaterial color="#09090b" roughness={0.9} />
      </mesh>

      {/* 厚塗油彩亞麻畫布正面 */}
      <mesh position={[0, 0, 0.04]} castShadow receiveShadow>
        <boxGeometry args={[1.42, 1.8, 0.035]} />
        <meshPhysicalMaterial
          map={map}
          bumpMap={bumpMap}
          bumpScale={0.065}
          roughnessMap={roughnessMap}
          roughness={0.42}
          metalness={0.18}
          clearcoat={0.55}
          clearcoatRoughness={0.28}
        />
      </mesh>

      {/* 畫作背面：比利時松木十字內框與畫廊防偽典藏背標 (藏家翻轉 180° 可驗明正身!) */}
      <group position={[0, 0, -0.088]} rotation={[0, Math.PI, 0]}>
        <mesh>
          <planeGeometry args={[1.44, 1.82]} />
          <meshStandardMaterial color="#8c755a" roughness={0.85} />
        </mesh>
        {/* 十字木內框結構 */}
        <mesh position={[0, 0, 0.012]}>
          <boxGeometry args={[1.38, 0.09, 0.02]} />
          <meshStandardMaterial color="#5c4733" roughness={0.78} />
        </mesh>
        <mesh position={[0, 0, 0.012]}>
          <boxGeometry args={[0.09, 1.76, 0.02]} />
          <meshStandardMaterial color="#5c4733" roughness={0.78} />
        </mesh>
        {/* 畫廊原作認證背標貼紙 */}
        <mesh position={[0.32, 0.42, 0.024]}>
          <planeGeometry args={[0.52, 0.28]} />
          <meshStandardMaterial map={backStickerTex} roughness={0.5} />
        </mesh>
      </group>
    </group>
  )
}
