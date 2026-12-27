import { useState } from 'react'
import {
  Award,
  CheckCircle2,
  CreditCard,
  MapPin,
  PackageCheck,
  QrCode,
  ShieldCheck,
  Smartphone,
  Truck,
  X,
} from 'lucide-react'
import { Artwork } from '../types/artwork'

interface CheckoutModalProps {
  artwork: Artwork
  modeLabel: string
  basePrice: number
  onClose: () => void
}

type DeliveryOption = 'meetup_otp' | 'art_courier' | 'standard_parcel'
type PaymentOption = 'line_pay' | 'credit_card'

export function CheckoutModal({
  artwork,
  modeLabel,
  basePrice,
  onClose,
}: CheckoutModalProps) {
  const [delivery, setDelivery] = useState<DeliveryOption>('meetup_otp')
  const [payment, setPayment] = useState<PaymentOption>('line_pay')
  const [meetupSlot, setMeetupSlot] = useState<string>(
    '台北大安 VIP 鑑賞室｜本週六 15:00'
  )
  const [address, setAddress] = useState<string>('台北市信義區松仁路 100 號 12 樓')
  const [installment, setInstallment] = useState<'full' | '6m'>('full')
  const [isPaid, setIsPaid] = useState<boolean>(false)

  // Shipping & full-value art insurance calculation
  const shippingFee =
    delivery === 'meetup_otp'
      ? 0
      : delivery === 'art_courier'
        ? Math.round(2800 + basePrice * 0.012) // 木箱打架 + 1.2% 全額藝術保價險
        : 280

  const totalAmount = basePrice + shippingFee
  const otpCode = '839 - 412'
  const coaSerial = `COA-2026-${artwork.id.slice(0, 4).toUpperCase()}-9941`

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4 overflow-y-auto">
      <div className="relative w-full max-w-2xl bg-[#111116] border border-white/15 rounded-3xl shadow-2xl overflow-hidden my-auto">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/10 bg-zinc-950/60">
          <div>
            <span className="text-[11px] text-amber-400 font-semibold uppercase tracking-wider">
              {modeLabel} · 價金保管履約保障 (Escrow)
            </span>
            <h3 className="font-serif-art text-xl font-bold text-stone-100">
              {isPaid ? '典藏憑證與交付核銷碼已簽發' : '選擇藝術品交付與付款方式'}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-full bg-zinc-900 hover:bg-zinc-800 text-stone-400 hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {!isPaid ? (
          <div className="p-6 space-y-6 max-h-[82vh] overflow-y-auto text-xs">
            {/* Order Summary Bar */}
            <div className="flex items-center justify-between bg-zinc-900/80 border border-white/10 rounded-2xl p-4">
              <div>
                <p className="font-serif-art text-base font-semibold text-stone-100">
                  {artwork.title}
                </p>
                <p className="text-stone-400 mt-0.5">
                  {artwork.artist} · {artwork.galleryName}
                </p>
              </div>
              <div className="text-right">
                <span className="text-stone-400 block">作品成交價</span>
                <span className="text-lg font-bold text-amber-300">
                  NT$ {basePrice.toLocaleString()}
                </span>
              </div>
            </div>

            {/* Step 1: Delivery Method (面交 OTP vs 專業保價專車宅配) */}
            <div className="space-y-2.5">
              <label className="text-sm font-semibold text-stone-200 block">
                1. 選擇交付方式（面交 / 宅配）
              </label>

              <div className="grid grid-cols-1 gap-2.5">
                {/* Option A: 面交 + Escrow OTP */}
                <button
                  type="button"
                  onClick={() => setDelivery('meetup_otp')}
                  className={`p-3.5 rounded-2xl border text-left transition cursor-pointer ${
                    delivery === 'meetup_otp'
                      ? 'bg-amber-500/12 border-amber-400 text-stone-100'
                      : 'bg-zinc-900/60 border-white/10 text-stone-300 hover:bg-zinc-900'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-sm flex items-center gap-2">
                      <MapPin className="w-4 h-4 text-amber-400" />
                      預約畫廊當面鑑賞交貨（附 6 位數 OTP 驗貨碼保護）
                    </span>
                    <span className="font-semibold text-emerald-300">免運費 NT$ 0</span>
                  </div>
                  <p className="mt-1 text-stone-400 leading-relaxed">
                    線上付款後款項由平台凍結保管；當場檢查真跡品相無誤，買家出示手機 6
                    位數交貨碼讓店家核銷後才撥款，杜絕假鈔與現場糾紛。
                  </p>
                  {delivery === 'meetup_otp' && (
                    <div
                      className="mt-2.5 pt-2.5 border-t border-white/10"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <select
                        value={meetupSlot}
                        onChange={(e) => setMeetupSlot(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl bg-zinc-950 border border-white/15 text-stone-100"
                      >
                        <option>台北大安 VIP 鑑賞室｜本週六 15:00</option>
                        <option>台北大安 VIP 鑑賞室｜本週日 14:00</option>
                        <option>台中西區合作展間｜下週三 16:00</option>
                      </select>
                    </div>
                  )}
                </button>

                {/* Option B: 專業藝術品保價專車 */}
                <button
                  type="button"
                  onClick={() => setDelivery('art_courier')}
                  className={`p-3.5 rounded-2xl border text-left transition cursor-pointer ${
                    delivery === 'art_courier'
                      ? 'bg-amber-500/12 border-amber-400 text-stone-100'
                      : 'bg-zinc-900/60 border-white/10 text-stone-300 hover:bg-zinc-900'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-sm flex items-center gap-2">
                      <Truck className="w-4 h-4 text-amber-400" />
                      專業藝術品保價專車宅配（白手套到府 + 木箱打架 + 全額保險）
                    </span>
                    <span className="font-semibold text-amber-300">
                      + NT$ {Math.round(2800 + basePrice * 0.012).toLocaleString()}
                    </span>
                  </div>
                  <p className="mt-1 text-stone-400">
                    恆溫氣墊專車配送、含訂製防震木箱與 100% 成交價藝術品運輸險（解決一般宅配不理賠高價藝術品痛點）。
                  </p>
                  {delivery === 'art_courier' && (
                    <div
                      className="mt-2.5 pt-2.5 border-t border-white/10"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <input
                        type="text"
                        value={address}
                        onChange={(e) => setAddress(e.target.value)}
                        placeholder="輸入宅配收件地址"
                        className="w-full px-3 py-2 rounded-xl bg-zinc-950 border border-white/15 text-stone-100"
                      />
                    </div>
                  )}
                </button>

                {/* Option C: 一般宅配 */}
                <button
                  type="button"
                  onClick={() => setDelivery('standard_parcel')}
                  className={`p-3.5 rounded-2xl border text-left transition cursor-pointer ${
                    delivery === 'standard_parcel'
                      ? 'bg-amber-500/12 border-amber-400 text-stone-100'
                      : 'bg-zinc-900/60 border-white/10 text-stone-300 hover:bg-zinc-900'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-sm flex items-center gap-2">
                      <PackageCheck className="w-4 h-4 text-stone-400" />
                      標準精裝宅配（黑貓宅急便）
                    </span>
                    <span className="font-semibold text-stone-300">+ NT$ 280</span>
                  </div>
                  <p className="mt-1 text-rose-300/80">
                    提醒：一般物流運送損壞理賠上限為 NT$ 20,000，高單價原作建議選用保價專車或面交。
                  </p>
                </button>
              </div>
            </div>

            {/* Step 2: Payment Method (LINE Pay vs Credit Card) */}
            <div className="space-y-2.5">
              <label className="text-sm font-semibold text-stone-200 block">
                2. 選擇付款方式（LINE Pay / 信用卡）
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setPayment('line_pay')}
                  className={`p-4 rounded-2xl border text-left transition cursor-pointer ${
                    payment === 'line_pay'
                      ? 'bg-[#06C755]/15 border-[#06C755] text-stone-100'
                      : 'bg-zinc-900/60 border-white/10 text-stone-300 hover:bg-zinc-900'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-sm flex items-center gap-2">
                      <Smartphone className="w-4 h-4 text-[#06C755]" />
                      LINE Pay 行動支付
                    </span>
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#06C755]/25 text-[#4ade80] font-semibold">
                      LINE POINTS 折抵支援
                    </span>
                  </div>
                  <p className="mt-1.5 text-stone-400">
                    一鍵喚起 LINE App 生物辨識付款，款項進入平台履約專戶保管。
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => setPayment('credit_card')}
                  className={`p-4 rounded-2xl border text-left transition cursor-pointer ${
                    payment === 'credit_card'
                      ? 'bg-amber-500/15 border-amber-400 text-stone-100'
                      : 'bg-zinc-900/60 border-white/10 text-stone-300 hover:bg-zinc-900'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-sm flex items-center gap-2">
                      <CreditCard className="w-4 h-4 text-amber-400" />
                      信用卡線上刷卡 (TapPay)
                    </span>
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300">
                      3D 驗證 / 分期
                    </span>
                  </div>
                  <p className="mt-1.5 text-stone-400">
                    支援 Visa / Master / JCB 一次付清，或藏家專屬 6 期零利率。
                  </p>
                </button>
              </div>

              {payment === 'credit_card' && (
                <div className="flex gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setInstallment('full')}
                    className={`px-3 py-1.5 rounded-lg border cursor-pointer ${
                      installment === 'full'
                        ? 'bg-amber-500/20 border-amber-400 text-amber-200'
                        : 'bg-zinc-900 border-white/10 text-stone-400'
                    }`}
                  >
                    一次付清 NT$ {totalAmount.toLocaleString()}
                  </button>
                  <button
                    type="button"
                    onClick={() => setInstallment('6m')}
                    className={`px-3 py-1.5 rounded-lg border cursor-pointer ${
                      installment === '6m'
                        ? 'bg-amber-500/20 border-amber-400 text-amber-200'
                        : 'bg-zinc-900 border-white/10 text-stone-400'
                    }`}
                  >
                    6 期 0 利率（每期 NT$ {Math.round(totalAmount / 6).toLocaleString()}）
                  </button>
                </div>
              )}
            </div>

            {/* Total & Pay CTA */}
            <div className="pt-4 border-t border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <span className="text-stone-400">應付總金額（含交付與保險）</span>
                <div className="text-2xl font-bold text-stone-50">
                  NT$ {totalAmount.toLocaleString()}
                </div>
              </div>

              <button
                onClick={() => setIsPaid(true)}
                className={`px-6 py-3.5 rounded-2xl font-bold text-sm transition cursor-pointer shadow-xl ${
                  payment === 'line_pay'
                    ? 'bg-[#06C755] hover:bg-[#05b34c] text-zinc-950'
                    : 'bg-amber-500 hover:bg-amber-400 text-zinc-950'
                }`}
              >
                {payment === 'line_pay'
                  ? `使用 LINE Pay 付款 NT$ ${totalAmount.toLocaleString()}`
                  : `確認信用卡授權付款 NT$ ${totalAmount.toLocaleString()}`}
              </button>
            </div>
          </div>
        ) : (
          /* Post-Payment Confirmation: Digital COA + Escrow Meetup OTP */
          <div className="p-6 space-y-5 text-xs">
            <div className="flex items-center gap-3 p-4 rounded-2xl bg-emerald-500/12 border border-emerald-500/35 text-emerald-200">
              <CheckCircle2 className="w-7 h-7 text-emerald-400 shrink-0" />
              <div>
                <p className="text-sm font-bold text-emerald-300">
                  已完成{' '}
                  {payment === 'line_pay' ? 'LINE Pay' : 'TapPay 信用卡'}{' '}
                  價金保管付款（NT$ {totalAmount.toLocaleString()}）
                </p>
                <p className="text-stone-300 mt-0.5">
                  款項現由第三方信託專戶凍結保管中，待您驗收作品無誤後才會撥款予畫廊。
                </p>
              </div>
            </div>

            {delivery === 'meetup_otp' && (
              <div className="p-4 rounded-2xl bg-zinc-900 border border-amber-500/40 flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="space-y-1">
                  <span className="text-amber-400 font-semibold flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4" />
                    面交當場驗貨核銷碼（驗貨滿意前請勿提前告知店家）
                  </span>
                  <p className="text-stone-400">預約時段：{meetupSlot}</p>
                  <div className="font-mono text-2xl font-bold tracking-widest text-stone-100 pt-1">
                    {otpCode}
                  </div>
                </div>
                <div className="w-20 h-20 rounded-xl bg-white text-zinc-950 flex flex-col items-center justify-center shrink-0">
                  <QrCode className="w-12 h-12" />
                  <span className="text-[9px] font-bold">ESCROW QR</span>
                </div>
              </div>
            )}

            {/* Digital Certificate of Authenticity (COA) Preview */}
            <div className="p-5 rounded-2xl bg-gradient-to-br from-[#1c1917] via-[#141418] to-[#1f1a12] border border-amber-500/35 space-y-3">
              <div className="flex items-center justify-between border-b border-amber-500/20 pb-3">
                <div className="flex items-center gap-2">
                  <Award className="w-5 h-5 text-amber-400" />
                  <span className="font-serif-art text-base font-bold text-amber-200">
                    CERTIFICATE OF AUTHENTICITY · 數位原作保證書
                  </span>
                </div>
                <span className="font-mono text-[11px] text-amber-400/90">
                  {coaSerial}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-3 text-stone-300">
                <div>
                  <span className="text-stone-500 block">典藏作品</span>
                  <span className="font-serif-art font-semibold text-stone-100">
                    {artwork.title}
                  </span>
                </div>
                <div>
                  <span className="text-stone-500 block">創作者 / 簽核藝廊</span>
                  <span>
                    {artwork.artist} · {artwork.galleryName}
                  </span>
                </div>
                <div>
                  <span className="text-stone-500 block">版數與媒材</span>
                  <span>{artwork.edition}</span>
                </div>
                <div>
                  <span className="text-stone-500 block">防偽數位指紋 (SHA-256)</span>
                  <span className="font-mono text-[10px] text-stone-400">
                    0x9f4c...e82a1b7d
                  </span>
                </div>
              </div>
            </div>

            <button
              onClick={onClose}
              className="w-full py-3 rounded-2xl bg-zinc-800 hover:bg-zinc-700 text-stone-100 font-semibold cursor-pointer"
            >
              返回 3D 藝文展間
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
