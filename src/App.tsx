import { useState } from 'react'
import { Box, Layers, Palette, ShieldCheck } from 'lucide-react'
import { ARTWORKS } from './data/artworks'
import { Artwork, Hotspot } from './types/artwork'
import { GalleryViewport } from './components/GalleryViewport'
import { TradePanel } from './components/TradePanel'
import { CheckoutModal } from './components/CheckoutModal'

export function App() {
  const [artworks, setArtworks] = useState<Artwork[]>(ARTWORKS)
  const [selectedId, setSelectedId] = useState<string>(ARTWORKS[0].id)
  const [activeHotspot, setActiveHotspot] = useState<Hotspot | null>(null)
  const [checkoutData, setCheckoutData] = useState<{
    modeLabel: string
    finalPrice: number
  } | null>(null)

  const currentArtwork =
    artworks.find((a) => a.id === selectedId) || artworks[0]

  const handleSelectArtwork = (id: string) => {
    setSelectedId(id)
    setActiveHotspot(null)
  }

  const handleAddHotspot = (newHs: Omit<Hotspot, 'id' | 'index'>) => {
    const created: Hotspot = {
      ...newHs,
      id: `hs-custom-${Date.now()}`,
      index: currentArtwork.hotspots.length + 1,
    }
    setArtworks((prev) =>
      prev.map((art) =>
        art.id === currentArtwork.id
          ? { ...art, hotspots: [...art.hotspots, created] }
          : art
      )
    )
    setActiveHotspot(created)
  }

  return (
    <div className="min-h-screen lg:h-screen flex flex-col bg-[#09090b] text-stone-100">
      {/* Top Museum Header & Exhibition Piece Switcher */}
      <header className="shrink-0 border-b border-white/10 bg-zinc-950/90 backdrop-blur-md px-4 lg:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-amber-300 to-amber-600 text-zinc-950 font-serif-art font-bold text-lg flex items-center justify-center shadow">
            A
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-serif-art text-lg font-bold tracking-wider text-stone-100">
                ATELIER 3D
              </span>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-300 border border-amber-500/30">
                立體策展藝廊 Prototype
              </span>
            </div>
            <p className="text-[11px] text-stone-400 hidden sm:block">
              3D 微距鑑賞 · 專業錨點導覽 · 蘇富比式競標 / 私密議價 · 履約保價交付
            </p>
          </div>
        </div>

        {/* Switch between 3 Distinct Artwork Categories */}
        <div className="flex items-center gap-1.5 overflow-x-auto py-0.5">
          {artworks.map((art) => {
            const active = art.id === currentArtwork.id
            const Icon =
              art.kind === 'ceramic'
                ? Box
                : art.kind === 'sculpture'
                  ? Layers
                  : Palette
            const typeBadge =
              art.kind === 'ceramic'
                ? '器物開片 3D'
                : art.kind === 'sculpture'
                  ? '鎏金雕塑 3D'
                  : '厚塗油畫 2.5D 光影'

            return (
              <button
                key={art.id}
                onClick={() => handleSelectArtwork(art.id)}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs transition cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-amber-500/15 border-amber-400 text-amber-200 shadow'
                    : 'bg-zinc-900/70 hover:bg-zinc-900 border-white/10 text-stone-400'
                }`}
              >
                <Icon className="w-3.5 h-3.5 text-amber-400" />
                <span className="font-medium">{art.title}</span>
                <span className="text-[10px] px-1.5 py-0.5 rounded bg-zinc-800 text-stone-300">
                  {typeBadge}
                </span>
              </button>
            )
          })}
        </div>

        <div className="hidden xl:flex items-center gap-2 text-xs text-stone-400">
          <ShieldCheck className="w-4 h-4 text-emerald-400" />
          <span>LINE Pay / TapPay 價金保管已串接模擬</span>
        </div>
      </header>

      {/* Main Split Exhibition Layout: Left 3D Stage + Right Curatorial & Trading Panel */}
      <main className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-12">
        <section className="lg:col-span-7 xl:col-span-8 min-h-[540px] lg:min-h-0">
          <GalleryViewport
            artwork={currentArtwork}
            activeHotspot={activeHotspot}
            onSelectHotspot={setActiveHotspot}
            onAddHotspot={handleAddHotspot}
          />
        </section>

        <aside className="lg:col-span-5 xl:col-span-4 min-h-0">
          <TradePanel
            artwork={currentArtwork}
            activeHotspot={activeHotspot}
            onSelectHotspot={(hs) => setActiveHotspot(hs)}
            onOpenCheckout={(params) => setCheckoutData(params)}
          />
        </aside>
      </main>

      {/* Checkout, Fulfillment & Digital COA Modal */}
      {checkoutData && (
        <CheckoutModal
          artwork={currentArtwork}
          modeLabel={checkoutData.modeLabel}
          basePrice={checkoutData.finalPrice}
          onClose={() => setCheckoutData(null)}
        />
      )}
    </div>
  )
}

export default App
