import {
  CLUB_UNIFORM_PALETTES,
  PortraitUniformKey,
} from '../data/playerPortraitRegistry';
import { resolvePublicAssetUrl } from '../utils/assetUrl';

export const UNIFORM_COMPOSITE_SCHEMA_VERSION = 'v4_studio_fabric_kit';

interface ClubKitVisualSpec {
  capCrown: string;
  capCrownLight: string;
  capCrownDark: string;
  capBrim: string;
  capBrimDark: string;
  capBrimTrim?: string;
  capEmblemText: string;
  capEmblemFill: string;
  capEmblemFillLight: string;
  capEmblemStroke: string;
  capEmblemOuterStroke?: string;
  capEmblemItalic?: boolean;
  capEmblemStar?: boolean;
  jerseyBase: string;
  jerseyLight: string;
  jerseyShade: string;
  jerseyPiping: string;
  jerseyPipingSecondary?: string;
  jerseyDoubleCollar?: boolean;
  jerseyPinstripe?: string;
  jerseyShoulderStripe?: string;
  jerseyRaglan?: string;
  undershirt: string;
  undershirtRib: string;
  wordmark: string;
  wordmarkFill: string;
  wordmarkFillLight: string;
  wordmarkStroke?: string;
  wordmarkItalic?: boolean;
  logoPath?: string;
  buttonColor: string;
  buttonRim: string;
  isDarkJersey?: boolean;
}

const CLUB_KIT_VISUAL_SPECS: Record<PortraitUniformKey, ClubKitVisualSpec> = {
  LG: {
    capCrown: '#1c1d22',
    capCrownLight: '#32343d',
    capCrownDark: '#0a0a0d',
    capBrim: '#b6003c',
    capBrimDark: '#730026',
    capBrimTrim: '#e11d5a',
    capEmblemText: 'T',
    capEmblemFill: '#e1063f',
    capEmblemFillLight: '#ff4778',
    capEmblemStroke: '#ffffff',
    capEmblemOuterStroke: '#111114',
    capEmblemItalic: true,
    jerseyBase: '#f4f6f9',
    jerseyLight: '#ffffff',
    jerseyShade: '#cfd8e3',
    jerseyPiping: '#18181b',
    jerseyPipingSecondary: '#b8003c',
    jerseyPinstripe: '#18202c',
    jerseyShoulderStripe: '#16161a',
    undershirt: '#15161b',
    undershirtRib: '#272932',
    wordmark: 'TWINS',
    wordmarkFill: '#dc073b',
    wordmarkFillLight: '#ff3b6b',
    wordmarkStroke: '#111114',
    logoPath: '/logos/hd/LG.png',
    buttonColor: '#f1f5f9',
    buttonRim: '#94a3b8',
  },
  한화: {
    capCrown: '#1a202c',
    capCrownLight: '#2f384a',
    capCrownDark: '#0b0e14',
    capBrim: '#181e29',
    capBrimDark: '#090c12',
    capBrimTrim: '#f97316',
    capEmblemText: 'E',
    capEmblemFill: '#f37321',
    capEmblemFillLight: '#ff9c54',
    capEmblemStroke: '#0f172a',
    capEmblemOuterStroke: '#ffedd5',
    capEmblemItalic: true,
    jerseyBase: '#f7f6f4',
    jerseyLight: '#ffffff',
    jerseyShade: '#d8d4cd',
    jerseyPiping: '#f37321',
    jerseyPipingSecondary: '#1c222e',
    undershirt: '#161b26',
    undershirtRib: '#283142',
    wordmark: 'Eagles',
    wordmarkFill: '#f37321',
    wordmarkFillLight: '#ff9b4e',
    wordmarkStroke: '#171c26',
    wordmarkItalic: true,
    logoPath: '/logos/hd/HH.png',
    buttonColor: '#f5f5f4',
    buttonRim: '#a8a29e',
  },
  삼성: {
    capCrown: '#0e57b5',
    capCrownLight: '#2777dc',
    capCrownDark: '#052f6b',
    capBrim: '#0b4ca0',
    capBrimDark: '#05295c',
    capBrimTrim: '#60a5fa',
    capEmblemText: 'SL',
    capEmblemFill: '#f8fafc',
    capEmblemFillLight: '#ffffff',
    capEmblemStroke: '#07306b',
    capEmblemOuterStroke: '#93c5fd',
    capEmblemItalic: true,
    jerseyBase: '#115cc0',
    jerseyLight: '#2677df',
    jerseyShade: '#08377c',
    jerseyPiping: '#ffffff',
    jerseyPipingSecondary: '#0a4596',
    jerseyDoubleCollar: true,
    undershirt: '#072457',
    undershirtRib: '#123b82',
    wordmark: 'Lions',
    wordmarkFill: '#f8fafc',
    wordmarkFillLight: '#ffffff',
    wordmarkStroke: '#062c66',
    wordmarkItalic: true,
    logoPath: '/logos/hd/SS.png',
    buttonColor: '#1d4ed8',
    buttonRim: '#0a2b66',
    isDarkJersey: true,
  },
  KIA: {
    capCrown: '#ca0926',
    capCrownLight: '#eb2846',
    capCrownDark: '#7c0416',
    capBrim: '#b60822',
    capBrimDark: '#6b0312',
    capBrimTrim: '#f87171',
    capEmblemText: 'T',
    capEmblemFill: '#1b1c20',
    capEmblemFillLight: '#3d3f47',
    capEmblemStroke: '#ffffff',
    capEmblemOuterStroke: '#5e0411',
    jerseyBase: '#f5f7fa',
    jerseyLight: '#ffffff',
    jerseyShade: '#d5dde7',
    jerseyPiping: '#cf0a28',
    jerseyPipingSecondary: '#18181b',
    undershirt: '#c80925',
    undershirtRib: '#e62441',
    wordmark: 'TIGERS',
    wordmarkFill: '#cf0a28',
    wordmarkFillLight: '#f2304d',
    wordmarkStroke: '#18181b',
    logoPath: '/logos/hd/HT.png',
    buttonColor: '#f1f5f9',
    buttonRim: '#94a3b8',
  },
  두산: {
    capCrown: '#171c3d',
    capCrownLight: '#2a3366',
    capCrownDark: '#090b1d',
    capBrim: '#131735',
    capBrimDark: '#080a18',
    capBrimTrim: '#e11d48',
    capEmblemText: 'D',
    capEmblemFill: '#f8fafc',
    capEmblemFillLight: '#ffffff',
    capEmblemStroke: '#dc2626',
    capEmblemOuterStroke: '#0b0e24',
    capEmblemItalic: true,
    jerseyBase: '#f5f7fa',
    jerseyLight: '#ffffff',
    jerseyShade: '#d4dce6',
    jerseyPiping: '#151938',
    jerseyPipingSecondary: '#dc2626',
    undershirt: '#11152e',
    undershirtRib: '#232a54',
    wordmark: 'BEARS',
    wordmarkFill: '#151938',
    wordmarkFillLight: '#2b346b',
    wordmarkStroke: '#dc2626',
    logoPath: '/logos/hd/OB.png',
    buttonColor: '#f1f5f9',
    buttonRim: '#94a3b8',
  },
  SSG: {
    capCrown: '#d1102f',
    capCrownLight: '#f0304f',
    capCrownDark: '#82071b',
    capBrim: '#bc0d2a',
    capBrimDark: '#700617',
    capBrimTrim: '#fbbf24',
    capEmblemText: 'L',
    capEmblemFill: '#ffffff',
    capEmblemFillLight: '#ffffff',
    capEmblemStroke: '#f59e0b',
    capEmblemOuterStroke: '#7f081b',
    capEmblemItalic: true,
    capEmblemStar: true,
    jerseyBase: '#f8f7f5',
    jerseyLight: '#ffffff',
    jerseyShade: '#dcd8d3',
    jerseyPiping: '#ce0e2d',
    jerseyPipingSecondary: '#ffffff',
    jerseyDoubleCollar: true,
    undershirt: '#c90d2b',
    undershirtRib: '#e62947',
    wordmark: 'Landers',
    wordmarkFill: '#ce0e2d',
    wordmarkFillLight: '#f2304f',
    wordmarkStroke: '#f59e0b',
    wordmarkItalic: true,
    logoPath: '/logos/hd/SK.png',
    buttonColor: '#f8fafc',
    buttonRim: '#a8a29e',
  },
  KT: {
    capCrown: '#19191d',
    capCrownLight: '#31323a',
    capCrownDark: '#070709',
    capBrim: '#141418',
    capBrimDark: '#050507',
    capBrimTrim: '#e11d48',
    capEmblemText: 'kt',
    capEmblemFill: '#f8fafc',
    capEmblemFillLight: '#ffffff',
    capEmblemStroke: '#e11d48',
    capEmblemOuterStroke: '#09090b',
    jerseyBase: '#f5f7fa',
    jerseyLight: '#ffffff',
    jerseyShade: '#d5dde7',
    jerseyPiping: '#18181b',
    jerseyPipingSecondary: '#e11d48',
    undershirt: '#141418',
    undershirtRib: '#292930',
    wordmark: 'kt wiz',
    wordmarkFill: '#141417',
    wordmarkFillLight: '#323238',
    wordmarkStroke: '#e11d48',
    logoPath: '/logos/hd/KT.png',
    buttonColor: '#f1f5f9',
    buttonRim: '#94a3b8',
  },
  롯데: {
    capCrown: '#102647',
    capCrownLight: '#214273',
    capCrownDark: '#061124',
    capBrim: '#0d203d',
    capBrimDark: '#050d1c',
    capBrimTrim: '#e11d48',
    capEmblemText: 'G',
    capEmblemFill: '#e11d48',
    capEmblemFillLight: '#ff4b72',
    capEmblemStroke: '#ffffff',
    capEmblemOuterStroke: '#061124',
    capEmblemItalic: true,
    jerseyBase: '#f7f6f3',
    jerseyLight: '#ffffff',
    jerseyShade: '#d8dce3',
    jerseyPiping: '#0d2240',
    jerseyPipingSecondary: '#d00f31',
    jerseyPinstripe: '#1a3357',
    undershirt: '#0c1f3a',
    undershirtRib: '#1b3761',
    wordmark: 'Giants',
    wordmarkFill: '#0d2240',
    wordmarkFillLight: '#1f4478',
    wordmarkStroke: '#d00f31',
    wordmarkItalic: true,
    logoPath: '/logos/hd/LT.png',
    buttonColor: '#f5f5f4',
    buttonRim: '#9ca3af',
  },
  NC: {
    capCrown: '#143666',
    capCrownLight: '#255599',
    capCrownDark: '#071933',
    capBrim: '#102e59',
    capBrimDark: '#06152b',
    capBrimTrim: '#d2ac81',
    capEmblemText: 'D',
    capEmblemFill: '#cfa77a',
    capEmblemFillLight: '#f2d7b6',
    capEmblemStroke: '#071b38',
    capEmblemOuterStroke: '#60a5fa',
    capEmblemItalic: true,
    jerseyBase: '#f5f7fa',
    jerseyLight: '#ffffff',
    jerseyShade: '#d4dce6',
    jerseyPiping: '#11305c',
    jerseyPipingSecondary: '#c7a079',
    undershirt: '#0e2a52',
    undershirtRib: '#1d447d',
    wordmark: 'DINOS',
    wordmarkFill: '#11305c',
    wordmarkFillLight: '#235191',
    wordmarkStroke: '#c7a079',
    logoPath: '/logos/hd/NC.png',
    buttonColor: '#f1f5f9',
    buttonRim: '#94a3b8',
  },
  키움: {
    capCrown: '#68152b',
    capCrownLight: '#8f2541',
    capCrownDark: '#360714',
    capBrim: '#591024',
    capBrimDark: '#2e0611',
    capBrimTrim: '#ec4899',
    capEmblemText: 'K',
    capEmblemFill: '#f8fafc',
    capEmblemFillLight: '#ffffff',
    capEmblemStroke: '#3c0817',
    capEmblemOuterStroke: '#f472b6',
    capEmblemItalic: true,
    jerseyBase: '#f6f6f8',
    jerseyLight: '#ffffff',
    jerseyShade: '#d8d8df',
    jerseyPiping: '#631328',
    jerseyPipingSecondary: '#db2777',
    jerseyDoubleCollar: true,
    undershirt: '#580f23',
    undershirtRib: '#7c1c36',
    wordmark: 'HEROES',
    wordmarkFill: '#631328',
    wordmarkFillLight: '#942140',
    wordmarkStroke: '#db2777',
    logoPath: '/logos/hd/WO.png',
    buttonColor: '#f4f4f5',
    buttonRim: '#a1a1aa',
  },
  상무: {
    capCrown: '#1d2f52',
    capCrownLight: '#314c80',
    capCrownDark: '#0b1426',
    capBrim: '#182745',
    capBrimDark: '#091121',
    capBrimTrim: '#f59e0b',
    capEmblemText: 'SM',
    capEmblemFill: '#f59e0b',
    capEmblemFillLight: '#fde68a',
    capEmblemStroke: '#0f172a',
    capEmblemOuterStroke: '#fef3c7',
    jerseyBase: '#f5f7fa',
    jerseyLight: '#ffffff',
    jerseyShade: '#d4dce7',
    jerseyPiping: '#1b2b4b',
    jerseyPipingSecondary: '#d97706',
    jerseyDoubleCollar: true,
    undershirt: '#172540',
    undershirtRib: '#293f69',
    wordmark: 'PHOENIX',
    wordmarkFill: '#1b2b4b',
    wordmarkFillLight: '#304a7d',
    wordmarkStroke: '#d97706',
    logoPath: '/logos/SM.png',
    buttonColor: '#f1f5f9',
    buttonRim: '#94a3b8',
  },
  FA: {
    capCrown: '#37465b',
    capCrownLight: '#50647f',
    capCrownDark: '#1a2433',
    capBrim: '#2a3648',
    capBrimDark: '#141c28',
    capBrimTrim: '#94a3b8',
    capEmblemText: 'KBO',
    capEmblemFill: '#f1f5f9',
    capEmblemFillLight: '#ffffff',
    capEmblemStroke: '#0f172a',
    jerseyBase: '#edf1f6',
    jerseyLight: '#f8fafc',
    jerseyShade: '#c6d1de',
    jerseyPiping: '#475569',
    jerseyPipingSecondary: '#94a3b8',
    undershirt: '#334155',
    undershirtRib: '#475569',
    wordmark: 'KBO FA',
    wordmarkFill: '#334155',
    wordmarkFillLight: '#475569',
    wordmarkStroke: '#ffffff',
    buttonColor: '#e2e8f0',
    buttonRim: '#94a3b8',
  },
  RETIRED: {
    capCrown: '#2c2826',
    capCrownLight: '#453f3b',
    capCrownDark: '#141210',
    capBrim: '#44403c',
    capBrimDark: '#1c1917',
    capBrimTrim: '#d97706',
    capEmblemText: '★',
    capEmblemFill: '#f59e0b',
    capEmblemFillLight: '#fde68a',
    capEmblemStroke: '#1c1917',
    jerseyBase: '#f7f6f4',
    jerseyLight: '#ffffff',
    jerseyShade: '#d9d6d0',
    jerseyPiping: '#b45309',
    undershirt: '#292524',
    undershirtRib: '#44403c',
    wordmark: 'LEGEND',
    wordmarkFill: '#92400e',
    wordmarkFillLight: '#d97706',
    wordmarkStroke: '#fde68a',
    buttonColor: '#e7e5e4',
    buttonRim: '#a8a29e',
  },
};

const logoImageCache = new Map<string, Promise<HTMLImageElement | null>>();
let cachedCapTwillTile: HTMLCanvasElement | null = null;
let cachedJerseyMeshTile: HTMLCanvasElement | null = null;

function loadImageElement(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function getCachedClubLogoImage(logoPath?: string): Promise<HTMLImageElement | null> {
  if (!logoPath) return Promise.resolve(null);
  const resolved = resolvePublicAssetUrl(logoPath);
  const existing = logoImageCache.get(resolved);
  if (existing) return existing;
  const promise = loadImageElement(resolved);
  logoImageCache.set(resolved, promise);
  return promise;
}

/**
 * 프로 야구 모자 2x2 사선 트윌(Twill) 직조 패턴 타일 (캐싱)
 */
function getCapTwillPattern(ctx: CanvasRenderingContext2D): CanvasPattern | null {
  if (!cachedCapTwillTile && typeof document !== 'undefined') {
    const tile = document.createElement('canvas');
    tile.width = 8;
    tile.height = 8;
    const tctx = tile.getContext('2d');
    if (tctx) {
      tctx.fillStyle = 'rgba(128,128,128,0)';
      tctx.fillRect(0, 0, 8, 8);
      // 미세한 대각선 직조 음영 및 실 하이라이트
      for (let y = 0; y < 8; y++) {
        for (let x = 0; x < 8; x++) {
          const diag = (x + y) % 4;
          if (diag === 0) {
            tctx.fillStyle = 'rgba(255,255,255,0.065)';
            tctx.fillRect(x, y, 1, 1);
          } else if (diag === 2) {
            tctx.fillStyle = 'rgba(0,0,0,0.11)';
            tctx.fillRect(x, y, 1, 1);
          } else if ((x * 3 + y * 5) % 7 === 0) {
            tctx.fillStyle = 'rgba(0,0,0,0.045)';
            tctx.fillRect(x, y, 1, 1);
          }
        }
      }
    }
    cachedCapTwillTile = tile;
  }
  return cachedCapTwillTile ? ctx.createPattern(cachedCapTwillTile, 'repeat') : null;
}

/**
 * 프로 야구 유니폼 더블니트 쿨메쉬(Cool-Mesh) 마이크로 직물 패턴 타일 (캐싱)
 */
function getJerseyMeshPattern(ctx: CanvasRenderingContext2D): CanvasPattern | null {
  if (!cachedJerseyMeshTile && typeof document !== 'undefined') {
    const tile = document.createElement('canvas');
    tile.width = 6;
    tile.height = 6;
    const tctx = tile.getContext('2d');
    if (tctx) {
      // 벌집형 미세 통기 메쉬 구멍 + 원사 하이라이트
      tctx.fillStyle = 'rgba(15,23,42,0.055)';
      tctx.fillRect(1, 1, 1, 1);
      tctx.fillRect(4, 4, 1, 1);
      tctx.fillStyle = 'rgba(15,23,42,0.025)';
      tctx.fillRect(2, 1, 1, 1);
      tctx.fillRect(5, 4, 1, 1);
      tctx.fillStyle = 'rgba(255,255,255,0.06)';
      tctx.fillRect(0, 0, 1, 1);
      tctx.fillRect(3, 3, 1, 1);
      // 미세 세로 원사결
      tctx.fillStyle = 'rgba(15,23,42,0.018)';
      tctx.fillRect(0, 2, 1, 4);
      tctx.fillRect(3, 0, 1, 3);
    }
    cachedJerseyMeshTile = tile;
  }
  return cachedJerseyMeshTile ? ctx.createPattern(cachedJerseyMeshTile, 'repeat') : null;
}

export function getTransferCompositeCacheKey(
  identityKey: string,
  sourceUrl: string,
  targetUniformKey: PortraitUniformKey,
  uniformNumber?: number
): string {
  const numPart = uniformNumber !== undefined ? String(uniformNumber) : 'x';
  return `xfer::${UNIFORM_COMPOSITE_SCHEMA_VERSION}::${identityKey}::${targetUniformKey}::${numPart}::${sourceUrl}`;
}

/**
 * 스튜디오 인물 사진 피부톤 판별 (밝은 피부·음영진 목 피부 포함, 선명한 빨강/파랑/흑백 유니폼 제외)
 */
function isSkinPixel(r: number, g: number, b: number): boolean {
  const yVal = 0.299 * r + 0.587 * g + 0.114 * b;
  if (yVal < 48 || yVal > 246) return false;
  const cb = 128 - 0.168736 * r - 0.331264 * g + 0.5 * b;
  const cr = 128 + 0.5 * r - 0.418688 * g - 0.081312 * b;
  if (cb < 76 || cb > 128 || cr < 130 || cr > 175) return false;
  if (r <= g * 0.97 || r <= b * 1.04) return false;
  const rb = r - b;
  const rg = r - g;
  if (rb < 11 || rg > 88) return false;
  return true;
}

interface PortraitAnatomy {
  w: number;
  h: number;
  topY: number;
  bottomY: number;
  figH: number;
  headCenterX: number;
  headW: number;
  capLeftX: number;
  capRightX: number;
  brimCenterY: number;
  brimArchDrop: number;
  neckMinY: number;
  neckLeftX: number;
  neckRightX: number;
  neckCenterX: number;
  shoulderY: number;
  collarBottomY: number;
  vNeckTipY: number;
  hasMockNeck: boolean;
  /** 얼굴 스튜디오 주광 방향(-0.35: 좌측 조명 ~ +0.35: 우측 조명) */
  lightBiasX: number;
  leftX: Int16Array;
  rightX: Int16Array;
  skinMask: Uint8Array;
}

function clamp(v: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, v));
}

function median(values: number[], fallback: number): number {
  if (values.length === 0) return fallback;
  const sorted = [...values].sort((a, b) => a - b);
  return sorted[Math.floor(sorted.length / 2)];
}

/**
 * 투명 배경 실존 선수 PNG에서 모자·이마·귀·목·어깨·칼라 경계와 스튜디오 주광 방향을 자동 추출합니다.
 */
function analyzePortraitAnatomy(data: Uint8ClampedArray, w: number, h: number): PortraitAnatomy {
  const leftX = new Int16Array(h);
  const rightX = new Int16Array(h);
  const rowW = new Int16Array(h);
  const skinMask = new Uint8Array(w * h);

  let topY = -1;
  let bottomY = h - 1;

  for (let y = 0; y < h; y++) {
    let lx = -1;
    let rx = -1;
    const rowOff = y * w;
    for (let x = 0; x < w; x++) {
      const i = (rowOff + x) * 4;
      const a = data[i + 3];
      if (a >= 48) {
        if (lx < 0) lx = x;
        rx = x;
        if (isSkinPixel(data[i], data[i + 1], data[i + 2])) {
          skinMask[rowOff + x] = 1;
        }
      }
    }
    leftX[y] = lx;
    rightX[y] = rx;
    const rw = lx >= 0 ? rx - lx + 1 : 0;
    rowW[y] = rw;
    if (rw >= 8) {
      if (topY < 0) topY = y;
      bottomY = y;
    }
  }

  if (topY < 0) topY = 0;
  const figH = Math.max(40, bottomY - topY + 1);

  // 1. 얼굴 중심 X 추정
  const centerSamples: number[] = [];
  const cStart = clamp(Math.floor(topY + figH * 0.12), 0, h - 1);
  const cEnd = clamp(Math.floor(topY + figH * 0.42), cStart + 1, h - 1);
  for (let y = cStart; y <= cEnd; y++) {
    if (rowW[y] >= 12) {
      centerSamples.push((leftX[y] + rightX[y]) * 0.5);
    }
  }
  const headCenterX = median(centerSamples, w * 0.5);

  // 각 행의 중앙 피부 비율 계산
  const rowSkinRatio = new Float32Array(h);
  for (let y = topY; y <= bottomY; y++) {
    const rw = rowW[y];
    if (rw < 14) continue;
    const x0 = clamp(leftX[y] + Math.floor(rw * 0.14), 0, w - 1);
    const x1 = clamp(rightX[y] - Math.floor(rw * 0.14), x0 + 1, w - 1);
    let cnt = 0;
    for (let x = x0; x <= x1; x++) {
      if (skinMask[y * w + x]) cnt++;
    }
    rowSkinRatio[y] = cnt / Math.max(1, x1 - x0 + 1);
  }

  // 2. 얼굴 코어 피부 블록 탐색 (금색 모자 로고 오탐 차단)
  const faceScanStart = clamp(Math.floor(topY + figH * 0.12), topY, h - 1);
  const faceScanEnd = clamp(Math.floor(topY + figH * 0.72), faceScanStart + 8, bottomY);
  let bestRunStart = -1;
  let bestRunLen = 0;
  let curRunStart = -1;
  let curRunLen = 0;
  let gapTol = 0;

  for (let y = faceScanStart; y <= faceScanEnd; y++) {
    const isFaceRow = rowSkinRatio[y] >= 0.30 && rowW[y] < w * 0.85;
    if (isFaceRow) {
      if (curRunStart < 0) curRunStart = y;
      curRunLen += 1 + gapTol;
      gapTol = 0;
      if (curRunLen > bestRunLen) {
        bestRunLen = curRunLen;
        bestRunStart = curRunStart;
      }
    } else if (curRunStart >= 0 && gapTol < 3 && rowSkinRatio[y] >= 0.14) {
      gapTol++;
    } else {
      curRunStart = -1;
      curRunLen = 0;
      gapTol = 0;
    }
  }

  let faceTopY =
    bestRunStart >= 0 && bestRunLen >= 14
      ? bestRunStart
      : Math.floor(topY + figH * 0.24);

  while (faceTopY > topY + Math.floor(figH * 0.12) && rowSkinRatio[faceTopY - 1] >= 0.18) {
    faceTopY--;
  }

  const capH = clamp(faceTopY - topY, Math.floor(figH * 0.12), Math.floor(figH * 0.38));

  // 3. 머리 최대 폭(귀 높이)
  const earStartY = clamp(Math.floor(faceTopY + capH * 0.12), faceTopY, bottomY);
  const earEndY = clamp(Math.floor(faceTopY + capH * 1.05), earStartY + 4, bottomY);
  let earRowY = Math.floor((earStartY + earEndY) * 0.5);
  let headW = Math.floor(w * 0.44);
  let maxHeadRowW = 0;
  for (let y = earStartY; y <= earEndY; y++) {
    if (rowW[y] > maxHeadRowW) {
      maxHeadRowW = rowW[y];
      earRowY = y;
    }
  }
  if (maxHeadRowW >= w * 0.18) {
    headW = maxHeadRowW;
  }

  // 얼굴 좌/우 볼 밝기 비교로 실제 스튜디오 주광 방향 측정
  let leftLumSum = 0;
  let leftLumCnt = 0;
  let rightLumSum = 0;
  let rightLumCnt = 0;
  const cheekY0 = clamp(Math.floor(faceTopY + capH * 0.35), 0, h - 1);
  const cheekY1 = clamp(Math.floor(faceTopY + capH * 1.1), cheekY0 + 1, h - 1);
  const cheekSpan = Math.max(8, Math.floor(headW * 0.32));
  for (let y = cheekY0; y <= cheekY1; y++) {
    for (let dx = 4; dx <= cheekSpan; dx++) {
      const lx = Math.floor(headCenterX - dx);
      if (lx >= 0 && skinMask[y * w + lx]) {
        const i = (y * w + lx) * 4;
        leftLumSum += 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
        leftLumCnt++;
      }
      const rx = Math.ceil(headCenterX + dx);
      if (rx < w && skinMask[y * w + rx]) {
        const i = (y * w + rx) * 4;
        rightLumSum += 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
        rightLumCnt++;
      }
    }
  }
  const avgLeft = leftLumCnt > 20 ? leftLumSum / leftLumCnt : 165;
  const avgRight = rightLumCnt > 20 ? rightLumSum / rightLumCnt : 165;
  // 음수면 좌측이 밝음(좌측 조명), 양수면 우측이 밝음(우측 조명)
  const lightBiasX = clamp((avgRight - avgLeft) / 55, -0.34, 0.34);

  // 4. 모자 좌우 폭 및 챙 아치 곡선 계산
  const capBandStart = clamp(Math.floor(topY + capH * 0.42), topY, faceTopY);
  let capLeftX = Math.floor(headCenterX - headW * 0.45);
  let capRightX = Math.ceil(headCenterX + headW * 0.45);
  let maxCapW = 0;
  for (let y = capBandStart; y <= Math.min(h - 1, faceTopY + 3); y++) {
    if (rowW[y] > maxCapW && rowW[y] <= headW * 1.06) {
      maxCapW = rowW[y];
      capLeftX = leftX[y];
      capRightX = rightX[y];
    }
  }
  const capRadius = Math.max(18, (capRightX - capLeftX) * 0.5);

  const sideSkinYs: number[] = [];
  const templeOffsets = [-0.66, -0.56, 0.56, 0.66];
  for (const frac of templeOffsets) {
    const tx = clamp(Math.round(headCenterX + capRadius * frac), 0, w - 1);
    const sStart = clamp(faceTopY - 3, topY, h - 1);
    const sEnd = clamp(Math.floor(faceTopY + capRadius * 0.52), sStart + 1, h - 1);
    for (let y = sStart; y <= sEnd; y++) {
      if (skinMask[y * w + tx]) {
        sideSkinYs.push(y);
        break;
      }
    }
  }
  const brimCenterY = clamp(faceTopY - 1, topY + Math.floor(capRadius * 0.44), faceTopY + 2);
  const measuredSideY = median(sideSkinYs, brimCenterY + capRadius * 0.28);
  const brimArchDrop = clamp(
    measuredSideY - brimCenterY,
    capRadius * 0.18,
    capRadius * 0.44
  );

  // 5. 목 최소 폭(neckMinY) 및 어깨 시작선(shoulderY) 탐색
  const neckSearchStart = clamp(
    Math.floor(earRowY + capH * 0.58),
    earEndY,
    Math.max(earEndY + 2, bottomY - 10)
  );
  const neckSearchEnd = clamp(
    Math.floor(earRowY + capH * 2.25),
    neckSearchStart + 6,
    Math.max(neckSearchStart + 7, bottomY - 4)
  );

  let neckMinY = Math.floor((neckSearchStart + neckSearchEnd) * 0.5);
  let neckMinW = w;
  for (let y = neckSearchStart; y <= neckSearchEnd; y++) {
    const rw = rowW[y];
    if (rw >= headW * 0.34 && rw < neckMinW) {
      neckMinW = rw;
      neckMinY = y;
    }
    if (neckMinW < headW * 0.86 && rw > neckMinW * 1.24 && y > neckMinY + 3) {
      break;
    }
  }

  let shoulderY = clamp(neckMinY + 4, neckMinY, bottomY - 2);
  for (let y = neckMinY; y <= Math.min(bottomY - 2, neckMinY + Math.floor(capH * 0.95)); y++) {
    if (rowW[y] >= neckMinW * 1.13) {
      shoulderY = y;
      break;
    }
  }

  const neckLeftX = leftX[neckMinY] >= 0 ? leftX[neckMinY] : Math.floor(headCenterX - headW * 0.28);
  const neckRightX = rightX[neckMinY] >= 0 ? rightX[neckMinY] : Math.ceil(headCenterX + headW * 0.28);
  const neckW = Math.max(20, neckRightX - neckLeftX);
  const neckCenterX = (neckLeftX + neckRightX) * 0.5;

  // 6. 목 중앙 실제 피부 최하단(collarBottomY) 탐색
  const cX0 = clamp(Math.floor(neckLeftX + neckW * 0.2), 0, w - 1);
  const cX1 = clamp(Math.ceil(neckRightX - neckW * 0.2), cX0 + 1, w - 1);
  const cSpan = Math.max(1, cX1 - cX0 + 1);
  const skinScanTop = clamp(Math.floor(earRowY + capH * 0.55), faceTopY + 8, neckMinY);
  const skinScanBottom = clamp(Math.floor(shoulderY + neckW * 0.52), shoulderY, bottomY - 2);

  let lastContinuousNeckSkinY = neckMinY;
  let sawNeckSkin = false;
  let nonSkinStreak = 0;

  for (let y = skinScanTop; y <= skinScanBottom; y++) {
    let skinCnt = 0;
    for (let x = cX0; x <= cX1; x++) {
      if (skinMask[y * w + x]) skinCnt++;
    }
    const ratio = skinCnt / cSpan;
    if (ratio >= 0.28) {
      sawNeckSkin = true;
      nonSkinStreak = 0;
      lastContinuousNeckSkinY = y;
    } else if (sawNeckSkin) {
      nonSkinStreak++;
      if (nonSkinStreak >= 3) break;
    }
  }

  const hasMockNeck = lastContinuousNeckSkinY < shoulderY - 3;
  const collarBottomY = clamp(
    lastContinuousNeckSkinY,
    skinScanTop + 4,
    Math.min(bottomY - 4, shoulderY + Math.floor(neckW * 0.48))
  );

  const remainingJerseyH = Math.max(12, bottomY - shoulderY);
  const vNeckDepth = clamp(
    Math.max(collarBottomY - shoulderY + neckW * 0.24, neckW * 0.34),
    neckW * 0.24,
    Math.min(remainingJerseyH * 0.68, neckW * 0.58)
  );
  const vNeckTipY = clamp(
    Math.round(shoulderY + vNeckDepth),
    Math.max(shoulderY + 6, collarBottomY + 4),
    bottomY - 2
  );

  return {
    w,
    h,
    topY,
    bottomY,
    figH,
    headCenterX,
    headW,
    capLeftX,
    capRightX,
    brimCenterY,
    brimArchDrop,
    neckMinY,
    neckLeftX,
    neckRightX,
    neckCenterX,
    shoulderY,
    collarBottomY,
    vNeckTipY,
    hasMockNeck,
    lightBiasX,
    leftX,
    rightX,
    skinMask,
  };
}

function getBrimArchY(x: number, anatomy: PortraitAnatomy): number {
  const capCx = (anatomy.capLeftX + anatomy.capRightX) * 0.5;
  const capR = Math.max(18, (anatomy.capRightX - anatomy.capLeftX) * 0.5);
  const nx = clamp((x - capCx) / capR, -1.25, 1.25);
  const nx2 = nx * nx;
  // 실제 야구 모자 챙 곡률(중앙은 완만, 양 관자놀이 끝은 자연스럽게 더 내려오는 4차 곡선)
  const archShape = 0.78 * nx2 + 0.36 * nx2 * nx2;
  return anatomy.brimCenterY + (anatomy.brimArchDrop + 4.5) * archShape;
}

/**
 * 3D 입체 자수 모자 엠블럼 렌더링 (구단별 자수 광택·사틴 테두리·SSG 별 장식 포함)
 */
function drawEmbroideredCapEmblem(
  ctx: CanvasRenderingContext2D,
  capCx: number,
  emblemY: number,
  capH: number,
  spec: ClubKitVisualSpec
): void {
  const textLen = spec.capEmblemText.length;
  const fontSize = clamp(
    capH * (textLen === 1 ? 0.54 : textLen === 2 ? 0.42 : 0.31),
    12,
    44
  );

  ctx.save();
  ctx.font = `${spec.capEmblemItalic ? 'italic ' : ''}900 ${Math.round(fontSize)}px "Arial Black", "Pretendard", Impact, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // 1. 입체 자수 외곽 그림자 (모자 천에 살짝 떠 있는 3D 자수 느낌)
  ctx.shadowColor = 'rgba(0,0,0,0.62)';
  ctx.shadowBlur = Math.max(2.5, fontSize * 0.14);
  ctx.shadowOffsetX = 0.6;
  ctx.shadowOffsetY = Math.max(1.5, fontSize * 0.075);

  if (spec.capEmblemOuterStroke) {
    ctx.strokeStyle = spec.capEmblemOuterStroke;
    ctx.lineWidth = Math.max(3.6, fontSize * 0.21);
    ctx.strokeText(spec.capEmblemText, capCx, emblemY);
    ctx.shadowColor = 'transparent';
  }

  // 2. 메인 사틴 자수 테두리
  ctx.strokeStyle = spec.capEmblemStroke;
  ctx.lineWidth = Math.max(2.2, fontSize * 0.13);
  ctx.strokeText(spec.capEmblemText, capCx, emblemY);
  ctx.shadowColor = 'transparent';

  // 3. 자수 실결 그라디언트 채우기 (상단 광택 → 하단 깊은 색)
  const embGrad = ctx.createLinearGradient(
    capCx - fontSize * 0.35,
    emblemY - fontSize * 0.45,
    capCx + fontSize * 0.35,
    emblemY + fontSize * 0.5
  );
  embGrad.addColorStop(0, spec.capEmblemFillLight);
  embGrad.addColorStop(0.42, spec.capEmblemFill);
  embGrad.addColorStop(1, spec.capEmblemFill);
  ctx.fillStyle = embGrad;
  ctx.fillText(spec.capEmblemText, capCx, emblemY);

  // 4. 미세 상단 사틴 자수 하이라이트
  ctx.globalAlpha = 0.22;
  ctx.fillStyle = '#ffffff';
  ctx.fillText(spec.capEmblemText, capCx - 0.5, emblemY - 0.8);
  ctx.globalAlpha = 1;

  // 5. SSG 랜더스 L 시그니처 4각 별 장식
  if (spec.capEmblemStar) {
    const sx = capCx + fontSize * 0.36;
    const sy = emblemY + fontSize * 0.16;
    const sr = Math.max(4, fontSize * 0.22);
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const r = i % 2 === 0 ? sr : sr * 0.34;
      const ang = (i * Math.PI) / 4;
      const px = sx + Math.cos(ang) * r;
      const py = sy + Math.sin(ang) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fillStyle = '#fef08a';
    ctx.strokeStyle = '#b45309';
    ctx.lineWidth = 1;
    ctx.fill();
    ctx.stroke();
  }

  ctx.restore();
}

/**
 * 스튜디오 프로 야구 모자 레이어 (트윌 직조 질감 · 6패널 절개선 · 통기 아일렛 · 다중 스티치 챙 · 3D 자수 엠블럼)
 */
function drawClubCapLayer(
  ctx: CanvasRenderingContext2D,
  anatomy: PortraitAnatomy,
  spec: ClubKitVisualSpec
): void {
  const { w, topY, capLeftX, capRightX, brimCenterY, brimArchDrop, lightBiasX } = anatomy;
  const capCx = (capLeftX + capRightX) * 0.5;
  const capW = Math.max(36, capRightX - capLeftX);
  const capR = capW * 0.5;
  const brimBottomMax = brimCenterY + brimArchDrop * 1.55 + 34;
  const capH = Math.max(24, brimCenterY - topY);
  const keyX = capCx + capR * (lightBiasX * 0.9 - 0.08);

  // 1. 3D 원통·구면 크라운 베이스 조명 (얼굴 주광 방향 일치)
  const crownGrad = ctx.createRadialGradient(
    keyX,
    topY + capH * 0.34,
    capR * 0.08,
    capCx,
    topY + capH * 0.58,
    capR * 1.24
  );
  crownGrad.addColorStop(0, spec.capCrownLight);
  crownGrad.addColorStop(0.45, spec.capCrown);
  crownGrad.addColorStop(0.84, spec.capCrownDark);
  crownGrad.addColorStop(1, spec.capCrownDark);
  ctx.fillStyle = crownGrad;
  ctx.fillRect(0, Math.max(0, topY - 4), w, brimBottomMax - topY + 14);

  // 좌우 외곽 원통 곡률 음영 + 미세 스튜디오 림라이트
  const cylGrad = ctx.createLinearGradient(capLeftX - 4, 0, capRightX + 4, 0);
  cylGrad.addColorStop(0, 'rgba(0,0,0,0.42)');
  cylGrad.addColorStop(0.14, 'rgba(0,0,0,0.16)');
  cylGrad.addColorStop(0.45 + lightBiasX * 0.25, 'rgba(255,255,255,0.08)');
  cylGrad.addColorStop(0.86, 'rgba(0,0,0,0.18)');
  cylGrad.addColorStop(1, 'rgba(0,0,0,0.44)');
  ctx.fillStyle = cylGrad;
  ctx.fillRect(0, Math.max(0, topY - 4), w, brimBottomMax - topY + 14);

  // 2. 프로 야구 모자 2x2 사선 트윌 직조 질감
  const twillPattern = getCapTwillPattern(ctx);
  if (twillPattern) {
    ctx.save();
    ctx.fillStyle = twillPattern;
    ctx.fillRect(0, Math.max(0, topY - 4), w, brimBottomMax - topY + 14);
    ctx.restore();
  }

  // 3. 6패널 구조 절개선 + 미세 스티치 + 통기 아일렛 + 상단 버튼
  ctx.save();
  // 중앙 수직 절개선 (엠블럼 뒤로 자연스럽게 지나감)
  ctx.strokeStyle = 'rgba(0,0,0,0.22)';
  ctx.lineWidth = Math.max(1, capW * 0.008);
  ctx.beginPath();
  ctx.moveTo(capCx, topY + 2);
  ctx.lineTo(capCx, brimCenterY - capH * 0.14);
  ctx.stroke();

  // 좌우 측면 패널 절개선 + 미세 스티치 하이라이트
  for (const side of [-1, 1]) {
    const drawSeam = (offsetX: number) => {
      ctx.beginPath();
      ctx.moveTo(capCx + offsetX * 0.3, topY + 2);
      ctx.quadraticCurveTo(
        capCx + side * capR * 0.56 + offsetX,
        topY + capH * 0.36,
        capCx + side * capR * 0.72 + offsetX,
        brimCenterY + brimArchDrop * 0.45
      );
      ctx.stroke();
    };
    ctx.strokeStyle = 'rgba(0,0,0,0.28)';
    ctx.lineWidth = Math.max(1.0, capW * 0.009);
    drawSeam(0);
    ctx.strokeStyle = 'rgba(255,255,255,0.08)';
    ctx.lineWidth = 0.8;
    drawSeam(side * 1.1);

    // 상단 통기 아일렛 (미세한 자수 구멍)
    const ex = capCx + side * capR * 0.32;
    const ey = topY + capH * 0.17;
    const er = clamp(capW * 0.018, 1.8, 3.2);
    ctx.fillStyle = 'rgba(0,0,0,0.38)';
    ctx.beginPath();
    ctx.ellipse(ex, ey, er, er * 0.72, side * 0.22, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.14)';
    ctx.lineWidth = 0.8;
    ctx.stroke();
  }

  // 상단 크라운 버튼(스쿼치)
  ctx.fillStyle = spec.capCrownDark;
  ctx.beginPath();
  ctx.ellipse(capCx, topY + 2.5, Math.max(3.2, capW * 0.058), Math.max(2.0, capH * 0.048), 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.18)';
  ctx.lineWidth = 0.9;
  ctx.stroke();
  ctx.restore();

  // 4. 모자 전면 3D 자수 구단 엠블럼
  const emblemY = topY + capH * 0.46;
  drawEmbroideredCapEmblem(ctx, capCx, emblemY, capH, spec);

  // 5. 입체 곡선 챙(Visor) + 크라운 접합 그림자 + 4줄 동심원 스티치 + 샌드위치 포인트 립
  const brimThickness = clamp(capH * 0.27, 8, 25);
  const xStart = Math.floor(capLeftX - capW * 0.18);
  const xEnd = Math.ceil(capRightX + capW * 0.18);

  // 크라운과 챙이 만나는 깊은 접합 음영
  ctx.save();
  ctx.beginPath();
  for (let x = xStart; x <= xEnd; x += 2) {
    const by = getBrimArchY(x, anatomy) - brimThickness;
    if (x === xStart) ctx.moveTo(x, by);
    else ctx.lineTo(x, by);
  }
  ctx.strokeStyle = 'rgba(0,0,0,0.52)';
  ctx.lineWidth = clamp(capH * 0.065, 2.5, 5.0);
  ctx.stroke();
  ctx.restore();

  // 챙 본체 클리핑 & 그라디언트 + 트윌 질감
  ctx.save();
  ctx.beginPath();
  for (let x = xStart; x <= xEnd; x += 2) {
    const by = getBrimArchY(x, anatomy) - brimThickness;
    if (x === xStart) ctx.moveTo(x, by);
    else ctx.lineTo(x, by);
  }
  for (let x = xEnd; x >= xStart; x -= 2) {
    const by = getBrimArchY(x, anatomy) + 22;
    ctx.lineTo(x, by);
  }
  ctx.closePath();
  ctx.clip();

  const brimGrad = ctx.createLinearGradient(0, brimCenterY - brimThickness, 0, brimCenterY + brimArchDrop + 20);
  brimGrad.addColorStop(0, spec.capBrim);
  brimGrad.addColorStop(0.32, spec.capBrim);
  brimGrad.addColorStop(0.72, spec.capBrimDark);
  brimGrad.addColorStop(1, spec.capBrimDark);
  ctx.fillStyle = brimGrad;
  ctx.fillRect(xStart, brimCenterY - brimThickness - 4, xEnd - xStart, brimThickness + brimArchDrop * 1.6 + 38);

  // 챙 좌우 입체 광택 (스튜디오 반사광)
  const brimSpec = ctx.createLinearGradient(capLeftX, 0, capRightX, 0);
  brimSpec.addColorStop(0, 'rgba(0,0,0,0.34)');
  brimSpec.addColorStop(0.28 + lightBiasX * 0.2, 'rgba(255,255,255,0.16)');
  brimSpec.addColorStop(0.54 + lightBiasX * 0.2, 'rgba(255,255,255,0.11)');
  brimSpec.addColorStop(0.84, 'rgba(0,0,0,0.22)');
  brimSpec.addColorStop(1, 'rgba(0,0,0,0.38)');
  ctx.fillStyle = brimSpec;
  ctx.fillRect(xStart, brimCenterY - brimThickness - 4, xEnd - xStart, brimThickness + brimArchDrop * 1.6 + 38);

  if (twillPattern) {
    ctx.fillStyle = twillPattern;
    ctx.fillRect(xStart, brimCenterY - brimThickness - 4, xEnd - xStart, brimThickness + brimArchDrop * 1.6 + 38);
  }

  // 챙 4줄 동심원 스티치 라인 (실제 야구 모자 챙의 핵심 디테일!)
  const stitchFracs = [0.22, 0.42, 0.62, 0.80];
  for (const frac of stitchFracs) {
    const offset = brimThickness * frac;
    ctx.beginPath();
    for (let x = xStart; x <= xEnd; x += 2) {
      const by = getBrimArchY(x, anatomy) - offset;
      if (x === xStart) ctx.moveTo(x, by);
      else ctx.lineTo(x, by);
    }
    ctx.strokeStyle = 'rgba(0,0,0,0.24)';
    ctx.lineWidth = 0.9;
    ctx.setLineDash([2.2, 1.4]);
    ctx.stroke();

    ctx.beginPath();
    for (let x = xStart; x <= xEnd; x += 2) {
      const by = getBrimArchY(x, anatomy) - offset - 0.8;
      if (x === xStart) ctx.moveTo(x, by);
      else ctx.lineTo(x, by);
    }
    ctx.strokeStyle = 'rgba(255,255,255,0.11)';
    ctx.lineWidth = 0.7;
    ctx.stroke();
  }
  ctx.setLineDash([]);
  ctx.restore();

  // 챙 상단 엣지 반사광
  ctx.save();
  ctx.beginPath();
  for (let x = xStart; x <= xEnd; x += 2) {
    const by = getBrimArchY(x, anatomy) - brimThickness + 1.2;
    if (x === xStart) ctx.moveTo(x, by);
    else ctx.lineTo(x, by);
  }
  ctx.strokeStyle = 'rgba(255,255,255,0.20)';
  ctx.lineWidth = Math.max(1.1, capW * 0.011);
  ctx.stroke();

  // 챙 하단 샌드위치 포인트 립
  if (spec.capBrimTrim) {
    ctx.beginPath();
    for (let x = xStart; x <= xEnd; x += 2) {
      const by = getBrimArchY(x, anatomy) - 1.6;
      if (x === xStart) ctx.moveTo(x, by);
      else ctx.lineTo(x, by);
    }
    ctx.strokeStyle = spec.capBrimTrim;
    ctx.lineWidth = Math.max(1.8, capW * 0.021);
    ctx.stroke();
  }
  ctx.restore();
}

/**
 * 입체 4홀 야구 유니폼 단추 렌더링
 */
function drawJerseyButton(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  spec: ClubKitVisualSpec
): void {
  ctx.save();
  // 원단 위 미세 그림자
  ctx.fillStyle = 'rgba(15,23,42,0.26)';
  ctx.beginPath();
  ctx.arc(x + 0.4, y + 0.9, r + 0.5, 0, Math.PI * 2);
  ctx.fill();

  // 단추 본체 그라디언트
  const bGrad = ctx.createRadialGradient(x - r * 0.3, y - r * 0.3, r * 0.1, x, y, r);
  bGrad.addColorStop(0, '#ffffff');
  bGrad.addColorStop(0.55, spec.buttonColor);
  bGrad.addColorStop(1, spec.buttonRim);
  ctx.fillStyle = bGrad;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();

  // 외곽 테두리
  ctx.strokeStyle = 'rgba(15,23,42,0.34)';
  ctx.lineWidth = 0.8;
  ctx.stroke();

  // 중앙 오목 홈 + 4홀 실땀
  if (r >= 2.8) {
    ctx.strokeStyle = 'rgba(15,23,42,0.18)';
    ctx.lineWidth = 0.6;
    ctx.beginPath();
    ctx.arc(x, y, r * 0.58, 0, Math.PI * 2);
    ctx.stroke();

    const holeOff = r * 0.24;
    ctx.fillStyle = 'rgba(15,23,42,0.42)';
    ctx.fillRect(x - holeOff - 0.4, y - holeOff - 0.4, 0.8, 0.8);
    ctx.fillRect(x + holeOff - 0.4, y - holeOff - 0.4, 0.8, 0.8);
    ctx.fillRect(x - holeOff - 0.4, y + holeOff - 0.4, 0.8, 0.8);
    ctx.fillRect(x + holeOff - 0.4, y + holeOff - 0.4, 0.8, 0.8);
  }
  ctx.restore();
}

/**
 * 스튜디오 프로 야구 유니폼 레이어
 * - 쿨메쉬 원단 질감 · 어깨 봉제선 · 자연스러운 옷 주름/드레이프 · 골지 언더셔츠 · 3D 단추 · 자수 워드마크
 * - 워드마크·핀스트라이프·로고를 그린 뒤 최종 3D 원단 조명 & 메쉬 패스를 덮어 실제 원단에 인쇄/자수된 느낌 구현
 */
function drawClubJerseyLayer(
  ctx: CanvasRenderingContext2D,
  anatomy: PortraitAnatomy,
  spec: ClubKitVisualSpec,
  logoImg: HTMLImageElement | null,
  uniformNumber?: number
): void {
  const {
    w,
    h,
    bottomY,
    figH,
    neckLeftX,
    neckRightX,
    neckCenterX,
    shoulderY,
    collarBottomY,
    vNeckTipY,
    hasMockNeck,
    lightBiasX,
    leftX,
    rightX,
  } = anatomy;
  const neckW = Math.max(20, neckRightX - neckLeftX);
  const visibleJerseyH = Math.max(14, bottomY - shoulderY);
  const fillTopY = Math.max(0, Math.min(shoulderY, collarBottomY) - Math.round(neckW * 0.18));

  const chestSampleY = clamp(Math.round(shoulderY + visibleJerseyH * 0.55), 0, h - 1);
  const chestLeftX = leftX[chestSampleY] >= 0 ? leftX[chestSampleY] : 0;
  const chestRightX = rightX[chestSampleY] >= 0 ? rightX[chestSampleY] : w - 1;
  const chestW = Math.max(60, chestRightX - chestLeftX);

  // 1. 유니폼 베이스 원단 톤
  ctx.fillStyle = spec.jerseyBase;
  ctx.fillRect(0, fillTopY, w, h - fillTopY);

  // 2. 구단별 시그니처 패턴 (래글런 / 핀스트라이프 / 어깨 스트라이프)
  if (spec.jerseyRaglan) {
    ctx.save();
    ctx.fillStyle = spec.jerseyRaglan;
    ctx.beginPath();
    ctx.moveTo(0, fillTopY);
    ctx.lineTo(neckLeftX - neckW * 0.25, shoulderY + 4);
    ctx.lineTo(chestLeftX + chestW * 0.24, h);
    ctx.lineTo(0, h);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(w, fillTopY);
    ctx.lineTo(neckRightX + neckW * 0.25, shoulderY + 4);
    ctx.lineTo(chestRightX - chestW * 0.24, h);
    ctx.lineTo(w, h);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  if (spec.jerseyPinstripe) {
    ctx.save();
    ctx.strokeStyle = spec.jerseyPinstripe;
    ctx.globalAlpha = 0.52;
    const spacing = clamp(Math.round(chestW * 0.044), 7, 14);
    ctx.lineWidth = Math.max(1.15, chestW * 0.0056);
    for (let x = Math.round(neckCenterX) % spacing; x < w; x += spacing) {
      // 체형 곡선에 맞춰 바깥쪽 스트라이프가 아주 미세하게 휘어짐
      const rel = (x - neckCenterX) / Math.max(40, chestW * 0.5);
      const bow = rel * Math.min(6, visibleJerseyH * 0.035);
      ctx.beginPath();
      ctx.moveTo(x - bow * 0.4, fillTopY);
      ctx.quadraticCurveTo(x + bow * 0.6, shoulderY + visibleJerseyH * 0.55, x + bow * 0.2, h);
      ctx.stroke();
    }
    ctx.restore();
  }

  if (spec.jerseyShoulderStripe) {
    ctx.save();
    ctx.strokeStyle = spec.jerseyShoulderStripe;
    ctx.lineWidth = Math.max(2.4, chestW * 0.014);
    ctx.globalAlpha = 0.88;
    const drawShoulderSet = (offsetY: number) => {
      ctx.beginPath();
      ctx.moveTo(neckLeftX - 4, shoulderY + 2 + offsetY);
      ctx.quadraticCurveTo(
        chestLeftX + chestW * 0.18,
        shoulderY + visibleJerseyH * 0.15 + offsetY,
        chestLeftX,
        shoulderY + visibleJerseyH * 0.34 + offsetY
      );
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(neckRightX + 4, shoulderY + 2 + offsetY);
      ctx.quadraticCurveTo(
        chestRightX - chestW * 0.18,
        shoulderY + visibleJerseyH * 0.15 + offsetY,
        chestRightX,
        shoulderY + visibleJerseyH * 0.34 + offsetY
      );
      ctx.stroke();
    };
    drawShoulderSet(0);
    ctx.lineWidth = Math.max(1.5, chestW * 0.008);
    drawShoulderSet(Math.max(4.5, chestW * 0.025));
    ctx.restore();
  }

  // 3. 래글런/어깨 봉제선(트윈니들 스티치) + 겨드랑이/쇄골 자연 옷 주름(Drape Folds)
  ctx.save();
  // 어깨-소매 곡선 봉제선
  const seamColor = spec.isDarkJersey ? 'rgba(255,255,255,0.12)' : 'rgba(15,23,42,0.12)';
  const seamShadow = spec.isDarkJersey ? 'rgba(0,0,0,0.32)' : 'rgba(15,23,42,0.08)';
  for (const side of [-1, 1]) {
    const sx0 = side < 0 ? neckLeftX - neckW * 0.12 : neckRightX + neckW * 0.12;
    const sy0 = shoulderY + 2;
    const scx = neckCenterX + side * chestW * 0.28;
    const scy = shoulderY + visibleJerseyH * 0.38;
    const sx1 = neckCenterX + side * chestW * 0.37;
    const sy1 = h;

    ctx.strokeStyle = seamShadow;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(sx0, sy0);
    ctx.quadraticCurveTo(scx, scy, sx1, sy1);
    ctx.stroke();

    ctx.strokeStyle = seamColor;
    ctx.lineWidth = 0.85;
    ctx.setLineDash([2.5, 1.8]);
    ctx.beginPath();
    ctx.moveTo(sx0 + side * 1.4, sy0);
    ctx.quadraticCurveTo(scx + side * 1.4, scy, sx1 + side * 1.4, sy1);
    ctx.stroke();
  }
  ctx.setLineDash([]);

  // 자연스러운 옷 주름/드레이프 음영 (겨드랑이·어깨·가슴 곡선)
  const foldOpacity = spec.isDarkJersey ? 0.24 : 0.11;
  for (const side of [-1, 1]) {
    // 겨드랑이-가슴 사선 드레이프 골
    const fx = neckCenterX + side * chestW * 0.34;
    const fy = shoulderY + visibleJerseyH * 0.62;
    const foldGrad = ctx.createRadialGradient(
      fx,
      fy,
      2,
      fx,
      fy,
      Math.max(18, chestW * 0.22)
    );
    foldGrad.addColorStop(0, `rgba(15,23,42,${foldOpacity})`);
    foldGrad.addColorStop(0.55, `rgba(15,23,42,${foldOpacity * 0.38})`);
    foldGrad.addColorStop(1, 'rgba(15,23,42,0)');
    ctx.fillStyle = foldGrad;
    ctx.fillRect(0, shoulderY, w, h - shoulderY);

    // 쇄골 부근 미세 음영 포켓
    const cx = neckCenterX + side * neckW * 0.52;
    const cy = shoulderY + Math.max(8, visibleJerseyH * 0.16);
    const clavGrad = ctx.createRadialGradient(cx, cy, 1, cx, cy, Math.max(14, neckW * 0.42));
    clavGrad.addColorStop(0, `rgba(15,23,42,${foldOpacity * 0.65})`);
    clavGrad.addColorStop(1, 'rgba(15,23,42,0)');
    ctx.fillStyle = clavGrad;
    ctx.fillRect(0, shoulderY - 4, w, h - shoulderY + 4);
  }
  ctx.restore();

  // 4. 중앙 앞섬(Placket) 겹침 음영 + 스티치 + 파이핑
  const placketW = clamp(chestW * 0.058, 9, 17);
  ctx.save();
  // 앞섬 오른쪽 겹침 그림자
  const plShadow = ctx.createLinearGradient(
    neckCenterX - placketW * 0.55,
    0,
    neckCenterX + placketW * 0.72,
    0
  );
  plShadow.addColorStop(0, 'rgba(15,23,42,0.14)');
  plShadow.addColorStop(0.18, 'rgba(255,255,255,0.08)');
  plShadow.addColorStop(0.82, 'rgba(15,23,42,0.04)');
  plShadow.addColorStop(1, 'rgba(15,23,42,0.18)');
  ctx.fillStyle = plShadow;
  ctx.fillRect(neckCenterX - placketW * 0.55, vNeckTipY, placketW * 1.25, h - vNeckTipY);

  // 앞섬 좌우 미세 스티치선
  ctx.strokeStyle = spec.isDarkJersey ? 'rgba(255,255,255,0.18)' : 'rgba(15,23,42,0.16)';
  ctx.lineWidth = 0.8;
  ctx.setLineDash([2.2, 1.8]);
  ctx.beginPath();
  ctx.moveTo(neckCenterX - placketW * 0.48, vNeckTipY + 2);
  ctx.lineTo(neckCenterX - placketW * 0.48, h);
  ctx.moveTo(neckCenterX + placketW * 0.48, vNeckTipY + 2);
  ctx.lineTo(neckCenterX + placketW * 0.48, h);
  ctx.stroke();
  ctx.setLineDash([]);

  // 중앙 파이핑 (실제 구단 스타일)
  ctx.strokeStyle = spec.jerseyPiping;
  ctx.lineWidth = Math.max(1.5, chestW * 0.0078);
  ctx.globalAlpha = spec.isDarkJersey ? 0.55 : 0.78;
  ctx.beginPath();
  ctx.moveTo(neckCenterX - placketW * 0.52, vNeckTipY + 1);
  ctx.lineTo(neckCenterX - placketW * 0.52, h);
  ctx.stroke();
  ctx.restore();

  // 5. 가슴 구단 자수 워드마크 & 공식 구단 엠블럼 & 등번호 (원단 조명/메쉬 적용 전에 그려 실제 프린트/자수처럼 통합!)
  const belowVNeckH = Math.max(0, bottomY - vNeckTipY);
  const isBustUp = visibleJerseyH >= figH * 0.30 && belowVNeckH >= figH * 0.15;

  if (isBustUp) {
    const wmY = vNeckTipY + Math.min(belowVNeckH * 0.54, chestW * 0.28);
    const wmFont = clamp(chestW * (spec.wordmark.length >= 7 ? 0.135 : 0.16), 15, 40);
    ctx.save();
    ctx.translate(neckCenterX, wmY);
    if (spec.wordmarkItalic) ctx.rotate(-0.045);
    ctx.font = `${spec.wordmarkItalic ? 'italic ' : ''}900 ${Math.round(wmFont)}px "Arial Black", "Pretendard", Impact, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round';
    ctx.shadowColor = 'rgba(0,0,0,0.28)';
    ctx.shadowBlur = 2.8;
    ctx.shadowOffsetY = 1.4;
    if (spec.wordmarkStroke) {
      ctx.strokeStyle = spec.wordmarkStroke;
      ctx.lineWidth = Math.max(2.4, wmFont * 0.14);
      ctx.strokeText(spec.wordmark, 0, 0, chestW * 0.72);
    }
    ctx.shadowColor = 'transparent';
    const wmGrad = ctx.createLinearGradient(0, -wmFont * 0.5, 0, wmFont * 0.55);
    wmGrad.addColorStop(0, spec.wordmarkFillLight);
    wmGrad.addColorStop(0.45, spec.wordmarkFill);
    wmGrad.addColorStop(1, spec.wordmarkFill);
    ctx.fillStyle = wmGrad;
    ctx.fillText(spec.wordmark, 0, 0, chestW * 0.72);
    ctx.restore();

    if (logoImg && belowVNeckH >= figH * 0.21) {
      const logoSize = clamp(chestW * 0.142, 20, 36);
      const upperChestY = clamp(vNeckTipY - logoSize * 0.22, shoulderY + 6, wmY - wmFont * 0.62 - logoSize * 0.55);
      const rowRightEdge = rightX[clamp(Math.round(upperChestY + logoSize * 0.5), 0, h - 1)] || chestRightX;
      const lx = clamp(neckCenterX + chestW * 0.21, neckRightX + 2, rowRightEdge - logoSize - 8);
      if (upperChestY + logoSize < wmY - wmFont * 0.42 && lx > neckCenterX + 8) {
        drawFittedLogo(ctx, logoImg, lx, upperChestY, logoSize, logoSize);
      }
    }

    if (uniformNumber !== undefined && belowVNeckH >= figH * 0.22) {
      const numSize = clamp(chestW * 0.076, 11, 18);
      const maxNumY = wmY - wmFont * 0.72 - numSize * 0.65;
      const ny = clamp(vNeckTipY + numSize * 0.25, shoulderY + 12, maxNumY);
      const rowLeftEdge = leftX[clamp(Math.round(ny), 0, h - 1)] >= 0 ? leftX[clamp(Math.round(ny), 0, h - 1)] : chestLeftX;
      const nx = clamp(neckCenterX - chestW * 0.22, rowLeftEdge + numSize * 1.15, neckLeftX - 4);
      if (nx < neckCenterX - 10 && maxNumY >= shoulderY + 14) {
        ctx.save();
        ctx.font = `900 ${Math.round(numSize)}px monospace, sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = spec.wordmarkFill;
        ctx.globalAlpha = 0.92;
        ctx.fillText(`${uniformNumber}`, nx, ny);
        ctx.restore();
      }
    }
  } else {
    const patchCenterY = clamp(
      shoulderY + visibleJerseyH * 0.52,
      shoulderY + 14,
      bottomY - 15
    );
    const pRowY = clamp(Math.round(patchCenterY), 0, h - 1);
    const pLeftEdge = leftX[pRowY] >= 0 ? leftX[pRowY] : chestLeftX;
    const pRightEdge = rightX[pRowY] >= 0 ? rightX[pRowY] : chestRightX;

    if (logoImg) {
      const logoSize = clamp(Math.min(chestW * 0.16, visibleJerseyH * 0.54), 19, 40);
      const rightSpan = Math.max(24, pRightEdge - neckRightX);
      const lx = clamp(neckRightX + (rightSpan - logoSize) * 0.42, neckCenterX + 16, pRightEdge - logoSize - 10);
      const ly = clamp(patchCenterY - logoSize * 0.48, shoulderY + 6, bottomY - logoSize - 5);
      drawFittedLogo(ctx, logoImg, lx, ly, logoSize, logoSize);
    }

    const leftSpan = Math.max(24, neckLeftX - pLeftEdge);
    const leftChestX = clamp(pLeftEdge + leftSpan * 0.54, pLeftEdge + 26, neckCenterX - 24);
    const wmFont = clamp(Math.min(chestW * 0.082, visibleJerseyH * 0.26), 11, 20);
    ctx.save();
    ctx.font = `${spec.wordmarkItalic ? 'italic ' : ''}900 ${Math.round(wmFont)}px "Arial Black", "Pretendard", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round';
    const textMaxW = Math.max(24, leftSpan * 0.82);
    const textY = patchCenterY - (uniformNumber !== undefined ? 4 : 0);
    if (spec.wordmarkStroke) {
      ctx.strokeStyle = spec.wordmarkStroke;
      ctx.lineWidth = Math.max(1.6, wmFont * 0.14);
      ctx.strokeText(spec.wordmark, leftChestX, textY, textMaxW);
    }
    ctx.fillStyle = spec.wordmarkFill;
    ctx.fillText(spec.wordmark, leftChestX, textY, textMaxW);

    if (uniformNumber !== undefined && textY + wmFont * 0.78 < bottomY - 4) {
      const numSize = clamp(wmFont * 0.68, 9, 14);
      ctx.font = `900 ${Math.round(numSize)}px monospace, sans-serif`;
      ctx.fillStyle = spec.jerseyPiping;
      ctx.globalAlpha = 0.88;
      ctx.fillText(`#${uniformNumber}`, leftChestX, textY + wmFont * 0.74);
    }
    ctx.restore();
  }

  // 6. 입체 4홀 단추 (워드마크 위로 자연스럽게 배치)
  const buttonGap = clamp(visibleJerseyH * 0.24, 16, 36);
  const buttonR = clamp(chestW * 0.0155, 2.8, 5.2);
  for (let by = vNeckTipY + Math.max(10, buttonGap * 0.52); by < h - 6; by += buttonGap) {
    drawJerseyButton(ctx, neckCenterX, by, buttonR, spec);
  }

  // 7. V넥 골지 컴프레션 언더셔츠 영역 (실제 목 피부 아래 자연스럽게 들어감)
  const collarL = neckLeftX - neckW * 0.05;
  const collarR = neckRightX + neckW * 0.05;
  const collarTopCurveY = shoulderY - neckW * 0.04;
  const underTopY = hasMockNeck ? Math.max(0, collarBottomY - 5) : collarTopCurveY - 8;

  ctx.save();
  ctx.beginPath();
  ctx.moveTo(collarL, collarTopCurveY);
  ctx.quadraticCurveTo(neckLeftX + neckW * 0.14, vNeckTipY - 4, neckCenterX, vNeckTipY);
  ctx.quadraticCurveTo(neckRightX - neckW * 0.14, vNeckTipY - 4, collarR, collarTopCurveY);
  ctx.lineTo(collarR, underTopY);
  ctx.lineTo(collarL, underTopY);
  ctx.closePath();
  ctx.clip();

  // 언더셔츠 좌우 원통 명암
  const underGrad = ctx.createLinearGradient(collarL, 0, collarR, 0);
  underGrad.addColorStop(0, spec.undershirt);
  underGrad.addColorStop(0.45 + lightBiasX * 0.25, spec.undershirtRib);
  underGrad.addColorStop(1, spec.undershirt);
  ctx.fillStyle = underGrad;
  ctx.fillRect(collarL - 2, underTopY - 2, collarR - collarL + 4, vNeckTipY - underTopY + 6);

  // 세로 미세 골지 니트 텍스처
  ctx.strokeStyle = 'rgba(0,0,0,0.22)';
  ctx.lineWidth = 1;
  for (let rx = Math.floor(collarL); rx <= Math.ceil(collarR); rx += 3) {
    ctx.beginPath();
    ctx.moveTo(rx, underTopY);
    ctx.lineTo(rx, vNeckTipY + 2);
    ctx.stroke();
  }

  // 턱/목 피부가 언더셔츠 상단에 드리우는 자연스러운 그림자
  const neckShadow = ctx.createLinearGradient(0, underTopY, 0, vNeckTipY);
  neckShadow.addColorStop(0, 'rgba(0,0,0,0.46)');
  neckShadow.addColorStop(0.32, 'rgba(0,0,0,0.12)');
  neckShadow.addColorStop(0.75, 'rgba(0,0,0,0.06)');
  neckShadow.addColorStop(1, 'rgba(0,0,0,0.26)');
  ctx.fillStyle = neckShadow;
  ctx.fillRect(collarL - 2, underTopY - 2, collarR - collarL + 4, vNeckTipY - underTopY + 6);
  ctx.restore();

  // 8. 입체 V넥 칼라 립·파이핑 (유니폼 깃이 언더셔츠 위로 겹쳐진 그림자 포함)
  const drawCollarPath = (yOffset: number) => {
    ctx.beginPath();
    ctx.moveTo(collarL - 2, collarTopCurveY + yOffset);
    ctx.quadraticCurveTo(neckLeftX + neckW * 0.14, vNeckTipY - 3 + yOffset, neckCenterX, vNeckTipY + yOffset);
    ctx.quadraticCurveTo(neckRightX - neckW * 0.14, vNeckTipY - 3 + yOffset, collarR + 2, collarTopCurveY + yOffset);
  };

  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  const mainPipeW = clamp(chestW * 0.026, 3.8, 7.6);

  // 칼라가 가슴/언더셔츠 위로 드리우는 3D 접촉 그림자
  drawCollarPath(2.4);
  ctx.strokeStyle = 'rgba(0,0,0,0.28)';
  ctx.lineWidth = mainPipeW + 1.8;
  ctx.stroke();

  // 메인 칼라 립
  drawCollarPath(1);
  ctx.strokeStyle = spec.jerseyPiping;
  ctx.lineWidth = mainPipeW;
  ctx.stroke();

  if (spec.jerseyDoubleCollar && spec.jerseyPipingSecondary) {
    drawCollarPath(1);
    ctx.strokeStyle = spec.jerseyPipingSecondary;
    ctx.lineWidth = Math.max(1.6, mainPipeW * 0.42);
    ctx.stroke();
  } else if (spec.jerseyPipingSecondary) {
    drawCollarPath(mainPipeW * 0.65);
    ctx.strokeStyle = spec.jerseyPipingSecondary;
    ctx.lineWidth = Math.max(1.3, mainPipeW * 0.34);
    ctx.stroke();
  }

  // 칼라 상단 미세 하이라이트(천 두께감)
  drawCollarPath(-mainPipeW * 0.25);
  ctx.strokeStyle = 'rgba(255,255,255,0.22)';
  ctx.lineWidth = 1.0;
  ctx.stroke();
  ctx.restore();

  // 9. 최종 통합 원단 쿨메쉬 질감 + 스튜디오 3D 원통 조명 패스
  //    (핀스트라이프·워드마크·로고 위에 통합 적용해 천에 실제 인쇄·자수된 질감 구현!)
  const meshPattern = getJerseyMeshPattern(ctx);
  if (meshPattern) {
    ctx.save();
    ctx.fillStyle = meshPattern;
    ctx.fillRect(0, fillTopY, w, h - fillTopY);
    ctx.restore();
  }

  ctx.save();
  // 좌우 원통 음영 (얼굴 주광 방향 lightBiasX 반영 · 화이트 유니폼은 밝고 깨끗한 스튜디오 화이트 유지)
  const bodyShade = ctx.createLinearGradient(chestLeftX, 0, chestRightX, 0);
  const brightStop = clamp(0.48 + lightBiasX * 0.42, 0.28, 0.72);
  bodyShade.addColorStop(0, spec.isDarkJersey ? 'rgba(4,12,32,0.42)' : 'rgba(15,23,42,0.14)');
  bodyShade.addColorStop(0.18, spec.isDarkJersey ? 'rgba(4,12,32,0.14)' : 'rgba(15,23,42,0.04)');
  bodyShade.addColorStop(brightStop, 'rgba(255,255,255,0.12)');
  bodyShade.addColorStop(0.82, spec.isDarkJersey ? 'rgba(4,12,32,0.16)' : 'rgba(15,23,42,0.05)');
  bodyShade.addColorStop(1, spec.isDarkJersey ? 'rgba(4,12,32,0.44)' : 'rgba(15,23,42,0.15)');
  ctx.fillStyle = bodyShade;
  ctx.fillRect(0, shoulderY - 4, w, h - shoulderY + 4);

  // 상단 어깨 하이라이트 → 하단 자연스러운 스튜디오 감광
  const vertLight = ctx.createLinearGradient(0, shoulderY, 0, h);
  vertLight.addColorStop(0, 'rgba(255,255,255,0.12)');
  vertLight.addColorStop(0.42, 'rgba(255,255,255,0)');
  vertLight.addColorStop(1, spec.isDarkJersey ? 'rgba(2,8,24,0.24)' : 'rgba(15,23,42,0.09)');
  ctx.fillStyle = vertLight;
  ctx.fillRect(0, shoulderY, w, h - shoulderY);
  ctx.restore();
}

function drawFittedLogo(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  x: number,
  y: number,
  maxW: number,
  maxH: number
): void {
  const iw = img.naturalWidth || img.width;
  const ih = img.naturalHeight || img.height;
  if (!iw || !ih) return;
  const scale = Math.min(maxW / iw, maxH / ih);
  const dw = iw * scale;
  const dh = ih * scale;
  const dx = x + (maxW - dw) * 0.5;
  const dy = y + (maxH - dh) * 0.5;
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.22)';
  ctx.shadowBlur = 2;
  ctx.drawImage(img, dx, dy, dw, dh);
  ctx.restore();
}

/**
 * 이적한 실존 선수 프로필 사진에 새 구단 모자·유니폼을 스튜디오 퀄리티 Canvas로 실시간 합성합니다.
 * - 얼굴·귀·머리카락·목 피부는 100% 원본 실사 그대로 보존합니다.
 * - Direct RGB 픽셀 교체 + 원본 서브픽셀 Alpha 보존 방식으로 테두리 잔상(Halo)을 완전히 제거합니다.
 */
export async function composeTransferredPlayerPortrait(
  sourceUrl: string,
  targetUniformKey: PortraitUniformKey,
  uniformNumber?: number
): Promise<string> {
  if (typeof document === 'undefined') {
    return sourceUrl;
  }

  const spec = CLUB_KIT_VISUAL_SPECS[targetUniformKey] ?? CLUB_KIT_VISUAL_SPECS.FA;
  const [srcImg, logoImg] = await Promise.all([
    loadImageElement(sourceUrl),
    getCachedClubLogoImage(spec.logoPath),
  ]);

  if (!srcImg || !srcImg.naturalWidth || !srcImg.naturalHeight) {
    return sourceUrl;
  }

  // 레티나 고해상도(최대 높이 420px)로 직조/스티치 디테일 선명하게 유지
  const MAX_H = 420;
  const scale = srcImg.naturalHeight > MAX_H ? MAX_H / srcImg.naturalHeight : 1;
  const w = Math.max(64, Math.round(srcImg.naturalWidth * scale));
  const h = Math.max(64, Math.round(srcImg.naturalHeight * scale));

  const mainCanvas = document.createElement('canvas');
  mainCanvas.width = w;
  mainCanvas.height = h;
  const mainCtx = mainCanvas.getContext('2d', { willReadFrequently: true });
  if (!mainCtx) return sourceUrl;

  mainCtx.drawImage(srcImg, 0, 0, w, h);

  let srcImageData: ImageData;
  try {
    srcImageData = mainCtx.getImageData(0, 0, w, h);
  } catch {
    return sourceUrl;
  }

  const anatomy = analyzePortraitAnatomy(srcImageData.data, w, h);

  // 원본 픽셀을 복사해 최종 합성 버퍼 생성 (Direct RGB 교체로 안티앨리어싱 외곽선 색상 잔상 0%)
  const outImageData = mainCtx.createImageData(w, h);
  const outData = outImageData.data;
  const sData = srcImageData.data;
  outData.set(sData);

  // 1) 새 구단 유니폼 레이어 합성 (Direct RGB Blend + 원본 Alpha 완벽 보존)
  const jerseyCanvas = document.createElement('canvas');
  jerseyCanvas.width = w;
  jerseyCanvas.height = h;
  const jerseyCtx = jerseyCanvas.getContext('2d', { willReadFrequently: true });
  if (jerseyCtx) {
    drawClubJerseyLayer(jerseyCtx, anatomy, spec, logoImg, uniformNumber);
    const jData = jerseyCtx.getImageData(0, 0, w, h).data;

    const neckW = Math.max(20, anatomy.neckRightX - anatomy.neckLeftX);
    const neckHalf = neckW * 0.54;
    const featherPx = 2.6;

    for (let y = 0; y < h; y++) {
      const rowOff = y * w;
      for (let x = 0; x < w; x++) {
        const idx = (rowOff + x) * 4;
        const srcA = sData[idx + 3];
        if (srcA < 4) continue;

        const dxNorm = Math.abs(x - anatomy.neckCenterX) / Math.max(12, neckHalf);
        let boundaryY: number;
        if (dxNorm < 1.0) {
          if (anatomy.hasMockNeck) {
            const curve = Math.cos(dxNorm * Math.PI * 0.5);
            boundaryY = anatomy.collarBottomY - 2.2 + 2.2 * curve;
          } else {
            const curve = Math.cos(dxNorm * Math.PI * 0.5);
            boundaryY = anatomy.shoulderY + (anatomy.collarBottomY - anatomy.shoulderY) * curve;
          }
        } else {
          boundaryY = anatomy.shoulderY - Math.min(5, (dxNorm - 1.0) * 3.0);
        }

        let mask = clamp((y - boundaryY) / featherPx, 0, 1);

        // 목 중앙 피부 보호 가드
        if (
          mask > 0 &&
          dxNorm < 0.95 &&
          y <= anatomy.collarBottomY + 4 &&
          anatomy.skinMask[rowOff + x]
        ) {
          mask *= 0.04;
        }

        if (mask > 0.001) {
          const inv = 1 - mask;
          outData[idx] = Math.round(outData[idx] * inv + jData[idx] * mask);
          outData[idx + 1] = Math.round(outData[idx + 1] * inv + jData[idx + 1] * mask);
          outData[idx + 2] = Math.round(outData[idx + 2] * inv + jData[idx + 2] * mask);
          // outData[idx + 3] 는 원본 srcA 그대로 보존 → 외곽선 잔상 완전 제거!
        }
      }
    }
  }

  // 2) 새 구단 모자 레이어 합성 (Direct RGB Blend + 챙 아래 미세 그림자 자연 통합)
  const capCanvas = document.createElement('canvas');
  capCanvas.width = w;
  capCanvas.height = h;
  const capCtx = capCanvas.getContext('2d', { willReadFrequently: true });
  if (capCtx) {
    drawClubCapLayer(capCtx, anatomy, spec);
    const cData = capCtx.getImageData(0, 0, w, h).data;

    const brimFeather = 2.2;
    const capBottomHardLimit = Math.ceil(anatomy.brimCenterY + anatomy.brimArchDrop * 1.55 + 28);
    const capCx = (anatomy.capLeftX + anatomy.capRightX) * 0.5;
    const capR = Math.max(18, (anatomy.capRightX - anatomy.capLeftX) * 0.5);

    for (let y = 0; y <= Math.min(h - 1, capBottomHardLimit); y++) {
      const rowOff = y * w;
      for (let x = 0; x < w; x++) {
        const idx = (rowOff + x) * 4;
        const srcA = sData[idx + 3];
        if (srcA < 4) continue;

        const brimY = getBrimArchY(x, anatomy);
        let mask = clamp((brimY - y) / brimFeather, 0, 1);

        // 챙 좌우 끝(관자놀이 모서리)에 깊게 내려온 원본 유채색 챙(LG 빨간 챙, KIA 빨간 챙 등)을 완벽 커버
        if (mask < 1 && y > brimY && y <= brimY + 18 && Math.abs(x - capCx) > capR * 0.36 && !anatomy.skinMask[rowOff + x]) {
          const r = sData[idx];
          const g = sData[idx + 1];
          const b = sData[idx + 2];
          const maxC = Math.max(r, g, b);
          const minC = Math.min(r, g, b);
          if (maxC - minC >= 38) {
            mask = clamp(1 - (y - brimY - 12) / 6, mask, 1);
          }
        }

        // 챙 바로 아래 이마/관자놀이 피부만 보호 (크라운 로고 영역은 100% 덮어쓰기)
        if (mask > 0 && y >= brimY - 4.5 && anatomy.skinMask[rowOff + x]) {
          mask = 0;
        }

        if (mask > 0.001) {
          const inv = 1 - mask;
          outData[idx] = Math.round(outData[idx] * inv + cData[idx] * mask);
          outData[idx + 1] = Math.round(outData[idx + 1] * inv + cData[idx + 1] * mask);
          outData[idx + 2] = Math.round(outData[idx + 2] * inv + cData[idx + 2] * mask);
        } else if (y > brimY && y <= brimY + 4.5 && anatomy.skinMask[rowOff + x]) {
          // 챙 바로 아래 이마 피부에 아주 미세한 접촉 그림자(최대 14% 감광)로 입체 연결
          const shadowFade = 1 - (y - brimY) / 4.5;
          const dim = 1 - 0.14 * shadowFade;
          outData[idx] = Math.round(outData[idx] * dim);
          outData[idx + 1] = Math.round(outData[idx + 1] * dim);
          outData[idx + 2] = Math.round(outData[idx + 2] * dim);
        }
      }
    }
  }

  mainCtx.putImageData(outImageData, 0, 0);

  try {
    const webp = mainCanvas.toDataURL('image/webp', 0.93);
    if (webp.startsWith('data:image/webp')) {
      return webp;
    }
  } catch {
    // Fallback to PNG below
  }

  try {
    return mainCanvas.toDataURL('image/png');
  } catch {
    return sourceUrl;
  }
}

export function getClubUniformBadgeLabel(targetUniformKey: PortraitUniformKey): string {
  if (targetUniformKey === '상무') return '상무 유니폼';
  if (targetUniformKey === 'FA') return 'FA 유니폼';
  if (targetUniformKey === 'RETIRED') return '은퇴 프로필';
  return `${CLUB_UNIFORM_PALETTES[targetUniformKey]?.key ?? targetUniformKey} 유니폼`;
}
