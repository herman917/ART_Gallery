import { useEffect, useState } from 'react'
import {
  Award,
  CheckCircle2,
  Clock,
  FileCheck2,
  Flame,
  Gavel,
  Handshake,
  Lock,
  ShieldCheck,
  Sparkles,
  Tag,
  TimerReset,
} from 'lucide-react'
import {
  Artwork,
  BidRecord,
  Hotspot,
  OfferRecord,
  SaleMode,
} from '../types/artwork'

interface TradePanelProps {
  artwork: Artwork
  activeHotspot: Hotspot | null
  onSelectHotspot: (hs: Hotspot) => void
  onOpenCheckout: (params: {
    modeLabel: string
    finalPrice: number
  }) => void
}

export function TradePanel({
  artwork,
  activeHotspot,
  onSelectHotspot,
  onOpenCheckout,
}: TradePanelProps) {
  const [saleMode, setSaleMode] = useState<SaleMode>(artwork.defaultSaleMode)
  const [infoTab, setInfoTab] = useState<'curator' | 'condition' | 'provenance'>(
    'curator'
  )

  // Auction states
  const [bids, setBids] = useState<BidRecord[]>(artwork.initialBids)
  const [currentBid, setCurrentBid] = useState<number>(artwork.currentBid)
  const [customBidInput, setCustomBidInput] = useState<number>(
    artwork.currentBid + artwork.bidIncrement
  )
  const [secondsLeft, setSecondsLeft] = useState<number>(14 * 60 + 25) // 14m 25s
  const [isPreAuthed, setIsPreAuthed] = useState<boolean>(false)
  const [softCloseAlert, setSoftCloseAlert] = useState<string | null>(null)

  // Private Offer states
  const [offerInput, setOfferInput] = useState<number>(artwork.suggestedOfferMin)
  const [offerNote, setOfferNote] = useState<string>(
    '希望能預約本週六下午於畫廊 VIP 室當面鑑賞取件。'
  )
  const [activeOffer, setActiveOffer] = useState<OfferRecord | null>(null)

  // Fixed / VIP Discount states
  const [vipInput, setVipInput] = useState<string>('')
  const [vipApplied, setVipApplied] = useState<boolean>(false)

  // Sync state when switching artwork
  useEffect(() => {
    setSaleMode(artwork.defaultSaleMode)
    setBids(artwork.initialBids)
    setCurrentBid(artwork.currentBid)
    setCustomBidInput(artwork.currentBid + artwork.bidIncrement)
    setSecondsLeft(14 * 60 + 25)
    setSoftCloseAlert(null)
    setOfferInput(artwork.suggestedOfferMin)
    setActiveOffer(null)
    setVipInput('')
    setVipApplied(false)
  }, [artwork])

  // Live auction countdown timer
  useEffect(() => {
    const timer = setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0))
    }, 1000)
    return () => clearInterval(timer)
  }, [])

  const formatCountdown = (sec: number) => {
    const m = Math.floor(sec / 60)
    const s = sec % 60
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
  }

  const minNextBid = currentBid + artwork.bidIncrement

  const handlePlaceBid = (amount: number) => {
    if (amount < minNextBid) return
    let triggeredExtension = false

    // Soft-Close Mechanism: if under 3 minutes (180s), auto extend to +180s
    if (secondsLeft <= 180) {
      setSecondsLeft((prev) => prev + 180)
      triggeredExtension = true
      setSoftCloseAlert(
        '已觸發蘇富比式 Soft-Close 防秒殺機制：結標前 3 分鐘內出價，倒數自動延長 +03:00！'
      )
    } else {
      setSoftCloseAlert(null)
    }

    const newRecord: BidRecord = {
      id: `bid-${Date.now()}`,
      bidder: '您 (已驗證藏家)',
      amount,
      time: '剛剛',
      isPreAuth: true,
      extendedSoftClose: triggeredExtension,
    }

    setBids((prev) => [newRecord, ...prev])
    setCurrentBid(amount)
    setCustomBidInput(amount + artwork.bidIncrement)
  }

  const handleSubmitOffer = () => {
    if (offerInput <= 0) return
    setActiveOffer({
      id: `off-${Date.now()}`,
      amount: offerInput,
      note: offerNote,
      status: 'pending',
      createdAt: '剛剛送出・等待畫廊主理人回覆（24h 內有效）',
    })
  }

  const discountedFixedPrice = vipApplied
    ? Math.round(artwork.fixedPrice * artwork.vipDiscountRate)
    : artwork.fixedPrice

  return (
    <div className="h-full overflow-y-auto bg-[#0e0e12] border-l border-white/10 p-5 lg:p-6 space-y-6">
      {/* Gallery Badge & Artwork Title */}
      <div>
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs text-amber-300/90 bg-amber-500/10 border border-amber-500/25 px-2.5 py-1 rounded-full">
            <Award className="w-3.5 h-3.5" />
            {artwork.galleryName}
          </span>
          <span className="text-[11px] text-stone-400">{artwork.edition}</span>
        </div>

        <h1 className="mt-3 font-serif-art text-2xl font-bold text-stone-50 tracking-wide">
          {artwork.title}
        </h1>
        <p className="text-xs text-stone-400 italic font-serif-art">
          {artwork.englishTitle}
        </p>

        <div className="mt-3 grid grid-cols-2 gap-2 text-xs bg-zinc-900/70 border border-white/8 rounded-xl p-3">
          <div>
            <span className="text-stone-500 block">藝術家</span>
            <span className="text-stone-200 font-medium">{artwork.artist}</span>
          </div>
          <div>
            <span className="text-stone-500 block">創作年份 / 尺寸</span>
            <span className="text-stone-200 font-medium">
              {artwork.year} · {artwork.dimensions}
            </span>
          </div>
          <div className="col-span-2 pt-1 border-t border-white/5">
            <span className="text-stone-500 block">媒材與工藝</span>
            <span className="text-stone-300">{artwork.medium}</span>
          </div>
        </div>
      </div>

      {/* Quick 3D Hotspot Tour Chips */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-semibold text-stone-300 uppercase tracking-wider">
            立體策展導覽錨點（點擊鏡頭自動推進）
          </span>
        </div>
        <div className="grid grid-cols-1 gap-1.5">
          {artwork.hotspots.map((hs) => {
            const active = activeHotspot?.id === hs.id
            return (
              <button
                key={hs.id}
                onClick={() => onSelectHotspot(hs)}
                className={`flex items-center justify-between px-3 py-2 rounded-xl border text-left transition cursor-pointer ${
                  active
                    ? 'bg-amber-500/15 border-amber-400/60 text-amber-200'
                    : 'bg-zinc-900/60 hover:bg-zinc-900 border-white/8 text-stone-300'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span
                    className={`w-5 h-5 rounded-full text-[11px] font-bold flex items-center justify-center shrink-0 ${
                      active
                        ? 'bg-amber-400 text-zinc-950'
                        : 'bg-zinc-800 text-amber-300'
                    }`}
                  >
                    {hs.index}
                  </span>
                  <span className="text-xs font-medium truncate">{hs.title}</span>
                </div>
                <span className="text-[10px] px-2 py-0.5 rounded bg-zinc-800/90 text-stone-400 shrink-0 ml-2">
                  {hs.tag}
                </span>
              </button>
            )
          })}
        </div>
      </div>

      {/* 3-Mode Trading Switcher: 競標 / 私下議價 / 定價與折扣 */}
      <div className="bg-zinc-950 border border-white/12 rounded-2xl p-4 space-y-4 shadow-xl">
        <div className="grid grid-cols-3 gap-1 bg-zinc-900 p-1 rounded-xl text-xs">
          <button
            onClick={() => setSaleMode('auction')}
            className={`flex items-center justify-center gap-1.5 py-2 rounded-lg font-medium transition cursor-pointer ${
              saleMode === 'auction'
                ? 'bg-amber-500 text-zinc-950 shadow'
                : 'text-stone-400 hover:text-stone-200'
            }`}
          >
            <Gavel className="w-3.5 h-3.5" />
            即時競標
          </button>
          <button
            onClick={() => setSaleMode('offer')}
            className={`flex items-center justify-center gap-1.5 py-2 rounded-lg font-medium transition cursor-pointer ${
              saleMode === 'offer'
                ? 'bg-amber-500 text-zinc-950 shadow'
                : 'text-stone-400 hover:text-stone-200'
            }`}
          >
            <Handshake className="w-3.5 h-3.5" />
            私下議價
          </button>
          <button
            onClick={() => setSaleMode('fixed')}
            className={`flex items-center justify-center gap-1.5 py-2 rounded-lg font-medium transition cursor-pointer ${
              saleMode === 'fixed'
                ? 'bg-amber-500 text-zinc-950 shadow'
                : 'text-stone-400 hover:text-stone-200'
            }`}
          >
            <Tag className="w-3.5 h-3.5" />
            定價 / 折扣
          </button>
        </div>

        {/* MODE 1: AUCTION (蘇富比式 Soft-Close + Pre-Auth 押金) */}
        {saleMode === 'auction' && (
          <div className="space-y-3.5">
            <div className="flex items-end justify-between">
              <div>
                <span className="text-xs text-stone-400 flex items-center gap-1.5">
                  目前最高出價
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                    已達底價
                  </span>
                </span>
                <div className="text-2xl font-bold text-amber-300 tracking-tight mt-0.5">
                  NT$ {currentBid.toLocaleString()}
                </div>
                <span className="text-[11px] text-stone-500">
                  起標價 NT$ {artwork.startingBid.toLocaleString()} · 每刀加價 NT${' '}
                  {artwork.bidIncrement.toLocaleString()}
                </span>
              </div>

              <div className="text-right">
                <span className="text-[11px] text-stone-400 flex items-center justify-end gap-1">
                  <Clock className="w-3 h-3 text-amber-400" />
                  距離結標
                </span>
                <div
                  className={`font-mono text-xl font-bold ${
                    secondsLeft <= 180 ? 'text-rose-400 animate-pulse' : 'text-stone-100'
                  }`}
                >
                  {formatCountdown(secondsLeft)}
                </div>
                {secondsLeft > 180 && (
                  <button
                    onClick={() => setSecondsLeft(105)}
                    className="mt-0.5 text-[10px] text-amber-400 hover:underline flex items-center gap-1 ml-auto cursor-pointer"
                  >
                    <TimerReset className="w-3 h-3" />
                    快轉至最後 01:45 實測延長
                  </button>
                )}
              </div>
            </div>

            {softCloseAlert && (
              <div className="p-2.5 rounded-xl bg-amber-500/15 border border-amber-400/50 text-amber-200 text-xs flex items-start gap-2">
                <Flame className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <span>{softCloseAlert}</span>
              </div>
            )}

            {/* Credit card Pre-Auth gate (防假帳號棄標) */}
            {!isPreAuthed ? (
              <div className="p-3 rounded-xl bg-zinc-900 border border-amber-500/30 space-y-2">
                <div className="flex items-start gap-2 text-xs text-stone-300">
                  <ShieldCheck className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold text-stone-100">
                      防棄標保護：出價前須完成信用卡預授權圈存
                    </p>
                    <p className="text-stone-400 text-[11px] mt-0.5">
                      僅透過 TapPay 圈存押金額度{' '}
                      <strong className="text-amber-300">
                        NT$ {artwork.preAuthDeposit.toLocaleString()}
                      </strong>
                      （不實際扣款，未得標結標即刻自動解圈）。
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setIsPreAuthed(true)}
                  className="w-full py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-zinc-950 font-semibold text-xs transition cursor-pointer"
                >
                  一鍵模擬完成信用卡預授權（解鎖出價資格）
                </button>
              </div>
            ) : (
              <div className="space-y-2.5">
                <div className="flex items-center justify-between text-[11px] text-emerald-300 bg-emerald-500/10 border border-emerald-500/25 px-3 py-1.5 rounded-lg">
                  <span className="flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    已通過預授權保證金圈存 (NT$ {artwork.preAuthDeposit.toLocaleString()})
                  </span>
                  <span>可隨時出價</span>
                </div>

                <div className="flex gap-2">
                  <input
                    type="number"
                    step={artwork.bidIncrement}
                    min={minNextBid}
                    value={customBidInput}
                    onChange={(e) => setCustomBidInput(Number(e.target.value))}
                    className="flex-1 px-3 py-2 rounded-xl bg-zinc-900 border border-white/15 text-sm font-semibold text-stone-100 focus:outline-none focus:border-amber-400"
                  />
                  <button
                    onClick={() => handlePlaceBid(customBidInput)}
                    disabled={customBidInput < minNextBid}
                    className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 disabled:opacity-40 text-zinc-950 font-bold text-xs transition cursor-pointer whitespace-nowrap"
                  >
                    立即出價
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs">
                  <button
                    onClick={() => handlePlaceBid(minNextBid)}
                    className="py-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-white/10 text-stone-200 cursor-pointer"
                  >
                    +1 刀 (NT$ {minNextBid.toLocaleString()})
                  </button>
                  <button
                    onClick={() =>
                      handlePlaceBid(currentBid + artwork.bidIncrement * 2)
                    }
                    className="py-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-white/10 text-stone-200 cursor-pointer"
                  >
                    +2 刀 (NT${' '}
                    {(currentBid + artwork.bidIncrement * 2).toLocaleString()})
                  </button>
                </div>
              </div>
            )}

            {/* Live Bid Feed & Simulate Winning Checkout */}
            <div className="pt-2 border-t border-white/10 space-y-1.5">
              <div className="flex items-center justify-between text-[11px] text-stone-400">
                <span>即時競標紀錄 ({bids.length})</span>
                <button
                  onClick={() =>
                    onOpenCheckout({
                      modeLabel: '競標得標結算',
                      finalPrice: currentBid,
                    })
                  }
                  className="text-amber-400 hover:underline cursor-pointer"
                >
                  模擬得標進入結帳 →
                </button>
              </div>
              <div className="max-h-32 overflow-y-auto space-y-1.5 pr-1">
                {bids.map((b, i) => (
                  <div
                    key={b.id}
                    className={`flex items-center justify-between text-xs px-2.5 py-1.5 rounded-lg ${
                      i === 0
                        ? 'bg-amber-500/10 border border-amber-500/25 text-stone-100'
                        : 'bg-zinc-900/60 text-stone-400'
                    }`}
                  >
                    <div className="flex items-center gap-1.5">
                      <span>{b.bidder}</span>
                      {b.extendedSoftClose && (
                        <span className="text-[10px] px-1.5 py-0.2 bg-rose-500/20 text-rose-300 rounded">
                          +3m 延長
                        </span>
                      )}
                    </div>
                    <div className="text-right">
                      <span className="font-semibold">
                        NT$ {b.amount.toLocaleString()}
                      </span>
                      <span className="text-[10px] text-stone-500 ml-2">
                        {b.time}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* MODE 2: MAKE AN OFFER (私下議價 / 畫廊還價，不破壞公開行情) */}
        {saleMode === 'offer' && (
          <div className="space-y-3.5">
            <div className="flex items-baseline justify-between">
              <div>
                <span className="text-xs text-stone-400">畫廊定價參考</span>
                <div className="text-xl font-bold text-stone-200">
                  NT$ {artwork.fixedPrice.toLocaleString()}
                </div>
              </div>
              <span className="text-[11px] text-emerald-300 flex items-center gap-1">
                <Lock className="w-3 h-3" />
                出價金額全程保密不公開
              </span>
            </div>

            {!activeOffer ? (
              <div className="space-y-2.5 text-xs">
                <div>
                  <label className="text-stone-400 block mb-1">
                    您的私密出價 (建議區間 NT${' '}
                    {artwork.suggestedOfferMin.toLocaleString()} 起)
                  </label>
                  <input
                    type="number"
                    step={1000}
                    value={offerInput}
                    onChange={(e) => setOfferInput(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl bg-zinc-900 border border-white/15 text-sm font-semibold text-amber-300 focus:outline-none focus:border-amber-400"
                  />
                </div>
                <div>
                  <label className="text-stone-400 block mb-1">
                    給畫廊主理人的附言（如交貨期、面交需求）
                  </label>
                  <textarea
                    rows={2}
                    value={offerNote}
                    onChange={(e) => setOfferNote(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-zinc-900 border border-white/15 text-stone-200 focus:outline-none focus:border-amber-400"
                  />
                </div>
                <button
                  onClick={handleSubmitOffer}
                  className="w-full py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-zinc-950 font-bold transition cursor-pointer"
                >
                  送出私密議價要約
                </button>
              </div>
            ) : (
              <div className="space-y-3 text-xs">
                <div className="p-3 rounded-xl bg-zinc-900 border border-white/15 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-stone-400">您的出價金額</span>
                    <span className="font-bold text-sm text-stone-100">
                      NT$ {activeOffer.amount.toLocaleString()}
                    </span>
                  </div>
                  <p className="text-stone-400 text-[11px]">{activeOffer.createdAt}</p>

                  {activeOffer.status === 'countered' && activeOffer.counterAmount && (
                    <div className="mt-2 pt-2 border-t border-white/10 text-amber-200 space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="font-semibold">畫廊主理人還價 (Counter-Offer)</span>
                        <span className="text-base font-bold text-amber-300">
                          NT$ {activeOffer.counterAmount.toLocaleString()}
                        </span>
                      </div>
                      <p className="text-[11px] text-stone-300">
                        「{activeOffer.galleryReply}」
                      </p>
                    </div>
                  )}

                  {activeOffer.status === 'accepted' && (
                    <div className="mt-2 pt-2 border-t border-white/10 text-emerald-300 font-semibold">
                      ✓ 畫廊已接受您的出價！專屬議價金額已鎖定，請完成付款與交付設定。
                    </div>
                  )}
                </div>

                {/* Prototype Simulator: Test Gallery Owner Reply */}
                {activeOffer.status === 'pending' && (
                  <div className="p-2.5 rounded-xl bg-zinc-900/60 border border-dashed border-amber-500/40 space-y-2">
                    <span className="text-[11px] text-amber-300 block">
                      🧪 Prototype 互動測試：模擬店家後台收到議價後的回應
                    </span>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        onClick={() =>
                          setActiveOffer({
                            ...activeOffer,
                            status: 'accepted',
                          })
                        }
                        className="py-1.5 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-500/40 text-emerald-300 font-medium cursor-pointer"
                      >
                        模擬店家「接受出價」
                      </button>
                      <button
                        onClick={() =>
                          setActiveOffer({
                            ...activeOffer,
                            status: 'countered',
                            counterAmount: Math.round(
                              (activeOffer.amount + artwork.fixedPrice) / 2
                            ),
                            galleryReply:
                              '感謝您的青睞，此件為展覽主打原作，誠意讓價並附贈專業保價專車配送。',
                          })
                        }
                        className="py-1.5 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/40 text-amber-300 font-medium cursor-pointer"
                      >
                        模擬店家「禮貌還價」
                      </button>
                    </div>
                  </div>
                )}

                {activeOffer.status === 'accepted' && (
                  <button
                    onClick={() =>
                      onOpenCheckout({
                        modeLabel: '私下議價成交',
                        finalPrice: activeOffer.amount,
                      })
                    }
                    className="w-full py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-bold cursor-pointer"
                  >
                    以議價金額 NT$ {activeOffer.amount.toLocaleString()} 前往付款交付
                  </button>
                )}

                {activeOffer.status === 'countered' && activeOffer.counterAmount && (
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      onClick={() =>
                        onOpenCheckout({
                          modeLabel: '接受畫廊還價成交',
                          finalPrice: activeOffer.counterAmount!,
                        })
                      }
                      className="py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-zinc-950 font-bold cursor-pointer"
                    >
                      接受還價並結帳
                    </button>
                    <button
                      onClick={() => setActiveOffer(null)}
                      className="py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-stone-300 cursor-pointer"
                    >
                      重新出價
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* MODE 3: FIXED PRICE + VIP COLLECTOR DISCOUNT (定價 / 專屬折扣碼) */}
        {saleMode === 'fixed' && (
          <div className="space-y-3.5">
            <div>
              <span className="text-xs text-stone-400">典藏定價</span>
              <div className="flex items-baseline gap-2.5 mt-0.5">
                <span className="text-2xl font-bold text-amber-300">
                  NT$ {discountedFixedPrice.toLocaleString()}
                </span>
                {vipApplied && (
                  <span className="text-xs text-stone-500 line-through">
                    NT$ {artwork.fixedPrice.toLocaleString()}
                  </span>
                )}
              </div>
              {vipApplied && (
                <span className="inline-flex items-center gap-1 mt-1 text-[11px] text-emerald-300 bg-emerald-500/10 border border-emerald-500/25 px-2 py-0.5 rounded">
                  <Sparkles className="w-3 h-3" />
                  已套用藏家專屬禮遇 ({Math.round(artwork.vipDiscountRate * 100)} 折，現折 NT${' '}
                  {(artwork.fixedPrice - discountedFixedPrice).toLocaleString()})
                </span>
              )}
            </div>

            {/* VIP Code Input */}
            <div className="space-y-1.5 text-xs">
              <div className="flex items-center justify-between text-stone-400">
                <span>畫廊 VIP 禮遇折扣碼</span>
                <button
                  onClick={() => {
                    setVipInput(artwork.vipCode)
                    setVipApplied(true)
                  }}
                  className="text-amber-400 hover:underline cursor-pointer"
                >
                  點此帶入測試碼 `{artwork.vipCode}`
                </button>
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={vipInput}
                  onChange={(e) => setVipInput(e.target.value.toUpperCase())}
                  placeholder="輸入 VIP 禮遇碼"
                  className="flex-1 px-3 py-2 rounded-xl bg-zinc-900 border border-white/15 text-stone-100 focus:outline-none focus:border-amber-400"
                />
                <button
                  onClick={() => {
                    if (vipInput.trim() === artwork.vipCode) {
                      setVipApplied(true)
                    }
                  }}
                  className="px-3.5 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-stone-200 font-medium cursor-pointer"
                >
                  套用
                </button>
              </div>
            </div>

            <button
              onClick={() =>
                onOpenCheckout({
                  modeLabel: vipApplied ? 'VIP 禮遇直購典藏' : '定價直購典藏',
                  finalPrice: discountedFixedPrice,
                })
              }
              className="w-full py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-zinc-950 font-bold text-sm transition cursor-pointer shadow-lg"
            >
              立即典藏結帳（選擇面交 / 專車宅配）
            </button>
          </div>
        )}
      </div>

      {/* Curatorial Tabs: 策展論述 / 品相報告 / 來源流轉 */}
      <div className="space-y-3">
        <div className="flex border-b border-white/10 text-xs">
          {[
            { key: 'curator', label: '專業策展說明' },
            { key: 'condition', label: '品相報告 (Condition)' },
            { key: 'provenance', label: '來源流轉 & COA' },
          ].map((tab) => (
            <button
              key={tab.key}
              onClick={() =>
                setInfoTab(tab.key as 'curator' | 'condition' | 'provenance')
              }
              className={`pb-2.5 px-3 font-medium transition cursor-pointer border-b-2 ${
                infoTab === tab.key
                  ? 'border-amber-400 text-amber-300'
                  : 'border-transparent text-stone-400 hover:text-stone-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="text-xs leading-relaxed text-stone-300 bg-zinc-900/50 border border-white/6 rounded-xl p-3.5">
          {infoTab === 'curator' && <p>{artwork.curatorStatement}</p>}
          {infoTab === 'condition' && (
            <div className="space-y-2">
              <div className="flex items-center gap-1.5 text-emerald-300 font-medium">
                <FileCheck2 className="w-4 h-4" />
                駐店修復師檢驗簽核通過
              </div>
              <p>{artwork.conditionReport}</p>
            </div>
          )}
          {infoTab === 'provenance' && (
            <ul className="space-y-1.5 list-disc list-inside text-stone-300">
              {artwork.provenance.map((p, idx) => (
                <li key={idx}>{p}</li>
              ))}
              <li className="text-amber-300/90">
                成交後自動簽發防偽數位原作保證書（Digital COA）
              </li>
            </ul>
          )}
        </div>
      </div>
    </div>
  )
}
