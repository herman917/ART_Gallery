export type ArtworkKind = 'ceramic' | 'sculpture' | 'impasto'

export type SaleMode = 'auction' | 'offer' | 'fixed'

export type HotspotTag = '工藝細節' | '落款印記' | '保存狀況' | '材質肌理'

export interface Hotspot {
  id: string
  index: number
  title: string
  tag: HotspotTag
  description: string
  position: [number, number, number]
  cameraPosition: [number, number, number]
  cameraTarget: [number, number, number]
}

export interface BidRecord {
  id: string
  bidder: string
  amount: number
  time: string
  isPreAuth: boolean
  extendedSoftClose?: boolean
}

export interface OfferRecord {
  id: string
  amount: number
  note: string
  status: 'pending' | 'countered' | 'accepted'
  counterAmount?: number
  galleryReply?: string
  createdAt: string
}

export interface Artwork {
  id: string
  title: string
  englishTitle: string
  artist: string
  galleryName: string
  galleryVerified: boolean
  year: string
  medium: string
  dimensions: string
  dimensionsCm: { width: number; height: number; depth: number }
  edition: string
  kind: ArtworkKind
  defaultSaleMode: SaleMode
  curatorStatement: string
  conditionReport: string
  provenance: string[]
  // Pricing & Auction
  fixedPrice: number
  vipDiscountRate: number // e.g. 0.92 for 8% off
  vipCode: string
  startingBid: number
  currentBid: number
  bidIncrement: number
  preAuthDeposit: number
  reserveMet: boolean
  suggestedOfferMin: number
  hotspots: Hotspot[]
  initialBids: BidRecord[]
}
