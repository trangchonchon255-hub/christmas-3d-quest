export type RewardType = 'bouquet' | 'teddy' | 'music' | 'cocoa' | 'gingerbread';

export interface TileRewardDef {
  type: RewardType;
  name: string;
  emoji: string;
  description: string;
}

export const TILE_REWARDS: TileRewardDef[] = [
  {
    type: 'bouquet',
    name: 'Bó hoa tuyết & hồng',
    emoji: '💐',
    description: 'Bó hoa nhỏ lung linh sưởi ấm đêm đông',
  },
  {
    type: 'teddy',
    name: 'Gấu bông nhỏ ấm áp',
    emoji: '🧸',
    description: 'Chú gấu bông đội khăn đỏ siêu dễ thương',
  },
  {
    type: 'music',
    name: 'Đĩa nhạc phép thuật',
    emoji: '🎵',
    description: 'Mở khóa chuyển sang giai điệu Giáng Sinh mới!',
  },
  {
    type: 'cocoa',
    name: 'Ly Cacao Marshmallow',
    emoji: '☕',
    description: 'Tách cacao nóng ngọt lịm thơm mùi quế',
  },
  {
    type: 'gingerbread',
    name: 'Bánh quy gừng Trái Tim',
    emoji: '🍪',
    description: 'Chiếc bánh quy gừng phủ kem đường ngọt ngào',
  },
];

export type SpecialTileType = 'hold_heart' | 'magic_wind' | 'air_kiss';

export interface SpecialTileDef {
  type: SpecialTileType;
  title: string;
  subtitle: string;
  emoji: string;
}

export const SPECIAL_GOLD_TILES: Record<number, SpecialTileDef> = {
  4: {
    type: 'hold_heart',
    title: 'Gửi Hơi Ấm Lên Đỉnh Núi',
    subtitle: 'Giữ nút Trái Tim đủ 3 giây để truyền hơi ấm xuyên màn tuyết nhé!',
    emoji: '💖',
  },
  8: {
    type: 'magic_wind',
    title: 'Cơn Gió Thần Kỳ',
    subtitle: 'Ngọn gió cực quang nâng bước bạn tiến thêm 1 bậc đá!',
    emoji: '🌬️',
  },
  11: {
    type: 'air_kiss',
    title: 'Nụ Hôn Gió Mùa Đông',
    subtitle: 'Thả một nụ hôn gió tạo cơn mưa trái tim 3D bay lên đỉnh núi!',
    emoji: '💋',
  },
};

export const DEFAULT_LOVE_COUPONS: string[] = [
  '1 buổi đi ăn món bạn chọn (bao trọn gói)',
  '1 cái ôm sạc pin vô điều kiện bất cứ lúc nào',
  '1 buổi xem phim & bắp rang bơ cùng nhau',
  '1 điều ước bất kỳ trong mùa Giáng Sinh này',
];

export const PLAYER_WHISPERS: string[] = [
  'Đợi xíu nhé, sắp lên tới rồi!',
  'Tuyết rơi đẹp quá đi mất ✨',
  'Mỗi bước chân đều nhớ tới bạn ♥',
  'Trời lạnh nhưng tim ấm lắm!',
];

export const PARTNER_WHISPERS: string[] = [
  'Trên đỉnh gió lạnh lắm, mau lên ôm cái nào!',
  'Mình đang chờ bạn dưới cây thông nè 🎄',
  'Cố lên nhé, còn chút nữa thôi!',
  'Bầu trời cực quang hôm nay đẹp quá ♥',
];
