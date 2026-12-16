export type Map3DId =
  | 'lobby'
  | 'phuoc-hai-beach'
  | 'tan-dinh-church'
  | 'apartment-42'
  | 'hanoi-train-street'
  | 'golden-bridge'
  | 'cai-rang-market'
  | 'notre-dame-noel'
  | 'post-office-diamond'
  | 'metro-line-1'
  | 'noel2026'
  | 'temple'
  | 'hoian'
  | 'stadium'
  | 'dalat'
  | 'studio';

export type TimeOfDayId = 'day' | 'sunset' | 'night';

export type MapRegionId =
  | 'saigon'
  | 'sea-mekong'
  | 'central-highlands'
  | 'north'
  | 'studio-festival';

export interface MapRegionCategory {
  id: MapRegionId;
  label: string;
  shortLabel: string;
  accentHex: string;
}

export const MAP_REGIONS: MapRegionCategory[] = [
  { id: 'saigon', label: 'Sài Gòn', shortLabel: 'Sài Gòn', accentHex: '#F59E0B' },
  {
    id: 'sea-mekong',
    label: 'Biển & Miền Tây',
    shortLabel: 'Biển · Miền Tây',
    accentHex: '#06B6D4',
  },
  {
    id: 'central-highlands',
    label: 'Miền Trung & Tây Nguyên',
    shortLabel: 'Miền Trung · TN',
    accentHex: '#EAB308',
  },
  { id: 'north', label: 'Miền Bắc', shortLabel: 'Miền Bắc', accentHex: '#EF4444' },
  {
    id: 'studio-festival',
    label: 'Studio & Lễ Hội',
    shortLabel: 'Studio · Lễ Hội',
    accentHex: '#EC4899',
  },
];

export interface TimeOfDayPreset {
  id: TimeOfDayId;
  label: string;
  skyTop: string;
  skyMid: string;
  skyHorizon: string;
  fogColor: string;
  hemiSkyColor: string;
  hemiGroundColor: string;
  hemiIntensity: number;
  sunColor: string;
  sunPosition: [number, number, number];
  sunIntensity: number;
  rimColor: string;
  rimIntensity: number;
  cloudColor: string;
  cloudOpacity: number;
  starOpacity: number;
  orbColor: string;
  orbPosition: [number, number, number];
  exposure: number;
}

export const TIME_OF_DAY_PRESETS: Record<TimeOfDayId, TimeOfDayPreset> = {
  day: {
    id: 'day',
    label: 'Sáng',
    skyTop: '#2E86DE',
    skyMid: '#74C0FC',
    skyHorizon: '#E0F2FE',
    fogColor: '#D6ECFA',
    hemiSkyColor: '#E0F4FF',
    hemiGroundColor: '#7C6D5C',
    hemiIntensity: 1.05,
    sunColor: '#FFFDF2',
    sunPosition: [12, 18, 10],
    sunIntensity: 2.35,
    rimColor: '#DFF4FF',
    rimIntensity: 0.72,
    cloudColor: '#FFFFFF',
    cloudOpacity: 0.92,
    starOpacity: 0,
    orbColor: '#FFF7CC',
    orbPosition: [18, 22, -26],
    exposure: 1.08,
  },
  sunset: {
    id: 'sunset',
    label: 'Hoàng hôn',
    skyTop: '#2B245B',
    skyMid: '#C85A6E',
    skyHorizon: '#FFB570',
    fogColor: '#F39B73',
    hemiSkyColor: '#FFBB8A',
    hemiGroundColor: '#5B3945',
    hemiIntensity: 0.98,
    sunColor: '#FF9E57',
    sunPosition: [-14, 7.5, -18],
    sunIntensity: 2.2,
    rimColor: '#FF8A65',
    rimIntensity: 0.85,
    cloudColor: '#FFD0B0',
    cloudOpacity: 0.88,
    starOpacity: 0.25,
    orbColor: '#FFD180',
    orbPosition: [-12, 7.5, -34],
    exposure: 1.05,
  },
  night: {
    id: 'night',
    label: 'Đêm',
    skyTop: '#060B1A',
    skyMid: '#121E3D',
    skyHorizon: '#233058',
    fogColor: '#131D38',
    hemiSkyColor: '#78A0E8',
    hemiGroundColor: '#242038',
    hemiIntensity: 0.78,
    sunColor: '#C9DCFF',
    sunPosition: [8, 16, 11],
    sunIntensity: 1.35,
    rimColor: '#9BC1FF',
    rimIntensity: 0.72,
    cloudColor: '#3B4B75',
    cloudOpacity: 0.48,
    starOpacity: 0.92,
    orbColor: '#FEF9DC',
    orbPosition: [16, 19, -30],
    exposure: 1.06,
  },
};

export type StudioBackdropId =
  | 'pastel-pink'
  | 'aquarium-blue'
  | 'retro-red'
  | 'black-gold';

export interface StudioBackdropOption {
  id: StudioBackdropId;
  name: string;
  wallColor: string;
  floorColor: string;
  skyColor: string;
  fogColor: string;
  accentColor: string;
  rimLightColor: string;
  keyIntensity: number;
  swatchHex: string;
}

export const STUDIO_BACKDROPS: StudioBackdropOption[] = [
  {
    id: 'pastel-pink',
    name: 'Hồng pastel',
    wallColor: '#F6C6D8',
    floorColor: '#F3B8CE',
    skyColor: '#FADAE6',
    fogColor: '#FADAE6',
    accentColor: '#EC4899',
    rimLightColor: '#FFE8F2',
    keyIntensity: 1.9,
    swatchHex: '#F6C6D8',
  },
  {
    id: 'aquarium-blue',
    name: 'Xanh Aquarium',
    wallColor: '#66BCE0',
    floorColor: '#52ABD2',
    skyColor: '#8AD0EC',
    fogColor: '#8AD0EC',
    accentColor: '#0284C7',
    rimLightColor: '#D6F5FF',
    keyIntensity: 1.95,
    swatchHex: '#5BB6DE',
  },
  {
    id: 'retro-red',
    name: 'Đỏ retro',
    wallColor: '#A9282A',
    floorColor: '#8F1E20',
    skyColor: '#7D191B',
    fogColor: '#7D191B',
    accentColor: '#F5C953',
    rimLightColor: '#FFD6A5',
    keyIntensity: 2.05,
    swatchHex: '#A9282A',
  },
  {
    id: 'black-gold',
    name: 'Đen Gold',
    wallColor: '#1E1D22',
    floorColor: '#161519',
    skyColor: '#141317',
    fogColor: '#141317',
    accentColor: '#F2C14E',
    rimLightColor: '#FFD573',
    keyIntensity: 2.25,
    swatchHex: '#1F1E24',
  },
];

export interface WalkBounds {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
}

export interface CheckInSpot {
  id: string;
  name: string;
  playerPos: [number, number, number];
  cameraPos: [number, number, number];
  lookAt: [number, number, number];
}

export interface Map3DConfig {
  id: Map3DId;
  name: string;
  region: string;
  regionCategory: MapRegionId;
  shortName: string;
  tagline: string;
  coordinates: string;
  defaultTimeOfDay: TimeOfDayId;
  isHot?: boolean;
  skyColor: string;
  fogColor: string;
  fogNear: number;
  fogFar: number;
  hemiSkyColor: string;
  hemiGroundColor: string;
  sunColor: string;
  sunPosition: [number, number, number];
  sunIntensity: number;
  accentColor: string;
  swatchGradient: [string, string];
  bounds: WalkBounds;
  spots: CheckInSpot[];
}

export interface LobbyPortalConfig {
  id: string;
  targetMapId: Map3DId;
  emoji: string;
  label: string;
  color: string;
  secondaryColor: string;
  position: [number, number, number];
  rotationY: number;
}

export const LOBBY_PORTALS: LobbyPortalConfig[] = [
  {
    id: 'portal-notre-dame',
    targetMapId: 'notre-dame-noel',
    emoji: '⛪',
    label: 'Đức Bà Noel',
    color: '#F59E0B',
    secondaryColor: '#EF4444',
    position: [-5.1, 0, -2.15],
    rotationY: 0.62,
  },
  {
    id: 'portal-phuoc-hai',
    targetMapId: 'phuoc-hai-beach',
    emoji: '🏖️',
    label: 'Phước Hải',
    color: '#06B6D4',
    secondaryColor: '#F97316',
    position: [-2.75, 0, -4.45],
    rotationY: 0.28,
  },
  {
    id: 'portal-temple',
    targetMapId: 'temple',
    emoji: '🏯',
    label: 'Chùa Cổ',
    color: '#EF4444',
    secondaryColor: '#FBBF24',
    position: [0, 0, -5.25],
    rotationY: 0,
  },
  {
    id: 'portal-hoian',
    targetMapId: 'hoian',
    emoji: '🏮',
    label: 'Phố Cổ Hội An',
    color: '#EC4899',
    secondaryColor: '#F59E0B',
    position: [2.75, 0, -4.45],
    rotationY: -0.28,
  },
  {
    id: 'portal-dalat',
    targetMapId: 'dalat',
    emoji: '🌲',
    label: 'Đà Lạt',
    color: '#10B981',
    secondaryColor: '#A78BFA',
    position: [5.1, 0, -2.15],
    rotationY: -0.62,
  },
];

export const MAPS_3D: Map3DConfig[] = [
  // ==================== PUBLIC MMO GRAND LOBBY ====================
  {
    id: 'lobby',
    name: 'Đại Sảnh Việt Booth',
    region: 'Quảng Trường Trung Tâm · MMO',
    regionCategory: 'studio-festival',
    shortName: '🏛️ Đại Sảnh',
    tagline: 'Quảng trường gặp gỡ công khai, đài phun nước & 5 Cổng Dịch Chuyển 3D',
    coordinates: 'Việt Booth Central Plaza',
    defaultTimeOfDay: 'day',
    isHot: true,
    skyColor: '#76C7F7',
    fogColor: '#D6ECFA',
    fogNear: 24,
    fogFar: 62,
    hemiSkyColor: '#E8F6FF',
    hemiGroundColor: '#8B7D6B',
    sunColor: '#FFFDF2',
    sunPosition: [12, 19, 12],
    sunIntensity: 2.3,
    accentColor: '#F59E0B',
    swatchGradient: ['#F59E0B', '#06B6D4'],
    bounds: { minX: -6.4, maxX: 6.4, minZ: -5.4, maxZ: 5.8 },
    spots: [
      {
        id: 'dai-phun-nuoc',
        name: 'Đài phun nước',
        playerPos: [0, 0, 2.55],
        cameraPos: [0, 2.35, 7.65],
        lookAt: [0, 1.55, -0.55],
      },
      {
        id: 'vong-cong-dich-chuyen',
        name: 'Cổng Dịch Chuyển',
        playerPos: [0, 0, -2.35],
        cameraPos: [0, 2.25, 2.95],
        lookAt: [0, 1.85, -4.95],
      },
      {
        id: 'ghe-chill-quang-truong',
        name: 'Ghế chill quảng trường',
        playerPos: [3.95, 0, 2.35],
        cameraPos: [1.25, 1.75, 5.75],
        lookAt: [4.15, 1.35, 1.85],
      },
      {
        id: 'toan-canh-dai-sanh',
        name: 'Toàn cảnh Đại Sảnh',
        playerPos: [-2.65, 0, 3.35],
        cameraPos: [-5.4, 3.1, 7.8],
        lookAt: [0.4, 1.5, -1.6],
      },
    ],
  },
  // ==================== 6 NEW VIETNAM HOT DIORAMAS ====================
  {
    id: 'phuoc-hai-beach',
    name: 'Làng Chài Phước Hải',
    region: 'Bà Rịa · Vũng Tàu',
    regionCategory: 'sea-mekong',
    shortName: 'Phước Hải',
    tagline: 'Sóng biển hoàng hôn, thuyền thúng, bờ kè bích họa & quán hàu nướng',
    coordinates: '10.4227° N, 107.2952° E',
    defaultTimeOfDay: 'sunset',
    isHot: true,
    skyColor: '#E57A6B',
    fogColor: '#F2A07B',
    fogNear: 20,
    fogFar: 54,
    hemiSkyColor: '#FFC294',
    hemiGroundColor: '#6E4C3E',
    sunColor: '#FFA85C',
    sunPosition: [-12, 8, -16],
    sunIntensity: 2.2,
    accentColor: '#F97316',
    swatchGradient: ['#F97316', '#0EA5E9'],
    bounds: { minX: -5.2, maxX: 5.2, minZ: -2.4, maxZ: 4.8 },
    spots: [
      {
        id: 'thuyen-thung',
        name: 'Cạnh thuyền thúng',
        playerPos: [0.85, 0, -0.15],
        cameraPos: [2.7, 1.85, 3.85],
        lookAt: [0.25, 1.15, -0.75],
      },
      {
        id: 'tuong-bich-hoa',
        name: 'Tường bích họa',
        playerPos: [0.4, 0, 4.15],
        cameraPos: [0.65, 1.65, 0.25],
        lookAt: [0.35, 1.35, 5.2],
      },
      {
        id: 'quan-hau',
        name: 'Quán hàu nướng',
        playerPos: [-2.55, 0, 3.15],
        cameraPos: [-0.05, 1.6, 0.9],
        lookAt: [-3.35, 1.25, 3.35],
      },
      {
        id: 'mep-song',
        name: 'Mép sóng hoàng hôn',
        playerPos: [-0.85, 0, -2.05],
        cameraPos: [2.35, 1.45, 0.95],
        lookAt: [-1.45, 1.25, -3.55],
      },
    ],
  },
  {
    id: 'tan-dinh-church',
    name: 'Nhà Thờ Màu Hồng Tân Định',
    region: 'Quận 3 · Sài Gòn',
    regionCategory: 'saigon',
    shortName: 'Nhà Thờ Hồng',
    tagline: 'Kiến trúc Gothic hồng pastel rực rỡ, hoa giấy & ban công quán cafe đối diện',
    coordinates: '10.7891° N, 106.6908° E',
    defaultTimeOfDay: 'day',
    isHot: true,
    skyColor: '#87CEFA',
    fogColor: '#DCEFFD',
    fogNear: 20,
    fogFar: 52,
    hemiSkyColor: '#FFE8F2',
    hemiGroundColor: '#7A5B6B',
    sunColor: '#FFFDF5',
    sunPosition: [10, 17, 12],
    sunIntensity: 2.3,
    accentColor: '#EC4899',
    swatchGradient: ['#F472B6', '#FBCFE8'],
    bounds: { minX: -4.8, maxX: 4.8, minZ: -2.0, maxZ: 4.6 },
    spots: [
      {
        id: 'chinh-dien-hong',
        name: 'Chính diện Hồng',
        playerPos: [0, 0, 1.15],
        cameraPos: [0, 2.05, 5.95],
        lookAt: [0, 2.05, -1.2],
      },
      {
        id: 'hoa-giay',
        name: 'Chậu hoa giấy',
        playerPos: [-2.25, 0, -1.25],
        cameraPos: [-0.25, 1.55, 2.65],
        lookAt: [-2.15, 1.45, -2.65],
      },
      {
        id: 'ban-cong-cafe',
        name: 'Góc cafe đối diện',
        playerPos: [3.15, 0, 2.35],
        cameraPos: [1.0, 1.75, 5.25],
        lookAt: [3.85, 1.55, 2.25],
      },
      {
        id: 'hat-thap-thap-chuong',
        name: 'Góc hất tháp chuông',
        playerPos: [0.15, 0, -0.25],
        cameraPos: [-1.35, 0.82, 3.65],
        lookAt: [0.05, 3.05, -3.1],
      },
    ],
  },
  {
    id: 'apartment-42',
    name: 'Chung Cư 42 Nguyễn Huệ',
    region: 'Quận 1 · Sài Gòn',
    regionCategory: 'saigon',
    shortName: '42 Nguyễn Huệ',
    tagline: '9 tầng ban công phát sáng rực rỡ, biển hiệu neon cafe & phố đi bộ',
    coordinates: '10.7743° N, 106.7037° E',
    defaultTimeOfDay: 'night',
    isHot: true,
    skyColor: '#0C1228',
    fogColor: '#131C3A',
    fogNear: 18,
    fogFar: 46,
    hemiSkyColor: '#81A9F0',
    hemiGroundColor: '#2B233D',
    sunColor: '#FFE0B5',
    sunPosition: [8, 15, 12],
    sunIntensity: 1.5,
    accentColor: '#06B6D4',
    swatchGradient: ['#EC4899', '#06B6D4'],
    bounds: { minX: -5.0, maxX: 5.0, minZ: -1.6, maxZ: 5.0 },
    spots: [
      {
        id: 'toan-canh-9-tang',
        name: 'Toàn cảnh 9 tầng',
        playerPos: [0, 0, 1.85],
        cameraPos: [0, 2.25, 7.25],
        lookAt: [0, 2.55, -1.35],
      },
      {
        id: 'goc-nghieng-neon',
        name: 'Góc nghiêng Neon',
        playerPos: [-2.75, 0, 1.25],
        cameraPos: [1.45, 1.85, 4.95],
        lookAt: [-1.75, 2.2, -2.2],
      },
      {
        id: 'ghe-pho-di-bo',
        name: 'Ghế phố đi bộ',
        playerPos: [3.05, 0, 2.55],
        cameraPos: [0.65, 1.5, 5.75],
        lookAt: [2.55, 1.4, 1.2],
      },
      {
        id: 'hat-thap-neon',
        name: 'Góc hất biển hiệu',
        playerPos: [0.25, 0, 0.3],
        cameraPos: [1.15, 0.78, 4.25],
        lookAt: [0, 3.35, -3.3],
      },
    ],
  },
  {
    id: 'hanoi-train-street',
    name: 'Phố Đường Tàu Hà Nội',
    region: 'Hoàn Kiếm · Hà Nội',
    regionCategory: 'north',
    shortName: 'Đường Tàu HN',
    tagline: 'Đường ray thép gỗ, nhà cổ tường vàng cửa xanh, cafe bệt & đèn lồng đỏ',
    coordinates: '21.0303° N, 105.8442° E',
    defaultTimeOfDay: 'sunset',
    isHot: true,
    skyColor: '#D67C65',
    fogColor: '#DF9173',
    fogNear: 17,
    fogFar: 44,
    hemiSkyColor: '#FFD19C',
    hemiGroundColor: '#593F31',
    sunColor: '#FFB36B',
    sunPosition: [-9, 11, 10],
    sunIntensity: 2.1,
    accentColor: '#DC2626',
    swatchGradient: ['#EAB308', '#B91C1C'],
    bounds: { minX: -2.4, maxX: 2.4, minZ: -4.2, maxZ: 4.8 },
    spots: [
      {
        id: 'giua-duong-ray',
        name: 'Giữa đường ray',
        playerPos: [0, 0, 0.85],
        cameraPos: [0, 1.75, 5.45],
        lookAt: [0, 1.45, -1.6],
      },
      {
        id: 'cafe-sat-ray',
        name: 'Cafe bệt sát ray',
        playerPos: [1.5, 0, 1.45],
        cameraPos: [-0.85, 1.45, 4.55],
        lookAt: [1.3, 1.2, 0.55],
      },
      {
        id: 'bien-bao-tau',
        name: 'Biển báo tàu hỏa',
        playerPos: [-0.75, 0, -2.35],
        cameraPos: [1.25, 1.6, 1.25],
        lookAt: [-1.1, 1.55, -3.5],
      },
      {
        id: 'hat-thap-den-long',
        name: 'Hất thấp đèn lồng',
        playerPos: [0, 0, -0.35],
        cameraPos: [0.18, 0.72, 3.55],
        lookAt: [0, 2.35, -2.55],
      },
    ],
  },
  {
    id: 'golden-bridge',
    name: 'Cầu Vàng Bà Nà Hills',
    region: 'Đà Nẵng',
    regionCategory: 'central-highlands',
    shortName: 'Cầu Vàng ĐN',
    tagline: 'Cây cầu mạ vàng uốn cong trên 2 Bàn Tay Khổng Lồ rêu phong giữa biển mây',
    coordinates: '15.9951° N, 107.9963° E',
    defaultTimeOfDay: 'day',
    isHot: true,
    skyColor: '#7CC5F8',
    fogColor: '#D7EEFC',
    fogNear: 20,
    fogFar: 56,
    hemiSkyColor: '#E3F4FF',
    hemiGroundColor: '#5B785A',
    sunColor: '#FFFDF0',
    sunPosition: [14, 18, 8],
    sunIntensity: 2.35,
    accentColor: '#EAB308',
    swatchGradient: ['#F59E0B', '#38BDF8'],
    bounds: { minX: -5.2, maxX: 5.2, minZ: -1.35, maxZ: 1.35 },
    spots: [
      {
        id: 'giua-hai-ban-tay',
        name: 'Giữa 2 Bàn Tay',
        playerPos: [0, 0, 0.2],
        cameraPos: [0, 2.0, 5.45],
        lookAt: [0, 1.35, -0.3],
      },
      {
        id: 'ban-tay-trai',
        name: 'Cận Bàn Tay Trái',
        playerPos: [-2.4, 0, 0.15],
        cameraPos: [0.95, 1.75, 3.9],
        lookAt: [-2.45, 1.25, -0.35],
      },
      {
        id: 'duong-cong-cau',
        name: 'Đường cong cầu vàng',
        playerPos: [3.2, 0, 0.25],
        cameraPos: [0.2, 1.85, 3.95],
        lookAt: [3.2, 1.35, -0.4],
      },
      {
        id: 'bien-may-nghieng',
        name: 'Biển mây góc nghiêng',
        playerPos: [-3.8, 0, 0.1],
        cameraPos: [-5.65, 1.55, 2.95],
        lookAt: [-1.15, 1.3, -0.5],
      },
    ],
  },
  {
    id: 'cai-rang-market',
    name: 'Chợ Nổi Cái Răng',
    region: 'Cần Thơ · Miền Tây',
    regionCategory: 'sea-mekong',
    shortName: 'Chợ Nổi CT',
    tagline: 'Ghe gỗ chở đầy dưa hấu, khóm, thanh long, cây bẹo & rặng dừa nước',
    coordinates: '10.0046° N, 105.7468° E',
    defaultTimeOfDay: 'day',
    isHot: true,
    skyColor: '#74C7F5',
    fogColor: '#D4EEF9',
    fogNear: 20,
    fogFar: 54,
    hemiSkyColor: '#FFF6D8',
    hemiGroundColor: '#4A6E4E',
    sunColor: '#FFF9DE',
    sunPosition: [11, 16, 9],
    sunIntensity: 2.25,
    accentColor: '#10B981',
    swatchGradient: ['#10B981', '#F59E0B'],
    bounds: { minX: -3.2, maxX: 3.2, minZ: -2.0, maxZ: 2.6 },
    spots: [
      {
        id: 'be-go-toan-canh',
        name: 'Bè gỗ toàn cảnh',
        playerPos: [0, 0, 0.6],
        cameraPos: [0, 2.05, 5.25],
        lookAt: [0, 1.25, -0.8],
      },
      {
        id: 'cong-cho-noi',
        name: 'Cổng Chợ Nổi',
        playerPos: [-1.45, 0, -0.95],
        cameraPos: [1.3, 1.65, 2.65],
        lookAt: [-1.75, 1.45, -1.65],
      },
      {
        id: 'sot-trai-cay',
        name: 'Sọt trái cây & Ghe',
        playerPos: [1.55, 0, -0.65],
        cameraPos: [-1.35, 1.6, 2.85],
        lookAt: [1.85, 1.2, -1.35],
      },
    ],
  },

  // ==================== EXISTING 9 DIORAMAS ====================
  {
    id: 'notre-dame-noel',
    name: 'Nhà Thờ Đức Bà Noel',
    region: 'Quận 1 · Sài Gòn',
    regionCategory: 'saigon',
    shortName: 'Đức Bà Noel',
    tagline: 'Hai tháp chuông gạch đỏ giăng hàng trăm đèn LED & cà phê bệt',
    coordinates: '10.7798° N, 106.6990° E',
    defaultTimeOfDay: 'night',
    skyColor: '#0A1024',
    fogColor: '#0F1835',
    fogNear: 18,
    fogFar: 46,
    hemiSkyColor: '#7DA2E8',
    hemiGroundColor: '#2A2233',
    sunColor: '#FFD699',
    sunPosition: [7, 14, 9],
    sunIntensity: 1.55,
    accentColor: '#FBBF24',
    swatchGradient: ['#9A3412', '#1E3A8A'],
    bounds: { minX: -4.8, maxX: 4.8, minZ: -2.2, maxZ: 4.8 },
    spots: [
      {
        id: 'chinh-dien-2-thap',
        name: 'Chính diện 2 tháp',
        playerPos: [0, 0, 1.3],
        cameraPos: [0, 2.2, 6.25],
        lookAt: [0, 2.15, -0.6],
      },
      {
        id: 'ca-phe-bet',
        name: 'Cà phê bệt',
        playerPos: [2.7, 0, 2.85],
        cameraPos: [0.55, 1.62, 5.45],
        lookAt: [3.2, 1.25, 2.95],
      },
      {
        id: 'hang-cay-led',
        name: 'Dưới hàng cây LED',
        playerPos: [-3.35, 0, 1.15],
        cameraPos: [-1.0, 1.85, 4.75],
        lookAt: [-3.45, 1.65, 0.2],
      },
      {
        id: 'goc-hat-thap',
        name: 'Góc hất thấp',
        playerPos: [0, 0, 0.25],
        cameraPos: [0.35, 0.76, 3.95],
        lookAt: [0, 3.15, -2.5],
      },
    ],
  },
  {
    id: 'post-office-diamond',
    name: 'Bưu Điện TP.HCM & Diamond Noel',
    region: 'Quận 1 · Sài Gòn',
    regionCategory: 'saigon',
    shortName: 'Bưu Điện SG',
    tagline: 'Mặt tiền vàng kem, đồng hồ cổ, cây thông & khung vòm đèn LED',
    coordinates: '10.7800° N, 106.6999° E',
    defaultTimeOfDay: 'night',
    skyColor: '#1B223C',
    fogColor: '#242B48',
    fogNear: 18,
    fogFar: 46,
    hemiSkyColor: '#FDE68A',
    hemiGroundColor: '#4A3933',
    sunColor: '#FFE4B5',
    sunPosition: [8, 13, 10],
    sunIntensity: 1.9,
    accentColor: '#EAB308',
    swatchGradient: ['#EAB308', '#15803D'],
    bounds: { minX: -4.8, maxX: 4.8, minZ: -2.4, maxZ: 4.8 },
    spots: [
      {
        id: 'dong-ho-co',
        name: 'Chính diện đồng hồ',
        playerPos: [0, 0, 1.45],
        cameraPos: [0, 2.15, 6.25],
        lookAt: [0, 2.05, -1.2],
      },
      {
        id: 'vom-den-led',
        name: 'Dưới vòm đèn LED',
        playerPos: [0, 0, -1.1],
        cameraPos: [0.85, 1.55, 2.95],
        lookAt: [0, 1.7, -2.4],
      },
      {
        id: 'cay-thong-diamond',
        name: 'Cây thông Diamond',
        playerPos: [2.35, 0, -0.5],
        cameraPos: [-0.7, 1.85, 3.55],
        lookAt: [3.1, 1.8, -1.8],
      },
      {
        id: 'hop-qua-khong-lo',
        name: 'Hộp quà khổng lồ',
        playerPos: [-2.65, 0, -0.7],
        cameraPos: [0.6, 1.65, 3.25],
        lookAt: [-3.2, 1.5, -2.1],
      },
    ],
  },
  {
    id: 'metro-line-1',
    name: 'Ga & Tàu Metro Số 1 Sài Gòn',
    region: 'Bến Thành · Suối Tiên',
    regionCategory: 'saigon',
    shortName: 'Metro Số 1',
    tagline: 'Sân ga sáng bóng, bảng tuyến M1 & toa tàu xanh trắng chuẩn Nhật',
    coordinates: '10.7716° N, 106.6981° E',
    defaultTimeOfDay: 'day',
    skyColor: '#CBE4FA',
    fogColor: '#D8ECFC',
    fogNear: 20,
    fogFar: 52,
    hemiSkyColor: '#FFFFFF',
    hemiGroundColor: '#94A3B8',
    sunColor: '#FFFDF7',
    sunPosition: [9, 15, 11],
    sunIntensity: 2.25,
    accentColor: '#0284C7',
    swatchGradient: ['#0284C7', '#E0F2FE'],
    bounds: { minX: -4.8, maxX: 4.8, minZ: -0.85, maxZ: 4.6 },
    spots: [
      {
        id: 'dau-tau-m1',
        name: 'Cạnh đầu tàu M1',
        playerPos: [1.85, 0, 0.75],
        cameraPos: [3.65, 1.75, 4.9],
        lookAt: [1.1, 1.45, -1.2],
      },
      {
        id: 'bang-ben-thanh',
        name: 'Bảng Ga Bến Thành',
        playerPos: [0, 0, 1.55],
        cameraPos: [0, 1.9, 5.75],
        lookAt: [0, 2.1, -0.6],
      },
      {
        id: 'ghe-cho-tuyen',
        name: 'Cột tuyến & Ghế chờ',
        playerPos: [-2.85, 0, 1.55],
        cameraPos: [-0.2, 1.65, 5.05],
        lookAt: [-3.4, 1.45, 0.8],
      },
    ],
  },
  {
    id: 'noel2026',
    name: 'Phố Đi Bộ Noel 2026',
    region: 'Mùa Đông 2026',
    regionCategory: 'studio-festival',
    shortName: 'Noel 2026',
    tagline: 'Cây thông LED khổng lồ, người tuyết & tuyết rơi 3D',
    coordinates: '10.7745° N, 106.7035° E',
    defaultTimeOfDay: 'night',
    skyColor: '#162038',
    fogColor: '#1C2947',
    fogNear: 16,
    fogFar: 42,
    hemiSkyColor: '#89B4FA',
    hemiGroundColor: '#2B324A',
    sunColor: '#FFE4B5',
    sunPosition: [7, 13, 8],
    sunIntensity: 1.75,
    accentColor: '#EF4444',
    swatchGradient: ['#1E3A8A', '#DC2626'],
    bounds: { minX: -5.4, maxX: 5.4, minZ: -3.2, maxZ: 5.4 },
    spots: [
      {
        id: 'cay-thong-led',
        name: 'Trước cây thông',
        playerPos: [0, 0, 0.85],
        cameraPos: [0, 2.05, 5.65],
        lookAt: [0, 1.95, -1.4],
      },
      {
        id: 'nguoi-tuyet',
        name: 'Cạnh Người Tuyết',
        playerPos: [-2.4, 0, -0.8],
        cameraPos: [0.45, 1.6, 3.05],
        lookAt: [-3.2, 1.35, -1.8],
      },
      {
        id: 'cong-noel-2026',
        name: 'Cổng Noel 2026',
        playerPos: [2.35, 0, -0.7],
        cameraPos: [-0.4, 1.65, 3.15],
        lookAt: [3.1, 1.5, -1.8],
      },
      {
        id: 'hat-thap-tuyet',
        name: 'Hất thấp tuyết rơi',
        playerPos: [0, 0, -0.35],
        cameraPos: [0.85, 0.78, 3.35],
        lookAt: [0, 2.75, -2.95],
      },
    ],
  },
  {
    id: 'temple',
    name: 'Sân Chùa Cổ',
    region: 'Đi Chùa Online',
    regionCategory: 'north',
    shortName: 'Chùa Cổ',
    tagline: 'Cổng tam quan, lư hương khói bay & hoa mai vàng',
    coordinates: '21.0355° N, 105.8342° E',
    defaultTimeOfDay: 'sunset',
    skyColor: '#F4CE9B',
    fogColor: '#F3D2A2',
    fogNear: 18,
    fogFar: 46,
    hemiSkyColor: '#FFE7BF',
    hemiGroundColor: '#7A543E',
    sunColor: '#FFBD69',
    sunPosition: [-10, 11, 9],
    sunIntensity: 2.15,
    accentColor: '#C8232C',
    swatchGradient: ['#E08E45', '#B91C1C'],
    bounds: { minX: -5.4, maxX: 5.4, minZ: -2.6, maxZ: 5.2 },
    spots: [
      {
        id: 'cong-tam-quan',
        name: 'Cổng Tam Quan',
        playerPos: [0, 0, 1.2],
        cameraPos: [0, 2.05, 5.85],
        lookAt: [0, 1.75, -1.2],
      },
      {
        id: 'lu-huong-xin-via',
        name: 'Lư hương xin vía',
        playerPos: [0, 0, -1.85],
        cameraPos: [1.9, 1.48, 1.45],
        lookAt: [0, 1.35, -2.85],
      },
      {
        id: 'cay-bo-de',
        name: 'Cây bồ đề đèn lồng',
        playerPos: [-3.3, 0, -0.5],
        cameraPos: [-0.55, 1.85, 3.25],
        lookAt: [-3.8, 1.75, -1.5],
      },
    ],
  },
  {
    id: 'hoian',
    name: 'Phố Cổ Hội An',
    region: 'Quảng Nam',
    regionCategory: 'central-highlands',
    shortName: 'Hội An',
    tagline: 'Tường vàng mái ngói, giàn hoa giấy & đèn lồng đêm',
    coordinates: '15.8801° N, 108.3380° E',
    defaultTimeOfDay: 'night',
    skyColor: '#211B38',
    fogColor: '#2F2347',
    fogNear: 17,
    fogFar: 44,
    hemiSkyColor: '#F59E6C',
    hemiGroundColor: '#4E3129',
    sunColor: '#FFB36B',
    sunPosition: [8, 12, 8],
    sunIntensity: 1.7,
    accentColor: '#E5483F',
    swatchGradient: ['#E59A3C', '#8F2D45'],
    bounds: { minX: -5.3, maxX: 5.3, minZ: -3.6, maxZ: 5.2 },
    spots: [
      {
        id: 'pho-den-long',
        name: 'Phố đèn lồng đêm',
        playerPos: [0, 0, 1.05],
        cameraPos: [0, 1.95, 5.65],
        lookAt: [0, 1.75, -1.2],
      },
      {
        id: 'gian-hoa-giay',
        name: 'Giàn hoa giấy',
        playerPos: [-2.45, 0, -0.8],
        cameraPos: [0.65, 1.65, 2.95],
        lookAt: [-2.9, 1.5, -1.5],
      },
      {
        id: 'goc-tra-mot',
        name: 'Góc trà Mót phố cổ',
        playerPos: [2.4, 0, 0.4],
        cameraPos: [-0.7, 1.55, 4.05],
        lookAt: [2.7, 1.3, -0.4],
      },
    ],
  },
  {
    id: 'stadium',
    name: 'Sân Vận Động',
    region: 'Chảo Lửa Bóng Đá',
    regionCategory: 'studio-festival',
    shortName: 'Sân Bóng',
    tagline: 'Cỏ xanh vạch vôi, khung thành, bóng lăn & 4 dàn đèn pha',
    coordinates: '21.0205° N, 105.7639° E',
    defaultTimeOfDay: 'night',
    skyColor: '#121C30',
    fogColor: '#192640',
    fogNear: 20,
    fogFar: 48,
    hemiSkyColor: '#B8D4FF',
    hemiGroundColor: '#235A36',
    sunColor: '#FFFDF5',
    sunPosition: [10, 16, 10],
    sunIntensity: 2.35,
    accentColor: '#22C55E',
    swatchGradient: ['#15803D', '#1E3A8A'],
    bounds: { minX: -5.8, maxX: 5.8, minZ: -4.2, maxZ: 5.6 },
    spots: [
      {
        id: 'giua-san-co',
        name: 'Giữa chảo lửa',
        playerPos: [0, 0, 1.2],
        cameraPos: [0, 2.05, 5.85],
        lookAt: [0, 1.45, -1.2],
      },
      {
        id: 'truoc-khung-thanh',
        name: 'Trước khung thành',
        playerPos: [0, 0, -2.2],
        cameraPos: [2.25, 1.55, 1.65],
        lookAt: [0, 1.35, -3.65],
      },
      {
        id: 'goc-hat-den-pha',
        name: 'Hất thấp dàn đèn pha',
        playerPos: [-1.4, 0, 0.3],
        cameraPos: [1.45, 0.8, 3.85],
        lookAt: [-1.2, 2.55, -2.4],
      },
    ],
  },
  {
    id: 'dalat',
    name: 'Đồi Thông Đà Lạt',
    region: 'Lâm Đồng',
    regionCategory: 'central-highlands',
    shortName: 'Đà Lạt',
    tagline: 'Đồi cỏ xanh, rừng thông nhiều tầng, ghế gỗ & sương pastel',
    coordinates: '11.9404° N, 108.4583° E',
    defaultTimeOfDay: 'day',
    skyColor: '#E7D8EB',
    fogColor: '#EBDDE8',
    fogNear: 14,
    fogFar: 42,
    hemiSkyColor: '#FCE7F3',
    hemiGroundColor: '#4C6F52',
    sunColor: '#FFEAD2',
    sunPosition: [-8, 13, 9],
    sunIntensity: 1.9,
    accentColor: '#10B981',
    swatchGradient: ['#D8B4FE', '#2F6F4E'],
    bounds: { minX: -5.4, maxX: 5.4, minZ: -4.2, maxZ: 5.2 },
    spots: [
      {
        id: 'doi-thong-toan-canh',
        name: 'Đồi thông toàn cảnh',
        playerPos: [0, 0, 0.85],
        cameraPos: [0, 2.0, 5.55],
        lookAt: [0, 1.55, -1.2],
      },
      {
        id: 'ghe-go-chill',
        name: 'Ghế gỗ chill',
        playerPos: [1.9, 0, -0.85],
        cameraPos: [-0.8, 1.6, 2.95],
        lookAt: [2.4, 1.3, -1.75],
      },
      {
        id: 'bien-chi-duong',
        name: 'Biển chỉ đường gỗ',
        playerPos: [-1.85, 0, -0.85],
        cameraPos: [0.9, 1.65, 2.95],
        lookAt: [-2.5, 1.45, -1.75],
      },
    ],
  },
  {
    id: 'studio',
    name: 'Studio Photobooth Hàn Quốc',
    region: 'Seoul · Việt Nam',
    regionCategory: 'studio-festival',
    shortName: 'Studio Hàn',
    tagline: 'Phông nền cong vô cực đổi 4 màu & ánh sáng studio dịu mắt',
    coordinates: 'Studio · Infinity Wall',
    defaultTimeOfDay: 'day',
    skyColor: '#FADAE6',
    fogColor: '#FADAE6',
    fogNear: 18,
    fogFar: 44,
    hemiSkyColor: '#FFFFFF',
    hemiGroundColor: '#E4D5DF',
    sunColor: '#FFFDF8',
    sunPosition: [4, 9, 8],
    sunIntensity: 1.95,
    accentColor: '#EC4899',
    swatchGradient: ['#F472B6', '#60A5FA'],
    bounds: { minX: -4.4, maxX: 4.4, minZ: -2.4, maxZ: 4.4 },
    spots: [
      {
        id: 'chinh-dien-studio',
        name: 'Chính diện toàn thân',
        playerPos: [0, 0, 0.4],
        cameraPos: [0, 1.85, 4.75],
        lookAt: [0, 1.15, 0.1],
      },
      {
        id: 'goc-buc-pastel',
        name: 'Góc bục Pastel',
        playerPos: [-1.75, 0, -0.5],
        cameraPos: [0.85, 1.55, 2.95],
        lookAt: [-2.1, 1.15, -1.0],
      },
      {
        id: 'can-mat-lookbook',
        name: 'Cận mặt Lookbook',
        playerPos: [1.45, 0, -0.35],
        cameraPos: [-0.15, 1.5, 2.35],
        lookAt: [1.55, 1.28, -0.55],
      },
    ],
  },
];
