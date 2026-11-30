import {
  CLUB_UNIFORM_PALETTES,
  PortraitUniformKey,
} from '../data/playerPortraitRegistry';
import { TeamId } from '../types/kbo';
import { resolvePublicAssetUrl } from '../utils/assetUrl';

export const UNIFORM_COMPOSITE_SCHEMA_VERSION = 'v10_real_photo_kit';

interface ClubDonorPortraitSpec {
  /** 실제 촬영된 KBO 구단 공식 투명 PNG 기준 도너 사진 */
  donorPath: string;
  /** 하단 등번호 등 제거가 필요한 경우 상단 기준 유지 비율 (기본 1.0) */
  cropBottomRatio?: number;
  /** 도너 모자 너비 미세 보정 배수 */
  capWidthScale?: number;
  /** 도너 모자 챙 세로 미세 오프셋(capH 비율, 양수면 모자를 이마 쪽으로 더 밀착) */
  capYOffsetFrac?: number;
  /** 도너 언더셔츠 대표 색상 */
  undershirtTone: string;
}

/**
 * KBO 10개 구단 실제 촬영 프로필 기반 도너(Donor) 유니폼·모자 레지스트리
 * - 실제 KBO 공식 스튜디오 사진에서 모자·유니폼·칼라·원단 질감·스폰서·자수 로고를 그대로 추출해
 *   이적 선수의 실제 얼굴·목에 정밀 정합 합성합니다.
 * - 상무는 합성 제외(원본 실사 프로필 유지), FA는 중립 KBO FA 유니폼 적용
 */
const CLUB_DONOR_PORTRAIT_SPECS: Record<TeamId, ClubDonorPortraitSpec> = {
  LG: {
    donorPath: '/portraits/kbo/LG/구본혁.png',
    capWidthScale: 1.03,
    capYOffsetFrac: 0.045,
    undershirtTone: '#15161b',
  },
  한화: {
    donorPath: '/portraits/kbo/HH/문동주.png',
    capWidthScale: 1.03,
    capYOffsetFrac: 0.04,
    undershirtTone: '#161b26',
  },
  삼성: {
    donorPath: '/portraits/kbo/SS/구자욱.png',
    capWidthScale: 1.03,
    capYOffsetFrac: 0.045,
    undershirtTone: '#08275c',
  },
  KIA: {
    donorPath: '/portraits/kbo/KIA/곽병진.png',
    cropBottomRatio: 0.865,
    capWidthScale: 1.03,
    capYOffsetFrac: 0.045,
    undershirtTone: '#c80925',
  },
  두산: {
    donorPath: '/portraits/kbo/OB/잭로그.png',
    capWidthScale: 1.01,
    capYOffsetFrac: 0.04,
    undershirtTone: '#11152e',
  },
  SSG: {
    donorPath: '/portraits/kbo/SSG/김택형.png',
    capWidthScale: 1.03,
    capYOffsetFrac: 0.04,
    undershirtTone: '#c90d2b',
  },
  KT: {
    donorPath: '/portraits/kbo/KT/최지만.png',
    capWidthScale: 1.03,
    capYOffsetFrac: 0.045,
    undershirtTone: '#141418',
  },
  롯데: {
    donorPath: '/portraits/kbo/LT/황성빈.png',
    capWidthScale: 1.03,
    capYOffsetFrac: 0.045,
    undershirtTone: '#0c1f3a',
  },
  NC: {
    donorPath: '/portraits/kbo/NC/손아섭.png',
    capWidthScale: 1.03,
    capYOffsetFrac: 0.045,
    undershirtTone: '#0e2a52',
  },
  키움: {
    donorPath: '/portraits/kbo/WO/오석주.png',
    capWidthScale: 1.02,
    capYOffsetFrac: 0.04,
    undershirtTone: '#580f23',
  },
};

function isKboClubTeamId(key: PortraitUniformKey): key is TeamId {
  return key in CLUB_DONOR_PORTRAIT_SPECS;
}

interface PortraitAnatomy {
  w: number;
  h: number;
  topY: number;
  bottomY: number;
  figH: number;
  headCenterX: number;
  headW: number;
  earRowY: number;
  faceTopY: number;
  capLeftX: number;
  capRightX: number;
  capCx: number;
  capW: number;
  capH: number;
  brimCenterY: number;
  brimArchDrop: number;
  neckMinY: number;
  neckLeftX: number;
  neckRightX: number;
  neckCenterX: number;
  neckW: number;
  shoulderY: number;
  collarBottomY: number;
  hasMockNeck: boolean;
  avgFaceLum: number;
  leftX: Int16Array;
  rightX: Int16Array;
  skinMask: Uint8Array;
}

interface PreparedDonorKit {
  spec: ClubDonorPortraitSpec;
  w: number;
  h: number;
  anatomy: PortraitAnatomy;
  capCanvas: HTMLCanvasElement;
  jerseyCanvas: HTMLCanvasElement;
}

const preparedDonorCache = new Map<TeamId, Promise<PreparedDonorKit | null>>();

function clamp(v: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, v));
}

function median(values: number[], fallback: number): number {
  if (values.length === 0) return fallback;
  const sorted = [...values].sort((a, b) => a - b);
  return sorted[Math.floor(sorted.length / 2)];
}

function loadImageElement(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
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
 * 다양한 인종·조명의 스튜디오 피부톤 판별 (어두운 갈색 피부·외국인 선수·밝은 피부 모두 지원,
 * 순수 흑백·선명한 빨강/파랑 모자 및 유니폼 제외)
 */
function isSkinPixel(r: number, g: number, b: number): boolean {
  const yVal = 0.299 * r + 0.587 * g + 0.114 * b;
  if (yVal < 26 || yVal > 248) return false;
  const cb = 128 - 0.168736 * r - 0.331264 * g + 0.5 * b;
  const cr = 128 + 0.5 * r - 0.418688 * g - 0.081312 * b;
  if (cb < 74 || cb > 129 || cr < 129 || cr > 177) return false;
  if (r <= g * 0.96 || r <= b * 1.03) return false;
  const rb = r - b;
  const rg = r - g;
  if (rb < 8 || rg > 88) return false;
  return true;
}

function getBrimArchY(x: number, anatomy: PortraitAnatomy): number {
  const capR = Math.max(18, anatomy.capW * 0.5);
  const nx = clamp((x - anatomy.capCx) / capR, -1.25, 1.25);
  const nx2 = nx * nx;
  const archShape = 0.78 * nx2 + 0.34 * nx2 * nx2;
  return anatomy.brimCenterY + (anatomy.brimArchDrop + 3.5) * archShape;
}

/**
 * 해부학 측정치 이상 여부 검증 (비표준 사진에서 깨진 합성을 원천 차단하고 원본으로 안전 폴백)
 */
function isAnatomySane(ana: PortraitAnatomy): boolean {
  if (ana.figH < ana.h * 0.42) return false;
  if (ana.headW < ana.w * 0.16 || ana.headW > ana.w * 0.80) return false;
  if (ana.capW < ana.w * 0.14 || ana.capW > ana.w * 0.76) return false;
  if (ana.neckW < ana.headW * 0.32 || ana.neckW > ana.headW * 1.02) return false;
  if (ana.capH < ana.capW * 0.36 || ana.capH > ana.capW * 0.78) return false;
  if (ana.shoulderY <= ana.faceTopY + ana.capH * 0.85) return false;
  if (ana.shoulderY >= ana.bottomY - 6) return false;
  return true;
}

/**
 * 투명 배경 실존 선수 PNG에서 모자·이마·귀·목·어깨·칼라 경계를 정밀 추출합니다.
 * - 야구 모자 종횡비 불변식(capH ∈ [0.46*capW .. 0.66*capW])을 적용해
 *   앞머리·안경·선글라스·짙은 피부·수염 선수도 절대 눈을 가리거나 깨지지 않습니다.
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
  const cStart = clamp(Math.floor(topY + figH * 0.10), 0, h - 1);
  const cEnd = clamp(Math.floor(topY + figH * 0.40), cStart + 1, h - 1);
  for (let y = cStart; y <= cEnd; y++) {
    if (rowW[y] >= 12) {
      centerSamples.push((leftX[y] + rightX[y]) * 0.5);
    }
  }
  const headCenterX = median(centerSamples, w * 0.5);

  // 2. 상단 모자 폭(prelimCapW) 선제 측정 → 모자 종횡비 불변식 기반 이마 탐색 범위 확정!
  //    (안경 쓴 박세웅·짙은 앞머리·짙은 피부 에레디아에서 capH 폭주를 100% 차단)
  let prelimCapLeft = Math.floor(headCenterX - w * 0.22);
  let prelimCapRight = Math.ceil(headCenterX + w * 0.22);
  let prelimCapW = 0;
  const prelimStart = clamp(Math.floor(topY + figH * 0.08), topY, h - 1);
  const prelimEnd = clamp(Math.floor(topY + figH * 0.24), prelimStart + 4, h - 1);
  for (let y = prelimStart; y <= prelimEnd; y++) {
    if (rowW[y] > prelimCapW && rowW[y] < w * 0.72) {
      prelimCapW = rowW[y];
      prelimCapLeft = leftX[y];
      prelimCapRight = rightX[y];
    }
  }
  if (prelimCapW < w * 0.18) prelimCapW = Math.floor(w * 0.36);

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

  // 얼굴 메인 피부 블록 탐색
  const faceScanStart = clamp(Math.floor(topY + prelimCapW * 0.42), topY, h - 1);
  const faceScanEnd = clamp(Math.floor(topY + figH * 0.72), faceScanStart + 8, bottomY);
  let bestRunStart = -1;
  let bestRunLen = 0;
  let curRunStart = -1;
  let curRunLen = 0;
  let gapTol = 0;

  for (let y = faceScanStart; y <= faceScanEnd; y++) {
    const isFaceRow = rowSkinRatio[y] >= 0.24 && rowW[y] < w * 0.85;
    if (isFaceRow) {
      if (curRunStart < 0) curRunStart = y;
      curRunLen += 1 + gapTol;
      gapTol = 0;
      if (curRunLen > bestRunLen) {
        bestRunLen = curRunLen;
        bestRunStart = curRunStart;
      }
    } else if (curRunStart >= 0 && gapTol < 4 && rowSkinRatio[y] >= 0.10) {
      gapTol++;
    } else {
      curRunStart = -1;
      curRunLen = 0;
      gapTol = 0;
    }
  }

  let detectedFaceTopY =
    bestRunStart >= 0 && bestRunLen >= 10
      ? bestRunStart
      : Math.floor(topY + prelimCapW * 0.56);

  while (
    detectedFaceTopY > topY + Math.floor(prelimCapW * 0.44) &&
    rowSkinRatio[detectedFaceTopY - 1] >= 0.16
  ) {
    detectedFaceTopY--;
  }

  // 야구 모자 종횡비 불변식 클램프:
  // 안경/앞머리 때문에 피부 탐지가 눈 아래로 내려가도(박세웅 등) 모자 높이는 절대 0.65 * capW를 초과하지 않음!
  const minBrimY = Math.round(topY + prelimCapW * 0.47);
  const maxBrimY = Math.round(topY + prelimCapW * 0.65);
  const faceTopY = clamp(detectedFaceTopY, minBrimY, maxBrimY);
  const capH = Math.max(22, faceTopY - topY);

  // 3. 귀 높이 최대 머리 폭
  const earStartY = clamp(Math.floor(faceTopY + capH * 0.14), faceTopY, bottomY);
  const earEndY = clamp(Math.floor(faceTopY + capH * 1.05), earStartY + 4, bottomY);
  let earRowY = Math.floor((earStartY + earEndY) * 0.5);
  let headW = Math.max(prelimCapW, Math.floor(w * 0.40));
  let maxHeadRowW = 0;
  for (let y = earStartY; y <= earEndY; y++) {
    if (rowW[y] > maxHeadRowW && rowW[y] < w * 0.82) {
      maxHeadRowW = rowW[y];
      earRowY = y;
    }
  }
  if (maxHeadRowW >= w * 0.18) {
    headW = maxHeadRowW;
  }

  // 얼굴 평균 밝기
  let faceLumSum = 0;
  let faceLumCnt = 0;
  for (let y = earStartY; y <= earEndY; y++) {
    const x0 = clamp(Math.floor(headCenterX - headW * 0.32), 0, w - 1);
    const x1 = clamp(Math.ceil(headCenterX + headW * 0.32), x0 + 1, w - 1);
    for (let x = x0; x <= x1; x++) {
      if (skinMask[y * w + x]) {
        const i = (y * w + x) * 4;
        faceLumSum += 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
        faceLumCnt++;
      }
    }
  }
  const avgFaceLum = faceLumCnt > 20 ? faceLumSum / faceLumCnt : 165;

  // 4. 모자 좌우 폭 및 챙 곡률
  const capBandStart = clamp(Math.floor(topY + capH * 0.40), topY, faceTopY);
  let capLeftX = prelimCapLeft;
  let capRightX = prelimCapRight;
  let maxCapW = 0;
  for (let y = capBandStart; y <= Math.min(h - 1, faceTopY + 3); y++) {
    if (rowW[y] > maxCapW && rowW[y] <= headW * 1.05) {
      maxCapW = rowW[y];
      capLeftX = leftX[y];
      capRightX = rightX[y];
    }
  }
  const capW = Math.max(36, capRightX - capLeftX);
  const capCx = (capLeftX + capRightX) * 0.5;
  const capRadius = capW * 0.5;

  const sideSkinYs: number[] = [];
  const templeOffsets = [-0.66, -0.56, 0.56, 0.66];
  for (const frac of templeOffsets) {
    const tx = clamp(Math.round(capCx + capRadius * frac), 0, w - 1);
    const sStart = clamp(faceTopY - 3, topY, h - 1);
    const sEnd = clamp(Math.floor(faceTopY + capRadius * 0.48), sStart + 1, h - 1);
    for (let y = sStart; y <= sEnd; y++) {
      if (skinMask[y * w + tx]) {
        sideSkinYs.push(y);
        break;
      }
    }
  }
  const brimCenterY = clamp(faceTopY - 1, topY + Math.floor(capRadius * 0.44), faceTopY + 2);
  const measuredSideY = median(sideSkinYs, brimCenterY + capRadius * 0.27);
  const brimArchDrop = clamp(
    measuredSideY - brimCenterY,
    capRadius * 0.18,
    capRadius * 0.40
  );

  // 5. 목 최소 폭 및 어깨 시작선 탐색 (턱·수염 아래에서만 탐색!)
  const neckSearchStart = clamp(
    Math.floor(earRowY + capH * 0.62),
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

  // 6. 목 중앙 실제 피부 최하단 탐색 (수염·하이넥 착용 선수 보호 가드 포함!)
  const cX0 = clamp(Math.floor(neckLeftX + neckW * 0.2), 0, w - 1);
  const cX1 = clamp(Math.ceil(neckRightX - neckW * 0.2), cX0 + 1, w - 1);
  const cSpan = Math.max(1, cX1 - cX0 + 1);
  const skinScanTop = clamp(Math.floor(earRowY + capH * 0.55), faceTopY + 8, neckMinY);
  const skinScanBottom = clamp(Math.floor(shoulderY + neckW * 0.55), shoulderY, bottomY - 2);

  let lastContinuousNeckSkinY = neckMinY;
  let sawNeckSkin = false;
  let nonSkinStreak = 0;

  for (let y = skinScanTop; y <= skinScanBottom; y++) {
    let skinCnt = 0;
    for (let x = cX0; x <= cX1; x++) {
      if (skinMask[y * w + x]) skinCnt++;
    }
    const ratio = skinCnt / cSpan;
    if (ratio >= 0.22) {
      sawNeckSkin = true;
      nonSkinStreak = 0;
      lastContinuousNeckSkinY = y;
    } else if (sawNeckSkin) {
      nonSkinStreak++;
      if (nonSkinStreak >= 3) break;
    }
  }

  // 수염(에레디아·네일 등)이 턱을 덮어 피부 탐색이 턱 위에서 멈추는 경우 턱/수염을 절대 자르지 않도록 하한 보장!
  const minChinSafeY = Math.min(shoulderY - 1, Math.max(neckMinY, Math.floor(earRowY + capH * 0.85)));
  const safeCollarY = sawNeckSkin ? Math.max(lastContinuousNeckSkinY, minChinSafeY) : Math.max(neckMinY + 2, minChinSafeY);

  const hasMockNeck = safeCollarY < shoulderY - 3;
  const collarBottomY = clamp(
    safeCollarY,
    minChinSafeY,
    Math.min(bottomY - 4, shoulderY + Math.floor(neckW * 0.5))
  );

  return {
    w,
    h,
    topY,
    bottomY,
    figH,
    headCenterX,
    headW,
    earRowY,
    faceTopY,
    capLeftX,
    capRightX,
    capCx,
    capW,
    capH,
    brimCenterY,
    brimArchDrop,
    neckMinY,
    neckLeftX,
    neckRightX,
    neckCenterX,
    neckW,
    shoulderY,
    collarBottomY,
    hasMockNeck,
    avgFaceLum,
    leftX,
    rightX,
    skinMask,
  };
}

/**
 * 구단 기준 도너 사진에서 4:5(360x450) 표준화 및 실제 모자·실제 유니폼을 1회 추출·캐싱합니다.
 */
async function getPreparedDonorKit(teamId: TeamId): Promise<PreparedDonorKit | null> {
  const existing = preparedDonorCache.get(teamId);
  if (existing) return existing;

  const task = (async (): Promise<PreparedDonorKit | null> => {
    const spec = CLUB_DONOR_PORTRAIT_SPECS[teamId];
    const img = await loadImageElement(resolvePublicAssetUrl(spec.donorPath));
    if (!img || !img.naturalWidth || !img.naturalHeight) return null;

    const MAX_H = 420;
    const cropRatio = spec.cropBottomRatio ?? 1.0;
    const srcCropH = Math.round(img.naturalHeight * cropRatio);
    const scale = srcCropH > MAX_H ? MAX_H / srcCropH : 1;
    const rawW = Math.max(64, Math.round(img.naturalWidth * scale));
    const rawH = Math.max(64, Math.round(srcCropH * scale));

    const tmpCanvas = document.createElement('canvas');
    tmpCanvas.width = rawW;
    tmpCanvas.height = rawH;
    const tmpCtx = tmpCanvas.getContext('2d', { willReadFrequently: true });
    if (!tmpCtx) return null;

    tmpCtx.drawImage(img, 0, 0, img.naturalWidth, srcCropH, 0, 0, rawW, rawH);
    let rawData: ImageData;
    try {
      rawData = tmpCtx.getImageData(0, 0, rawW, rawH);
    } catch {
      return null;
    }

    // 모든 구단 도너를 4:5(360x450) 스튜디오 비율로 표준화
    const rawAna = analyzePortraitAnatomy(rawData.data, rawW, rawH);
    const desiredHeadroom = Math.round(rawAna.figH * 0.05);
    const trimTop = Math.max(0, rawAna.topY - desiredHeadroom);
    const availH = Math.max(80, rawH - trimTop);
    const targetAspect = 0.8;
    const cropW = Math.min(rawW, Math.round(availH * targetAspect));
    const centerX = Math.round(rawAna.neckCenterX || rawW * 0.5);
    const cropX = clamp(Math.round(centerX - cropW * 0.5), 0, Math.max(0, rawW - cropW));

    const w = 360;
    const h = 450;

    const baseCanvas = document.createElement('canvas');
    baseCanvas.width = w;
    baseCanvas.height = h;
    const baseCtx = baseCanvas.getContext('2d', { willReadFrequently: true });
    if (!baseCtx) return null;
    baseCtx.imageSmoothingEnabled = true;
    baseCtx.imageSmoothingQuality = 'high';
    baseCtx.drawImage(tmpCanvas, cropX, trimTop, cropW, availH, 0, 0, w, h);

    const baseData = baseCtx.getImageData(0, 0, w, h);
    const anatomy = analyzePortraitAnatomy(baseData.data, w, h);
    const sData = baseData.data;

    // 1. 실제 촬영된 도너 모자 추출
    const capCanvas = document.createElement('canvas');
    capCanvas.width = w;
    capCanvas.height = h;
    const capCtx = capCanvas.getContext('2d');
    if (!capCtx) return null;
    const capImg = capCtx.createImageData(w, h);
    const cData = capImg.data;
    const brimHardLimit = Math.ceil(anatomy.brimCenterY + anatomy.brimArchDrop * 1.45 + 16);
    const capR = Math.max(18, anatomy.capW * 0.5);

    for (let y = 0; y <= Math.min(h - 1, brimHardLimit); y++) {
      const rowOff = y * w;
      for (let x = 0; x < w; x++) {
        const idx = (rowOff + x) * 4;
        const srcA = sData[idx + 3];
        if (srcA < 6) continue;

        const brimY = getBrimArchY(x, anatomy);
        let mask = clamp((brimY - y) / 2.2, 0, 1);

        if (
          mask < 1 &&
          y > brimY &&
          y <= brimY + 14 &&
          Math.abs(x - anatomy.capCx) > capR * 0.36 &&
          !anatomy.skinMask[rowOff + x]
        ) {
          const r = sData[idx], g = sData[idx + 1], b = sData[idx + 2];
          if (Math.max(r, g, b) - Math.min(r, g, b) >= 36) {
            mask = clamp(1 - (y - brimY - 9) / 5, mask, 1);
          }
        }

        if (mask > 0 && y >= brimY - 5 && anatomy.skinMask[rowOff + x]) {
          mask = 0;
        }

        if (mask > 0.01) {
          cData[idx] = sData[idx];
          cData[idx + 1] = sData[idx + 1];
          cData[idx + 2] = sData[idx + 2];
          cData[idx + 3] = Math.round(srcA * mask);
        }
      }
    }
    capCtx.putImageData(capImg, 0, 0);

    // 2. 실제 촬영된 도너 유니폼·어깨·칼라·언더셔츠 추출 (부드러운 3.2px 페더링)
    const jerseyCanvas = document.createElement('canvas');
    jerseyCanvas.width = w;
    jerseyCanvas.height = h;
    const jerseyCtx = jerseyCanvas.getContext('2d');
    if (!jerseyCtx) return null;
    const jerseyImg = jerseyCtx.createImageData(w, h);
    const jData = jerseyImg.data;
    const neckHalf = anatomy.neckW * 0.54;

    for (let y = 0; y < h; y++) {
      const rowOff = y * w;
      for (let x = 0; x < w; x++) {
        const idx = (rowOff + x) * 4;
        const srcA = sData[idx + 3];
        if (srcA < 6) continue;

        const dxNorm = Math.abs(x - anatomy.neckCenterX) / Math.max(12, neckHalf);
        let boundaryY: number;
        if (dxNorm < 1.0) {
          const curve = Math.cos(dxNorm * Math.PI * 0.5);
          if (anatomy.hasMockNeck) {
            boundaryY = anatomy.collarBottomY - 1.5 + 1.5 * curve;
          } else {
            boundaryY = anatomy.shoulderY + (anatomy.collarBottomY - anatomy.shoulderY) * curve;
          }
        } else {
          boundaryY = anatomy.shoulderY - Math.min(6, (dxNorm - 1.0) * 3.5);
        }

        let mask = clamp((y - boundaryY) / 3.0, 0, 1);

        // 도너의 목 피부 픽셀은 V넥 안쪽 어느 위치에 있든 100% 제거 (외국인·어두운 피부 선수 이적 시 도너 피부 비침 완전 차단!)
        if (mask > 0 && dxNorm < 1.28 && y <= anatomy.collarBottomY + 34 && anatomy.skinMask[rowOff + x]) {
          mask = 0;
        }

        if (mask > 0.01) {
          jData[idx] = sData[idx];
          jData[idx + 1] = sData[idx + 1];
          jData[idx + 2] = sData[idx + 2];
          jData[idx + 3] = Math.round(srcA * mask);
        }
      }
    }
    jerseyCtx.putImageData(jerseyImg, 0, 0);

    return {
      spec,
      w,
      h,
      anatomy,
      capCanvas,
      jerseyCanvas,
    };
  })();

  preparedDonorCache.set(teamId, task);
  return task;
}

/**
 * 선수의 실제 얼굴·귀·안경·수염·목만 정밀 추출
 * - 목 하단은 수평 스무딩된 실제 목 피부색을 6px 위에서부터 자연 블렌딩 연장해 수평 경계선(seam) 완전 제거
 * - 목 양옆 뒷머리(곽빈 등)는 타원형 부드러운 페이드로 처리해 흰 유니폼 위 사각 그림자 차단
 */
function buildCleanPlayerHeadAndNeckCanvas(
  srcData: Uint8ClampedArray,
  pAna: PortraitAnatomy
): HTMLCanvasElement {
  const { w, h } = pAna;
  const headCanvas = document.createElement('canvas');
  headCanvas.width = w;
  headCanvas.height = h;
  const headCtx = headCanvas.getContext('2d');
  if (!headCtx) return headCanvas;

  const outImg = headCtx.createImageData(w, h);
  const oData = outImg.data;
  const capR = Math.max(18, pAna.capW * 0.5);
  const neckHalf = pAna.neckW * 0.52;

  // 열(x)별 실제 목 피부 최하단 및 색상 추출 + 수평 7px 스무딩
  const rawLastSkinY = new Int16Array(w).fill(-1);
  const rawSkinR = new Float32Array(w);
  const rawSkinG = new Float32Array(w);
  const rawSkinB = new Float32Array(w);

  // 전체 얼굴/목 평균 피부톤 (수염이 목 전체를 덮은 외국인 선수 대비 폴백)
  let fbR = 195, fbG = 152, fbB = 128;
  {
    let rs = 0, gs = 0, bs = 0, c = 0;
    const y0 = clamp(pAna.earRowY, 0, h - 1);
    const y1 = clamp(pAna.collarBottomY, y0, h - 1);
    const x0 = clamp(Math.floor(pAna.headCenterX - pAna.headW * 0.25), 0, w - 1);
    const x1 = clamp(Math.ceil(pAna.headCenterX + pAna.headW * 0.25), x0, w - 1);
    for (let y = y0; y <= y1; y += 2) {
      for (let x = x0; x <= x1; x += 2) {
        if (pAna.skinMask[y * w + x]) {
          const i = (y * w + x) * 4;
          rs += srcData[i]; gs += srcData[i + 1]; bs += srcData[i + 2]; c++;
        }
      }
    }
    if (c > 10) {
      fbR = rs / c; fbG = gs / c; fbB = bs / c;
    }
  }

  const neckColMin = clamp(Math.floor(pAna.neckLeftX + 1), 0, w - 1);
  const neckColMax = clamp(Math.ceil(pAna.neckRightX - 1), 0, w - 1);
  const scanTop = clamp(pAna.neckMinY - 4, 0, h - 1);
  const scanBot = clamp(pAna.collarBottomY + 4, scanTop, h - 1);

  for (let x = neckColMin; x <= neckColMax; x++) {
    for (let y = scanBot; y >= scanTop; y--) {
      if (pAna.skinMask[y * w + x]) {
        const sy = Math.max(scanTop, y - 3);
        let rS = 0, gS = 0, bS = 0, cnt = 0;
        for (let ky = -1; ky <= 1; ky++) {
          for (let kx = -2; kx <= 2; kx++) {
            const nx = clamp(x + kx, 0, w - 1);
            const ny = clamp(sy + ky, 0, h - 1);
            if (pAna.skinMask[ny * w + nx]) {
              const ii = (ny * w + nx) * 4;
              rS += srcData[ii]; gS += srcData[ii + 1]; bS += srcData[ii + 2]; cnt++;
            }
          }
        }
        if (cnt > 0) {
          rawLastSkinY[x] = y;
          rawSkinR[x] = rS / cnt;
          rawSkinG[x] = gS / cnt;
          rawSkinB[x] = bS / cnt;
        }
        break;
      }
    }
    if (rawLastSkinY[x] < 0) {
      rawLastSkinY[x] = pAna.collarBottomY;
      rawSkinR[x] = fbR * 0.92;
      rawSkinG[x] = fbG * 0.92;
      rawSkinB[x] = fbB * 0.92;
    }
  }

  // 수평 7-tap 이동 평균으로 colLastSkinY 및 RGB 스무딩 (계단/수평선 완전 제거)
  const colLastSkinY = new Int16Array(w).fill(-1);
  const colSkinR = new Uint8Array(w);
  const colSkinG = new Uint8Array(w);
  const colSkinB = new Uint8Array(w);
  for (let x = neckColMin; x <= neckColMax; x++) {
    let yS = 0, rS = 0, gS = 0, bS = 0, cnt = 0;
    for (let kx = -3; kx <= 3; kx++) {
      const nx = clamp(x + kx, neckColMin, neckColMax);
      if (rawLastSkinY[nx] >= 0) {
        yS += rawLastSkinY[nx];
        rS += rawSkinR[nx];
        gS += rawSkinG[nx];
        bS += rawSkinB[nx];
        cnt++;
      }
    }
    if (cnt > 0) {
      colLastSkinY[x] = Math.round(yS / cnt);
      colSkinR[x] = Math.round(rS / cnt);
      colSkinG[x] = Math.round(gS / cnt);
      colSkinB[x] = Math.round(bS / cnt);
    }
  }

  // 1. 얼굴·귀·안경·수염·실제 목 피부만 보존
  for (let y = 0; y < h; y++) {
    const rowOff = y * w;
    for (let x = 0; x < w; x++) {
      const idx = (rowOff + x) * 4;
      const srcA = srcData[idx + 3];
      if (srcA < 6) continue;

      const brimY = getBrimArchY(x, pAna);
      let keepCap = clamp((y - (brimY - 12)) / 3.2, 0, 1);
      if (pAna.skinMask[rowOff + x] && y >= brimY - 12) {
        keepCap = 1;
      }

      // 기존 모자 좌우 유채색 챙 끝(KIA·LG·SSG 빨간 챙, 삼성·NC 파란 챙 등) 처리 — 귀 높이까지 완벽 제거
      let replaceWithBrimShadow = false;
      const capSideCutLimitY = Math.max(brimY + 32, pAna.earRowY + 14);
      if (
        keepCap > 0 &&
        y <= capSideCutLimitY &&
        Math.abs(x - pAna.capCx) > capR * 0.34 &&
        !pAna.skinMask[rowOff + x]
      ) {
        const r = srcData[idx], g = srcData[idx + 1], b = srcData[idx + 2];
        const sat = Math.max(r, g, b) - Math.min(r, g, b);
        const satThresh = Math.abs(x - pAna.capCx) > capR * 0.80 ? 28 : 34;
        if (sat >= satThresh) {
          if (Math.abs(x - pAna.capCx) <= capR * 0.84 && y >= brimY - 6 && y <= brimY + 14) {
            replaceWithBrimShadow = true;
          } else {
            keepCap = 0;
          }
        }
      }

      // 기존 유니폼/어깨 + 목 바깥 긴 뒷머리(곽빈 등) 부드럽게 제거
      const dxNorm = Math.abs(x - pAna.neckCenterX) / Math.max(12, neckHalf);
      let bodyCutY: number;
      if (dxNorm < 0.96) {
        const curve = Math.cos(dxNorm * Math.PI * 0.5);
        bodyCutY = pAna.hasMockNeck
          ? pAna.collarBottomY - 1
          : pAna.shoulderY + (pAna.collarBottomY - pAna.shoulderY) * curve - 1;
      } else {
        // 목 바깥쪽(귀 아래~어깨 위): 턱선 아래 긴 뒷머리가 흰 어깨 위로 사각 그림자로 남지 않게 타원형 절단
        const outerExcess = clamp((dxNorm - 0.96) / 0.45, 0, 1);
        const jawBottomY = pAna.earRowY + pAna.capH * 0.48;
        const safeOuterY = Math.min(pAna.shoulderY - 10, Math.max(jawBottomY, pAna.earRowY + 8));
        bodyCutY = pAna.shoulderY - 10 - (pAna.shoulderY - 10 - safeOuterY) * outerExcess;
      }
      const feather = dxNorm >= 0.96 ? 7.0 : 3.2;
      let keepBody = clamp((bodyCutY - y) / feather, 0, 1);
      if (dxNorm < 0.94 && y <= pAna.collarBottomY + 1 && pAna.skinMask[rowOff + x]) {
        keepBody = 1;
      }
      // 귀·턱 피부 자체는 절대로 자르지 않음
      if (y <= pAna.earRowY + pAna.capH * 0.85 && pAna.skinMask[rowOff + x]) {
        keepBody = 1;
      }

      const keep = keepCap * keepBody;
      if (keep > 0.01) {
        if (replaceWithBrimShadow) {
          oData[idx] = 26;
          oData[idx + 1] = 22;
          oData[idx + 2] = 22;
        } else {
          oData[idx] = srcData[idx];
          oData[idx + 1] = srcData[idx + 1];
          oData[idx + 2] = srcData[idx + 2];
        }
        oData[idx + 3] = Math.round(srcA * keep);
      }
    }
  }

  // 2. 열(x)별 수평 스무딩된 실제 목 피부색을 6px 위에서부터 점진 블렌딩 연장 (수평 경계선 0%)
  const maxExtH = Math.round(pAna.neckW * 0.72);
  for (let x = neckColMin; x <= neckColMax; x++) {
    const startY = colLastSkinY[x];
    if (startY < 0) continue;
    const r0 = colSkinR[x];
    const g0 = colSkinG[x];
    const b0 = colSkinB[x];

    const edgeDist = Math.min(x - neckColMin, neckColMax - x);
    const sideAlpha = clamp(edgeDist / 3.5, 0.2, 1.0);

    for (let dy = -6; dy <= maxExtH; dy++) {
      const y = startY + dy;
      if (y < 0 || y >= h) continue;
      const idx = (y * w + x) * 4;
      const curA = oData[idx + 3];

      const t = clamp(dy / Math.max(14, maxExtH), 0, 1);
      const shade = 1 - 0.12 * t;
      const extR = Math.round(r0 * shade);
      const extG = Math.round(g0 * shade);
      const extB = Math.round(b0 * shade);

      if (dy < 0 && curA >= 200 && pAna.skinMask[y * w + x]) {
        // 경계 직전 6px 구간은 원본 피부와 연장 피부톤을 부드럽게 교차 보간해 단차 제거
        const blend = clamp((dy + 6) / 6, 0, 1) * 0.45;
        oData[idx] = Math.round(oData[idx] * (1 - blend) + extR * blend);
        oData[idx + 1] = Math.round(oData[idx + 1] * (1 - blend) + extG * blend);
        oData[idx + 2] = Math.round(oData[idx + 2] * (1 - blend) + extB * blend);
        continue;
      }

      if (curA >= 250) continue;

      const extA = Math.round(255 * sideAlpha * (1 - clamp((dy - maxExtH + 8) / 8, 0, 1)));
      if (curA <= 4) {
        oData[idx] = extR;
        oData[idx + 1] = extG;
        oData[idx + 2] = extB;
        oData[idx + 3] = extA;
      } else {
        const srcFrac = curA / 255;
        const dstFrac = (extA / 255) * (1 - srcFrac);
        const outFrac = srcFrac + dstFrac;
        if (outFrac > 0.001) {
          oData[idx] = Math.round((oData[idx] * srcFrac + extR * dstFrac) / outFrac);
          oData[idx + 1] = Math.round((oData[idx + 1] * srcFrac + extG * dstFrac) / outFrac);
          oData[idx + 2] = Math.round((oData[idx + 2] * srcFrac + extB * dstFrac) / outFrac);
          oData[idx + 3] = Math.round(outFrac * 255);
        }
      }
    }
  }

  headCtx.putImageData(outImg, 0, 0);
  return headCanvas;
}

/**
 * 실제 KBO 구단 도너 사진의 모자·유니폼에 이적 선수의 실제 얼굴·목을 정밀 합성합니다.
 */
async function composeWithRealClubDonor(
  srcImg: HTMLImageElement,
  targetTeamId: TeamId
): Promise<string | null> {
  const donor = await getPreparedDonorKit(targetTeamId);
  if (!donor) return null;

  const MAX_H = 420;
  const pScaleInit = srcImg.naturalHeight > MAX_H ? MAX_H / srcImg.naturalHeight : 1;
  const pw = Math.max(64, Math.round(srcImg.naturalWidth * pScaleInit));
  const ph = Math.max(64, Math.round(srcImg.naturalHeight * pScaleInit));

  const pCanvas = document.createElement('canvas');
  pCanvas.width = pw;
  pCanvas.height = ph;
  const pCtx = pCanvas.getContext('2d', { willReadFrequently: true });
  if (!pCtx) return null;

  pCtx.drawImage(srcImg, 0, 0, pw, ph);
  let pImgData: ImageData;
  try {
    pImgData = pCtx.getImageData(0, 0, pw, ph);
  } catch {
    return null;
  }

  const pAna = analyzePortraitAnatomy(pImgData.data, pw, ph);
  const dAna = donor.anatomy;

  // 비정상 비율 사진(모자 미착용·극단적 크롭 등)은 깨진 합성 대신 원본으로 안전 폴백!
  if (!isAnatomySane(pAna) || !isAnatomySane(dAna)) {
    return null;
  }

  const cleanHeadCanvas = buildCleanPlayerHeadAndNeckCanvas(pImgData.data, pAna);

  const outW = donor.w;
  const outH = donor.h;
  const outCanvas = document.createElement('canvas');
  outCanvas.width = outW;
  outCanvas.height = outH;
  const outCtx = outCanvas.getContext('2d', { willReadFrequently: true });
  if (!outCtx) return null;

  // 머리·목 스케일을 도너 구단 인체 비율에 균형 정합 (과도한 확대/축소 방지)
  const widthRatioHead = dAna.headW / Math.max(24, pAna.headW);
  const widthRatioNeck = dAna.neckW / Math.max(18, pAna.neckW);
  const headScale = clamp(widthRatioHead * 0.68 + widthRatioNeck * 0.32, 0.58, 1.38);

  const targetNeckX = dAna.neckCenterX;
  const targetNeckRefY = dAna.hasMockNeck ? dAna.collarBottomY + 2 : dAna.shoulderY + 2;
  const playerNeckRefY = pAna.hasMockNeck ? pAna.collarBottomY : pAna.shoulderY;

  const headDrawX = targetNeckX - pAna.neckCenterX * headScale;
  const headDrawY = targetNeckRefY - playerNeckRefY * headScale;

  // Z-Layer 1: 선수의 실제 얼굴·귀·안경·수염·연장 목
  outCtx.save();
  outCtx.imageSmoothingEnabled = true;
  outCtx.imageSmoothingQuality = 'high';
  outCtx.drawImage(
    cleanHeadCanvas,
    headDrawX,
    headDrawY,
    pw * headScale,
    ph * headScale
  );
  outCtx.restore();

  // 목 피부 하단 자연 칼라 접촉 음영
  outCtx.save();
  outCtx.globalCompositeOperation = 'source-atop';
  const collarShadowY = dAna.hasMockNeck ? dAna.collarBottomY : dAna.shoulderY;
  const neckShade = outCtx.createLinearGradient(0, collarShadowY - 10, 0, collarShadowY + 14);
  neckShade.addColorStop(0, 'rgba(0,0,0,0)');
  neckShade.addColorStop(0.65, 'rgba(15,10,8,0.12)');
  neckShade.addColorStop(1, 'rgba(15,10,8,0.24)');
  outCtx.fillStyle = neckShade;
  outCtx.fillRect(0, collarShadowY - 10, outW, 26);
  outCtx.restore();

  // Z-Layer 2: 도너의 실제 촬영된 KBO 구단 유니폼·어깨·칼라·언더셔츠
  outCtx.save();
  outCtx.imageSmoothingEnabled = true;
  outCtx.imageSmoothingQuality = 'high';
  outCtx.drawImage(donor.jerseyCanvas, 0, 0, outW, outH);
  outCtx.restore();

  // Z-Layer 3: 도너의 실제 촬영된 KBO 구단 모자 (비율 왜곡 방지: capScaleY를 capScaleX 기준 ±5%로 엄격 유지!)
  const mappedPlayerCapCx = headDrawX + pAna.capCx * headScale;
  const effectivePlayerCapW = (pAna.capW * 0.56 + pAna.headW * 0.41) * headScale;
  const mappedPlayerCapH = pAna.capH * headScale;
  const mappedPlayerBrimY = headDrawY + pAna.brimCenterY * headScale;

  const capScaleX =
    (effectivePlayerCapW / Math.max(30, dAna.capW)) * (donor.spec.capWidthScale ?? 1.03);
  const rawCapScaleY = mappedPlayerCapH / Math.max(20, dAna.capH);
  const capScaleY = clamp(rawCapScaleY, capScaleX * 0.94, capScaleX * 1.06);

  const capDrawX = mappedPlayerCapCx - dAna.capCx * capScaleX;
  const capDrawY =
    mappedPlayerBrimY -
    dAna.brimCenterY * capScaleY +
    mappedPlayerCapH * (donor.spec.capYOffsetFrac ?? 0.045);

  // 모자 챙 바로 아래 이마 접촉 그림자
  outCtx.save();
  outCtx.globalCompositeOperation = 'source-atop';
  const brimShadowGrad = outCtx.createLinearGradient(0, mappedPlayerBrimY - 2, 0, mappedPlayerBrimY + 12);
  brimShadowGrad.addColorStop(0, 'rgba(0,0,0,0.34)');
  brimShadowGrad.addColorStop(0.55, 'rgba(0,0,0,0.12)');
  brimShadowGrad.addColorStop(1, 'rgba(0,0,0,0)');
  outCtx.fillStyle = brimShadowGrad;
  outCtx.beginPath();
  outCtx.ellipse(
    mappedPlayerCapCx,
    mappedPlayerBrimY + 5,
    effectivePlayerCapW * 0.52,
    Math.max(9, mappedPlayerCapH * 0.24),
    0,
    0,
    Math.PI * 2
  );
  outCtx.fill();
  outCtx.restore();

  // 실제 촬영된 도너 모자 배치
  outCtx.save();
  outCtx.imageSmoothingEnabled = true;
  outCtx.imageSmoothingQuality = 'high';
  outCtx.drawImage(
    donor.capCanvas,
    capDrawX,
    capDrawY,
    outW * capScaleX,
    outH * capScaleY
  );
  outCtx.restore();

  try {
    const webp = outCanvas.toDataURL('image/webp', 0.93);
    if (webp.startsWith('data:image/webp')) {
      return webp;
    }
  } catch {
    // Fallback to PNG below
  }

  try {
    return outCanvas.toDataURL('image/png');
  } catch {
    return null;
  }
}

/**
 * FA(자유계약) 선수용 중립 KBO 유니폼·모자 합성
 */
function composeNeutralFaKit(srcImg: HTMLImageElement): string | null {
  const MAX_H = 380;
  const scale = srcImg.naturalHeight > MAX_H ? MAX_H / srcImg.naturalHeight : 1;
  const w = Math.max(64, Math.round(srcImg.naturalWidth * scale));
  const h = Math.max(64, Math.round(srcImg.naturalHeight * scale));

  const mainCanvas = document.createElement('canvas');
  mainCanvas.width = w;
  mainCanvas.height = h;
  const mainCtx = mainCanvas.getContext('2d', { willReadFrequently: true });
  if (!mainCtx) return null;

  mainCtx.drawImage(srcImg, 0, 0, w, h);
  let srcImageData: ImageData;
  try {
    srcImageData = mainCtx.getImageData(0, 0, w, h);
  } catch {
    return null;
  }

  const anatomy = analyzePortraitAnatomy(srcImageData.data, w, h);
  if (!isAnatomySane(anatomy)) return null;

  const sData = srcImageData.data;
  const outImg = mainCtx.createImageData(w, h);
  const outData = outImg.data;
  outData.set(sData);

  const kitCanvas = document.createElement('canvas');
  kitCanvas.width = w;
  kitCanvas.height = h;
  const kCtx = kitCanvas.getContext('2d', { willReadFrequently: true });
  if (!kCtx) return null;

  const jGrad = kCtx.createLinearGradient(0, 0, w, 0);
  jGrad.addColorStop(0, '#cbd5e1');
  jGrad.addColorStop(0.25, '#f1f5f9');
  jGrad.addColorStop(0.5, '#f8fafc');
  jGrad.addColorStop(0.75, '#f1f5f9');
  jGrad.addColorStop(1, '#cbd5e1');
  kCtx.fillStyle = jGrad;
  kCtx.fillRect(0, Math.max(0, anatomy.shoulderY - 12), w, h);

  const vTip = clamp(
    Math.round(anatomy.shoulderY + anatomy.neckW * 0.42),
    anatomy.collarBottomY + 4,
    anatomy.bottomY - 4
  );
  kCtx.fillStyle = '#334155';
  kCtx.beginPath();
  kCtx.moveTo(anatomy.neckLeftX - 4, anatomy.shoulderY - 4);
  kCtx.quadraticCurveTo(anatomy.neckLeftX + anatomy.neckW * 0.16, vTip - 3, anatomy.neckCenterX, vTip);
  kCtx.quadraticCurveTo(anatomy.neckRightX - anatomy.neckW * 0.16, vTip - 3, anatomy.neckRightX + 4, anatomy.shoulderY - 4);
  kCtx.lineTo(anatomy.neckRightX + 4, Math.max(0, anatomy.collarBottomY - 6));
  kCtx.lineTo(anatomy.neckLeftX - 4, Math.max(0, anatomy.collarBottomY - 6));
  kCtx.closePath();
  kCtx.fill();

  kCtx.strokeStyle = '#475569';
  kCtx.lineWidth = clamp(w * 0.022, 3.5, 6.5);
  kCtx.beginPath();
  kCtx.moveTo(anatomy.neckLeftX - 4, anatomy.shoulderY - 2);
  kCtx.quadraticCurveTo(anatomy.neckLeftX + anatomy.neckW * 0.16, vTip - 2, anatomy.neckCenterX, vTip + 1);
  kCtx.quadraticCurveTo(anatomy.neckRightX - anatomy.neckW * 0.16, vTip - 2, anatomy.neckRightX + 4, anatomy.shoulderY - 2);
  kCtx.stroke();

  kCtx.strokeStyle = 'rgba(71,85,105,0.45)';
  kCtx.lineWidth = 1.4;
  kCtx.beginPath();
  kCtx.moveTo(anatomy.neckCenterX, vTip + 2);
  kCtx.lineTo(anatomy.neckCenterX, h);
  kCtx.stroke();

  const visibleH = Math.max(16, anatomy.bottomY - anatomy.shoulderY);
  const wmFont = clamp(w * 0.105, 13, 28);
  kCtx.font = `900 ${Math.round(wmFont)}px "Arial Black", "Pretendard", sans-serif`;
  kCtx.textAlign = 'center';
  kCtx.textBaseline = 'middle';
  kCtx.fillStyle = '#334155';
  if (visibleH >= anatomy.figH * 0.30 && anatomy.bottomY - vTip >= anatomy.figH * 0.15) {
    kCtx.fillText('KBO FA', anatomy.neckCenterX, vTip + (anatomy.bottomY - vTip) * 0.52);
  }

  const capGrad = kCtx.createRadialGradient(
    anatomy.capCx - anatomy.capW * 0.12,
    anatomy.topY + anatomy.capH * 0.35,
    4,
    anatomy.capCx,
    anatomy.topY + anatomy.capH * 0.55,
    anatomy.capW * 0.65
  );
  capGrad.addColorStop(0, '#475569');
  capGrad.addColorStop(0.55, '#334155');
  capGrad.addColorStop(1, '#1e293b');
  kCtx.fillStyle = capGrad;
  kCtx.fillRect(0, Math.max(0, anatomy.topY - 4), w, anatomy.brimCenterY + anatomy.brimArchDrop * 1.5 + 24);

  const capFont = clamp(anatomy.capH * 0.32, 11, 28);
  kCtx.font = `900 ${Math.round(capFont)}px "Arial Black", "Pretendard", sans-serif`;
  kCtx.fillStyle = '#f1f5f9';
  kCtx.strokeStyle = '#0f172a';
  kCtx.lineWidth = 2;
  kCtx.strokeText('KBO', anatomy.capCx, anatomy.topY + anatomy.capH * 0.47);
  kCtx.fillText('KBO', anatomy.capCx, anatomy.topY + anatomy.capH * 0.47);

  const kData = kCtx.getImageData(0, 0, w, h).data;
  const neckHalf = anatomy.neckW * 0.54;
  const capR = Math.max(18, anatomy.capW * 0.5);

  for (let y = 0; y < h; y++) {
    const rowOff = y * w;
    for (let x = 0; x < w; x++) {
      const idx = (rowOff + x) * 4;
      const srcA = sData[idx + 3];
      if (srcA < 4) continue;

      const dxNorm = Math.abs(x - anatomy.neckCenterX) / Math.max(12, neckHalf);
      const jBound =
        dxNorm < 1.0
          ? anatomy.hasMockNeck
            ? anatomy.collarBottomY - 2 + 2 * Math.cos(dxNorm * Math.PI * 0.5)
            : anatomy.shoulderY + (anatomy.collarBottomY - anatomy.shoulderY) * Math.cos(dxNorm * Math.PI * 0.5)
          : anatomy.shoulderY - 4;
      let jMask = clamp((y - jBound) / 2.6, 0, 1);
      if (jMask > 0 && dxNorm < 0.95 && y <= anatomy.collarBottomY + 4 && anatomy.skinMask[rowOff + x]) {
        jMask *= 0.04;
      }

      const brimY = getBrimArchY(x, anatomy);
      let cMask = clamp((brimY - y) / 2.2, 0, 1);
      if (
        cMask < 1 &&
        y > brimY &&
        y <= brimY + 16 &&
        Math.abs(x - anatomy.capCx) > capR * 0.36 &&
        !anatomy.skinMask[rowOff + x]
      ) {
        const r = sData[idx], g = sData[idx + 1], b = sData[idx + 2];
        if (Math.max(r, g, b) - Math.min(r, g, b) >= 38) {
          cMask = clamp(1 - (y - brimY - 10) / 6, cMask, 1);
        }
      }
      if (cMask > 0 && y >= brimY - 4.5 && anatomy.skinMask[rowOff + x]) {
        cMask = 0;
      }

      const mask = Math.max(jMask, cMask);
      if (mask > 0.001) {
        const inv = 1 - mask;
        outData[idx] = Math.round(outData[idx] * inv + kData[idx] * mask);
        outData[idx + 1] = Math.round(outData[idx + 1] * inv + kData[idx + 1] * mask);
        outData[idx + 2] = Math.round(outData[idx + 2] * inv + kData[idx + 2] * mask);
      }
    }
  }

  mainCtx.putImageData(outImg, 0, 0);
  try {
    const webp = mainCanvas.toDataURL('image/webp', 0.92);
    if (webp.startsWith('data:image/webp')) return webp;
  } catch {
    // fallback
  }
  try {
    return mainCanvas.toDataURL('image/png');
  } catch {
    return null;
  }
}

/**
 * 이적한 실존 선수 프로필 사진에 실제 KBO 구단 공식 유니폼·모자를 실시간 합성합니다.
 * - KBO 10개 구단: 실제 촬영된 구단 공식 프로필 사진의 모자·유니폼·칼라를 선수의 실제 얼굴·목에 정밀 합성
 * - 상무: 합성 제외 (원본 실사 프로필 유지)
 * - FA: 중립 KBO FA 유니폼 적용
 */
export async function composeTransferredPlayerPortrait(
  sourceUrl: string,
  targetUniformKey: PortraitUniformKey,
  _uniformNumber?: number
): Promise<string> {
  if (typeof document === 'undefined') {
    return sourceUrl;
  }
  if (targetUniformKey === '상무' || targetUniformKey === 'RETIRED') {
    return sourceUrl;
  }

  const srcImg = await loadImageElement(sourceUrl);
  if (!srcImg || !srcImg.naturalWidth || !srcImg.naturalHeight) {
    return sourceUrl;
  }

  if (isKboClubTeamId(targetUniformKey)) {
    const realKitResult = await composeWithRealClubDonor(srcImg, targetUniformKey);
    if (realKitResult) {
      return realKitResult;
    }
  }

  if (targetUniformKey === 'FA') {
    const faResult = composeNeutralFaKit(srcImg);
    if (faResult) {
      return faResult;
    }
  }

  return sourceUrl;
}

export function getClubUniformBadgeLabel(targetUniformKey: PortraitUniformKey): string {
  if (targetUniformKey === '상무') return '실제 프로필';
  if (targetUniformKey === 'FA') return 'FA 프로필';
  if (targetUniformKey === 'RETIRED') return '은퇴 프로필';
  return `${CLUB_UNIFORM_PALETTES[targetUniformKey]?.key ?? targetUniformKey} 유니폼`;
}
