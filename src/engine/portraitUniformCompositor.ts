import {
  CLUB_UNIFORM_PALETTES,
  PortraitUniformKey,
} from '../data/playerPortraitRegistry';
import { resolvePublicAssetUrl } from '../utils/assetUrl';

export const UNIFORM_COMPOSITE_SCHEMA_VERSION = 'v2_transfer_kit';

interface ClubKitVisualSpec {
  capCrown: string;
  capCrownDark: string;
  capBrim: string;
  capBrimTrim?: string;
  capEmblemText: string;
  capEmblemFill: string;
  capEmblemStroke: string;
  capEmblemItalic?: boolean;
  jerseyBase: string;
  jerseyShade: string;
  jerseyPiping: string;
  jerseyPipingSecondary?: string;
  jerseyDoubleCollar?: boolean;
  jerseyPinstripe?: string;
  jerseyShoulderStripe?: string;
  jerseyRaglan?: string;
  undershirt: string;
  wordmark: string;
  wordmarkFill: string;
  wordmarkStroke?: string;
  wordmarkItalic?: boolean;
  logoPath?: string;
  buttonColor: string;
}

const CLUB_KIT_VISUAL_SPECS: Record<PortraitUniformKey, ClubKitVisualSpec> = {
  LG: {
    capCrown: '#19191f',
    capCrownDark: '#0b0b0e',
    capBrim: '#b0003a',
    capBrimTrim: '#d81b57',
    capEmblemText: 'T',
    capEmblemFill: '#d9043d',
    capEmblemStroke: '#ffffff',
    capEmblemItalic: true,
    jerseyBase: '#f8fafc',
    jerseyShade: '#dbe3ee',
    jerseyPiping: '#18181b',
    jerseyPipingSecondary: '#b0003a',
    jerseyPinstripe: '#1e293b',
    jerseyShoulderStripe: '#18181b',
    undershirt: '#15151a',
    wordmark: 'TWINS',
    wordmarkFill: '#dc073b',
    wordmarkStroke: '#111114',
    logoPath: '/logos/hd/LG.png',
    buttonColor: '#e2e8f0',
  },
  한화: {
    capCrown: '#181d27',
    capCrownDark: '#0c0f16',
    capBrim: '#181d27',
    capBrimTrim: '#f37321',
    capEmblemText: 'E',
    capEmblemFill: '#f37321',
    capEmblemStroke: '#111827',
    capEmblemItalic: true,
    jerseyBase: '#fafaf9',
    jerseyShade: '#e5e2dc',
    jerseyPiping: '#f37321',
    jerseyPipingSecondary: '#1f2937',
    undershirt: '#161b26',
    wordmark: 'Eagles',
    wordmarkFill: '#f37321',
    wordmarkStroke: '#181d27',
    wordmarkItalic: true,
    logoPath: '/logos/hd/HH.png',
    buttonColor: '#e7e5e4',
  },
  삼성: {
    capCrown: '#0c52ad',
    capCrownDark: '#063372',
    capBrim: '#094494',
    capBrimTrim: '#3b82f6',
    capEmblemText: 'SL',
    capEmblemFill: '#ffffff',
    capEmblemStroke: '#052b63',
    capEmblemItalic: true,
    jerseyBase: '#0e58b8',
    jerseyShade: '#083a80',
    jerseyPiping: '#ffffff',
    jerseyPipingSecondary: '#0a4390',
    jerseyDoubleCollar: true,
    undershirt: '#08275c',
    wordmark: 'Lions',
    wordmarkFill: '#ffffff',
    wordmarkStroke: '#062f6e',
    wordmarkItalic: true,
    logoPath: '/logos/hd/SS.png',
    buttonColor: '#1d4ed8',
  },
  KIA: {
    capCrown: '#c80824',
    capCrownDark: '#880518',
    capBrim: '#b20720',
    capBrimTrim: '#ef4444',
    capEmblemText: 'T',
    capEmblemFill: '#18181b',
    capEmblemStroke: '#ffffff',
    jerseyBase: '#f8fafc',
    jerseyShade: '#e2e8f0',
    jerseyPiping: '#cf0a28',
    jerseyPipingSecondary: '#18181b',
    undershirt: '#cf0a28',
    wordmark: 'TIGERS',
    wordmarkFill: '#cf0a28',
    wordmarkStroke: '#18181b',
    logoPath: '/logos/hd/HT.png',
    buttonColor: '#e2e8f0',
  },
  두산: {
    capCrown: '#151938',
    capCrownDark: '#0a0c1e',
    capBrim: '#121530',
    capBrimTrim: '#dc2626',
    capEmblemText: 'D',
    capEmblemFill: '#ffffff',
    capEmblemStroke: '#dc2626',
    capEmblemItalic: true,
    jerseyBase: '#f8fafc',
    jerseyShade: '#dfe5ee',
    jerseyPiping: '#151938',
    jerseyPipingSecondary: '#dc2626',
    undershirt: '#11142c',
    wordmark: 'BEARS',
    wordmarkFill: '#151938',
    wordmarkStroke: '#dc2626',
    logoPath: '/logos/hd/OB.png',
    buttonColor: '#e2e8f0',
  },
  SSG: {
    capCrown: '#ce0e2d',
    capCrownDark: '#8f091f',
    capBrim: '#b90c28',
    capBrimTrim: '#f59e0b',
    capEmblemText: 'L',
    capEmblemFill: '#ffffff',
    capEmblemStroke: '#f59e0b',
    capEmblemItalic: true,
    jerseyBase: '#fafaf9',
    jerseyShade: '#e7e5e4',
    jerseyPiping: '#ce0e2d',
    jerseyPipingSecondary: '#ffffff',
    jerseyDoubleCollar: true,
    undershirt: '#ce0e2d',
    wordmark: 'Landers',
    wordmarkFill: '#ce0e2d',
    wordmarkStroke: '#f59e0b',
    wordmarkItalic: true,
    logoPath: '/logos/hd/SK.png',
    buttonColor: '#f1f5f9',
  },
  KT: {
    capCrown: '#151518',
    capCrownDark: '#070709',
    capBrim: '#121215',
    capBrimTrim: '#e11d48',
    capEmblemText: 'kt',
    capEmblemFill: '#ffffff',
    capEmblemStroke: '#e11d48',
    jerseyBase: '#f8fafc',
    jerseyShade: '#e2e8f0',
    jerseyPiping: '#18181b',
    jerseyPipingSecondary: '#e11d48',
    undershirt: '#141417',
    wordmark: 'kt wiz',
    wordmarkFill: '#141417',
    wordmarkStroke: '#e11d48',
    logoPath: '/logos/hd/KT.png',
    buttonColor: '#e2e8f0',
  },
  롯데: {
    capCrown: '#0d2240',
    capCrownDark: '#061224',
    capBrim: '#0b1c36',
    capBrimTrim: '#d00f31',
    capEmblemText: 'G',
    capEmblemFill: '#e11d48',
    capEmblemStroke: '#ffffff',
    capEmblemItalic: true,
    jerseyBase: '#fafaf9',
    jerseyShade: '#e4e7ec',
    jerseyPiping: '#0d2240',
    jerseyPipingSecondary: '#d00f31',
    jerseyPinstripe: '#1e3a5f',
    undershirt: '#0c1f3a',
    wordmark: 'Giants',
    wordmarkFill: '#0d2240',
    wordmarkStroke: '#d00f31',
    wordmarkItalic: true,
    logoPath: '/logos/hd/LT.png',
    buttonColor: '#e5e7eb',
  },
  NC: {
    capCrown: '#11305c',
    capCrownDark: '#081a36',
    capBrim: '#0e284e',
    capBrimTrim: '#c7a079',
    capEmblemText: 'D',
    capEmblemFill: '#d2ac81',
    capEmblemStroke: '#071b38',
    capEmblemItalic: true,
    jerseyBase: '#f8fafc',
    jerseyShade: '#e2e8f0',
    jerseyPiping: '#11305c',
    jerseyPipingSecondary: '#c7a079',
    undershirt: '#0e2950',
    wordmark: 'DINOS',
    wordmarkFill: '#11305c',
    wordmarkStroke: '#c7a079',
    logoPath: '/logos/hd/NC.png',
    buttonColor: '#e2e8f0',
  },
  키움: {
    capCrown: '#631328',
    capCrownDark: '#3c0817',
    capBrim: '#560f22',
    capBrimTrim: '#ec4899',
    capEmblemText: 'K',
    capEmblemFill: '#ffffff',
    capEmblemStroke: '#3c0817',
    capEmblemItalic: true,
    jerseyBase: '#f8fafc',
    jerseyShade: '#e4e4e7',
    jerseyPiping: '#631328',
    jerseyPipingSecondary: '#db2777',
    jerseyDoubleCollar: true,
    undershirt: '#580f23',
    wordmark: 'HEROES',
    wordmarkFill: '#631328',
    wordmarkStroke: '#db2777',
    logoPath: '/logos/hd/WO.png',
    buttonColor: '#d4d4d8',
  },
  상무: {
    capCrown: '#1b2b4b',
    capCrownDark: '#0d172b',
    capBrim: '#172540',
    capBrimTrim: '#f59e0b',
    capEmblemText: 'SM',
    capEmblemFill: '#fbbf24',
    capEmblemStroke: '#0f172a',
    jerseyBase: '#f8fafc',
    jerseyShade: '#dbe3ee',
    jerseyPiping: '#1b2b4b',
    jerseyPipingSecondary: '#d97706',
    jerseyDoubleCollar: true,
    undershirt: '#172540',
    wordmark: 'PHOENIX',
    wordmarkFill: '#1b2b4b',
    wordmarkStroke: '#d97706',
    logoPath: '/logos/SM.png',
    buttonColor: '#e2e8f0',
  },
  FA: {
    capCrown: '#334155',
    capCrownDark: '#1e293b',
    capBrim: '#263244',
    capBrimTrim: '#94a3b8',
    capEmblemText: 'KBO',
    capEmblemFill: '#f1f5f9',
    capEmblemStroke: '#0f172a',
    jerseyBase: '#eef2f6',
    jerseyShade: '#cbd5e1',
    jerseyPiping: '#475569',
    jerseyPipingSecondary: '#94a3b8',
    undershirt: '#334155',
    wordmark: 'KBO FA',
    wordmarkFill: '#334155',
    wordmarkStroke: '#ffffff',
    buttonColor: '#cbd5e1',
  },
  RETIRED: {
    capCrown: '#292524',
    capCrownDark: '#1c1917',
    capBrim: '#44403c',
    capBrimTrim: '#d97706',
    capEmblemText: '★',
    capEmblemFill: '#fbbf24',
    capEmblemStroke: '#1c1917',
    jerseyBase: '#fafaf9',
    jerseyShade: '#e7e5e4',
    jerseyPiping: '#b45309',
    undershirt: '#292524',
    wordmark: 'LEGEND',
    wordmarkFill: '#92400e',
    wordmarkStroke: '#fde68a',
    buttonColor: '#d6d3d1',
  },
};

const logoImageCache = new Map<string, Promise<HTMLImageElement | null>>();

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
 * 투명 배경 실존 선수 PNG에서 모자·이마·귀·목·어깨·칼라 경계를 픽셀 단위로 자동 추출합니다.
 * - 상반신(LG·삼성·SSG·해외파)과 클로즈업(KIA·한화·KT·롯데·NC·두산·키움), 터틀넥 착용 선수 모두 자동 적응합니다.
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

  // 1. 얼굴 중심 X 추정 (상단 12%~42% 중앙값)
  const centerSamples: number[] = [];
  const cStart = clamp(Math.floor(topY + figH * 0.12), 0, h - 1);
  const cEnd = clamp(Math.floor(topY + figH * 0.42), cStart + 1, h - 1);
  for (let y = cStart; y <= cEnd; y++) {
    if (rowW[y] >= 12) {
      centerSamples.push((leftX[y] + rightX[y]) * 0.5);
    }
  }
  const headCenterX = median(centerSamples, w * 0.5);

  // 각 행의 중앙 피부 비율 계산 (모자 앞 금색 로고 등 좁은 영역과 실제 넓은 얼굴 피부를 확실히 구분)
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

  // 2. 얼굴 코어 영역(가장 크고 연속된 피부 블록) 탐색 → 금색 모자 로고(NC 등) 오탐 100% 차단!
  const faceScanStart = clamp(Math.floor(topY + figH * 0.12), topY, h - 1);
  const faceScanEnd = clamp(Math.floor(topY + figH * 0.72), faceScanStart + 8, bottomY);
  let bestRunStart = -1;
  let bestRunLen = 0;
  let curRunStart = -1;
  let curRunLen = 0;
  let gapTol = 0;

  for (let y = faceScanStart; y <= faceScanEnd; y++) {
    // 얼굴 영역: 해당 행 폭의 32% 이상이 피부 (눈썹 줄 1~2px 간격은 gapTol로 허용)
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

  // 실제 이마 시작점(faceTopY): 얼굴 메인 블록 상단에서 위로 조금 올라가며 중앙 이마 피부가 끊기는 경계
  let faceTopY =
    bestRunStart >= 0 && bestRunLen >= 14
      ? bestRunStart
      : Math.floor(topY + figH * 0.24);

  while (faceTopY > topY + Math.floor(figH * 0.12) && rowSkinRatio[faceTopY - 1] >= 0.18) {
    faceTopY--;
  }

  // capH(모자 높이)는 클로즈업/상반신 모든 샷에서 인체 비율의 자연 스케일 기준!
  const capH = clamp(faceTopY - topY, Math.floor(figH * 0.12), Math.floor(figH * 0.38));

  // 3. 머리 최대 폭(귀 높이): 반드시 얼굴 높이 [faceTopY + 0.12*capH .. faceTopY + 1.05*capH] 안에서만 측정!
  //    (삼성 구자욱처럼 양쪽 여백이 있는 상반신 샷에서 어깨를 귀로 오인하는 현상 완벽 방지)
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

  // 관자놀이 피부 시작 높이로 챙 곡률 측정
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

  // 5. 목 최소 폭(neckMinY) 및 어깨 시작선(shoulderY) 탐색 — capH 비례 범위로 상반신·클로즈업 모두 정밀 포착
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

  // 어깨/칼라 확장 시작행 탐색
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

  // 6. 목 중앙 실제 피부 최하단(collarBottomY) 탐색 (오픈 V넥과 하이넥/터틀넥 모두 자동 대응)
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

  // V넥 언더셔츠 끝점(vNeckTipY)
  const remainingJerseyH = Math.max(12, bottomY - shoulderY);
  const vNeckDepth = clamp(
    Math.max(collarBottomY - shoulderY + neckW * 0.24, neckW * 0.34),
    neckW * 0.24,
    Math.min(remainingJerseyH * 0.68, neckW * 0.58)
  );
  const vNeckTipY = clamp(Math.round(shoulderY + vNeckDepth), Math.max(shoulderY + 6, collarBottomY + 4), bottomY - 2);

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
    leftX,
    rightX,
    skinMask,
  };
}

function getBrimArchY(x: number, anatomy: PortraitAnatomy): number {
  const capCx = (anatomy.capLeftX + anatomy.capRightX) * 0.5;
  const capR = Math.max(18, (anatomy.capRightX - anatomy.capLeftX) * 0.5);
  const nx = clamp((x - capCx) / capR, -1.25, 1.25);
  return anatomy.brimCenterY + (anatomy.brimArchDrop + 3.0) * nx * nx;
}

/**
 * 구단 모자 레이어 렌더링 (실제 모자 실루엣 내부에 3D 명암·챙·구단 엠블럼 합성)
 */
function drawClubCapLayer(
  ctx: CanvasRenderingContext2D,
  anatomy: PortraitAnatomy,
  spec: ClubKitVisualSpec
): void {
  const { w, topY, capLeftX, capRightX, brimCenterY, brimArchDrop } = anatomy;
  const capCx = (capLeftX + capRightX) * 0.5;
  const capW = Math.max(36, capRightX - capLeftX);
  const capR = capW * 0.5;
  const brimBottomMax = brimCenterY + brimArchDrop + 8;
  const capH = Math.max(24, brimCenterY - topY);

  // 1. 크라운 3D 구면 음영
  const crownGrad = ctx.createRadialGradient(
    capCx - capR * 0.22,
    topY + capH * 0.32,
    capR * 0.1,
    capCx,
    topY + capH * 0.55,
    capR * 1.25
  );
  crownGrad.addColorStop(0, spec.capCrown);
  crownGrad.addColorStop(0.62, spec.capCrown);
  crownGrad.addColorStop(1, spec.capCrownDark);
  ctx.fillStyle = crownGrad;
  ctx.fillRect(0, Math.max(0, topY - 4), w, brimBottomMax - topY + 12);

  // 상단 스튜디오 반사 하이라이트
  const glossGrad = ctx.createRadialGradient(
    capCx - capR * 0.18,
    topY + capH * 0.24,
    2,
    capCx,
    topY + capH * 0.36,
    capR * 0.85
  );
  glossGrad.addColorStop(0, 'rgba(255,255,255,0.16)');
  glossGrad.addColorStop(0.55, 'rgba(255,255,255,0.04)');
  glossGrad.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = glossGrad;
  ctx.fillRect(0, Math.max(0, topY - 2), w, capH + 10);

  // 2. 6패널 모자 절개선
  ctx.save();
  ctx.strokeStyle = 'rgba(0,0,0,0.18)';
  ctx.lineWidth = Math.max(1, capW * 0.009);
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(capCx, topY + 2);
    ctx.quadraticCurveTo(
      capCx + side * capR * 0.55,
      topY + capH * 0.36,
      capCx + side * capR * 0.68,
      brimCenterY + brimArchDrop * 0.45
    );
    ctx.stroke();
  }
  ctx.fillStyle = spec.capCrownDark;
  ctx.beginPath();
  ctx.ellipse(capCx, topY + 2.5, Math.max(3, capW * 0.055), Math.max(2, capH * 0.045), 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // 3. 챙(Visor) 아치 렌더링
  const brimThickness = clamp(capH * 0.24, 7, 22);
  ctx.save();
  ctx.beginPath();
  const xStart = Math.floor(capLeftX - capW * 0.16);
  const xEnd = Math.ceil(capRightX + capW * 0.16);
  for (let x = xStart; x <= xEnd; x += 2) {
    const by = getBrimArchY(x, anatomy) - brimThickness;
    if (x === xStart) ctx.moveTo(x, by);
    else ctx.lineTo(x, by);
  }
  for (let x = xEnd; x >= xStart; x -= 2) {
    const by = getBrimArchY(x, anatomy) + 4;
    ctx.lineTo(x, by);
  }
  ctx.closePath();

  const brimGrad = ctx.createLinearGradient(0, brimCenterY - brimThickness, 0, brimCenterY + brimArchDrop);
  brimGrad.addColorStop(0, spec.capBrim);
  brimGrad.addColorStop(0.55, spec.capBrim);
  brimGrad.addColorStop(1, spec.capCrownDark);
  ctx.fillStyle = brimGrad;
  ctx.fill();

  ctx.beginPath();
  for (let x = xStart; x <= xEnd; x += 2) {
    const by = getBrimArchY(x, anatomy) - brimThickness + 1;
    if (x === xStart) ctx.moveTo(x, by);
    else ctx.lineTo(x, by);
  }
  ctx.strokeStyle = 'rgba(255,255,255,0.22)';
  ctx.lineWidth = Math.max(1.2, capW * 0.012);
  ctx.stroke();

  if (spec.capBrimTrim) {
    ctx.beginPath();
    for (let x = xStart; x <= xEnd; x += 2) {
      const by = getBrimArchY(x, anatomy) - 1.5;
      if (x === xStart) ctx.moveTo(x, by);
      else ctx.lineTo(x, by);
    }
    ctx.strokeStyle = spec.capBrimTrim;
    ctx.lineWidth = Math.max(1.8, capW * 0.022);
    ctx.stroke();
  }
  ctx.restore();

  // 4. 모자 전면 자수 구단 엠블럼
  const emblemY = topY + capH * 0.47;
  const textLen = spec.capEmblemText.length;
  const fontSize = clamp(
    capH * (textLen === 1 ? 0.54 : textLen === 2 ? 0.42 : 0.32),
    12,
    44
  );

  ctx.save();
  ctx.font = `${spec.capEmblemItalic ? 'italic ' : ''}900 ${Math.round(fontSize)}px "Arial Black", "Pretendard", Impact, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';
  ctx.shadowColor = 'rgba(0,0,0,0.45)';
  ctx.shadowBlur = Math.max(2, fontSize * 0.12);
  ctx.shadowOffsetY = Math.max(1, fontSize * 0.05);
  ctx.strokeStyle = spec.capEmblemStroke;
  ctx.lineWidth = Math.max(2.2, fontSize * 0.14);
  ctx.strokeText(spec.capEmblemText, capCx, emblemY);
  ctx.shadowColor = 'transparent';
  ctx.fillStyle = spec.capEmblemFill;
  ctx.fillText(spec.capEmblemText, capCx, emblemY);
  ctx.restore();
}

/**
 * 구단 유니폼·언더셔츠·칼라·단추·가슴 워드마크·구단 로고 레이어 렌더링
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
    leftX,
    rightX,
  } = anatomy;
  const neckW = Math.max(20, neckRightX - neckLeftX);
  const visibleJerseyH = Math.max(14, bottomY - shoulderY);
  const fillTopY = Math.max(0, Math.min(shoulderY, collarBottomY) - Math.round(neckW * 0.18));

  // 실제 상체 좌우 폭 (삼성 구자욱 등 좌우 여백 있는 샷에서도 가슴 로고/등번호 클리핑 방지)
  const chestSampleY = clamp(Math.round(shoulderY + visibleJerseyH * 0.55), 0, h - 1);
  const chestLeftX = leftX[chestSampleY] >= 0 ? leftX[chestSampleY] : 0;
  const chestRightX = rightX[chestSampleY] >= 0 ? rightX[chestSampleY] : w - 1;
  const chestW = Math.max(60, chestRightX - chestLeftX);

  // 1. 유니폼 기본 3D 원통 명암
  const torsoGrad = ctx.createLinearGradient(chestLeftX, 0, chestRightX, 0);
  torsoGrad.addColorStop(0, spec.jerseyShade);
  torsoGrad.addColorStop(0.22, spec.jerseyBase);
  torsoGrad.addColorStop(0.5, spec.jerseyBase);
  torsoGrad.addColorStop(0.78, spec.jerseyBase);
  torsoGrad.addColorStop(1, spec.jerseyShade);
  ctx.fillStyle = torsoGrad;
  ctx.fillRect(0, fillTopY, w, h - fillTopY);

  const vertShade = ctx.createLinearGradient(0, shoulderY, 0, h);
  vertShade.addColorStop(0, 'rgba(255,255,255,0.10)');
  vertShade.addColorStop(0.4, 'rgba(255,255,255,0)');
  vertShade.addColorStop(1, 'rgba(15,23,42,0.14)');
  ctx.fillStyle = vertShade;
  ctx.fillRect(0, fillTopY, w, h - fillTopY);

  // 2. 구단별 시그니처 패턴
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
    ctx.globalAlpha = 0.42;
    const spacing = clamp(Math.round(chestW * 0.044), 7, 14);
    ctx.lineWidth = Math.max(1.1, chestW * 0.0055);
    for (let x = Math.round(neckCenterX) % spacing; x < w; x += spacing) {
      ctx.beginPath();
      ctx.moveTo(x, fillTopY);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    ctx.restore();
  }

  if (spec.jerseyShoulderStripe) {
    ctx.save();
    ctx.strokeStyle = spec.jerseyShoulderStripe;
    ctx.lineWidth = Math.max(2.2, chestW * 0.015);
    ctx.globalAlpha = 0.85;
    ctx.beginPath();
    ctx.moveTo(neckLeftX - 4, shoulderY + 2);
    ctx.quadraticCurveTo(chestLeftX + chestW * 0.18, shoulderY + visibleJerseyH * 0.16, chestLeftX, shoulderY + visibleJerseyH * 0.34);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(neckRightX + 4, shoulderY + 2);
    ctx.quadraticCurveTo(chestRightX - chestW * 0.18, shoulderY + visibleJerseyH * 0.16, chestRightX, shoulderY + visibleJerseyH * 0.34);
    ctx.stroke();
    ctx.restore();
  }

  // 3. 중앙 버튼 플래킷 + 파이핑 + 단추
  const placketW = clamp(chestW * 0.052, 8, 16);
  ctx.save();
  ctx.fillStyle = 'rgba(0,0,0,0.05)';
  ctx.fillRect(neckCenterX - placketW * 0.5, vNeckTipY, placketW, h - vNeckTipY);
  ctx.strokeStyle = 'rgba(0,0,0,0.14)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(neckCenterX - placketW * 0.5, vNeckTipY);
  ctx.lineTo(neckCenterX - placketW * 0.5, h);
  ctx.moveTo(neckCenterX + placketW * 0.5, vNeckTipY);
  ctx.lineTo(neckCenterX + placketW * 0.5, h);
  ctx.stroke();

  ctx.strokeStyle = spec.jerseyPiping;
  ctx.lineWidth = Math.max(1.6, chestW * 0.0085);
  ctx.globalAlpha = 0.82;
  ctx.beginPath();
  ctx.moveTo(neckCenterX, vNeckTipY + 2);
  ctx.lineTo(neckCenterX, h);
  ctx.stroke();
  ctx.restore();

  const buttonGap = clamp(visibleJerseyH * 0.24, 16, 36);
  const buttonR = clamp(chestW * 0.014, 2.5, 4.8);
  for (let by = vNeckTipY + Math.max(10, buttonGap * 0.55); by < h - 6; by += buttonGap) {
    ctx.save();
    ctx.fillStyle = spec.buttonColor;
    ctx.strokeStyle = 'rgba(15,23,42,0.32)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(neckCenterX, by, buttonR, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // 4. V넥 언더셔츠 영역 (하이넥/터틀넥 착용 선수는 목 피부 하단선까지 새 구단 언더셔츠로 깔끔히 커버!)
  const collarL = neckLeftX - neckW * 0.05;
  const collarR = neckRightX + neckW * 0.05;
  const collarTopCurveY = shoulderY - neckW * 0.04;
  const underTopY = hasMockNeck ? Math.max(0, collarBottomY - 4) : collarTopCurveY - 8;

  ctx.save();
  ctx.beginPath();
  ctx.moveTo(collarL, collarTopCurveY);
  ctx.quadraticCurveTo(neckLeftX + neckW * 0.14, vNeckTipY - 4, neckCenterX, vNeckTipY);
  ctx.quadraticCurveTo(neckRightX - neckW * 0.14, vNeckTipY - 4, collarR, collarTopCurveY);
  ctx.lineTo(collarR, underTopY);
  ctx.lineTo(collarL, underTopY);
  ctx.closePath();

  ctx.fillStyle = spec.undershirt;
  ctx.fill();

  const neckShadow = ctx.createLinearGradient(0, underTopY, 0, vNeckTipY);
  neckShadow.addColorStop(0, 'rgba(0,0,0,0.32)');
  neckShadow.addColorStop(0.45, 'rgba(0,0,0,0.06)');
  neckShadow.addColorStop(1, 'rgba(0,0,0,0.18)');
  ctx.fillStyle = neckShadow;
  ctx.fill();
  ctx.restore();

  // 5. V넥 칼라 립·파이핑 테두리
  const drawCollarPath = (yOffset: number) => {
    ctx.beginPath();
    ctx.moveTo(collarL - 2, collarTopCurveY + yOffset);
    ctx.quadraticCurveTo(neckLeftX + neckW * 0.14, vNeckTipY - 3 + yOffset, neckCenterX, vNeckTipY + yOffset);
    ctx.quadraticCurveTo(neckRightX - neckW * 0.14, vNeckTipY - 3 + yOffset, collarR + 2, collarTopCurveY + yOffset);
  };

  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  const mainPipeW = clamp(chestW * 0.024, 3.5, 7);
  drawCollarPath(1);
  ctx.strokeStyle = spec.jerseyPiping;
  ctx.lineWidth = mainPipeW;
  ctx.stroke();

  if (spec.jerseyDoubleCollar && spec.jerseyPipingSecondary) {
    drawCollarPath(1);
    ctx.strokeStyle = spec.jerseyPipingSecondary;
    ctx.lineWidth = Math.max(1.5, mainPipeW * 0.42);
    ctx.stroke();
  } else if (spec.jerseyPipingSecondary) {
    drawCollarPath(mainPipeW * 0.65);
    ctx.strokeStyle = spec.jerseyPipingSecondary;
    ctx.lineWidth = Math.max(1.3, mainPipeW * 0.34);
    ctx.stroke();
  }
  ctx.restore();

  // 6. 가슴 구단 워드마크 & 공식 구단 엠블럼 & 등번호 (보이는 상체 높이·폭에 맞춰 안전 배치)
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
    ctx.shadowColor = 'rgba(0,0,0,0.22)';
    ctx.shadowBlur = 2.5;
    ctx.shadowOffsetY = 1.2;
    if (spec.wordmarkStroke) {
      ctx.strokeStyle = spec.wordmarkStroke;
      ctx.lineWidth = Math.max(2.2, wmFont * 0.13);
      ctx.strokeText(spec.wordmark, 0, 0, chestW * 0.72);
    }
    ctx.shadowColor = 'transparent';
    ctx.fillStyle = spec.wordmarkFill;
    ctx.fillText(spec.wordmark, 0, 0, chestW * 0.72);
    ctx.restore();

    if (logoImg) {
      const logoSize = clamp(chestW * 0.145, 20, 38);
      const upperChestY = clamp(vNeckTipY - logoSize * 0.15, shoulderY + 6, wmY - logoSize * 0.78);
      const rowRightEdge = rightX[clamp(Math.round(upperChestY + logoSize * 0.5), 0, h - 1)] || chestRightX;
      const lx = clamp(neckCenterX + chestW * 0.21, neckRightX + 2, rowRightEdge - logoSize - 8);
      if (upperChestY + logoSize < bottomY - 4 && lx > neckCenterX + 8) {
        drawFittedLogo(ctx, logoImg, lx, upperChestY, logoSize, logoSize);
      }
    }

    if (uniformNumber !== undefined) {
      const numSize = clamp(chestW * 0.08, 11, 19);
      const maxNumY = wmY - wmFont * 0.62 - numSize * 0.65;
      const ny = clamp(vNeckTipY + numSize * 0.35, shoulderY + 12, maxNumY);
      const rowLeftEdge = leftX[clamp(Math.round(ny), 0, h - 1)] >= 0 ? leftX[clamp(Math.round(ny), 0, h - 1)] : chestLeftX;
      const nx = clamp(neckCenterX - chestW * 0.22, rowLeftEdge + numSize * 1.15, neckLeftX - 4);
      if (nx < neckCenterX - 10 && maxNumY >= shoulderY + 10) {
        ctx.save();
        ctx.font = `900 ${Math.round(numSize)}px monospace, sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = spec.wordmarkFill;
        ctx.globalAlpha = 0.9;
        ctx.fillText(`${uniformNumber}`, nx, ny);
        ctx.restore();
      }
    }
  } else {
    // 클로즈업 샷(KIA·한화·KT·롯데·NC·두산·키움): 양쪽 가슴 패치를 좌우 실루엣 내부에 여백 있게 배치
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
      ctx.lineWidth = Math.max(1.5, wmFont * 0.14);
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
 * 이적한 실존 선수 프로필 사진에 새 구단 모자·유니폼을 실시간 Canvas로 합성합니다.
 * - 얼굴·귀·머리카락·목 피부는 100% 원본 실사 그대로 보존합니다.
 * - 배경 투명도를 유지하며, 실패 시 원본 URL을 그대로 반환합니다.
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

  const MAX_H = 360;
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

  // 1) 새 구단 유니폼 캔버스 생성 및 픽셀 정밀 마스킹(목 피부 보존 + 터틀넥 로고 완전 커버 + 원본 투명 실루엣 클리핑)
  const jerseyCanvas = document.createElement('canvas');
  jerseyCanvas.width = w;
  jerseyCanvas.height = h;
  const jerseyCtx = jerseyCanvas.getContext('2d', { willReadFrequently: true });
  if (jerseyCtx) {
    drawClubJerseyLayer(jerseyCtx, anatomy, spec, logoImg, uniformNumber);
    const jImg = jerseyCtx.getImageData(0, 0, w, h);
    const jData = jImg.data;
    const sData = srcImageData.data;

    const neckW = Math.max(20, anatomy.neckRightX - anatomy.neckLeftX);
    const neckHalf = neckW * 0.54;
    const featherPx = 2.8;

    for (let y = 0; y < h; y++) {
      const rowOff = y * w;
      for (let x = 0; x < w; x++) {
        const idx = (rowOff + x) * 4;
        const srcA = sData[idx + 3];
        if (srcA < 8) {
          jData[idx + 3] = 0;
          continue;
        }

        const dxNorm = Math.abs(x - anatomy.neckCenterX) / Math.max(12, neckHalf);
        let boundaryY: number;
        if (dxNorm < 1.0) {
          if (anatomy.hasMockNeck) {
            // 하이넥/터틀넥 착용 선수: 목 피부 최하단 경계 바로 위까지 새 구단 언더셔츠가 깔끔하게 덮음
            const curve = Math.cos(dxNorm * Math.PI * 0.5);
            boundaryY = anatomy.collarBottomY - 2.0 + 2.0 * curve;
          } else {
            // 오픈 V넥 선수: 어깨선에서 목 중앙 피부 하단(collarBottomY)까지 자연스럽게 곡선 하강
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
          dxNorm < 0.96 &&
          y <= anatomy.collarBottomY + 5 &&
          anatomy.skinMask[rowOff + x]
        ) {
          mask *= 0.06;
        }

        const outA = Math.round((jData[idx + 3] / 255) * (srcA / 255) * mask * 255);
        jData[idx + 3] = outA;
      }
    }
    jerseyCtx.putImageData(jImg, 0, 0);
    mainCtx.drawImage(jerseyCanvas, 0, 0);
  }

  // 2) 새 구단 모자 캔버스 생성 및 픽셀 정밀 마스킹(크라운 전체 완전 덮어쓰기 + 챙 하단 이마 피부 100% 보존)
  const capCanvas = document.createElement('canvas');
  capCanvas.width = w;
  capCanvas.height = h;
  const capCtx = capCanvas.getContext('2d', { willReadFrequently: true });
  if (capCtx) {
    drawClubCapLayer(capCtx, anatomy, spec);
    const cImg = capCtx.getImageData(0, 0, w, h);
    const cData = cImg.data;
    const sData = srcImageData.data;

    const brimFeather = 2.4;
    const capBottomHardLimit = Math.ceil(anatomy.brimCenterY + anatomy.brimArchDrop + 11);

    for (let y = 0; y < h; y++) {
      const rowOff = y * w;
      if (y > capBottomHardLimit) {
        for (let x = 0; x < w; x++) {
          cData[(rowOff + x) * 4 + 3] = 0;
        }
        continue;
      }
      for (let x = 0; x < w; x++) {
        const idx = (rowOff + x) * 4;
        const srcA = sData[idx + 3];
        if (srcA < 8) {
          cData[idx + 3] = 0;
          continue;
        }

        const brimY = getBrimArchY(x, anatomy);
        let mask = clamp((brimY - y) / brimFeather, 0, 1);

        // 챙 바로 아래 이마/관자놀이 피부만 보호 (모자 중앙의 금색 로고 등은 보호하지 않고 완전 덮어쓰기!)
        if (mask > 0 && y >= brimY - 5 && anatomy.skinMask[rowOff + x]) {
          mask = 0;
        }

        const outA = Math.round((cData[idx + 3] / 255) * (srcA / 255) * mask * 255);
        cData[idx + 3] = outA;
      }
    }
    capCtx.putImageData(cImg, 0, 0);
    mainCtx.drawImage(capCanvas, 0, 0);
  }

  try {
    const webp = mainCanvas.toDataURL('image/webp', 0.92);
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
