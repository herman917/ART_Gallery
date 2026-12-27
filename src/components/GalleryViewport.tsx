import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { Canvas, ThreeEvent, useFrame, useThree } from '@react-three/fiber'
import {
  ContactShadows,
  Environment,
  Html,
  Lightformer,
  Line,
  OrbitControls,
} from '@react-three/drei'
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib'
import {
  Compass,
  Eye,
  Lightbulb,
  MapPinPlus,
  RotateCcw,
  Ruler,
  Sparkles,
  X,
} from 'lucide-react'
import { Artwork, Hotspot, HotspotTag } from '../types/artwork'
import {
  BronzeFluidSculpture,
  CeladonLotusBowl,
  ImpastoOilPainting,
} from './ArtworkMeshes'

interface GalleryViewportProps {
  artwork: Artwork
  activeHotspot: Hotspot | null
  onSelectHotspot: (hs: Hotspot | null) => void
  onAddHotspot: (hs: Omit<Hotspot, 'id' | 'index'>) => void
}

/**
 * Smooth camera flight controller when clicking a 3D Hotspot or Reset View
 */
function CameraFlightController({
  targetCamPos,
  targetLookAt,
  flightKey,
  autoRotate,
}: {
  targetCamPos: [number, number, number]
  targetLookAt: [number, number, number]
  flightKey: number
  autoRotate: boolean
}) {
  const controlsRef = useRef<OrbitControlsImpl>(null)
  const { camera } = useThree()
  const isFlyingRef = useRef(false)
  const goalPos = useRef(new THREE.Vector3(...targetCamPos))
  const goalTarget = useRef(new THREE.Vector3(...targetLookAt))

  useEffect(() => {
    goalPos.current.set(...targetCamPos)
    goalTarget.current.set(...targetLookAt)
    isFlyingRef.current = true
  }, [flightKey, targetCamPos, targetLookAt])

  useFrame((_, delta) => {
    if (!controlsRef.current) return
    if (isFlyingRef.current) {
      const step = 1 - Math.exp(-5.2 * delta)
      camera.position.lerp(goalPos.current, step)
      controlsRef.current.target.lerp(goalTarget.current, step)
      controlsRef.current.update()

      if (
        camera.position.distanceTo(goalPos.current) < 0.025 &&
        controlsRef.current.target.distanceTo(goalTarget.current) < 0.025
      ) {
        isFlyingRef.current = false
      }
    }
  })

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enableDamping
      dampingFactor={0.06}
      minDistance={0.95}
      maxDistance={6.5}
      autoRotate={autoRotate && !isFlyingRef.current}
      autoRotateSpeed={0.9}
      onStart={() => {
        // User manually grabbed canvas -> immediately cancel programmatic flight
        isFlyingRef.current = false
      }}
    />
  )
}

/**
 * 3D Real-world Dimension Scale Ruler Overlay (解決線上買藝術品不知實際大小痛點)
 */
function ScaleReferenceOverlay({ artwork }: { artwork: Artwork }) {
  const isPainting = artwork.kind === 'impasto'
  const halfW = isPainting ? 0.82 : 0.72
  const topY = isPainting ? 1.02 : 0.96
  const botY = isPainting ? -1.02 : -1.16

  return (
    <group>
      {/* Width dimension line */}
      <Line
        points={[
          [-halfW, botY - 0.14, 0.45],
          [halfW, botY - 0.14, 0.45],
        ]}
        color="#f59e0b"
        lineWidth={1.5}
      />
      <Html position={[0, botY - 0.24, 0.45]} center>
        <span className="px-2 py-0.5 rounded bg-zinc-950/90 border border-amber-500/40 text-[11px] text-amber-300 whitespace-nowrap font-mono">
          寬 W {artwork.dimensionsCm.width} cm
        </span>
      </Html>

      {/* Height dimension line */}
      <Line
        points={[
          [halfW + 0.18, botY, 0.2],
          [halfW + 0.18, topY, 0.2],
        ]}
        color="#f59e0b"
        lineWidth={1.5}
      />
      <Html position={[halfW + 0.45, (topY + botY) / 2, 0.2]} center>
        <span className="px-2 py-0.5 rounded bg-zinc-950/90 border border-amber-500/40 text-[11px] text-amber-300 whitespace-nowrap font-mono">
          高 H {artwork.dimensionsCm.height} cm
        </span>
      </Html>

      {/* Reference Everyday Object */}
      <group position={[-halfW - 0.55, botY, 0]}>
        <Line
          points={[
            [-0.14, 0, 0],
            [0.14, 0, 0],
            [0.14, 0.85, 0],
            [-0.14, 0.85, 0],
            [-0.14, 0, 0],
          ]}
          color="#78716c"
          lineWidth={1}
          dashed
          dashSize={0.05}
          gapSize={0.04}
        />
        <Html position={[0, 0.96, 0]} center>
          <span className="px-2 py-0.5 rounded bg-zinc-900/90 border border-white/15 text-[10px] text-stone-300 whitespace-nowrap">
            {isPainting ? '玄關邊桌高度參考 (85cm)' : '標準 30cm 比例尺參考'}
          </span>
        </Html>
      </group>
    </group>
  )
}

export function GalleryViewport({
  artwork,
  activeHotspot,
  onSelectHotspot,
  onAddHotspot,
}: GalleryViewportProps) {
  const [lightAngleDeg, setLightAngleDeg] = useState<number>(38)
  const [showHotspots, setShowHotspots] = useState<boolean>(true)
  const [showScale, setShowScale] = useState<boolean>(false)
  const [autoRotate, setAutoRotate] = useState<boolean>(true)
  const [isPinMode, setIsPinMode] = useState<boolean>(false)
  const [flightKey, setFlightKey] = useState<number>(0)

  // Draft new curator hotspot state when store clicks on 3D surface
  const [draftPin, setDraftPin] = useState<{
    position: [number, number, number]
    cameraPosition: [number, number, number]
    cameraTarget: [number, number, number]
  } | null>(null)
  const [draftTitle, setDraftTitle] = useState('')
  const [draftTag, setDraftTag] = useState<HotspotTag>('工藝細節')
  const [draftDesc, setDraftDesc] = useState('')

  const defaultCamPos: [number, number, number] =
    artwork.kind === 'impasto' ? [0, 0.05, 2.85] : [0, 0.55, 3.15]

  const currentCamPos = activeHotspot ? activeHotspot.cameraPosition : defaultCamPos
  const currentTarget: [number, number, number] = activeHotspot
    ? activeHotspot.cameraTarget
    : [0, -0.05, 0]

  // Reset camera & close draft pin when switching artworks
  useEffect(() => {
    setDraftPin(null)
    setIsPinMode(false)
    setAutoRotate(artwork.kind !== 'impasto')
    setFlightKey((k) => k + 1)
  }, [artwork.id, artwork.kind])

  // Trigger camera flight when activeHotspot changes
  useEffect(() => {
    if (activeHotspot) {
      setAutoRotate(false)
    }
    setFlightKey((k) => k + 1)
  }, [activeHotspot])

  const handleResetCamera = () => {
    onSelectHotspot(null)
    setFlightKey((k) => k + 1)
  }

  // Handle curator clicking 3D surface to drop a new professional annotation anchor
  const handleSurfaceClick = (e: ThreeEvent<MouseEvent>) => {
    if (!isPinMode) return
    e.stopPropagation()
    const pt = e.point
    const normal = e.face?.normal
      ? e.face.normal.clone().transformDirection(e.object.matrixWorld).normalize()
      : new THREE.Vector3(0, 0.3, 1).normalize()

    const camOffset = pt.clone().add(normal.multiplyScalar(1.35))
    // Keep camera reasonably accessible
    if (camOffset.length() < 1.15) {
      camOffset.normalize().multiplyScalar(1.45)
    }

    setDraftPin({
      position: [
        Number(pt.x.toFixed(3)),
        Number(pt.y.toFixed(3)),
        Number(pt.z.toFixed(3)),
      ],
      cameraPosition: [
        Number(camOffset.x.toFixed(3)),
        Number(camOffset.y.toFixed(3)),
        Number(camOffset.z.toFixed(3)),
      ],
      cameraTarget: [
        Number((pt.x * 0.6).toFixed(3)),
        Number((pt.y * 0.6).toFixed(3)),
        Number((pt.z * 0.6).toFixed(3)),
      ],
    })
    setAutoRotate(false)
  }

  const handleSaveNewHotspot = () => {
    if (!draftPin || !draftTitle.trim()) return
    onAddHotspot({
      title: draftTitle.trim(),
      tag: draftTag,
      description:
        draftDesc.trim() || '由駐店策展人標註之細節鑑賞重點，點擊即可聚焦檢視。',
      position: draftPin.position,
      cameraPosition: draftPin.cameraPosition,
      cameraTarget: draftPin.cameraTarget,
    })
    setDraftPin(null)
    setDraftTitle('')
    setDraftDesc('')
    setIsPinMode(false)
  }

  // Compute raking gallery spotlight position from angle slider (-75 to +75 deg)
  const rad = (lightAngleDeg * Math.PI) / 180
  const spotX = Math.sin(rad) * 4.2
  const spotZ = Math.cos(rad) * 3.6

  return (
    <div className="relative h-[540px] lg:h-full w-full bg-radial from-[#1b1b22] via-[#101014] to-[#070709] overflow-hidden select-none flex flex-col">
      {/* Top Floating Curatorial HUD */}
      <div className="absolute top-4 left-4 right-4 z-20 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
        <div className="flex items-center gap-2 pointer-events-auto bg-zinc-950/75 backdrop-blur-md border border-white/10 px-3.5 py-2 rounded-full text-xs text-stone-300 shadow-xl">
          <span className="inline-block w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
          <span className="font-medium text-stone-100">3D 博物館級微距展間</span>
          <span className="text-stone-500">|</span>
          <span className="hidden sm:inline text-stone-400">
            左鍵 360° 旋轉（可翻看底部/背面落款）・滾輪微距放大
          </span>
        </div>

        {/* Curator Add Pin Mode Button (讓店家實際體驗如何自己標註藝術專業說明) */}
        <div className="flex items-center gap-2 pointer-events-auto">
          <button
            onClick={() => {
              setIsPinMode((v) => !v)
              setDraftPin(null)
            }}
            className={`flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-medium transition cursor-pointer border shadow-lg ${
              isPinMode
                ? 'bg-amber-500 text-zinc-950 border-amber-300 ring-2 ring-amber-400/40'
                : 'bg-zinc-900/85 hover:bg-zinc-800 text-amber-300 border-amber-500/30'
            }`}
          >
            <MapPinPlus className="w-3.5 h-3.5" />
            {isPinMode ? '請點擊作品表面任一處釘選...' : '店家體驗：新增 3D 導覽錨點'}
          </button>
        </div>
      </div>

      {/* Curator Mode Banner */}
      {isPinMode && !draftPin && (
        <div className="absolute top-16 left-1/2 -translate-x-1/2 z-20 bg-amber-500/95 text-zinc-950 px-4 py-1.5 rounded-full text-xs font-semibold shadow-lg flex items-center gap-2">
          <Sparkles className="w-3.5 h-3.5" />
          店家策展模式已開啟：直接用滑鼠點擊作品上的「落款、釉面或筆觸」即可釘上立體解說錨點
        </div>
      )}

      {/* Three.js Canvas */}
      <div className="flex-1 w-full h-full">
        <Canvas
          shadows
          dpr={[1, 2]}
          camera={{ position: defaultCamPos, fov: 38, near: 0.1, far: 50 }}
        >
          <color attach="background" args={['#0b0b0e']} />
          <ambientLight intensity={0.45} />

          {/* Raking Museum Spotlight controlled by user slider */}
          <spotLight
            position={[spotX, 3.2, spotZ]}
            angle={0.52}
            penumbra={0.65}
            intensity={48}
            color="#fff5e4"
            castShadow
            shadow-mapSize-width={1024}
            shadow-mapSize-height={1024}
          />
          {/* Rim / Back light to separate silhouette & reveal ceramic bottom */}
          <directionalLight position={[-2.5, -1.8, -2.5]} intensity={1.15} color="#93c5fd" />
          <directionalLight position={[1.5, 2.2, 2.5]} intensity={0.9} color="#fde68a" />

          <Environment resolution={256}>
            <group rotation={[-Math.PI / 3, 0, 1]}>
              <Lightformer
                form="circle"
                intensity={3.5}
                rotation-x={Math.PI / 2}
                position={[0, 5, -9]}
                scale={3}
              />
              <Lightformer
                form="rect"
                intensity={2.2}
                rotation-y={Math.PI / 2}
                position={[-5, 1, -1]}
                scale={[10, 2, 1]}
              />
              <Lightformer
                form="rect"
                intensity={2.5}
                rotation-y={-Math.PI / 2}
                position={[10, 1, 0]}
                scale={[12, 3, 1]}
              />
              <Lightformer
                form="ring"
                color="#fde68a"
                intensity={1.8}
                position={[0, 3, 5]}
                scale={4}
              />
            </group>
          </Environment>

          <CameraFlightController
            targetCamPos={currentCamPos}
            targetLookAt={currentTarget}
            flightKey={flightKey}
            autoRotate={autoRotate}
          />

          {/* Render Active 3D Masterpiece */}
          <group position={[0, 0.05, 0]}>
            {artwork.kind === 'ceramic' && (
              <CeladonLotusBowl
                onSurfaceClick={handleSurfaceClick}
                isPinMode={isPinMode}
              />
            )}
            {artwork.kind === 'sculpture' && (
              <BronzeFluidSculpture
                onSurfaceClick={handleSurfaceClick}
                isPinMode={isPinMode}
              />
            )}
            {artwork.kind === 'impasto' && (
              <ImpastoOilPainting
                onSurfaceClick={handleSurfaceClick}
                isPinMode={isPinMode}
              />
            )}

            {/* 3D Spatial Curatorial Hotspots */}
            {showHotspots &&
              artwork.hotspots.map((hs) => {
                const isSelected = activeHotspot?.id === hs.id
                return (
                  <Html
                    key={hs.id}
                    position={hs.position}
                    center
                    distanceFactor={3.4}
                    zIndexRange={[10, 0]}
                  >
                    <button
                      onClick={(e) => {
                        e.stopPropagation()
                        onSelectHotspot(isSelected ? null : hs)
                      }}
                      title={hs.title}
                      className={`group relative flex items-center justify-center w-8 h-8 rounded-full font-semibold text-xs transition-all duration-300 cursor-pointer shadow-xl ${
                        isSelected
                          ? 'bg-amber-400 text-zinc-950 scale-125 ring-4 ring-amber-400/35'
                          : 'bg-zinc-950/85 text-amber-300 border border-amber-400/70 hover:bg-amber-400 hover:text-zinc-950 hover:scale-110'
                      }`}
                    >
                      {hs.index}
                      <span className="pointer-events-none absolute left-10 whitespace-nowrap px-2.5 py-1 rounded-md bg-zinc-950/95 border border-white/15 text-[11px] text-stone-100 opacity-0 group-hover:opacity-100 transition-opacity shadow-lg">
                        {hs.title}
                      </span>
                    </button>
                  </Html>
                )
              })}

            {/* Temporary Draft Pin Marker */}
            {draftPin && (
              <Html position={draftPin.position} center distanceFactor={3.4}>
                <div className="w-8 h-8 rounded-full bg-emerald-400 text-zinc-950 font-bold text-xs flex items-center justify-center ring-4 ring-emerald-400/40 animate-bounce">
                  +
                </div>
              </Html>
            )}

            {/* Scale Reference Dimension Overlay */}
            {showScale && <ScaleReferenceOverlay artwork={artwork} />}
          </group>

          <ContactShadows
            position={[0, -1.22, 0]}
            opacity={0.68}
            scale={6}
            blur={2.2}
            far={3.5}
          />
        </Canvas>
      </div>

      {/* Active Hotspot Curatorial Detail Floating Card */}
      {activeHotspot && (
        <div className="absolute bottom-20 left-4 right-4 sm:right-auto sm:max-w-md z-20 bg-zinc-950/90 backdrop-blur-xl border border-amber-500/35 rounded-2xl p-4 shadow-2xl animate-in fade-in slide-in-from-bottom-2">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-amber-400 text-zinc-950 text-xs font-bold flex items-center justify-center">
                {activeHotspot.index}
              </span>
              <span className="text-[11px] px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-300 border border-amber-500/25">
                {activeHotspot.tag}
              </span>
            </div>
            <button
              onClick={handleResetCamera}
              className="text-stone-400 hover:text-stone-100 text-xs flex items-center gap-1 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              拉回全景
            </button>
          </div>
          <h4 className="mt-2 font-serif-art text-lg font-semibold text-stone-100">
            {activeHotspot.title}
          </h4>
          <p className="mt-1.5 text-xs leading-relaxed text-stone-300">
            {activeHotspot.description}
          </p>

          {/* Quick next/prev hotspot navigation */}
          <div className="mt-3 pt-2.5 border-t border-white/10 flex items-center justify-between text-xs">
            <span className="text-stone-500">
              導覽點 {activeHotspot.index} / {artwork.hotspots.length}
            </span>
            <div className="flex items-center gap-1.5">
              {artwork.hotspots.map((h) => (
                <button
                  key={h.id}
                  onClick={() => onSelectHotspot(h)}
                  className={`px-2 py-0.5 rounded text-xs transition cursor-pointer ${
                    h.id === activeHotspot.id
                      ? 'bg-amber-400 text-zinc-950 font-semibold'
                      : 'bg-zinc-800 text-stone-300 hover:bg-zinc-700'
                  }`}
                >
                  #{h.index}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Store Curator Add Hotspot Drawer */}
      {draftPin && (
        <div className="absolute bottom-20 left-4 right-4 sm:right-auto sm:w-96 z-30 bg-zinc-950/95 backdrop-blur-xl border border-emerald-500/40 rounded-2xl p-4 shadow-2xl">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-emerald-400 flex items-center gap-1.5">
              <MapPinPlus className="w-4 h-4" />
              新增立體導覽錨點（已鎖定 3D 表面座標）
            </span>
            <button
              onClick={() => setDraftPin(null)}
              className="text-stone-400 hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="mt-3 space-y-2.5 text-xs">
            <div className="flex gap-1.5">
              {(['工藝細節', '材質肌理', '落款印記', '保存狀況'] as HotspotTag[]).map(
                (t) => (
                  <button
                    key={t}
                    onClick={() => setDraftTag(t)}
                    className={`px-2 py-1 rounded-md border cursor-pointer ${
                      draftTag === t
                        ? 'bg-emerald-500/20 border-emerald-400 text-emerald-300'
                        : 'bg-zinc-900 border-white/10 text-stone-400'
                    }`}
                  >
                    {t}
                  </button>
                )
              )}
            </div>
            <input
              type="text"
              value={draftTitle}
              onChange={(e) => setDraftTitle(e.target.value)}
              placeholder="錨點標題（例：圈足修坯刀痕、局部金箔折射）"
              className="w-full px-3 py-2 rounded-lg bg-zinc-900 border border-white/15 text-stone-100 focus:outline-none focus:border-emerald-400"
            />
            <textarea
              rows={2}
              value={draftDesc}
              onChange={(e) => setDraftDesc(e.target.value)}
              placeholder="輸入專業策展說明或品相報告..."
              className="w-full px-3 py-2 rounded-lg bg-zinc-900 border border-white/15 text-stone-100 focus:outline-none focus:border-emerald-400"
            />
            <button
              onClick={handleSaveNewHotspot}
              disabled={!draftTitle.trim()}
              className="w-full py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 disabled:opacity-40 text-zinc-950 font-semibold transition cursor-pointer"
            >
              儲存並釘上 3D 展品
            </button>
          </div>
        </div>
      )}

      {/* Bottom Museum Lighting & Inspection Control Bar */}
      <div className="relative z-20 bg-zinc-950/85 backdrop-blur-md border-t border-white/10 px-4 py-2.5 flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={handleResetCamera}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-white/10 text-stone-200 transition cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5 text-amber-400" />
            全景視角
          </button>

          <button
            onClick={() => setShowHotspots((v) => !v)}
            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border transition cursor-pointer ${
              showHotspots
                ? 'bg-amber-500/15 border-amber-500/40 text-amber-200'
                : 'bg-zinc-900 border-white/10 text-stone-400'
            }`}
          >
            <Eye className="w-3.5 h-3.5" />
            導覽錨點 ({artwork.hotspots.length})
          </button>

          <button
            onClick={() => setShowScale((v) => !v)}
            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border transition cursor-pointer ${
              showScale
                ? 'bg-amber-500/15 border-amber-500/40 text-amber-200'
                : 'bg-zinc-900 border-white/10 text-stone-400'
            }`}
          >
            <Ruler className="w-3.5 h-3.5" />
            真實尺寸比例尺
          </button>

          <button
            onClick={() => setAutoRotate((v) => !v)}
            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border transition cursor-pointer ${
              autoRotate
                ? 'bg-zinc-800 border-white/20 text-stone-100'
                : 'bg-zinc-900 border-white/10 text-stone-400'
            }`}
          >
            <Compass className="w-3.5 h-3.5" />
            自動環繞
          </button>
        </div>

        {/* Raking Gallery Light Slider (聚光燈斜射檢視釉面/油畫筆觸厚度) */}
        <div className="flex items-center gap-2.5 bg-zinc-900/90 border border-white/10 px-3 py-1.5 rounded-lg">
          <Lightbulb className="w-3.5 h-3.5 text-amber-400 shrink-0" />
          <span className="text-stone-300 whitespace-nowrap">
            美術館斜射聚光燈 ({lightAngleDeg > 0 ? `+${lightAngleDeg}°` : `${lightAngleDeg}°`})
          </span>
          <input
            type="range"
            min={-75}
            max={75}
            value={lightAngleDeg}
            onChange={(e) => setLightAngleDeg(Number(e.target.value))}
            className="w-24 sm:w-32 accent-amber-400 cursor-pointer"
          />
        </div>
      </div>
    </div>
  )
}
