import React, { useEffect, useRef, useState } from 'react';

interface AnimatedNumberProps {
  value: number;
  decimals?: number;
  durationMs?: number;
  prefix?: string;
  suffix?: string;
  useLocale?: boolean;
  /** Render leading zero or omit for batting avg / win pct like .583 */
  omitLeadingZero?: boolean;
  className?: string;
}

/**
 * 전광판 스타일 숫자 카운트업(롤링) 컴포넌트
 * - 값이 바뀔 때 이전 값에서 새 값으로 부드럽게 보간
 * - prefers-reduced-motion 환경에서는 즉시 표시
 */
export const AnimatedNumber: React.FC<AnimatedNumberProps> = ({
  value,
  decimals = 0,
  durationMs = 420,
  prefix = '',
  suffix = '',
  useLocale = false,
  omitLeadingZero = false,
  className,
}) => {
  const safeTarget = Number.isFinite(value) ? value : 0;
  const [display, setDisplay] = useState<number>(safeTarget);
  const prevRef = useRef<number>(safeTarget);

  useEffect(() => {
    const startVal = prevRef.current;
    const endVal = safeTarget;
    if (Math.abs(endVal - startVal) < 0.0001) {
      setDisplay(endVal);
      prevRef.current = endVal;
      return;
    }

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || durationMs <= 0) {
      setDisplay(endVal);
      prevRef.current = endVal;
      return;
    }

    let rafId = 0;
    const startTime = performance.now();

    const step = (now: number) => {
      const t = Math.min(1, (now - startTime) / durationMs);
      // easeOutCubic
      const eased = 1 - Math.pow(1 - t, 3);
      const current = startVal + (endVal - startVal) * eased;
      setDisplay(current);
      if (t < 1) {
        rafId = requestAnimationFrame(step);
      } else {
        setDisplay(endVal);
        prevRef.current = endVal;
      }
    };

    rafId = requestAnimationFrame(step);
    return () => {
      cancelAnimationFrame(rafId);
      prevRef.current = endVal;
    };
  }, [safeTarget, durationMs]);

  let formatted: string;
  if (decimals > 0) {
    formatted = display.toFixed(decimals);
    if (omitLeadingZero && formatted.startsWith('0.')) {
      formatted = formatted.slice(1);
    }
  } else {
    const rounded = Math.round(display);
    formatted = useLocale ? rounded.toLocaleString() : String(rounded);
  }

  return (
    <span className={className}>
      {prefix}
      {formatted}
      {suffix}
    </span>
  );
};
