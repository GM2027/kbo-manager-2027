import { ExpansionRegionId, ParentCompanyTier, TeamId } from '../types/kbo';

export interface ExpansionRegionProfile {
  id: ExpansionRegionId;
  name: string;
  province: string;
  coords: [number, number]; // [lat, lng]
  marketSizeScore: number; // 1..100
  potentialFandomScore: number; // 1..100
  baseAvgAttendance: number; // 초기 예상 평균 관중 수
  ticketRevenueMult: number; // 관중 수입 배율
  localSponsorScore: number; // 지역 기업 후원력 (1..100)
  municipalSupportScore: number; // 지자체 지원 의지 (1..100)
  baseballInfraScore: number; // 기존 야구 인프라 (1..100)
  playerFaAppealScore: number; // 선수 영입 선호도 (1..100)
  travelBurdenScore: number; // 원정 이동 부담 (높을수록 이동 부담 큼, 1..100)
  regionalRivals: TeamId[];
  defaultStadiumName: string;
  defaultStadiumCapacity: number;
  summary: string;
}

export const EXPANSION_REGION_PROFILES: Record<ExpansionRegionId, ExpansionRegionProfile> = {
  성남: {
    id: '성남',
    name: '성남시',
    province: '경기도',
    coords: [37.4201, 127.1265],
    marketSizeScore: 92,
    potentialFandomScore: 86,
    baseAvgAttendance: 13800,
    ticketRevenueMult: 1.15,
    localSponsorScore: 95,
    municipalSupportScore: 84,
    baseballInfraScore: 82,
    playerFaAppealScore: 94,
    travelBurdenScore: 18,
    regionalRivals: ['LG', '두산', 'KT'],
    defaultStadiumName: '성남 탄천 야구장',
    defaultStadiumCapacity: 21500,
    summary: '판교 테크노밸리 기반 IT 기업 스폰서십과 수도권 최상급 접근성 · 선수 선호도 최상',
  },
  용인: {
    id: '용인',
    name: '용인시',
    province: '경기도',
    coords: [37.2411, 127.1776],
    marketSizeScore: 89,
    potentialFandomScore: 84,
    baseAvgAttendance: 13200,
    ticketRevenueMult: 1.11,
    localSponsorScore: 90,
    municipalSupportScore: 82,
    baseballInfraScore: 76,
    playerFaAppealScore: 90,
    travelBurdenScore: 22,
    regionalRivals: ['KT', 'LG', 'SSG'],
    defaultStadiumName: '용인 미르 볼파크',
    defaultStadiumCapacity: 20500,
    summary: '반도체 클러스터와 110만 특례시 배후 수요, 수원 KT와의 경기 남부 더비 형성',
  },
  고양: {
    id: '고양',
    name: '고양시',
    province: '경기도',
    coords: [37.6584, 126.832],
    marketSizeScore: 88,
    potentialFandomScore: 83,
    baseAvgAttendance: 12900,
    ticketRevenueMult: 1.09,
    localSponsorScore: 84,
    municipalSupportScore: 85,
    baseballInfraScore: 84,
    playerFaAppealScore: 91,
    travelBurdenScore: 21,
    regionalRivals: ['키움', 'LG', 'SSG'],
    defaultStadiumName: '고양 일산 야구장',
    defaultStadiumCapacity: 20000,
    summary: '수도권 서북부 108만 특례시 및 기존 고양 야구 인프라 보유 · 서울권 원정 이동 최소화',
  },
  울산: {
    id: '울산',
    name: '울산광역시',
    province: '영남권',
    coords: [35.5384, 129.3114],
    marketSizeScore: 86,
    potentialFandomScore: 88,
    baseAvgAttendance: 13500,
    ticketRevenueMult: 1.08,
    localSponsorScore: 93,
    municipalSupportScore: 90,
    baseballInfraScore: 86,
    playerFaAppealScore: 78,
    travelBurdenScore: 54,
    regionalRivals: ['롯데', 'NC', '삼성'],
    defaultStadiumName: '울산 문수 야구장',
    defaultStadiumCapacity: 20000,
    summary: '문수야구장 인프라와 강력한 제조·중공업 기업 후원 · 부산 롯데·창원 NC와 부울경 삼각 라이벌',
  },
  천안: {
    id: '천안',
    name: '천안시',
    province: '충남권',
    coords: [36.8151, 127.1139],
    marketSizeScore: 80,
    potentialFandomScore: 82,
    baseAvgAttendance: 11800,
    ticketRevenueMult: 1.02,
    localSponsorScore: 82,
    municipalSupportScore: 84,
    baseballInfraScore: 78,
    playerFaAppealScore: 84,
    travelBurdenScore: 26,
    regionalRivals: ['한화', 'KT'],
    defaultStadiumName: '천안 종합 야구장',
    defaultStadiumCapacity: 18500,
    summary: '수도권과 충청권을 잇는 KTX 교통 요지 · 천안북일고 등 탄탄한 아마추어 야구 전통',
  },
  청주: {
    id: '청주',
    name: '청주시',
    province: '충북권',
    coords: [36.6424, 127.489],
    marketSizeScore: 78,
    potentialFandomScore: 84,
    baseAvgAttendance: 11600,
    ticketRevenueMult: 1.0,
    localSponsorScore: 78,
    municipalSupportScore: 86,
    baseballInfraScore: 81,
    playerFaAppealScore: 79,
    travelBurdenScore: 28,
    regionalRivals: ['한화', '삼성'],
    defaultStadiumName: '청주 새 야구장',
    defaultStadiumCapacity: 18000,
    summary: '충북 도청 소재지 85만 시장 · 뜨거운 야구 열기와 전국 최상급 중부권 이동 효율',
  },
  전주: {
    id: '전주',
    name: '전주시',
    province: '전북권',
    coords: [35.8242, 127.148],
    marketSizeScore: 76,
    potentialFandomScore: 87,
    baseAvgAttendance: 11900,
    ticketRevenueMult: 0.99,
    localSponsorScore: 74,
    municipalSupportScore: 89,
    baseballInfraScore: 78,
    playerFaAppealScore: 76,
    travelBurdenScore: 44,
    regionalRivals: ['KIA', '한화'],
    defaultStadiumName: '전주 월드컵 볼파크',
    defaultStadiumCapacity: 18500,
    summary: '전북 야구 부활의 중심지 · 지자체 적극 지원 및 광주 KIA와의 호남 더비 흥행 기대',
  },
  군산: {
    id: '군산',
    name: '군산시',
    province: '전북권',
    coords: [35.9677, 126.7366],
    marketSizeScore: 66,
    potentialFandomScore: 85,
    baseAvgAttendance: 10200,
    ticketRevenueMult: 0.94,
    localSponsorScore: 68,
    municipalSupportScore: 91,
    baseballInfraScore: 84,
    playerFaAppealScore: 71,
    travelBurdenScore: 48,
    regionalRivals: ['KIA', '한화'],
    defaultStadiumName: '군산 월명 야구장',
    defaultStadiumCapacity: 16500,
    summary: '역전의 명수 군산상일고의 성지 · 열정적인 전통 야구 팬덤과 지자체 파격적 행정 지원',
  },
  춘천: {
    id: '춘천',
    name: '춘천시',
    province: '강원권',
    coords: [37.8813, 127.7298],
    marketSizeScore: 68,
    potentialFandomScore: 79,
    baseAvgAttendance: 10100,
    ticketRevenueMult: 0.96,
    localSponsorScore: 70,
    municipalSupportScore: 88,
    baseballInfraScore: 72,
    playerFaAppealScore: 78,
    travelBurdenScore: 39,
    regionalRivals: ['두산', 'LG'],
    defaultStadiumName: '춘천 의암 볼파크',
    defaultStadiumCapacity: 16500,
    summary: '강원도청 소재지 · ITX-청춘 수도권 연계 관광 팬 유입과 강원 최초 프로구단 상징성',
  },
  원주: {
    id: '원주',
    name: '원주시',
    province: '강원권',
    coords: [37.3422, 127.9202],
    marketSizeScore: 72,
    potentialFandomScore: 80,
    baseAvgAttendance: 10600,
    ticketRevenueMult: 0.97,
    localSponsorScore: 75,
    municipalSupportScore: 87,
    baseballInfraScore: 74,
    playerFaAppealScore: 76,
    travelBurdenScore: 37,
    regionalRivals: ['두산', '한화'],
    defaultStadiumName: '원주 치악 야구장',
    defaultStadiumCapacity: 17000,
    summary: '강원 최대 인구 성장 도시 · 혁신도시 공공기관 후원 및 중부내륙 사통팔달 교통망',
  },
  강릉: {
    id: '강릉',
    name: '강릉시',
    province: '강원 영동권',
    coords: [37.7519, 128.8761],
    marketSizeScore: 65,
    potentialFandomScore: 83,
    baseAvgAttendance: 10300,
    ticketRevenueMult: 0.96,
    localSponsorScore: 69,
    municipalSupportScore: 90,
    baseballInfraScore: 77,
    playerFaAppealScore: 74,
    travelBurdenScore: 56,
    regionalRivals: ['두산', '삼성'],
    defaultStadiumName: '강릉 동해안 볼파크',
    defaultStadiumCapacity: 16500,
    summary: '강릉고 전국 제패의 야구 열기 + 여름철 동해안 휴가철 원정·관광 관중 폭발력',
  },
  제주: {
    id: '제주',
    name: '제주특별자치도',
    province: '제주권',
    coords: [33.4996, 126.5312],
    marketSizeScore: 74,
    potentialFandomScore: 86,
    baseAvgAttendance: 11400,
    ticketRevenueMult: 1.04,
    localSponsorScore: 77,
    municipalSupportScore: 92,
    baseballInfraScore: 75,
    playerFaAppealScore: 82,
    travelBurdenScore: 78,
    regionalRivals: ['롯데', 'KIA', 'NC'],
    defaultStadiumName: '제주 오라 야구장',
    defaultStadiumCapacity: 18000,
    summary: '연간 1,300만 관광객 시너지·지자체 전폭 지원·따뜻한 기후, 단 항공 원정 이동 부담 높음',
  },
  기타: {
    id: '기타',
    name: '사용자 지정 연고지',
    province: '전국',
    coords: [36.5, 127.5],
    marketSizeScore: 75,
    potentialFandomScore: 80,
    baseAvgAttendance: 11000,
    ticketRevenueMult: 1.0,
    localSponsorScore: 76,
    municipalSupportScore: 85,
    baseballInfraScore: 75,
    playerFaAppealScore: 78,
    travelBurdenScore: 40,
    regionalRivals: ['한화', 'LG'],
    defaultStadiumName: '신생 구단 홈 볼파크',
    defaultStadiumCapacity: 18000,
    summary: '원하는 도시명을 직접 입력해 대한민국 어디든 나만의 제11구단 연고지로 창단할 수 있습니다.',
  },
};

export const EXPANSION_REGION_LIST: ExpansionRegionProfile[] = [
  EXPANSION_REGION_PROFILES['춘천'],
  EXPANSION_REGION_PROFILES['원주'],
  EXPANSION_REGION_PROFILES['강릉'],
  EXPANSION_REGION_PROFILES['청주'],
  EXPANSION_REGION_PROFILES['천안'],
  EXPANSION_REGION_PROFILES['전주'],
  EXPANSION_REGION_PROFILES['군산'],
  EXPANSION_REGION_PROFILES['울산'],
  EXPANSION_REGION_PROFILES['성남'],
  EXPANSION_REGION_PROFILES['용인'],
  EXPANSION_REGION_PROFILES['고양'],
  EXPANSION_REGION_PROFILES['제주'],
  EXPANSION_REGION_PROFILES['기타'],
];

/** 모기업 규모별 기본 연간 운영비 (억 원) */
export const PARENT_COMPANY_TIER_OPERATING_BUDGET: Record<
  ParentCompanyTier,
  {
    baseBudgetBillion: number;
    financeStabilityScore: number;
    label: string;
    description: string;
  }
> = {
  대기업: {
    baseBudgetBillion: 180,
    financeStabilityScore: 96,
    label: '대기업 (연 180억 원)',
    description: '최상급 재정 안정성과 강력한 구단 투자 여력 (특별 지원 포함 상한 180억)',
  },
  중견기업: {
    baseBudgetBillion: 150,
    financeStabilityScore: 86,
    label: '중견기업 (연 150억 원)',
    description: '균형 잡힌 연간 운영비 + 2027 최대 30억·2028 최대 15억 특별 지원 혜택 극대화',
  },
  중소기업: {
    baseBudgetBillion: 130,
    financeStabilityScore: 76,
    label: '중소기업 (연 130억 원)',
    description: '알뜰한 프런트 운영과 육성 중심 경영 + 창단 2년간 KBO 특별 지원금 수령',
  },
  시민구단: {
    baseBudgetBillion: 110,
    financeStabilityScore: 72,
    label: '시민구단 (연 110억 원)',
    description: '지자체·지역사회 컨소시엄 운영 · 높은 팬덤 충성도와 효율적 샐러리캡 운용',
  },
};

/** 창단 자금 500억 원 고정 구성 (연간 운영비와 완전 분리) */
export const EXPANSION_FOUNDING_FUND_BREAKDOWN = {
  totalFoundingFundBillion: 500,
  kboJoinFeeBillion: 30,
  baseballDevelopmentFundBillion: 100,
  securityDepositBillion: 100,
  specialDraftCompBudgetBillion: 100,
  initialRosterFundBillion: 100,
  facilityPrepFundBillion: 70,
} as const;

/** 신생 구단 시즌별 특별 지원금 상한 (연간 운영비 총합 최대 180억 제한) */
export function computeExpansionSpecialSupportForSeason(
  season: number,
  baseAnnualBudgetBillion: number
): { supportBillion: number; effectiveBudgetBillion: number } {
  const maxSupport = season === 2027 ? 30 : season === 2028 ? 15 : 0;
  const cappedEffective = Math.min(180, baseAnnualBudgetBillion + maxSupport);
  const actualSupport = Math.max(0, Number((cappedEffective - baseAnnualBudgetBillion).toFixed(2)));
  return {
    supportBillion: actualSupport,
    effectiveBudgetBillion: Number(cappedEffective.toFixed(2)),
  };
}
