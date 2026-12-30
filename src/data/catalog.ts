import type { CategoryItem, DishItem, ScreenId } from '../types';

export const CORE_FLOW_ORDER: ScreenId[] = [
  'discover',
  'moments',
  'store',
  'order',
  'success',
];

export const FLOW_STEPS: { id: ScreenId; num: number; label: string }[] = [
  { id: 'discover', num: 1, label: '发现' },
  { id: 'moments', num: 2, label: '朋友圈' },
  { id: 'store', num: 3, label: '辣湘好小程序' },
  { id: 'order', num: 4, label: '订单详情' },
  { id: 'success', num: 5, label: '核销与开奖' },
];

export const RESERVE_SLOTS = [
  '今天 18:30',
  '今天 19:00',
  '今天 19:30',
  '明天 12:00',
  '明天 12:30',
];

export const SIZES: Array<'份' | '大份'> = ['份', '大份'];
export const SPICES: Array<'不辣' | '微辣' | '中辣' | '特辣'> = [
  '不辣',
  '微辣',
  '中辣',
  '特辣',
];

export const CATEGORIES: CategoryItem[] = [
  { id: 'lottery', label: '抽奖', sectionTitle: '' },
  { id: 'chef', label: '主厨甄选', sectionTitle: '主厨甄选' },
  { id: 'must', label: '八大必点', sectionTitle: '八大必点' },
  { id: 'hunan', label: '湖南家乡\n味', sectionTitle: '湖南家乡味' },
  { id: 'rice', label: '经典下饭\n菜', sectionTitle: '经典下饭菜' },
  { id: 'steam', label: '蒸的营养', sectionTitle: '蒸的营养' },
  { id: 'veg', label: '田园时蔬', sectionTitle: '田园时蔬' },
  { id: 'pickle', label: '乡里自制\n酱菜', sectionTitle: '乡里自制酱菜' },
];

export const DISHES: DishItem[] = [
  {
    id: 'shrimp',
    cat: 'lottery',
    name: '干煸基尾虾',
    sub: '',
    price: 49,
    largeExtra: 18,
    img: 'dish1_shrimp',
    isLottery: true,
    hideBadgeInMenu: true,
  },
  {
    id: 'chili_pork',
    cat: 'chef',
    name: '2.0版辣椒炒肉',
    sub: '',
    price: 42,
    largeExtra: 14,
    img: 'dish2_pork',
    isLottery: false,
  },
  {
    id: 'fish_head',
    cat: 'must',
    name: '剁椒鱼头',
    sub: '鲜嫩剁椒 · 现点现蒸',
    price: 68,
    largeExtra: 22,
    img: 'dish_fish',
    isLottery: true,
  },
  {
    id: 'braised_pork',
    cat: 'hunan',
    name: '毛氏红烧肉',
    sub: '肥而不腻 · 砂锅慢焖',
    price: 56,
    largeExtra: 18,
    img: 'dish_pork_braised',
    isLottery: false,
  },
  {
    id: 'yellow_beef',
    cat: 'rice',
    name: '小炒黄牛肉',
    sub: '湘味爆炒 · 下饭神器',
    price: 58,
    largeExtra: 18,
    img: 'dish_beef',
    isLottery: false,
  },
  {
    id: 'steamed_ribs',
    cat: 'steam',
    name: '粉蒸排骨',
    sub: '五香米蒸 · 原汁鲜香',
    price: 46,
    largeExtra: 15,
    img: 'dish_ribs',
    isLottery: false,
  },
  {
    id: 'cabbage',
    cat: 'veg',
    name: '干锅手撕包菜',
    sub: '脆嫩爽口 · 猪油爆香',
    price: 26,
    largeExtra: 8,
    img: 'dish_cabbage',
    isLottery: false,
  },
  {
    id: 'pepper_egg',
    cat: 'pickle',
    name: '擂辣椒皮蛋',
    sub: '手工现擂 · 家乡风味',
    price: 22,
    largeExtra: 6,
    img: 'dish_pepper_egg',
    isLottery: false,
  },
];

export const DEFAULT_SAMPLE_CART_ITEM = {
  key: 'shrimp__份__微辣',
  dishId: 'shrimp',
  name: '干煸基尾虾',
  img: 'dish1_shrimp' as const,
  size: '份' as const,
  spice: '微辣' as const,
  unitPrice: 49,
  qty: 1,
  isLottery: true,
};
