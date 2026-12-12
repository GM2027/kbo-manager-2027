import { Player } from '../types/kbo';

export interface VerifiedPitcherVelocity {
  name: string;
  /** 보도로 확인된 시즌 평균 구속 (km/h, 주 패스트볼 기준) */
  avg: number;
  /** 수치가 나온 시즌 */
  season: 2025 | 2026;
  /** 보정 전 게임에 들어 있던 기본 평균 구속 (기존 세이브에는 차이만 반영해 성장분을 보존) */
  prevAvg: number;
}

/**
 * 언론 보도(스탯티즈·KBO PTS 인용 포함)에서 시즌 평균 구속이 확인된 투수만 등록합니다.
 * 확인되지 않은 투수의 수치는 추정으로 채우지 않습니다. (조사일 2026-12-12)
 */
export const VERIFIED_PITCHER_VELOCITY: Record<string, VerifiedPitcherVelocity> = {
  // KIA
  'KBO-PL-662711': { name: '전상현', avg: 142.4, season: 2026, prevAvg: 147.8 },
  'KBO-PL-292879': { name: '조상우', avg: 145.5, season: 2025, prevAvg: 149.2 },
  'KBO-PL-523422': { name: '김범수', avg: 147.2, season: 2025, prevAvg: 148.0 },
  'KBO-PL-878706': { name: '정해영', avg: 146.5, season: 2025, prevAvg: 147.8 },
  'KBO-PL-120263': { name: '성영탁', avg: 144.9, season: 2026, prevAvg: 147.4 },
  'KBO-PL-375346': { name: '곽도규', avg: 144.9, season: 2025, prevAvg: 148.6 },
  'KBO-PL-251312': { name: '황동하', avg: 142.9, season: 2026, prevAvg: 141.7 },
  // LG
  'KBO-PL-422006': { name: '임찬규', avg: 140.6, season: 2026, prevAvg: 142.5 },
  // 한화
  'KBO-PL-137717': { name: '정우주', avg: 151.1, season: 2025, prevAvg: 152.5 },
  // SSG
  'KBO-PL-518109': { name: '전영준', avg: 147.3, season: 2026, prevAvg: 147.7 },
  // 삼성
  'KBO-PL-491252': { name: '원태인', avg: 146.7, season: 2026, prevAvg: 146.2 },
  'KBO-PL-903938': { name: '김재윤', avg: 144.6, season: 2026, prevAvg: 146.8 },
  'KBO-PL-102584': { name: '최원태', avg: 146.9, season: 2026, prevAvg: 146.6 },
  // NC
  'KBO-PL-434763': { name: '구창모', avg: 141.0, season: 2026, prevAvg: 145.8 },
  // KT
  'KBO-PL-496534': { name: '고영표', avg: 135.5, season: 2026, prevAvg: 136.2 },
  'KBO-PL-116199': { name: '박영현', avg: 148.5, season: 2026, prevAvg: 149.2 },
  'KBO-PL-820976': { name: '스기모토', avg: 148.9, season: 2026, prevAvg: 148.0 },
  'KBO-PL-160064': { name: '한승혁', avg: 148.9, season: 2026, prevAvg: 147.7 },
  // 롯데
  'KBO-PL-451113': { name: '로드리게스', avg: 152.0, season: 2026, prevAvg: 151.0 },
  'KBO-PL-475626': { name: '최준용', avg: 150.3, season: 2025, prevAvg: 149.6 },
  'KBO-PL-149209': { name: '김원중', avg: 146.5, season: 2025, prevAvg: 147.2 },
  // 키움
  'KBO-PL-151390': { name: '유토', avg: 148.8, season: 2026, prevAvg: 148.2 },
  'KBO-PL-298932': { name: '전준표', avg: 151.2, season: 2026, prevAvg: 141.6 },
  'KBO-PL-723123': { name: '정현우', avg: 143.7, season: 2026, prevAvg: 147.2 },
  // 두산
  'KBO-PL-628136': { name: '곽빈', avg: 153.6, season: 2026, prevAvg: 152.2 },
  'KBO-PL-901495': { name: '최민석', avg: 143.7, season: 2026, prevAvg: 149.6 },
};

const round1 = (v: number) => Number(v.toFixed(1));

/**
 * 확인된 실제 구속을 선수당 1회만 반영합니다.
 * - 기존 세이브: (실제 - 예전 기본값) 차이만 더해 훈련·노쇠화로 바뀐 구속을 보존
 * - 에디터로 수정한 선수: 구속이 예전 기본값 그대로일 때만 반영
 */
export function applyVerifiedPitcherVelocityInPlace(p: Player, userEdited: boolean): void {
  if (p.verifiedVelocityApplied || p.role !== '투수' || p.originType === 'virtual') return;
  const entry = VERIFIED_PITCHER_VELOCITY[p.permanentId ?? p.id] ?? VERIFIED_PITCHER_VELOCITY[p.id];
  if (!entry || entry.name !== p.name) return;
  const pit = p.ootpRatings?.pitching;
  const current = pit?.avgVelocityKmh ?? p.pitchRepertoire?.avgVelocityKmh;
  if (current === undefined) return;
  p.verifiedVelocityApplied = true;
  if (Math.abs(current - entry.avg) < 0.05) return;
  if ((userEdited || p.ootpRatings?.userEdited) && Math.abs(current - entry.prevAvg) >= 0.05) return;

  const delta = entry.avg - entry.prevAvg;
  const currentMax = pit?.maxVelocityKmh ?? p.pitchRepertoire?.maxVelocityKmh ?? current + 5;
  const avg = round1(current + delta);
  const max = round1(Math.max(avg + 2.8, currentMax + delta));
  if (pit) {
    pit.avgVelocityKmh = avg;
    pit.maxVelocityKmh = max;
  }
  if (p.pitchRepertoire) {
    p.pitchRepertoire.avgVelocityKmh = avg;
    p.pitchRepertoire.maxVelocityKmh = max;
  }
}
