export type HairStyle = 'long' | 'short' | 'ponytail' | 'twintails' | 'bun';
export type AccessoryType = 'bow' | 'santaHat' | 'beret' | 'earmuffs';

export interface FemaleChibiDNA {
  hairStyle: HairStyle;
  hairColor: string;
  skinTone: string;
  outfitColor: string;
  accessory: AccessoryType;
  hasGlasses: boolean;
}

export const DEFAULT_FEMALE_DNA: FemaleChibiDNA = {
  hairStyle: 'long',
  hairColor: '#451a03',
  skinTone: '#fde2c8',
  outfitColor: '#be123c',
  accessory: 'santaHat',
  hasGlasses: false,
};

export const HAIR_STYLE_OPTIONS: Array<{ value: HairStyle; label: string }> = [
  { value: 'long', label: 'Tóc dài' },
  { value: 'short', label: 'Tóc ngắn' },
  { value: 'ponytail', label: 'Đuôi ngựa' },
  { value: 'twintails', label: 'Hai bím' },
  { value: 'bun', label: 'Búi cao' },
];

export const ACCESSORY_OPTIONS: Array<{ value: AccessoryType; label: string }> = [
  { value: 'santaHat', label: 'Mũ Noel' },
  { value: 'bow', label: 'Nơ xinh' },
  { value: 'beret', label: 'Mũ nồi' },
  { value: 'earmuffs', label: 'Bịt tai' },
];

export const HAIR_COLOR_SWATCHES = [
  '#1e293b', // Đen tuyền
  '#451a03', // Nâu hạt dẻ
  '#7c2d12', // Nâu đồng
  '#a16207', // Vàng mật ong
  '#9d174d', // Đỏ rượu vang
  '#fbcfe8', // Hồng pastel
];

export const SKIN_TONE_SWATCHES = [
  '#fff0e2',
  '#fde2c8',
  '#f5cca9',
  '#e3af84',
  '#c98f63',
];

export const OUTFIT_COLOR_SWATCHES = [
  '#be123c', // Đỏ Noel
  '#e11d48', // Hồng dâu
  '#15803d', // Xanh thông
  '#0284c7', // Xanh băng
  '#7e22ce', // Tím mộng mơ
  '#d97706', // Vàng hổ phách
];
