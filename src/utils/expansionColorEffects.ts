import type React from 'react';

export type ExpansionColorEffectFamily =
  | 'crimson'
  | 'flame'
  | 'gold'
  | 'emerald'
  | 'cobalt'
  | 'violet'
  | 'magenta'
  | 'obsidian';

export interface ExpansionColorEffectSpec {
  family: ExpansionColorEffectFamily;
  effectClass: string;
  effectLabel: string;
  effectSubtitle: string;
  badgeText: string;
  primaryHex: string;
  secondaryHex: string;
  accentHex: string;
  primaryRgb: string;
  secondaryRgb: string;
  accentRgb: string;
  ringColor: string;
  accentGlow: string;
  backdrop: string;
  cssVars: React.CSSProperties;
}

export interface ExpansionColorPreset {
  id: ExpansionColorEffectFamily;
  name: string;
  effectName: string;
  primary: string;
  secondary: string;
  accent: string;
}

export const EXPANSION_COLOR_PRESETS: ExpansionColorPreset[] = [
  {
    id: 'crimson',
    name: '크림슨 레드',
    effectName: '크림슨 슬래시 충격파',
    primary: '#DC2626',
    secondary: '#180B10',
    accent: '#FDE047',
  },
  {
    id: 'flame',
    name: '선셋 오렌지',
    effectName: '솔라 플레어 펄스',
    primary: '#F97316',
    secondary: '#1C1008',
    accent: '#FBBF24',
  },
  {
    id: 'gold',
    name: '로열 골드',
    effectName: '로열 골드 스타버스트',
    primary: '#EAB308',
    secondary: '#171308',
    accent: '#FEF08A',
  },
  {
    id: 'emerald',
    name: '에메랄드 그린',
    effectName: '에메랄드 오로라 리플',
    primary: '#10B981',
    secondary: '#061B16',
    accent: '#6EE7B7',
  },
  {
    id: 'cobalt',
    name: '코발트 블루',
    effectName: '코발트 소닉 스타버스트',
    primary: '#0EA5E9',
    secondary: '#0A162B',
    accent: '#38BDF8',
  },
  {
    id: 'violet',
    name: '로열 퍼플',
    effectName: '미스틱 볼텍스 마법진',
    primary: '#7C3AED',
    secondary: '#140C24',
    accent: '#C4B5FD',
  },
  {
    id: 'magenta',
    name: '네온 마젠타',
    effectName: '네온 트윈 오빗',
    primary: '#DB2777',
    secondary: '#1B0A16',
    accent: '#F9A8D4',
  },
  {
    id: 'obsidian',
    name: '옵시디언 실버',
    effectName: '옵시디언 크롬 플래시',
    primary: '#1E293B',
    secondary: '#090D16',
    accent: '#E2E8F0',
  },
];

function sanitizeHex(hex: string | undefined, fallback: string): string {
  if (!hex) return fallback;
  const trimmed = hex.trim();
  if (/^#[0-9a-fA-F]{6}$/.test(trimmed)) return trimmed;
  if (/^#[0-9a-fA-F]{3}$/.test(trimmed)) {
    const [, r, g, b] = trimmed;
    return `#${r}${r}${g}${g}${b}${b}`;
  }
  return fallback;
}

function hexToRgbTuple(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return [
    Number.isFinite(r) ? r : 14,
    Number.isFinite(g) ? g : 165,
    Number.isFinite(b) ? b : 233,
  ];
}

function rgbToHsl(r: number, g: number, b: number): [number, number, number] {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const l = (max + min) / 2;
  if (max === min) return [0, 0, l * 100];
  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h = 0;
  switch (max) {
    case rn:
      h = (gn - bn) / d + (gn < bn ? 6 : 0);
      break;
    case gn:
      h = (bn - rn) / d + 2;
      break;
    default:
      h = (rn - gn) / d + 4;
      break;
  }
  return [Math.round(h * 60), Math.round(s * 100), Math.round(l * 100)];
}

function classifyColorFamily(primaryHex: string): ExpansionColorEffectFamily {
  const [r, g, b] = hexToRgbTuple(primaryHex);
  const [h, s, l] = rgbToHsl(r, g, b);

  // 저채도(블랙/차콜/실버/화이트) 계열은 옵시디언 크롬 효과 적용
  if (s < 18 || l < 13 || l > 89) return 'obsidian';

  if (h >= 345 || h < 15) return 'crimson';
  if (h >= 15 && h < 43) return 'flame';
  if (h >= 43 && h < 75) return 'gold';
  if (h >= 75 && h < 175) return 'emerald';
  if (h >= 175 && h < 249) return 'cobalt';
  if (h >= 249 && h < 295) return 'violet';
  return 'magenta';
}

const FAMILY_META: Record<
  ExpansionColorEffectFamily,
  { label: string; subtitle: string; badge: string }
> = {
  crimson: {
    label: '크림슨 슬래시 충격파',
    subtitle: '고속 이중 충격파와 강렬한 대각선 레드 슬래시 빔이 터지는 격정 연출',
    badge: 'CRIMSON SLASH',
  },
  flame: {
    label: '솔라 플레어 펄스',
    subtitle: '이글거리는 불꽃 펄스 오라와 회전 포인트 링이 솟아오르는 열정 연출',
    badge: 'SOLAR FLARE',
  },
  gold: {
    label: '로열 골드 스타버스트',
    subtitle: '12줄기 황금 왕관 광선과 찬란한 크라운 스윕이 퍼지는 챔피언 연출',
    badge: 'ROYAL CROWN',
  },
  emerald: {
    label: '에메랄드 오로라 리플',
    subtitle: '겹겹이 확산되는 이중 파동 리플과 오로라 광채가 감싸는 청량 연출',
    badge: 'AURORA RIPPLE',
  },
  cobalt: {
    label: '코발트 소닉 스타버스트',
    subtitle: '시원한 방사형 광선 스타버스트와 고속 궤도 링이 교차하는 스피드 연출',
    badge: 'SONIC BURST',
  },
  violet: {
    label: '미스틱 볼텍스 마법진',
    subtitle: '점선·파선 이중 역회전 볼텍스 링과 프리즘 오라가 회전하는 신비 연출',
    badge: 'MYSTIC VORTEX',
  },
  magenta: {
    label: '네온 트윈 오빗',
    subtitle: '화려한 네온 궤도와 대각선 스포트라이트 스윕이 교차하는 스타 연출',
    badge: 'NEON ORBIT',
  },
  obsidian: {
    label: '옵시디언 크롬 플래시',
    subtitle: '8방 메탈릭 크롬 광선과 정밀 실버 링·포인트 충격파의 시크 연출',
    badge: 'OBSIDIAN CHROME',
  },
};

/**
 * 제11구단(나만의 구단) 창단 시 선택한 팀 컬러(메인·서브·보조)에 따라
 * 색상 계열별 고유 창단 이펙트 클래스, 라벨, 배경 그라데이션, CSS 변수를 산출합니다.
 */
export function resolveExpansionColorEffect(
  primaryColor?: string,
  secondaryColor?: string,
  accentColor?: string
): ExpansionColorEffectSpec {
  const primaryHex = sanitizeHex(primaryColor, '#0EA5E9');
  const secondaryHex = sanitizeHex(secondaryColor, '#0F172A');
  const accentHex = sanitizeHex(accentColor, '#F59E0B');

  const family = classifyColorFamily(primaryHex);
  const meta = FAMILY_META[family];

  const [pr, pg, pb] = hexToRgbTuple(primaryHex);
  const [sr, sg, sb] = hexToRgbTuple(secondaryHex);
  const [ar, ag, ab] = hexToRgbTuple(accentHex);

  const primaryRgb = `${pr}, ${pg}, ${pb}`;
  const secondaryRgb = `${sr}, ${sg}, ${sb}`;
  const accentRgb = `${ar}, ${ag}, ${ab}`;

  // 옵시디언(어두운 메인)일 경우 링과 글로우가 묻히지 않도록 보조(포인트) 컬러와 실버를 전면 강조
  const ringColor = family === 'obsidian' ? accentHex : primaryHex;
  const glowRgb = family === 'obsidian' ? accentRgb : primaryRgb;

  const backdrop =
    family === 'obsidian'
      ? `radial-gradient(circle at 50% 46%, rgba(${accentRgb}, 0.32) 0%, rgba(${primaryRgb}, 0.52) 42%, rgba(7, 10, 18, 0.97) 72%, #03050a 100%)`
      : `radial-gradient(circle at 50% 48%, rgba(${primaryRgb}, 0.44) 0%, rgba(${accentRgb}, 0.14) 36%, rgba(${secondaryRgb}, 0.94) 64%, #03060e 100%)`;

  const cssVars: React.CSSProperties = {
    ['--exp-primary' as string]: primaryHex,
    ['--exp-secondary' as string]: secondaryHex,
    ['--exp-accent' as string]: accentHex,
    ['--exp-primary-rgb' as string]: primaryRgb,
    ['--exp-secondary-rgb' as string]: secondaryRgb,
    ['--exp-accent-rgb' as string]: accentRgb,
    ['--club-ring' as string]: ringColor,
    ['--club-glow' as string]: `rgba(${glowRgb}, 0.62)`,
    ['--club-primary' as string]: family === 'obsidian' ? accentHex : primaryHex,
  };

  return {
    family,
    effectClass: `club-intro-exp-${family}`,
    effectLabel: meta.label,
    effectSubtitle: meta.subtitle,
    badgeText: meta.badge,
    primaryHex,
    secondaryHex,
    accentHex,
    primaryRgb,
    secondaryRgb,
    accentRgb,
    ringColor,
    accentGlow: `rgba(${glowRgb}, 0.62)`,
    backdrop,
    cssVars,
  };
}
