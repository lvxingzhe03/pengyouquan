import type { AssetKey } from './data/assets';

export type DemoMode = 'demo1' | 'demo2';

export type ScreenId =
  | 'discover'
  | 'moments'
  | 'promoH5'
  | 'store'
  | 'order'
  | 'wheel'
  | 'success'
  | 'orders'
  | 'verify';

export type FulfillMode = 'verify' | 'reserve';

export type VerifyStatus = 'pending' | 'verified';

export interface CategoryItem {
  id: string;
  label: string;
  sectionTitle: string;
}

export interface DishItem {
  id: string;
  cat: string;
  name: string;
  sub: string;
  price: number;
  largeExtra: number;
  img: AssetKey;
  isLottery: boolean;
  hideBadgeInMenu?: boolean;
}

export interface CartItem {
  key: string;
  dishId: string;
  name: string;
  img: AssetKey;
  size: '份' | '大份';
  spice: '不辣' | '微辣' | '中辣' | '特辣';
  unitPrice: number;
  qty: number;
  isLottery: boolean;
}

export interface SpecDraft {
  dishId: string;
  size: '份' | '大份';
  spice: '不辣' | '微辣' | '中辣' | '特辣';
  qty: number;
}

export interface OrderRecord {
  id: string;
  payNo: string; // e.g. U20261228160947393
  verifyCode: string; // "XXXX XXXX"
  createdAt: string;
  expiresAt: string;
  wxNickname: string;
  maskedPhone: string;
  diningMode: string;
  items: CartItem[];
  totalQty: number;
  totalPrice: number;
  fulfill: FulfillMode;
  reserveSlot: string;
  promoCode: string;
  verifyStatus: VerifyStatus;
  verifiedAt: string | null;
  hasLottery: boolean;
  drawIndex: number | null; // 1-based draw count in session
  prizeAmount: number | null;
  isGrandPrize: boolean;
  prizeShared: boolean;
  prizeSettled: boolean;
  prizeRevealed: boolean;
}

export type InfoSheetContent =
  | { kind: 'ad'; demo?: DemoMode }
  | { kind: 'rules' }
  | { kind: 'capsule' }
  | { kind: 'share'; orderId: string }
  | { kind: 'orderDetail'; orderId: string }
  | { kind: 'contact' }
  | null;
