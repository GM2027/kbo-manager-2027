import React from 'react';

export const CHAMPIONSHIP_BADGE_GOLD = '#D4AF37';
/** 배지 숫자 표시 색상 (다크 배경 기준 화이트 · 트로피 아이콘은 CHAMPIONSHIP_BADGE_GOLD) */
export const CHAMPIONSHIP_BADGE_COLOR = '#FFFFFF';

interface ChampionshipBadgeProps {
  /** 한국시리즈 통산 우승 횟수 (0 이하면 아무것도 표시하지 않음) */
  count: number | null | undefined;
  /** 아이콘 크기(px). 기본 16 */
  iconSize?: number;
  /** 숫자 글자 크기 클래스 (기본: 아이콘에 맞춘 13px) */
  textClassName?: string;
  className?: string;
  /**
   * 숫자 색상 톤 (트로피 아이콘은 항상 골드): 'auto'(기본) = 다크 테마 화이트 · 라이트 테마 진한 남색(가독성),
   * 'white' = 테마와 무관하게 항상 화이트 (시네마틱·팀 카드 등 항상 어두운 배경)
   */
  tone?: 'auto' | 'white';
}

/** 트로피 SVG (이모지 아님) */
export const ChampionshipTrophyIcon: React.FC<{ size?: number; color?: string }> = ({
  size = 16,
  color = CHAMPIONSHIP_BADGE_COLOR,
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    aria-hidden="true"
    focusable="false"
    style={{ flexShrink: 0, display: 'block' }}
  >
    <path
      d="M7 3h10v2h3a1 1 0 0 1 1 1v1.5A4.5 4.5 0 0 1 16.9 12 5.99 5.99 0 0 1 13 14.9V17h3a1 1 0 0 1 1 1v2H7v-2a1 1 0 0 1 1-1h3v-2.1A5.99 5.99 0 0 1 7.1 12 4.5 4.5 0 0 1 3 7.5V6a1 1 0 0 1 1-1h3V3Zm0 4H5v.5a2.5 2.5 0 0 0 2.06 2.46A6.04 6.04 0 0 1 7 9V7Zm10 0v2c0 .33-.02.66-.06.96A2.5 2.5 0 0 0 19 7.5V7h-2Z"
      fill={color}
    />
  </svg>
);

/**
 * 한국시리즈 통산 우승 배지 (기존 'V1, V2…' 표기 대체 공통 컴포넌트)
 * - 트로피 아이콘: 항상 골드(#D4AF37) / 숫자: 다크 테마 화이트 · 라이트 테마 진한 남색 · SVG 트로피 16px + 우승 횟수, 간격 4px, 배경·테두리·그림자 없음
 * - 우승 기록이 없으면(0) 렌더링하지 않음
 * - 마우스 오버 시 '한국시리즈 통산 N회 우승' 툴팁 (title)
 */
export const ChampionshipBadge: React.FC<ChampionshipBadgeProps> = ({
  count,
  iconSize = 16,
  textClassName = 'text-[13px]',
  className = '',
  tone = 'auto',
}) => {
  const n = Math.floor(Number(count ?? 0));
  if (!Number.isFinite(n) || n <= 0) return null;
  const label = `한국시리즈 통산 ${n}회 우승`;
  return (
    <span
      className={`inline-flex items-center align-middle leading-none font-black font-mono-stats ${tone === 'white' ? 'text-white' : 'text-slate-800 dark:text-white'} ${textClassName} ${className}`}
      style={{ gap: 4, background: 'none', border: 'none', boxShadow: 'none', textShadow: 'none' }}
      title={label}
      aria-label={label}
      role="img"
    >
      {/* 트로피 아이콘: 테마·톤과 무관하게 항상 골드(#D4AF37) */}
      <ChampionshipTrophyIcon size={iconSize} color={CHAMPIONSHIP_BADGE_GOLD} />
      <span aria-hidden="true">{n}</span>
    </span>
  );
};
