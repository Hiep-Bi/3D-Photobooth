export type AccessorySlot = 'head' | 'face' | 'hand';

export type HeadAccessoryId =
  | 'none'
  | 'santa-hat'
  | 'reindeer-antlers'
  | 'non-la'
  | 'khan-dong'
  | 'bunny-hood'
  | 'capybara-orange';

export type FaceAccessoryId =
  | 'none'
  | 'sunglasses'
  | 'thug-life'
  | 'round-glasses';

export type HandAccessoryId =
  | 'none'
  | 'boba-tea'
  | 'ca-phe-sua'
  | 'football'
  | 'wooden-sword'
  | 'paper-fan'
  | 'red-envelope'
  | 'christmas-gift';

export interface Accessory3DItem<T extends string> {
  id: T;
  name: string;
  subtitle: string;
  swatchColor: string;
  slot: AccessorySlot;
}

export const ACCESSORY_SLOT_TABS: { id: AccessorySlot; name: string }[] = [
  { id: 'head', name: 'Đội đầu 3D' },
  { id: 'face', name: 'Đeo mặt 3D' },
  { id: 'hand', name: 'Cầm tay 3D' },
];

export const HEAD_ACCESSORIES_3D: Accessory3DItem<HeadAccessoryId>[] = [
  {
    id: 'none',
    name: 'Không đội',
    subtitle: 'Để tóc tự nhiên',
    swatchColor: '#52525B',
    slot: 'head',
  },
  {
    id: 'santa-hat',
    name: 'Mũ Ông Già Noel',
    subtitle: 'Đỏ viền bông trắng',
    swatchColor: '#DC2626',
    slot: 'head',
  },
  {
    id: 'reindeer-antlers',
    name: 'Bờm Sừng Tuần Lộc',
    subtitle: 'Bờm sừng Noel đáng yêu',
    swatchColor: '#8B5A2B',
    slot: 'head',
  },
  {
    id: 'non-la',
    name: 'Nón Lá Việt Nam',
    subtitle: 'Lá cọ vàng nhạt quai đỏ',
    swatchColor: '#E5C687',
    slot: 'head',
  },
  {
    id: 'khan-dong',
    name: 'Khăn Đóng Cổ Trang',
    subtitle: 'Xếp tầng hoàng gia',
    swatchColor: '#B91C22',
    slot: 'head',
  },
  {
    id: 'bunny-hood',
    name: 'Mũ Tai Thỏ Hồng',
    subtitle: 'Tai thỏ cao siêu cưng',
    swatchColor: '#F472B6',
    slot: 'head',
  },
  {
    id: 'capybara-orange',
    name: 'Quả Quýt Đội Đầu',
    subtitle: 'Vibe Capybara bất biến',
    swatchColor: '#F97316',
    slot: 'head',
  },
];

export const FACE_ACCESSORIES_3D: Accessory3DItem<FaceAccessoryId>[] = [
  {
    id: 'none',
    name: 'Không đeo',
    subtitle: 'Gương mặt tự nhiên',
    swatchColor: '#52525B',
    slot: 'face',
  },
  {
    id: 'sunglasses',
    name: 'Kính Râm Đen',
    subtitle: 'Gọng đen mắt khói ngầu',
    swatchColor: '#18181B',
    slot: 'face',
  },
  {
    id: 'thug-life',
    name: 'Kính Pixel Thug Life',
    subtitle: '8-bit cực chất vô tri',
    swatchColor: '#0F172A',
    slot: 'face',
  },
  {
    id: 'round-glasses',
    name: 'Kính Cận Tròn',
    subtitle: 'Gọng kim loại thư sinh',
    swatchColor: '#D4AF37',
    slot: 'face',
  },
];

export const HAND_ACCESSORIES_3D: Accessory3DItem<HandAccessoryId>[] = [
  {
    id: 'none',
    name: 'Tay không',
    subtitle: 'Tạo dáng tự do',
    swatchColor: '#52525B',
    slot: 'hand',
  },
  {
    id: 'boba-tea',
    name: 'Ly Trà Sữa Ống Hút',
    subtitle: 'Full trân châu đường đen',
    swatchColor: '#D6A87C',
    slot: 'hand',
  },
  {
    id: 'ca-phe-sua',
    name: 'Ly Cà Phê Sữa Đá',
    subtitle: 'Đậm vị Sài Gòn',
    swatchColor: '#7C4D2B',
    slot: 'hand',
  },
  {
    id: 'football',
    name: 'Quả Bóng Đá',
    subtitle: 'Ra sân quẩy hết mình',
    swatchColor: '#F8FAFC',
    slot: 'hand',
  },
  {
    id: 'wooden-sword',
    name: 'Kiếm Gỗ Cổ Trang',
    subtitle: 'Vibe đại hiệp giang hồ',
    swatchColor: '#B45309',
    slot: 'hand',
  },
  {
    id: 'paper-fan',
    name: 'Quạt Giấy',
    subtitle: 'Quạt xếp đỏ ánh vàng',
    swatchColor: '#DC2626',
    slot: 'hand',
  },
  {
    id: 'red-envelope',
    name: 'Bao Lì Xì Đỏ',
    subtitle: 'Lộc xuân may mắn 2026',
    swatchColor: '#EF4444',
    slot: 'hand',
  },
  {
    id: 'christmas-gift',
    name: 'Hộp Quà Noel',
    subtitle: 'Quà giáng sinh thắt nơ',
    swatchColor: '#16A34A',
    slot: 'hand',
  },
];
