import { resolvePublicAssetUrl } from '../utils/assetUrl';

/**
 * 스프링캠프 시네마틱 공용 모듈
 * - 이미지 에셋 · 위성지도 스타일 지도 투영 · 캠프지 좌표 · 재생 설정(localStorage, 세이브와 분리)
 */

export const SPRING_CAMP_CINE_ASSETS = {
  terminal: '/cinematics/springcamp/terminal-gate.webp',
  runway: '/cinematics/springcamp/runway-takeoff.webp',
  clouds: '/cinematics/springcamp/plane-clouds.webp',
  aerial: '/cinematics/springcamp/camp-aerial.webp',
  dugout: '/cinematics/springcamp/dugout-gear.webp',
  stadium: '/cinematics/springcamp/stadium-sunset.webp',
} as const;

export function cineAsset(key: keyof typeof SPRING_CAMP_CINE_ASSETS): string {
  return resolvePublicAssetUrl(SPRING_CAMP_CINE_ASSETS[key]);
}

let preloaded = false;
/** 캠프 화면 진입 시 시네마틱 이미지 사전 로딩 (1회) */
export function preloadSpringCampCinematicAssets(): void {
  if (preloaded || typeof window === 'undefined') return;
  preloaded = true;
  for (const k of Object.keys(SPRING_CAMP_CINE_ASSETS) as (keyof typeof SPRING_CAMP_CINE_ASSETS)[]) {
    const img = new Image();
    img.decoding = 'async';
    img.src = cineAsset(k);
  }
}

// ---------------------------------------------------------------------------
// 재생 설정 (세이브 데이터와 분리된 기기별 설정)
// ---------------------------------------------------------------------------
export interface SpringCampCinematicSettings {
  enabled: boolean;
  /** 저사양(간소화) 모드: 카메라 이동·패럴랙스·블러 효과 제거 */
  lite: boolean;
}

const SETTINGS_KEY = 'kbo-gm-springcamp-cinematic-settings';
const PLAYED_KEY = 'kbo-gm-springcamp-cinematic-played';

export function loadSpringCampCinematicSettings(): SpringCampCinematicSettings {
  try {
    const raw = typeof localStorage !== 'undefined' ? localStorage.getItem(SETTINGS_KEY) : null;
    const parsed = raw ? (JSON.parse(raw) as Partial<SpringCampCinematicSettings>) : {};
    return { enabled: parsed.enabled !== false, lite: parsed.lite === true };
  } catch {
    return { enabled: true, lite: false };
  }
}

export function saveSpringCampCinematicSettings(s: SpringCampCinematicSettings): void {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(s));
  } catch {
    /* 저장 실패 시 무시 (설정은 기본값으로 동작) */
  }
}

/** 시즌·구단별 출국 시네마틱 자동 재생 여부 기록 (같은 시즌 중복 자동 재생 방지) */
export function hasPlayedDepartureCinematic(key: string): boolean {
  try {
    const list = JSON.parse(localStorage.getItem(PLAYED_KEY) ?? '[]') as string[];
    return list.includes(key);
  } catch {
    return false;
  }
}

export function markDepartureCinematicPlayed(key: string): void {
  try {
    const list = JSON.parse(localStorage.getItem(PLAYED_KEY) ?? '[]') as string[];
    if (!list.includes(key)) localStorage.setItem(PLAYED_KEY, JSON.stringify([...list, key].slice(-40)));
  } catch {
    /* 무시 */
  }
}

export function prefersReducedMotion(): boolean {
  return typeof window !== 'undefined' && Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
}

// ---------------------------------------------------------------------------
// 지도 (경도 100°E ~ 255°E · 위도 66°N ~ 47°S 정거원통 투영)
// ---------------------------------------------------------------------------
export const MAP_W = 1000;
export const MAP_H = 560;
const LON0 = 100;
const LON_SPAN = 155;
const LAT0 = 66;
const LAT_SPAN = 113;

export function projectLonLat(lon: number, lat: number): { x: number; y: number } {
  const L = lon < 0 ? lon + 360 : lon;
  return { x: ((L - LON0) / LON_SPAN) * MAP_W, y: ((LAT0 - lat) / LAT_SPAN) * MAP_H };
}

function poly(points: [number, number][]): string {
  return (
    points
      .map(([lon, lat], i) => {
        const { x, y } = projectLonLat(lon, lat);
        return `${i === 0 ? 'M' : 'L'}${x.toFixed(1)} ${y.toFixed(1)}`;
      })
      .join(' ') + ' Z'
  );
}

/** 단순화한 아시아·태평양 해안선 (위성지도 스타일 배경용) */
export const MAP_LAND_PATHS: string[] = [
  // 아시아 대륙 (러시아 극동 ~ 인도차이나)
  poly([[100, 66], [160, 66], [160, 60], [155, 57], [141, 53], [140, 48], [135, 44], [131, 42.6], [129.6, 42.4], [128, 40.2], [124.5, 39.8], [121.5, 39], [122.5, 37.2], [119.5, 35], [121, 32], [122, 30], [120, 27], [117, 23.5], [113, 22], [110, 20.5], [108, 21.5], [106, 20], [108, 16], [109.2, 12], [106, 9], [103, 10], [100, 13]]),
  // 사할린
  poly([[142, 54], [143.3, 52], [142.5, 46], [142, 49]]),
  // 홋카이도
  poly([[140, 41.6], [141.6, 45.4], [145.6, 43.3], [143.6, 42], [141, 41.8]]),
  // 혼슈
  poly([[130.9, 34], [132, 35.5], [135, 35.7], [136, 37], [137.2, 37.5], [139.5, 38.5], [140, 40], [140.5, 41.4], [141.5, 41], [142, 39.5], [141, 38], [140.8, 36.5], [140, 35], [139, 34.8], [137, 34.6], [135.2, 33.5], [132, 33.8]]),
  // 시코쿠
  poly([[132.4, 33.4], [134.7, 34.2], [134.6, 33.5], [133, 32.7]]),
  // 규슈
  poly([[129.8, 33.2], [130.9, 33.9], [132, 33.2], [131.4, 31.4], [130.6, 31], [130.2, 32.3]]),
  // 오키나와
  poly([[127.6, 26.9], [128.3, 26.9], [127.7, 26.1]]),
  // 대만
  poly([[121, 25.3], [122, 25], [121.5, 23], [120.8, 21.9], [120.1, 23]]),
  // 필리핀
  poly([[120.5, 18.5], [122.3, 18.4], [122, 16], [121.6, 14], [124, 12.5], [126, 9], [125.5, 6], [122, 7], [123, 10], [120, 14]]),
  // 보르네오
  poly([[109, 1.5], [117, 7], [119, 5], [118, 1], [116, -4], [110, -3]]),
  // 뉴기니
  poly([[131, -1], [141, -2.5], [150, -10], [143, -9], [138, -8]]),
  // 호주
  poly([[114, -22], [122, -18], [130, -12], [136.5, -12], [137, -16], [141.5, -11], [146, -19], [153, -25], [153, -31], [150, -37.5], [146, -39], [141, -38], [138, -35], [135, -35], [131, -31.5], [124, -33.5], [115, -34], [115, -30]]),
  // 뉴질랜드
  poly([[172.5, -34.5], [178, -38], [175, -41.5], [172, -41]]),
  poly([[173, -41], [174, -41.5], [171, -44], [168, -46.5], [166.5, -46]]),
  // 북미 서부
  poly([[190, 66], [200, 66], [205, 60], [212, 59.5], [220, 59.5], [225, 57], [227, 53], [234, 49], [236, 46], [236, 42], [237.6, 38], [239, 35], [241.5, 34], [243, 32.5], [245.5, 31.5], [247, 28], [250, 23], [251, 25], [255, 30], [255, 66]]),
  // 하와이
  poly([[204, 22.3], [205, 21], [204.4, 19], [203.6, 20.5]]),
];

/** 대한민국 (강조 표시) */
export const MAP_KOREA_PATH = poly([[124.6, 37.9], [126.2, 37.7], [126.7, 37.9], [128.4, 38.6], [129.4, 37.1], [129.4, 35.5], [128.5, 34.8], [126.5, 34.3], [126.3, 35], [126.7, 36], [126.2, 37]]);

export interface CampPlace {
  code: string;
  country: string;
  city: string;
  lon: number;
  lat: number;
  flight: string;
  weather: string;
}

export const ICN_PLACE: CampPlace = { code: 'ICN', country: '대한민국', city: '인천국제공항', lon: 126.45, lat: 37.46, flight: '', weather: '' };

/** 1차 캠프지 */
export const FIRST_CAMP_PLACES: Record<string, CampPlace> = {
  '미국 애리조나': { code: 'TUS', country: '미국', city: '애리조나 투손', lon: -110.9, lat: 32.2, flight: '약 13시간', weather: '맑음 22°C' },
  '일본 오키나와': { code: 'OKA', country: '일본', city: '오키나와', lon: 127.68, lat: 26.21, flight: '약 2시간 20분', weather: '맑음 19°C' },
  '호주 멜버른': { code: 'MEL', country: '호주', city: '멜버른', lon: 144.96, lat: -37.81, flight: '약 10시간 30분', weather: '맑음 26°C' },
  '국내 제주·거제': { code: 'CJU', country: '대한민국', city: '제주·거제', lon: 126.53, lat: 33.5, flight: '약 1시간 10분', weather: '구름 9°C' },
};

/** 2차 실전캠프지 */
export const SECOND_CAMP_PLACES: Record<string, CampPlace> = {
  '일본 오키나와 실전캠프': { code: 'OKA', country: '일본', city: '오키나와', lon: 127.68, lat: 26.21, flight: '', weather: '' },
  '일본 미야자키 구춘리그': { code: 'KMI', country: '일본', city: '미야자키', lon: 131.42, lat: 31.91, flight: '', weather: '' },
  '대만 가오슝·타이난': { code: 'KHH', country: '대만', city: '가오슝·타이난', lon: 120.3, lat: 22.62, flight: '', weather: '' },
  '국내 남부 자체 청백전': { code: 'PUS', country: '대한민국', city: '남부 지역', lon: 128.6, lat: 35.1, flight: '', weather: '' },
};

/** 두 지점을 모두 담는 지도 viewBox (화면비 유지) */
export function fitMapViewBox(a: CampPlace, b: CampPlace, minWidth = 320): string {
  const pa = projectLonLat(a.lon, a.lat);
  const pb = projectLonLat(b.lon, b.lat);
  const pad = 90;
  let x0 = Math.min(pa.x, pb.x) - pad;
  let x1 = Math.max(pa.x, pb.x) + pad;
  let y0 = Math.min(pa.y, pb.y) - pad;
  let y1 = Math.max(pa.y, pb.y) + pad;
  let w = Math.max(minWidth, x1 - x0);
  let h = w * (MAP_H / MAP_W);
  if (y1 - y0 > h) {
    h = y1 - y0;
    w = h * (MAP_W / MAP_H);
  }
  const cx = (x0 + x1) / 2;
  const cy = (y0 + y1) / 2;
  x0 = Math.max(0, Math.min(MAP_W - w, cx - w / 2));
  y0 = Math.max(0, Math.min(MAP_H - h, cy - h / 2));
  return `${x0.toFixed(1)} ${y0.toFixed(1)} ${Math.min(w, MAP_W).toFixed(1)} ${Math.min(h, MAP_H).toFixed(1)}`;
}

/** 곡선 비행 경로 (대권 항로 느낌으로 북쪽/바깥쪽으로 휘어짐) */
export function buildFlightPath(a: CampPlace, b: CampPlace): string {
  const pa = projectLonLat(a.lon, a.lat);
  const pb = projectLonLat(b.lon, b.lat);
  const dx = pb.x - pa.x;
  const dy = pb.y - pa.y;
  const dist = Math.hypot(dx, dy);
  const bend = Math.min(140, dist * 0.32);
  // 진행 방향의 왼쪽 수직 벡터 (동쪽 이동 시 북쪽으로 휨)
  const nx = dy / (dist || 1);
  const ny = -dx / (dist || 1);
  const sign = dx >= 0 ? 1 : -1;
  const cx = (pa.x + pb.x) / 2 + nx * bend * sign;
  const cy = (pa.y + pb.y) / 2 + ny * bend * sign;
  return `M ${pa.x.toFixed(1)} ${pa.y.toFixed(1)} Q ${cx.toFixed(1)} ${cy.toFixed(1)} ${pb.x.toFixed(1)} ${pb.y.toFixed(1)}`;
}

/** 공용 시네마틱 키프레임 (GPU 가속 transform/opacity 중심) */
export const CINE_KEYFRAMES = `
@keyframes cineScene { 0% { opacity: 0; } 8% { opacity: 1; } 92% { opacity: 1; } 100% { opacity: 0; } }
@keyframes cineSceneLast { 0% { opacity: 0; } 10% { opacity: 1; } 100% { opacity: 1; } }
@keyframes cineOverlayOut { from { opacity: 1; } to { opacity: 0; } }
@keyframes cineKenBurnsIn { from { transform: scale(1.04) translate3d(0,0,0); } to { transform: scale(1.18) translate3d(-1.5%, -1%, 0); } }
@keyframes cineKenBurnsOut { from { transform: scale(1.2) translate3d(1%, 1%, 0); } to { transform: scale(1.05) translate3d(0,0,0); } }
@keyframes cinePanLeft { from { transform: scale(1.12) translate3d(4%, 0, 0); } to { transform: scale(1.12) translate3d(-4%, 0, 0); } }
@keyframes cineParallaxFar { from { transform: scale(1.1) translate3d(2%, 0, 0); } to { transform: scale(1.14) translate3d(-3%, -1%, 0); } }
@keyframes cineFadeUp { from { opacity: 0; transform: translate3d(0, 22px, 0); } to { opacity: 1; transform: translate3d(0, 0, 0); } }
@keyframes cineFadeIn { from { opacity: 0; } to { opacity: 1; } }
@keyframes cineTitleGrow { 0% { opacity: 0; transform: scale(0.86); letter-spacing: 0.6em; filter: blur(6px); } 60% { opacity: 1; filter: blur(0); } 100% { opacity: 1; transform: scale(1); letter-spacing: 0.22em; filter: blur(0); } }
@keyframes cineLogoIn { 0% { opacity: 0; transform: scale(0.6); } 70% { opacity: 1; transform: scale(1.06); } 100% { opacity: 1; transform: scale(1); } }
@keyframes cineLightSweep { from { transform: translate3d(-120%, 0, 0) skewX(-18deg); } to { transform: translate3d(220%, 0, 0) skewX(-18deg); } }
@keyframes cineGlowPulse { 0%, 100% { opacity: 0.55; transform: scale(1); } 50% { opacity: 0.9; transform: scale(1.08); } }
@keyframes cineBarIn { from { transform: scaleX(0); } to { transform: scaleX(1); } }
@keyframes cineTickerIn { from { transform: translate3d(-104%, 0, 0); } to { transform: translate3d(0, 0, 0); } }
@keyframes cineRouteDraw { from { stroke-dashoffset: 1; } to { stroke-dashoffset: 0; } }
@keyframes cineMapZoom { from { transform: scale(1); } to { transform: scale(1.55); } }
@keyframes cinePing { 0% { transform: scale(0.4); opacity: 0.9; } 100% { transform: scale(2.6); opacity: 0; } }
@keyframes cineVsLeft { from { opacity: 0; transform: translate3d(-60%, 0, 0); } to { opacity: 1; transform: translate3d(0, 0, 0); } }
@keyframes cineVsRight { from { opacity: 0; transform: translate3d(60%, 0, 0); } to { opacity: 1; transform: translate3d(0, 0, 0); } }
@keyframes cineVsSlam { 0% { opacity: 0; transform: scale(2.4); } 60% { opacity: 1; transform: scale(0.94); } 100% { opacity: 1; transform: scale(1); } }
@keyframes cineProgress { from { transform: scaleX(0); } to { transform: scaleX(1); } }
@keyframes cineCountUp { from { opacity: 0; transform: translate3d(0, 12px, 0) scale(0.96); } to { opacity: 1; transform: translate3d(0,0,0) scale(1); } }
.cine-lite .cine-move { animation: none !important; transform: none !important; }
.cine-lite .cine-blur { backdrop-filter: none !important; -webkit-backdrop-filter: none !important; }
.cine-lite .cine-sweep { display: none !important; }
`;

/** 경과 시간 기반 애니메이션 스타일 헬퍼 */
export function anim(name: string, durMs: number, delayMs: number, easing = 'cubic-bezier(.22,.8,.26,1)'): React.CSSProperties {
  return { animation: `${name} ${durMs}ms ${easing} ${delayMs}ms both` };
}

export function sceneStyle(startMs: number, endMs: number, last = false): React.CSSProperties {
  return {
    animation: `${last ? 'cineSceneLast' : 'cineScene'} ${endMs - startMs}ms linear ${startMs}ms both`,
    willChange: 'opacity',
  };
}

/** 상대 휘도 (0~1) */
function luminance(hex: string): number {
  const m = /^#?([0-9a-f]{6})/i.exec(hex.trim());
  if (!m) return 0;
  const n = parseInt(m[1], 16);
  const ch = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * ch[0] + 0.7152 * ch[1] + 0.0722 * ch[2];
}

/** 어두운 배경용 팀 컬러 (흰색 계열 서브 컬러 구단은 메인 컬러 → 기본 네이비 순으로 대체) */
export function pickDarkTeamColor(secondaryHex: string, primaryHex: string): string {
  if (luminance(secondaryHex) < 0.18) return secondaryHex;
  if (luminance(primaryHex) < 0.18) return primaryHex;
  return '#0b1220';
}