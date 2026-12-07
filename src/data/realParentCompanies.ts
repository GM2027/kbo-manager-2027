import { ParentCompanyTier } from '../types/kbo';

export interface RealParentCompanyPreset {
  id: string;
  name: string;
  englishName: string;
  tier: ParentCompanyTier;
  industry: string;
  suggestedCapitalBillion: number;
  brandColor: string;
  brandSecondary: string;
  brandAccent: string;
  /** 로고 텍스트·심볼 렌더링 스타일 */
  logoMark: string;
  logoTextColor?: string;
  logoBg?: string;
  logoStyle: 'wordmark' | 'monogram' | 'emblem' | 'ribbon';
  summary: string;
}

/**
 * 나만의 구단 창단용 실제 국내 대표 기업 · 컨소시엄 모기업 카탈로그 (24곳)
 * - 기존 KBO 10개 구단 모기업과 중복되지 않는 실존 기업 중심으로 구성
 */
export const REAL_PARENT_COMPANIES: readonly RealParentCompanyPreset[] = [
  // ===================== 대기업 (12곳) =====================
  {
    id: 'corp-hyundai-motor',
    name: '현대자동차',
    englishName: 'HYUNDAI MOTOR',
    tier: '대기업',
    industry: '자동차 · 글로벌 모빌리티',
    suggestedCapitalBillion: 200,
    brandColor: '#002C5F',
    brandSecondary: '#0A192F',
    brandAccent: '#60A5FA',
    logoMark: 'HYUNDAI',
    logoBg: '#002C5F',
    logoTextColor: '#FFFFFF',
    logoStyle: 'emblem',
    summary: '글로벌 완성차 톱티어 · 압도적 재정력과 대규모 구장·마케팅 투자 지원',
  },
  {
    id: 'corp-sk-hynix',
    name: 'SK하이닉스',
    englishName: 'SK hynix',
    tier: '대기업',
    industry: 'AI 반도체 · 메모리',
    suggestedCapitalBillion: 200,
    brandColor: '#EA002C',
    brandSecondary: '#1C1917',
    brandAccent: '#FF7A00',
    logoMark: 'SK hynix',
    logoBg: '#FFFFFF',
    logoTextColor: '#EA002C',
    logoStyle: 'ribbon',
    summary: 'AI 메모리 글로벌 선도 기업 · 용인·이천·청주 거점과 최상급 데이터 야구 투자',
  },
  {
    id: 'corp-naver',
    name: '네이버',
    englishName: 'NAVER',
    tier: '대기업',
    industry: 'IT · AI · 플랫폼',
    suggestedCapitalBillion: 180,
    brandColor: '#03C75A',
    brandSecondary: '#064E3B',
    brandAccent: '#34D399',
    logoMark: 'NAVER',
    logoBg: '#03C75A',
    logoTextColor: '#FFFFFF',
    logoStyle: 'wordmark',
    summary: '성남 분당 본사 기반 대한민국 대표 포털·AI 기업 · 디지털 중계·팬덤 시너지 최상',
  },
  {
    id: 'corp-kakao',
    name: '카카오',
    englishName: 'kakao',
    tier: '대기업',
    industry: '모바일 플랫폼 · 콘텐츠',
    suggestedCapitalBillion: 150,
    brandColor: '#FEE500',
    brandSecondary: '#1E1B18',
    brandAccent: '#3C1E1E',
    logoMark: 'kakao',
    logoBg: '#FEE500',
    logoTextColor: '#191919',
    logoStyle: 'wordmark',
    summary: '판교·제주 기반 국민 모바일 플랫폼 · 폭넓은 MZ 팬덤과 IP 굿즈 흥행 강점',
  },
  {
    id: 'corp-coupang',
    name: '쿠팡',
    englishName: 'coupang',
    tier: '대기업',
    industry: '이커머스 · 로켓물류 · OTT',
    suggestedCapitalBillion: 180,
    brandColor: '#E4002B',
    brandSecondary: '#0F172A',
    brandAccent: '#0074E9',
    logoMark: 'coupang',
    logoBg: '#FFFFFF',
    logoTextColor: '#E4002B',
    logoStyle: 'ribbon',
    summary: '쿠팡플레이 스포츠 중계 역량과 전국 물류망을 보유한 초고속 성장 커머스 대기업',
  },
  {
    id: 'corp-posco',
    name: '포스코',
    englishName: 'POSCO',
    tier: '대기업',
    industry: '철강 · 이차전지 소재 · 에너지',
    suggestedCapitalBillion: 200,
    brandColor: '#0057A8',
    brandSecondary: '#0A2540',
    brandAccent: '#00A5E5',
    logoMark: 'POSCO',
    logoBg: '#0057A8',
    logoTextColor: '#FFFFFF',
    logoStyle: 'wordmark',
    summary: '대한민국 대표 기간산업 그룹 · 스포츠단 명문 운영 노하우와 탄탄한 재무 안정성',
  },
  {
    id: 'corp-hd-hyundai',
    name: 'HD현대',
    englishName: 'HD HYUNDAI',
    tier: '대기업',
    industry: '조선 · 해양 · 에너지 · 중공업',
    suggestedCapitalBillion: 180,
    brandColor: '#00843D',
    brandSecondary: '#002F6C',
    brandAccent: '#22C55E',
    logoMark: 'HD 현대',
    logoBg: '#00843D',
    logoTextColor: '#FFFFFF',
    logoStyle: 'emblem',
    summary: '울산·판교 글로벌 R&D 거점 보유 · 울산 연고 창단 시 압도적 지역 기업 시너지',
  },
  {
    id: 'corp-korean-air',
    name: '대한항공',
    englishName: 'KOREAN AIR',
    tier: '대기업',
    industry: '항공 · 글로벌 물류 (한진그룹)',
    suggestedCapitalBillion: 160,
    brandColor: '#00256C',
    brandSecondary: '#0B1736',
    brandAccent: '#E31837',
    logoMark: 'KOREAN AIR',
    logoBg: '#00256C',
    logoTextColor: '#FFFFFF',
    logoStyle: 'emblem',
    summary: '대한민국 국적 항공사 · 프로배구 명문 운영 경험과 국제 스프링캠프·원정 지원 강점',
  },
  {
    id: 'corp-cj',
    name: 'CJ그룹',
    englishName: 'CJ GROUP',
    tier: '대기업',
    industry: '식품 · 엔터테인먼트 · 물류',
    suggestedCapitalBillion: 160,
    brandColor: '#006FB9',
    brandSecondary: '#1E293B',
    brandAccent: '#F37321',
    logoMark: 'CJ',
    logoBg: '#FFFFFF',
    logoTextColor: '#006FB9',
    logoStyle: 'monogram',
    summary: '비비고·CGV·ENM·대한통운 등 국내 최강 식음료·미디어·엔터 마케팅 인프라',
  },
  {
    id: 'corp-gs',
    name: 'GS그룹',
    englishName: 'GS GROUP',
    tier: '대기업',
    industry: '에너지 · 유통(GS25) · 건설',
    suggestedCapitalBillion: 160,
    brandColor: '#00A99D',
    brandSecondary: '#0F2937',
    brandAccent: '#F26522',
    logoMark: 'GS',
    logoBg: '#00A99D',
    logoTextColor: '#FFFFFF',
    logoStyle: 'monogram',
    summary: 'FC서울·GS칼텍스 구단 운영 노하우와 전국 GS25 유통망을 결합한 생활밀착 구단',
  },
  {
    id: 'corp-celltrion',
    name: '셀트리온',
    englishName: 'CELLTRION',
    tier: '대기업',
    industry: '바이오 · 의약품',
    suggestedCapitalBillion: 150,
    brandColor: '#007A33',
    brandSecondary: '#0B2E1C',
    brandAccent: '#6CC24A',
    logoMark: 'CELLTRION',
    logoBg: '#007A33',
    logoTextColor: '#FFFFFF',
    logoStyle: 'wordmark',
    summary: '글로벌 바이오 선도 기업 · 선수단 메디컬·재활·스포츠과학 분야 특화 투자',
  },
  {
    id: 'corp-kb-financial',
    name: 'KB금융그룹',
    englishName: 'KB FINANCIAL',
    tier: '대기업',
    industry: '은행 · 증권 · 보험 종합금융',
    suggestedCapitalBillion: 170,
    brandColor: '#FFBC00',
    brandSecondary: '#544F4B',
    brandAccent: '#F59E0B',
    logoMark: 'KB',
    logoBg: '#FFBC00',
    logoTextColor: '#3E3935',
    logoStyle: 'monogram',
    summary: '대한민국 리딩 금융그룹 · 프로농구·배구 운영 경력과 최고 수준의 재무 신용도',
  },

  // ===================== 중견기업 (6곳) =====================
  {
    id: 'corp-nexon',
    name: '넥슨',
    englishName: 'NEXON',
    tier: '중견기업',
    industry: '게임 · 글로벌 IP 엔터',
    suggestedCapitalBillion: 100,
    brandColor: '#0066CC',
    brandSecondary: '#0F172A',
    brandAccent: '#66CC33',
    logoMark: 'NEXON',
    logoBg: '#0066CC',
    logoTextColor: '#FFFFFF',
    logoStyle: 'wordmark',
    summary: '판교 대표 게임사 · 젊은 야구 팬층 공략과 세련된 데이터 분석·팬 경험 특화',
  },
  {
    id: 'corp-krafton',
    name: '크래프톤',
    englishName: 'KRAFTON',
    tier: '중견기업',
    industry: '글로벌 게임 · 인터랙티브 IP',
    suggestedCapitalBillion: 100,
    brandColor: '#111827',
    brandSecondary: '#1F2937',
    brandAccent: '#F59E0B',
    logoMark: 'KRAFTON',
    logoBg: '#111827',
    logoTextColor: '#FFFFFF',
    logoStyle: 'wordmark',
    summary: '배틀그라운드 글로벌 흥행 기업 · 공격적 브랜딩과 글로벌 마케팅 역량 보유',
  },
  {
    id: 'corp-hybe',
    name: '하이브',
    englishName: 'HYBE',
    tier: '중견기업',
    industry: '글로벌 엔터테인먼트 · 플랫폼',
    suggestedCapitalBillion: 90,
    brandColor: '#18181B',
    brandSecondary: '#27272A',
    brandAccent: '#EAB308',
    logoMark: 'HYBE',
    logoBg: '#18181B',
    logoTextColor: '#FDE047',
    logoStyle: 'wordmark',
    summary: '세계 최고 수준의 팬덤 비즈니스·공연·MD 기획력으로 홈구장 직관 흥행 극대화',
  },
  {
    id: 'corp-nongshim',
    name: '농심',
    englishName: 'NONGSHIM',
    tier: '중견기업',
    industry: '종합식품 · K-푸드',
    suggestedCapitalBillion: 80,
    brandColor: '#D71921',
    brandSecondary: '#450A0A',
    brandAccent: '#F97316',
    logoMark: '농심',
    logoBg: '#D71921',
    logoTextColor: '#FFFFFF',
    logoStyle: 'emblem',
    summary: '신라면·새우깡 국민 식품 기업 · e스포츠단 운영 경험과 친근한 전국구 인지도',
  },
  {
    id: 'corp-ottogi',
    name: '오뚜기',
    englishName: 'OTTOGI',
    tier: '중견기업',
    industry: '종합식품 · 생활 소비재',
    suggestedCapitalBillion: 75,
    brandColor: '#DA291C',
    brandSecondary: '#7F1D1D',
    brandAccent: '#FFE100',
    logoMark: '오뚜기',
    logoBg: '#FFE100',
    logoTextColor: '#DA291C',
    logoStyle: 'emblem',
    summary: '높은 국민 호감도와 탄탄한 무차입 재무구조를 갖춘 가족 친화형 구단 운영 주체',
  },
  {
    id: 'corp-amorepacific',
    name: '아모레퍼시픽',
    englishName: 'AMOREPACIFIC',
    tier: '중견기업',
    industry: '글로벌 뷰티 · 라이프스타일',
    suggestedCapitalBillion: 85,
    brandColor: '#003A70',
    brandSecondary: '#0F172A',
    brandAccent: '#60A5FA',
    logoMark: 'AMORE',
    logoBg: '#003A70',
    logoTextColor: '#FFFFFF',
    logoStyle: 'wordmark',
    summary: '프리미엄 브랜드 디자인 감각으로 유니폼·MD·여성 및 가족 팬층 확대에 특화',
  },

  // ===================== 중소기업 (3곳) =====================
  {
    id: 'corp-binggrae',
    name: '빙그레',
    englishName: 'Binggrae',
    tier: '중소기업',
    industry: '유가공 · 식품 · 아이스크림',
    suggestedCapitalBillion: 45,
    brandColor: '#E60012',
    brandSecondary: '#7F1D1D',
    brandAccent: '#FBBF24',
    logoMark: '빙그레',
    logoBg: '#E60012',
    logoTextColor: '#FFFFFF',
    logoStyle: 'ribbon',
    summary: '한국 프로야구 황금기 추억을 품은 친숙한 식품 브랜드 · 개성 넘치는 마케팅 강점',
  },
  {
    id: 'corp-samyang',
    name: '삼양식품',
    englishName: 'SAMYANG',
    tier: '중소기업',
    industry: '글로벌 K-푸드 · 식품',
    suggestedCapitalBillion: 55,
    brandColor: '#FF5500',
    brandSecondary: '#7C2D12',
    brandAccent: '#FACC15',
    logoMark: '삼양식품',
    logoBg: '#FF5500',
    logoTextColor: '#FFFFFF',
    logoStyle: 'ribbon',
    summary: '불닭 브랜드 글로벌 돌풍으로 급성장한 강원 원주 기반 식품 강자 · 높은 화제성',
  },
  {
    id: 'corp-musinsa',
    name: '무신사',
    englishName: 'MUSINSA',
    tier: '중소기업',
    industry: '패션 플랫폼 · 스트리트 브랜드',
    suggestedCapitalBillion: 50,
    brandColor: '#111827',
    brandSecondary: '#334155',
    brandAccent: '#38BDF8',
    logoMark: 'MUSINSA',
    logoBg: '#111827',
    logoTextColor: '#FFFFFF',
    logoStyle: 'wordmark',
    summary: '유니폼·모자·콜라보 굿즈 완판 신화를 이끌 차세대 K-패션 대표 유니콘 기업',
  },

  // ===================== 시민구단 / 컨소시엄 (3곳) =====================
  {
    id: 'corp-citizen-consortium',
    name: '연고지 시민구단 컨소시엄',
    englishName: 'CITIZEN CONSORTIUM',
    tier: '시민구단',
    industry: '시민 공모주 · 지자체 연합',
    suggestedCapitalBillion: 30,
    brandColor: '#0284C7',
    brandSecondary: '#0C4A6E',
    brandAccent: '#38BDF8',
    logoMark: '시민구단',
    logoBg: '#0284C7',
    logoTextColor: '#FFFFFF',
    logoStyle: 'emblem',
    summary: '연고 도시 시민 주주와 지자체가 함께 창단하는 지역 밀착형 퍼블릭 프로야구단',
  },
  {
    id: 'corp-local-chamber',
    name: '지역 상공회의소 기업연합',
    englishName: 'REGIONAL CHAMBER',
    tier: '시민구단',
    industry: '지역 향토기업 컨소시엄',
    suggestedCapitalBillion: 35,
    brandColor: '#1E3A8A',
    brandSecondary: '#0F172A',
    brandAccent: '#F59E0B',
    logoMark: '상공연합',
    logoBg: '#1E3A8A',
    logoTextColor: '#FFFFFF',
    logoStyle: 'emblem',
    summary: '지역 대표 제조·유통·건설 향토기업들이 공동 출자해 운영하는 안정형 지역 컨소시엄',
  },
  {
    id: 'corp-civic-bank',
    name: '지자체 · 지역은행 공동운영단',
    englishName: 'CIVIC & BANK',
    tier: '시민구단',
    industry: '지자체 · 지역 금융 공동출자',
    suggestedCapitalBillion: 40,
    brandColor: '#047857',
    brandSecondary: '#064E3B',
    brandAccent: '#34D399',
    logoMark: '지역금융',
    logoBg: '#047857',
    logoTextColor: '#FFFFFF',
    logoStyle: 'emblem',
    summary: '지방자치단체 구장 행정 지원과 지역 대표 은행의 금융 후원이 결합된 공익형 구단',
  },
];

function escapeXml(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/**
 * 실존 모기업 브랜드 컬러·심볼 기반 고해상도 SVG 로고 데이터 URL 생성
 * (외부 핫링크 차단·오프라인 환경에서도 100% 선명하게 표시)
 */
export function buildRealCompanyLogoDataUrl(company: RealParentCompanyPreset): string {
  const bg = company.logoBg ?? company.brandColor;
  const fg = company.logoTextColor ?? '#FFFFFF';
  const accent = company.brandAccent;
  const mark = escapeXml(company.logoMark);
  const sub = escapeXml(company.tier);
  const isLightBg = bg.toUpperCase() === '#FFFFFF' || bg.toUpperCase() === '#FEE500' || bg.toUpperCase() === '#FFE100';
  const borderCol = isLightBg ? company.brandColor : 'rgba(255,255,255,0.22)';

  const fontSize =
    company.logoMark.length <= 2
      ? 40
      : company.logoMark.length <= 4
      ? 28
      : company.logoMark.length <= 7
      ? 22
      : 17;

  let innerSvg = '';
  if (company.logoStyle === 'monogram') {
    innerSvg = `
      <rect x="4" y="4" width="112" height="112" rx="24" fill="${bg}" stroke="${borderCol}" stroke-width="3"/>
      <circle cx="60" cy="54" r="36" fill="${isLightBg ? company.brandColor + '16' : 'rgba(255,255,255,0.14)'}" stroke="${accent}" stroke-width="2.5"/>
      <text x="60" y="67" text-anchor="middle" font-family="Pretendard, 'Malgun Gothic', Arial, sans-serif" font-size="${fontSize}" font-weight="900" letter-spacing="-1" fill="${fg}">${mark}</text>
      <rect x="28" y="96" width="64" height="6" rx="3" fill="${accent}"/>
    `;
  } else if (company.logoStyle === 'emblem') {
    innerSvg = `
      <rect x="4" y="4" width="112" height="112" rx="24" fill="${bg}" stroke="${borderCol}" stroke-width="3"/>
      <path d="M18 22 H102 L94 34 H26 Z" fill="${accent}" opacity="0.9"/>
      <text x="60" y="69" text-anchor="middle" font-family="Pretendard, 'Malgun Gothic', Arial, sans-serif" font-size="${fontSize}" font-weight="900" letter-spacing="-0.5" fill="${fg}">${mark}</text>
      <text x="60" y="96" text-anchor="middle" font-family="Pretendard, 'Malgun Gothic', Arial, sans-serif" font-size="11" font-weight="800" fill="${isLightBg ? '#475569' : 'rgba(255,255,255,0.82)'}">${sub}</text>
    `;
  } else if (company.logoStyle === 'ribbon') {
    innerSvg = `
      <rect x="4" y="4" width="112" height="112" rx="24" fill="${bg}" stroke="${borderCol}" stroke-width="3"/>
      <path d="M12 86 Q60 108 108 86 L108 98 Q60 118 12 98 Z" fill="${accent}"/>
      <circle cx="96" cy="24" r="9" fill="${accent}"/>
      <text x="60" y="66" text-anchor="middle" font-family="Pretendard, 'Malgun Gothic', Arial, sans-serif" font-size="${fontSize}" font-weight="900" letter-spacing="-0.6" fill="${fg}">${mark}</text>
    `;
  } else {
    // wordmark
    innerSvg = `
      <rect x="4" y="4" width="112" height="112" rx="24" fill="${bg}" stroke="${borderCol}" stroke-width="3"/>
      <rect x="18" y="20" width="84" height="5" rx="2.5" fill="${accent}"/>
      <text x="60" y="69" text-anchor="middle" font-family="Pretendard, 'Malgun Gothic', Arial, sans-serif" font-size="${fontSize}" font-weight="900" letter-spacing="-0.4" fill="${fg}">${mark}</text>
      <rect x="30" y="88" width="60" height="4" rx="2" fill="${accent}" opacity="0.85"/>
    `;
  }

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" width="120" height="120">${innerSvg}</svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

export function findRealParentCompanyById(id?: string | null): RealParentCompanyPreset | undefined {
  if (!id) return undefined;
  return REAL_PARENT_COMPANIES.find((c) => c.id === id);
}

export function findRealParentCompanyByName(name?: string | null): RealParentCompanyPreset | undefined {
  if (!name) return undefined;
  const norm = name.replace(/\s+/g, '').toLowerCase();
  return REAL_PARENT_COMPANIES.find(
    (c) =>
      c.name.replace(/\s+/g, '').toLowerCase() === norm ||
      c.englishName.replace(/\s+/g, '').toLowerCase() === norm
  );
}
