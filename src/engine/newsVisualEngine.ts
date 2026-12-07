import { KBO_TEAMS, TEAM_IDS } from '../data/kboTeams';
import { resolveLicensedPortraitByPermanentId } from '../data/playerPortraitRegistry';
import { resolvePlayerPortraitSync } from './playerPortraitEngine';
import { MLB_TEAM_META } from '../components/MlbTeamLogo';
import { CareerSave, NewsArticle, NewsImageTheme, Player, TeamId } from '../types/kbo';
import { resolvePublicAssetUrl } from '../utils/assetUrl';

export type NewsVisualLayout =
  | 'player_spotlight'
  | 'award_trophy'
  | 'team_matchup'
  | 'stadium_showcase'
  | 'mlb_spotlight'
  | 'league_emblem';

export interface ResolvedNewsVisual {
  theme: NewsImageTheme;
  layout: NewsVisualLayout;
  backdropUrl: string;
  accentHex: string;
  badgeLabel: string;
  badgeTone: 'amber' | 'sky' | 'emerald' | 'rose' | 'indigo' | 'slate' | 'team';
  caption: string;
  primaryTeamId?: TeamId;
  secondaryTeamId?: TeamId;
  matchupConnector?: 'VS' | '→';
  mlbTeamName?: string;
  matchedPlayer?: Player;
  /** KBO 로스터에 없는 해외파/MLB 선수 사진 URL */
  externalPortraitUrl?: string;
  externalPortraitName?: string;
  /** 구단 실제 홈/신축 구장 투명 3D 이미지 URL */
  stadiumCutoutUrl?: string;
  /** 트로피 이미지 URL */
  trophyUrl?: string;
  /** 리그/특수 구단 엠블럼 URL (KBO, 상무, 울산 웨일즈 등) */
  specialEmblemUrl?: string;
  specialEmblemAlt?: string;
}

export const NEWS_BACKDROP_PATHS: Record<NewsImageTheme, string> = {
  stadium: '/news/stadium_night.webp',
  awards: '/news/awards_gold.webp',
  mlb: '/news/mlb_twilight.webp',
  press: '/news/press_dark.webp',
  contract: '/news/contract_emerald.webp',
  international: '/news/international_blue.webp',
  draft: '/news/draft_stage.webp',
};

const TEAM_DEFAULT_STADIUM_PATH: Record<TeamId, string> = {
  LG: '/stadiums/lg/existing.webp',
  두산: '/stadiums/doosan/existing.webp',
  한화: '/stadiums/hanwha/existing.webp',
  삼성: '/stadiums/samsung/existing.webp',
  KIA: '/stadiums/kia/existing.webp',
  SSG: '/stadiums/ssg/existing.webp',
  KT: '/stadiums/kt/existing.webp',
  롯데: '/stadiums/lotte/existing.webp',
  NC: '/stadiums/nc/existing.webp',
  키움: '/stadiums/kiwoom/existing.webp',
  신생: '/stadiums/kt/existing.webp',
};

export const TEAM_ACCENT_HEX: Record<TeamId, string> = {
  LG: '#c30452',
  두산: '#131230',
  한화: '#f37321',
  삼성: '#074ca1',
  KIA: '#ea0029',
  SSG: '#ce0e2d',
  KT: '#111827',
  롯데: '#041e42',
  NC: '#315288',
  키움: '#820024',
  신생: '#0ea5e9',
};

const TEAM_SEARCH_TOKENS: Array<{ teamId: TeamId; tokens: string[] }> = TEAM_IDS.map((tid) => {
  const info = KBO_TEAMS[tid];
  const mascot = info.name.split(' ')[1];
  const tokens = [info.name, info.shortName, ...(mascot ? [mascot] : [])].filter(
    (t): t is string => Boolean(t && t.length >= 2)
  );
  return { teamId: tid, tokens };
});

interface IndexedPlayerCandidate {
  name: string;
  players: Player[];
}

interface IndexedExternalCandidate {
  name: string;
  permanentId?: string;
  clubName?: string;
  portraitUrl: string;
}

export interface NewsVisualIndex {
  playersByName: IndexedPlayerCandidate[];
  externalByName: IndexedExternalCandidate[];
  mlbMatchers: Array<{ token: string; key: string; koreanName: string }>;
}

const KOREAN_BOUNDARY_RE = /[가-힣A-Za-z0-9]/;

function hasWordBoundaryMatch(haystack: string, needle: string): number {
  let idx = haystack.indexOf(needle);
  while (idx !== -1) {
    const before = idx > 0 ? haystack[idx - 1] : '';
    const after = idx + needle.length < haystack.length ? haystack[idx + needle.length] : '';
    // 앞 문자는 한글/영문/숫자가 아니어야 함 (다른 이름의 뒷부분 오매칭 차단)
    const beforeOk = !before || !KOREAN_BOUNDARY_RE.test(before);
    // 뒤 문자는 구두점·공백·괄호·한국어 조사(이/가/은/는/을/를/의/과/와/도/에/로/선/등) 허용
    const afterOk =
      !after ||
      !KOREAN_BOUNDARY_RE.test(after) ||
      /^(이|가|은|는|을|를|의|과|와|도|에|로|선|씨|등|에게|까지|부터)/.test(
        haystack.slice(idx + needle.length)
      );
    if (beforeOk && afterOk) return idx;
    idx = haystack.indexOf(needle, idx + 1);
  }
  return -1;
}

/**
 * 뉴스 피드 전체 렌더링 시 재사용하는 선수·해외파·MLB 구단 빠른 매칭 인덱스 생성
 */
export function buildNewsVisualIndex(career: CareerSave): NewsVisualIndex {
  const byNameMap = new Map<string, Player[]>();
  for (const p of Object.values(career.players)) {
    const nm = p.name?.trim();
    if (!nm || nm.length < 2) continue;
    const list = byNameMap.get(nm);
    if (list) list.push(p);
    else byNameMap.set(nm, [p]);
  }

  // 긴 이름 우선 정렬 (동명이인/부분일치 오매칭 방지)
  const playersByName: IndexedPlayerCandidate[] = Array.from(byNameMap.entries())
    .map(([name, players]) => ({ name, players }))
    .sort((a, b) => b.name.length - a.name.length);

  const extMap = new Map<string, IndexedExternalCandidate>();
  for (const ov of career.amateurAndOverseas?.overseasPlayers ?? []) {
    const nm = ov.name?.trim();
    if (!nm || nm.length < 2 || extMap.has(nm)) continue;
    const photo = resolveLicensedPortraitByPermanentId(ov.permanentId, nm);
    if (photo) {
      extMap.set(nm, {
        name: nm,
        permanentId: ov.permanentId,
        clubName: ov.clubName,
        portraitUrl: photo.url,
      });
    }
  }
  for (const ex of career.mlbExports ?? []) {
    const nm = ex.playerName?.trim();
    if (!nm || nm.length < 2 || extMap.has(nm)) continue;
    const photo = resolveLicensedPortraitByPermanentId(ex.id, nm);
    if (photo) {
      extMap.set(nm, {
        name: nm,
        permanentId: ex.id,
        clubName: ex.mlbTeam,
        portraitUrl: photo.url,
      });
    }
  }
  const externalByName = Array.from(extMap.values()).sort((a, b) => b.name.length - a.name.length);

  const mlbMatchers: Array<{ token: string; key: string; koreanName: string }> = [];
  for (const [key, meta] of Object.entries(MLB_TEAM_META)) {
    const tokens = [meta.koreanName, meta.englishName, ...(meta.aliases ?? [])];
    for (const tk of tokens) {
      if (!tk || tk.length < 2) continue;
      // '자이언츠' / '이글스' / '타이거즈' 같은 KBO 구단명과 겹치는 짧은 영문/한글 별칭은 MLB 전용 맥락에서만 사용
      mlbMatchers.push({ token: tk, key, koreanName: meta.koreanName });
    }
  }
  mlbMatchers.sort((a, b) => b.token.length - a.token.length);

  return { playersByName, externalByName, mlbMatchers };
}

function getClubLiveStadiumPath(career: CareerSave, teamId: TeamId): string {
  const curId = career.stadiumSystem?.teamOps?.[teamId]?.currentStadiumId;
  const livePath = curId ? career.stadiumSystem?.stadiums?.[curId]?.imagePath : undefined;
  return resolvePublicAssetUrl(livePath || TEAM_DEFAULT_STADIUM_PATH[teamId]);
}

function getClubLiveStadiumName(career: CareerSave, teamId: TeamId): string {
  const curId = career.stadiumSystem?.teamOps?.[teamId]?.currentStadiumId;
  return (
    (curId ? career.stadiumSystem?.stadiums?.[curId]?.name : undefined) ??
    KBO_TEAMS[teamId].stadium
  );
}

function detectMentionedKboTeams(text: string): TeamId[] {
  const hits: Array<{ teamId: TeamId; pos: number }> = [];
  for (const entry of TEAM_SEARCH_TOKENS) {
    let bestPos = Infinity;
    for (const tk of entry.tokens) {
      const idx = text.indexOf(tk);
      if (idx !== -1 && idx < bestPos) {
        // KBO 구단명 매칭: '샌프란시스코 자이언츠'나 '디트로이트 타이거즈'는 제외
        if (tk === '자이언츠' && text.includes('샌프란시스코')) continue;
        if (tk === '타이거즈' && text.includes('디트로이트')) continue;
        bestPos = idx;
      }
    }
    if (bestPos !== Infinity) {
      hits.push({ teamId: entry.teamId, pos: bestPos });
    }
  }
  hits.sort((a, b) => a.pos - b.pos);
  return hits.map((h) => h.teamId);
}

function detectMlbTeam(
  article: NewsArticle,
  index: NewsVisualIndex
): { key: string; koreanName: string } | undefined {
  if (article.mlbTeamName) {
    const direct = MLB_TEAM_META[article.mlbTeamName];
    if (direct) return { key: article.mlbTeamName, koreanName: direct.koreanName };
    for (const m of index.mlbMatchers) {
      if (m.token === article.mlbTeamName || m.koreanName === article.mlbTeamName) {
        return { key: m.key, koreanName: m.koreanName };
      }
    }
  }
  const combined = `${article.headline} ${article.body}`;
  const isMlbContext =
    article.category === 'MLB소식' ||
    /(MLB|메이저리그|빅리그|포스팅|마이너리그|AAA|트리플A|윈터미팅|역수출|해외\s*FA|해외\s*직행|미국\s*진출)/i.test(
      combined
    );
  if (!isMlbContext) return undefined;

  for (const m of index.mlbMatchers) {
    if (article.headline.includes(m.token)) {
      return { key: m.key, koreanName: m.koreanName };
    }
  }
  for (const m of index.mlbMatchers) {
    if (article.body.includes(m.token)) {
      return { key: m.key, koreanName: m.koreanName };
    }
  }
  return undefined;
}

function pickBestMatchedPlayer(
  candidates: Player[],
  preferredTeamId?: TeamId,
  secondaryTeamId?: TeamId
): Player {
  return [...candidates].sort((a, b) => {
    const score = (p: Player) => {
      let s = 0;
      if (preferredTeamId && p.teamId === preferredTeamId) s += 100;
      else if (secondaryTeamId && p.teamId === secondaryTeamId) s += 55;
      else if (preferredTeamId && p.formerTeamId === preferredTeamId) s += 45;
      if (p.rosterTier === '1군') s += 30;
      else if (p.rosterTier === '2군') s += 18;
      else if (p.rosterTier === '해외이적') s += 14;
      else if (p.rosterTier === '은퇴') s += 10;
      else if (p.rosterTier === '대기') s += 8;
      const portrait = resolvePlayerPortraitSync(p);
      if (portrait.sourceType !== 'silhouette') s += 12;
      s += (p.ability ?? 50) * 0.1;
      return s;
    };
    return score(b) - score(a);
  })[0];
}

function detectMatchedPlayer(
  article: NewsArticle,
  career: CareerSave,
  index: NewsVisualIndex,
  primaryTeamId?: TeamId,
  secondaryTeamId?: TeamId
): { player?: Player; external?: IndexedExternalCandidate } {
  if (article.playerId && career.players[article.playerId]) {
    return { player: career.players[article.playerId] };
  }

  // 1) 헤드라인 우선 탐색 (가장 높은 정확도)
  for (const cand of index.playersByName) {
    if (hasWordBoundaryMatch(article.headline, cand.name) !== -1) {
      return {
        player: pickBestMatchedPlayer(cand.players, primaryTeamId, secondaryTeamId),
      };
    }
  }
  for (const ext of index.externalByName) {
    if (hasWordBoundaryMatch(article.headline, ext.name) !== -1) {
      return { external: ext };
    }
  }

  // 2) 본문 보조 탐색 (단, 구단 스폰서/구장/단장 사건 등 팀 단위 기사에서는 본문 오매칭 최소화)
  const isTeamWideHeadline =
    /(스폰서|티켓|관중|신축|리모델링|구장|트레이드\s*마감|트레이드\s*시장|공식\s*캘린더|스윕|위닝시리즈|루징시리즈|구단주|기자회견|라커룸|감독\s*교체|감독\s*경질)/.test(
      article.headline
    );
  if (!isTeamWideHeadline) {
    for (const cand of index.playersByName) {
      if (hasWordBoundaryMatch(article.body, cand.name) !== -1) {
        return {
          player: pickBestMatchedPlayer(cand.players, primaryTeamId, secondaryTeamId),
        };
      }
    }
    for (const ext of index.externalByName) {
      if (hasWordBoundaryMatch(article.body, ext.name) !== -1) {
        return { external: ext };
      }
    }
  }

  return {};
}

function detectTrophyAsset(text: string, category: NewsArticle['category']): {
  url: string;
  label: string;
} | null {
  if (/(한국시리즈\s*우승|통합\s*우승|한국시리즈\s*챔피언|V\d+\s*달성|우승\s*확정)/.test(text)) {
    return { url: resolvePublicAssetUrl('/logos/kbo_korean_series_trophy.png'), label: 'CHAMPION' };
  }
  if (/골든글러브/.test(text)) {
    return { url: resolvePublicAssetUrl('/logos/kbo_golden_glove.png'), label: 'GOLDEN GLOVE' };
  }
  if (/(신인왕|신인상)/.test(text)) {
    return { url: resolvePublicAssetUrl('/logos/kbo_roy_trophy.png'), label: 'ROOKIE OF YEAR' };
  }
  if (
    category === '수상·이달의선수' ||
    /(이달의\s*선수|월간\s*MVP|정규시즌\s*MVP|한국시리즈\s*MVP|올스타\s*MVP|시상식|명예의\s*전당|영구결번)/.test(
      text
    )
  ) {
    return { url: resolvePublicAssetUrl('/logos/kbo_mvp_trophy.png'), label: 'AWARDS' };
  }
  return null;
}

/**
 * 뉴스 기사 1건에 대한 시각 연출(배경 사진 · 선수 컷아웃 · 구장 3D · 트로피 · 구단 매치업 · 캡션) 자동 해석
 * - 기존 세이브의 과거 뉴스(headline/body/category/teamId만 존재)도 완벽 지원
 * - Fog-of-War 하에서도 숨겨진 능력치(OVR/POT)를 노출하지 않음
 */
export function resolveNewsArticleVisual(
  article: NewsArticle,
  career: CareerSave,
  providedIndex?: NewsVisualIndex
): ResolvedNewsVisual {
  const index = providedIndex ?? buildNewsVisualIndex(career);
  const headline = article.headline ?? '';
  const body = article.body ?? '';
  const combined = `${headline} ${body}`;

  const mentionedHeadlineTeams = detectMentionedKboTeams(headline);
  const primaryTeamId: TeamId | undefined =
    article.teamId ?? mentionedHeadlineTeams[0] ?? detectMentionedKboTeams(body)[0];
  const secondaryTeamId: TeamId | undefined =
    article.secondaryTeamId ??
    mentionedHeadlineTeams.find((tid) => tid !== primaryTeamId);

  const mlbTeam = detectMlbTeam(article, index);
  const trophy = detectTrophyAsset(combined, article.category);
  const isSangmu = /(상무|입대|전역|제대|병역|군\s*복무)/.test(combined);
  const isUlsan = /울산\s*웨일즈/.test(combined);
  const isNationalTeam =
    /(국가대표|태극마크|WBC|아시안게임|프리미어12|올림픽|대표팀)/.test(combined);
  const isStadiumNews =
    /(신축|구장|돔구장|리모델링|관중|매진|홈\s*개막|파크팩터|좌석|시설)/.test(headline);
  const isDraftNews = /(드래프트|지명|신인|아마추어|고교야구|대학야구|2차\s*드래프트)/.test(combined);
  const isTradeNews = /(트레이드|이적|보상선수|맞트레이드)/.test(headline);
  const isFaOrContractNews =
    article.category === '이적·계약' ||
    /(FA|계약|재계약|영입|연봉|포스팅|다년계약|옵션)/.test(headline);
  const isInjuryOrRehab = /(부상|재활|복귀|이탈|수술|컨디션)/.test(headline);
  const isPressOrFront =
    article.category === '구단사건' ||
    /(기자회견|라커룸|감독|경질|선임|스폰서|프런트|구단주|여론)/.test(headline);
  const isBreakout = /(각성|신데렐라|돌풍|깜짝|급부상|히트상품|주전\s*승격|화제)/.test(headline);

  const { player: matchedPlayer, external: matchedExternal } = detectMatchedPlayer(
    article,
    career,
    index,
    primaryTeamId,
    secondaryTeamId
  );

  // 1. 배경 테마 결정
  let theme: NewsImageTheme = article.imageTheme ?? 'stadium';
  if (!article.imageTheme) {
    if (trophy) {
      theme = 'awards';
    } else if (article.category === 'MLB소식' || mlbTeam || /포스팅/.test(headline)) {
      theme = 'mlb';
    } else if (article.category === '국제·병역' || isNationalTeam || isSangmu) {
      theme = 'international';
    } else if (isDraftNews || article.category === '규정·웨이버') {
      theme = 'draft';
    } else if (isFaOrContractNews) {
      theme = 'contract';
    } else if (isPressOrFront && !isStadiumNews) {
      theme = 'press';
    } else {
      theme = 'stadium';
    }
  }

  const backdropUrl = resolvePublicAssetUrl(NEWS_BACKDROP_PATHS[theme]);
  const accentHex = primaryTeamId ? TEAM_ACCENT_HEX[primaryTeamId] : '#0f172a';

  // 2. 배지 라벨 & 톤 결정
  let badgeLabel: string = article.category;
  let badgeTone: ResolvedNewsVisual['badgeTone'] = 'slate';
  if (trophy) {
    badgeLabel = trophy.label === 'CHAMPION' ? '한국시리즈 우승' : trophy.label === 'GOLDEN GLOVE' ? '골든글러브' : trophy.label === 'ROOKIE OF YEAR' ? '신인왕' : '수상 · MVP';
    badgeTone = 'amber';
  } else if (article.category === 'MLB소식' || mlbTeam) {
    badgeLabel = /포스팅/.test(headline) ? 'MLB 포스팅' : 'MLB 리포트';
    badgeTone = 'indigo';
  } else if (isNationalTeam) {
    badgeLabel = '국가대표';
    badgeTone = 'sky';
  } else if (isSangmu) {
    badgeLabel = '상무 · 병역';
    badgeTone = 'sky';
  } else if (isBreakout) {
    badgeLabel = '리그 화제';
    badgeTone = 'amber';
  } else if (isTradeNews) {
    badgeLabel = '트레이드';
    badgeTone = 'emerald';
  } else if (isFaOrContractNews) {
    badgeLabel = /FA/.test(headline) ? 'FA 스토브리그' : '계약 · 영입';
    badgeTone = 'emerald';
  } else if (isInjuryOrRehab) {
    badgeLabel = /재활|복귀/.test(headline) ? '복귀 임박' : '부상 속보';
    badgeTone = 'rose';
  } else if (isStadiumNews) {
    badgeLabel = '구장 · 관중';
    badgeTone = 'team';
  } else if (isDraftNews) {
    badgeLabel = '드래프트';
    badgeTone = 'sky';
  } else if (article.category === '경기·시리즈') {
    badgeLabel = /스윕/.test(headline) ? '시리즈 스윕' : /더비|라이벌/.test(headline) ? '라이벌 매치' : '시리즈 리포트';
    badgeTone = 'team';
  } else if (article.category === '구단사건') {
    badgeLabel = '프런트 브리핑';
    badgeTone = 'rose';
  } else if (article.category === '규정·웨이버') {
    badgeLabel = 'KBO 공시';
    badgeTone = 'slate';
  }

  // 3. 특수 엠블럼
  let specialEmblemUrl: string | undefined;
  let specialEmblemAlt: string | undefined;
  if (isSangmu) {
    specialEmblemUrl = resolvePublicAssetUrl('/logos/SM.png');
    specialEmblemAlt = '상무 피닉스';
  } else if (isUlsan) {
    specialEmblemUrl = resolvePublicAssetUrl('/logos/UL.png');
    specialEmblemAlt = '울산 웨일즈';
  } else if (!primaryTeamId && !mlbTeam) {
    specialEmblemUrl = resolvePublicAssetUrl('/logos/KBO.png');
    specialEmblemAlt = 'KBO 리그';
  }

  // 4. 선수 사진 존재 여부 확인
  const matchedPlayerPortrait = matchedPlayer ? resolvePlayerPortraitSync(matchedPlayer) : null;
  const hasRealPlayerCutout =
    Boolean(matchedExternal?.portraitUrl) ||
    Boolean(matchedPlayerPortrait && matchedPlayerPortrait.sourceType !== 'silhouette');

  // 5. 레이아웃 & 캡션 결정
  let layout: NewsVisualLayout = 'league_emblem';
  let stadiumCutoutUrl: string | undefined;
  let matchupConnector: 'VS' | '→' | undefined;
  let caption = `${article.season} KBO 리그`;

  if (trophy) {
    layout = 'award_trophy';
    caption = matchedPlayer
      ? `${KBO_TEAMS[matchedPlayer.teamId]?.shortName ?? ''} ${matchedPlayer.name} · ${badgeLabel}`
      : primaryTeamId
      ? `${KBO_TEAMS[primaryTeamId].name} · ${badgeLabel}`
      : `${article.season} KBO 공식 시상`;
  } else if (article.category === 'MLB소식' || mlbTeam) {
    layout = 'mlb_spotlight';
    caption = mlbTeam
      ? `MLB · ${mlbTeam.koreanName}${matchedPlayer ? ` · ${matchedPlayer.name}` : matchedExternal ? ` · ${matchedExternal.name}` : ''}`
      : matchedExternal
      ? `MLB · ${matchedExternal.name}`
      : matchedPlayer
      ? `MLB 진출 · ${matchedPlayer.name}`
      : 'MLB · 해외파 현지 소식';
  } else if (isStadiumNews && primaryTeamId) {
    layout = 'stadium_showcase';
    stadiumCutoutUrl = getClubLiveStadiumPath(career, primaryTeamId);
    caption = `${getClubLiveStadiumName(career, primaryTeamId)} · ${KBO_TEAMS[primaryTeamId].shortName}`;
  } else if (
    primaryTeamId &&
    secondaryTeamId &&
    (article.category === '경기·시리즈' ||
      isTradeNews ||
      /(vs|전\s|스윕|위닝|루징|더비|시리즈|포스트시즌)/i.test(headline)) &&
    (!hasRealPlayerCutout || article.category === '경기·시리즈')
  ) {
    layout = 'team_matchup';
    matchupConnector = isTradeNews ? '→' : 'VS';
    caption =
      matchupConnector === '→'
        ? `${KBO_TEAMS[primaryTeamId].shortName} ↔ ${KBO_TEAMS[secondaryTeamId].shortName} 트레이드`
        : `${KBO_TEAMS[primaryTeamId].shortName} vs ${KBO_TEAMS[secondaryTeamId].shortName} · ${getClubLiveStadiumName(career, primaryTeamId)}`;
  } else if (matchedPlayer || matchedExternal) {
    layout = 'player_spotlight';
    if (matchedPlayer) {
      const clubLabel =
        matchedPlayer.rosterTier === '해외이적'
          ? '해외파'
          : matchedPlayer.rosterTier === 'FA'
          ? 'FA'
          : KBO_TEAMS[matchedPlayer.teamId]?.shortName ?? '';
      caption = `${clubLabel} ${matchedPlayer.name} (${matchedPlayer.position})`;
    } else if (matchedExternal) {
      caption = `${matchedExternal.clubName ? `${matchedExternal.clubName} · ` : ''}${matchedExternal.name}`;
    }
  } else if (primaryTeamId) {
    layout = 'stadium_showcase';
    stadiumCutoutUrl = getClubLiveStadiumPath(career, primaryTeamId);
    caption = `${KBO_TEAMS[primaryTeamId].name} · ${getClubLiveStadiumName(career, primaryTeamId)}`;
  } else {
    layout = 'league_emblem';
    caption = `${article.season} KBO 리그 공식 소식`;
  }

  return {
    theme,
    layout,
    backdropUrl,
    accentHex,
    badgeLabel,
    badgeTone,
    caption,
    primaryTeamId,
    secondaryTeamId,
    matchupConnector,
    mlbTeamName: mlbTeam?.key,
    matchedPlayer,
    externalPortraitUrl: matchedExternal?.portraitUrl,
    externalPortraitName: matchedExternal?.name,
    stadiumCutoutUrl,
    trophyUrl: trophy?.url,
    specialEmblemUrl,
    specialEmblemAlt,
  };
}
