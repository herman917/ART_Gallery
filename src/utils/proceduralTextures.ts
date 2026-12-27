import * as THREE from 'three'

let cachedCeladon: { map: THREE.CanvasTexture; bumpMap: THREE.CanvasTexture } | null = null
let cachedImpasto: {
  map: THREE.CanvasTexture
  bumpMap: THREE.CanvasTexture
  roughnessMap: THREE.CanvasTexture
} | null = null
let cachedBronzeBump: THREE.CanvasTexture | null = null

/**
 * Generates Ru-ware celadon glaze texture + ice-crackle (冰裂紋) bump map
 */
export function getCeladonTextures() {
  if (cachedCeladon) return cachedCeladon

  const size = 1024
  const colorCanvas = document.createElement('canvas')
  colorCanvas.width = size
  colorCanvas.height = size
  const ctx = colorCanvas.getContext('2d')!

  const bumpCanvas = document.createElement('canvas')
  bumpCanvas.width = size
  bumpCanvas.height = size
  const bCtx = bumpCanvas.getContext('2d')!

  // Base celadon gradient (雨過天青 with subtle warm sesame rim tone)
  const grad = ctx.createLinearGradient(0, 0, 0, size)
  grad.addColorStop(0, '#8ba8a2')
  grad.addColorStop(0.15, '#97b8b3')
  grad.addColorStop(0.55, '#89aca7')
  grad.addColorStop(0.92, '#73938e')
  grad.addColorStop(1, '#6a6258') // 鐵足微露胎色
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, size, size)

  bCtx.fillStyle = '#d8d8d8'
  bCtx.fillRect(0, 0, size, size)

  // Subtle glaze pooling clouds
  for (let i = 0; i < 160; i++) {
    const x = Math.random() * size
    const y = Math.random() * size
    const r = 30 + Math.random() * 90
    const g = ctx.createRadialGradient(x, y, 2, x, y, r)
    g.addColorStop(0, 'rgba(215, 235, 230, 0.08)')
    g.addColorStop(1, 'rgba(110, 145, 140, 0)')
    ctx.fillStyle = g
    ctx.fillRect(x - r, y - r, r * 2, r * 2)
  }

  // Ice-crackle network (蟬翼冰裂開片)
  const seeds: { x: number; y: number }[] = []
  for (let i = 0; i < 110; i++) {
    seeds.push({ x: Math.random() * size, y: Math.random() * size })
  }

  ctx.lineWidth = 1.1
  bCtx.lineWidth = 1.6

  seeds.forEach((s, idx) => {
    // Connect to 3 nearest neighbors to create organic polygonal crackle
    const neighbors = seeds
      .map((other, oIdx) => ({
        other,
        oIdx,
        dist: Math.hypot(other.x - s.x, other.y - s.y),
      }))
      .filter((n) => n.oIdx !== idx && n.dist < 185)
      .sort((a, b) => a.dist - b.dist)
      .slice(0, 3)

    neighbors.forEach(({ other }) => {
      const midX = (s.x + other.x) / 2 + (Math.random() - 0.5) * 18
      const midY = (s.y + other.y) / 2 + (Math.random() - 0.5) * 18

      // Golden/iron faint tea-stained crackle line
      ctx.strokeStyle =
        Math.random() > 0.35
          ? 'rgba(72, 85, 80, 0.38)'
          : 'rgba(168, 142, 105, 0.34)'
      ctx.beginPath()
      ctx.moveTo(s.x, s.y)
      ctx.quadraticCurveTo(midX, midY, other.x, other.y)
      ctx.stroke()

      bCtx.strokeStyle = 'rgba(50, 50, 50, 0.65)'
      bCtx.beginPath()
      bCtx.moveTo(s.x, s.y)
      bCtx.quadraticCurveTo(midX, midY, other.x, other.y)
      bCtx.stroke()
    })
  })

  const map = new THREE.CanvasTexture(colorCanvas)
  map.wrapS = THREE.RepeatWrapping
  map.wrapT = THREE.ClampToEdgeWrapping
  map.colorSpace = THREE.SRGBColorSpace

  const bumpMap = new THREE.CanvasTexture(bumpCanvas)
  bumpMap.wrapS = THREE.RepeatWrapping
  bumpMap.wrapT = THREE.ClampToEdgeWrapping

  cachedCeladon = { map, bumpMap }
  return cachedCeladon
}

/**
 * Generates thick Impasto Oil Painting color + physical height bumpMap + gold leaf roughnessMap
 */
export function getImpastoTextures() {
  if (cachedImpasto) return cachedImpasto

  const w = 1024
  const h = 1280

  const cCanvas = document.createElement('canvas')
  cCanvas.width = w
  cCanvas.height = h
  const ctx = cCanvas.getContext('2d')!

  const bCanvas = document.createElement('canvas')
  bCanvas.width = w
  bCanvas.height = h
  const bCtx = bCanvas.getContext('2d')!

  const rCanvas = document.createElement('canvas')
  rCanvas.width = w
  rCanvas.height = h
  const rCtx = rCanvas.getContext('2d')!

  // Linen canvas weave base
  ctx.fillStyle = '#141e2b'
  ctx.fillRect(0, 0, w, h)
  bCtx.fillStyle = '#404040'
  bCtx.fillRect(0, 0, w, h)
  rCtx.fillStyle = '#b0b0b0'
  rCtx.fillRect(0, 0, w, h)

  // Fine canvas threads
  bCtx.fillStyle = 'rgba(90,90,90,0.35)'
  for (let x = 0; x < w; x += 4) bCtx.fillRect(x, 0, 1, h)
  for (let y = 0; y < h; y += 4) bCtx.fillRect(0, y, w, 1)

  // Palette knife mountain & dawn sky strokes
  const palette = [
    { yRange: [0, 0.38], colors: ['#182638', '#243b55', '#3a5772', '#d4a359'] },
    { yRange: [0.28, 0.65], colors: ['#1f3447', '#2f4f63', '#e6b462', '#f3d08a', '#6b4e35'] },
    { yRange: [0.52, 1.0], colors: ['#101c26', '#1c2f3b', '#384e54', '#8f6b43', '#273a38'] },
  ]

  palette.forEach((band) => {
    for (let i = 0; i < 420; i++) {
      const x = Math.random() * w
      const y = (band.yRange[0] + Math.random() * (band.yRange[1] - band.yRange[0])) * h
      const len = 45 + Math.random() * 140
      const thick = 10 + Math.random() * 28
      // Mountain ridge angle
      const angle =
        y > h * 0.3 && y < h * 0.72
          ? (x < w * 0.52 ? -0.62 : 0.58) + (Math.random() - 0.5) * 0.35
          : (Math.random() - 0.5) * 0.25

      const color = band.colors[Math.floor(Math.random() * band.colors.length)]
      const isGoldLeaf = color === '#e6b462' || color === '#f3d08a'

      ctx.save()
      ctx.translate(x, y)
      ctx.rotate(angle)
      ctx.fillStyle = color
      ctx.fillRect(-len / 2, -thick / 2, len, thick)
      // Highlight ridge edge
      ctx.fillStyle = 'rgba(255,255,255,0.14)'
      ctx.fillRect(-len / 2, -thick / 2, len, 3)
      ctx.restore()

      // Physical impasto ridge height on bump map!
      bCtx.save()
      bCtx.translate(x, y)
      bCtx.rotate(angle)
      const bGrad = bCtx.createLinearGradient(0, -thick / 2, 0, thick / 2)
      bGrad.addColorStop(0, '#ffffff')
      bGrad.addColorStop(0.35, '#c8c8c8')
      bGrad.addColorStop(0.85, '#787878')
      bGrad.addColorStop(1, '#252525')
      bCtx.fillStyle = bGrad
      bCtx.fillRect(-len / 2, -thick / 2, len, thick)
      bCtx.restore()

      // Gold leaf spots are mirror-shiny (low roughness = dark on roughnessMap)
      if (isGoldLeaf) {
        rCtx.save()
        rCtx.translate(x, y)
        rCtx.rotate(angle)
        rCtx.fillStyle = '#1f1f1f'
        rCtx.fillRect(-len / 2, -thick / 2, len, thick)
        rCtx.restore()
      }
    }
  })

  // Dramatic thick central mountain peak knife strokes
  for (let i = 0; i < 95; i++) {
    const t = i / 95
    const peakX = w * 0.52 + (t - 0.5) * w * 0.68
    const peakY = h * 0.32 + Math.abs(t - 0.48) * h * 0.52 + (Math.random() - 0.5) * 35
    const isGold = Math.random() > 0.55

    ctx.save()
    ctx.translate(peakX, peakY)
    ctx.rotate(t < 0.48 ? -0.68 : 0.65)
    ctx.fillStyle = isGold ? '#eab863' : '#d8e2e8'
    ctx.fillRect(-55, -12, 110, 24)
    ctx.restore()

    bCtx.save()
    bCtx.translate(peakX, peakY)
    bCtx.rotate(t < 0.48 ? -0.68 : 0.65)
    bCtx.fillStyle = '#ffffff'
    bCtx.fillRect(-55, -12, 110, 10)
    bCtx.fillStyle = '#999999'
    bCtx.fillRect(-55, -2, 110, 14)
    bCtx.restore()

    if (isGold) {
      rCtx.save()
      rCtx.translate(peakX, peakY)
      rCtx.rotate(t < 0.48 ? -0.68 : 0.65)
      rCtx.fillStyle = '#101010'
      rCtx.fillRect(-55, -12, 110, 24)
      rCtx.restore()
    }
  }

  // Incised artist signature at bottom right ("S.Y.T 26" + red seal)
  ctx.font = 'italic bold 34px Georgia, serif'
  ctx.fillStyle = '#d6b37c'
  ctx.fillText('S.Y.T  26', w - 215, h - 75)

  bCtx.font = 'italic bold 34px Georgia, serif'
  bCtx.fillStyle = '#080808' // incised groove into thick paint!
  bCtx.fillText('S.Y.T  26', w - 215, h - 75)

  const map = new THREE.CanvasTexture(cCanvas)
  map.colorSpace = THREE.SRGBColorSpace
  const bumpMap = new THREE.CanvasTexture(bCanvas)
  const roughnessMap = new THREE.CanvasTexture(rCanvas)

  cachedImpasto = { map, bumpMap, roughnessMap }
  return cachedImpasto
}

/**
 * Brushed & patinated bronze micro-texture
 */
export function getBronzeBumpTexture() {
  if (cachedBronzeBump) return cachedBronzeBump

  const size = 512
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')!

  ctx.fillStyle = '#808080'
  ctx.fillRect(0, 0, size, size)

  for (let i = 0; i < 1800; i++) {
    const x = Math.random() * size
    const y = Math.random() * size
    const l = 15 + Math.random() * 60
    ctx.strokeStyle =
      Math.random() > 0.5 ? 'rgba(220,220,220,0.18)' : 'rgba(40,40,40,0.22)'
    ctx.lineWidth = 1 + Math.random() * 1.5
    ctx.beginPath()
    ctx.moveTo(x, y)
    ctx.lineTo(x + l, y + (Math.random() - 0.5) * 8)
    ctx.stroke()
  }

  const tex = new THREE.CanvasTexture(canvas)
  tex.wrapS = THREE.RepeatWrapping
  tex.wrapT = THREE.RepeatWrapping
  tex.repeat.set(4, 2)
  cachedBronzeBump = tex
  return tex
}
