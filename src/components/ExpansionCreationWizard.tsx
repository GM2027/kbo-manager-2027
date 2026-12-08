import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Building2,
  CheckCircle2,
  Coins,
  Image as ImageIcon,
  Lock,
  MapPin,
  Palette,
  ShieldCheck,
  Sparkles,
  Trash2,
  Upload,
  XCircle,
} from 'lucide-react';
import {
  computeExpansionSpecialSupportForSeason,
  EXPANSION_FOUNDING_FUND_BREAKDOWN,
  EXPANSION_REGION_LIST,
  EXPANSION_REGION_PROFILES,
  PARENT_COMPANY_TIER_OPERATING_BUDGET,
} from '../data/expansionRegionsData';
import { KBO_TEAMS } from '../data/kboTeams';
import {
  buildRealCompanyLogoDataUrl,
  findRealParentCompanyById,
  REAL_PARENT_COMPANIES,
  RealParentCompanyPreset,
} from '../data/realParentCompanies';
import {
  computeParkFactorsFromSpec,
  EXPANSION_BASE_STADIUM_PRESETS,
  EXPANSION_NEW_STADIUM_PRESETS,
  ExpansionStadiumPreset,
  findExpansionStadiumPreset,
  KBO_STADIUM_SPEC_LIMITS,
  sanitizeStadiumDimensionsInput,
  validateStadiumSpecRules,
} from '../data/stadiumCatalog';
import {
  evaluateExpansionApproval,
  validateExpansionClubProfile,
} from '../engine/expansionEngine';
import {
  ExpansionApprovalEvaluation,
  ExpansionClubAssets,
  ExpansionClubGoal,
  ExpansionClubProfile,
  ExpansionRegionId,
  GameDifficulty,
  ParentCompanyTier,
} from '../types/kbo';
import {
  buildDefaultExpansionLogoDataUrl,
  buildDefaultExpansionUniformDataUrl,
  processExpansionAssetFile,
} from '../utils/expansionClubRegistry';
import {
  EXPANSION_COLOR_PRESETS,
  resolveExpansionColorEffect,
} from '../utils/expansionColorEffects';
import { StadiumImage } from './StadiumImage';
import { TeamLogo } from './TeamLogo';

interface ExpansionCreationWizardProps {
  defaultEditorEnabled?: boolean;
  onCancel: () => void;
  onConfirmExpansion: (
    profile: ExpansionClubProfile,
    approval: ExpansionApprovalEvaluation,
    options: { difficulty: GameDifficulty; editorEnabled: boolean }
  ) => void;
}

const WIZARD_STEPS = [
  { step: 2, key: 'region', label: '연고지 선택' },
  { step: 3, key: 'company', label: '모기업 · 규모' },
  { step: 4, key: 'identity', label: '구단명 · 색상' },
  { step: 5, key: 'branding', label: '로고 · 유니폼' },
  { step: 6, key: 'stadium', label: '홈구장 · 시설' },
  { step: 7, key: 'finance', label: '창단 자금 · 운영비' },
  { step: 8, key: 'review', label: 'KBO 가입 심사' },
  { step: 9, key: 'approved', label: '창단 공식 승인' },
] as const;

const CLUB_GOALS: ExpansionClubGoal[] = [
  '가을야구 조기 진출',
  '유망주 중심 리빌딩',
  '지역 밀착 팬덤 구축',
  '공격적 투자로 우승 도전',
  '안정적 흑자·자립 경영',
];

const ASSET_SLOTS: { key: keyof ExpansionClubAssets; label: string; desc: string }[] = [
  { key: 'mainLogoUrl', label: '메인 로고', desc: '대시보드·순위표·일정·선수 배지 전역 적용' },
  { key: 'subLogoUrl', label: '서브 로고', desc: '보조 엠블럼·뉴스·구단 역사 배지' },
  { key: 'wordmarkUrl', label: '워드마크', desc: '구단 헤더·유니폼 가슴 로고' },
  { key: 'capLogoUrl', label: '모자 로고', desc: '선수 프로필 모자 심볼' },
  { key: 'homeUniformUrl', label: '홈 유니폼', desc: '홈경기 공식 유니폼 이미지' },
  { key: 'awayUniformUrl', label: '원정 유니폼', desc: '원정경기 공식 유니폼 이미지' },
  { key: 'specialUniformUrl', label: '특별 유니폼', desc: '스페셜·기념일 유니폼 이미지' },
  { key: 'mascotUrl', label: '마스코트', desc: '취임식·창단 발표·팬 이벤트 마스코트' },
];

export const ExpansionCreationWizard: React.FC<ExpansionCreationWizardProps> = ({
  defaultEditorEnabled = false,
  onCancel,
  onConfirmExpansion,
}) => {
  const [stepIdx, setStepIdx] = useState(0); // 0..7 -> Wizard steps 2..9
  const [regionId, setRegionId] = useState<ExpansionRegionId>('성남');
  const [customRegionName, setCustomRegionName] = useState('');
  const defaultCorp = REAL_PARENT_COMPANIES.find((c) => c.id === 'corp-naver') ?? REAL_PARENT_COMPANIES[0];
  const [parentCompanyId, setParentCompanyId] = useState<string | undefined>(defaultCorp.id);
  const [parentCompanyName, setParentCompanyName] = useState(defaultCorp.name);
  const [parentCompanyTier, setParentCompanyTier] = useState<ParentCompanyTier>(defaultCorp.tier);
  const [corporateCapitalBillion, setCorporateCapitalBillion] = useState(defaultCorp.suggestedCapitalBillion);
  const [companyTierFilter, setCompanyTierFilter] = useState<'전체' | ParentCompanyTier>('전체');
  const [companySearch, setCompanySearch] = useState('');
  const [hasOperatingPlan, setHasOperatingPlan] = useState(true);
  const [hasTrainingFacility, setHasTrainingFacility] = useState(true);

  const [name, setName] = useState('성남 팔콘스');
  const [englishName, setEnglishName] = useState('SEONGNAM FALCONS');
  const [shortName, setShortName] = useState('성남');
  const [gmName, setGmName] = useState('창단 단장');
  const [clubGoal, setClubGoal] = useState<ExpansionClubGoal>('가을야구 조기 진출');
  const [primaryColor, setPrimaryColor] = useState('#0EA5E9');
  const [secondaryColor, setSecondaryColor] = useState('#0F172A');
  const [accentColor, setAccentColor] = useState('#F59E0B');
  const colorEffect = useMemo(
    () => resolveExpansionColorEffect(primaryColor, secondaryColor, accentColor),
    [primaryColor, secondaryColor, accentColor]
  );
  const [assets, setAssets] = useState<ExpansionClubAssets>({});

  const initialRegion = EXPANSION_REGION_PROFILES['성남'];
  const initialStadiumPreset = EXPANSION_BASE_STADIUM_PRESETS[0];
  const [stadiumPresetId, setStadiumPresetId] = useState<string>(initialStadiumPreset.id);
  const [hasPickedStadiumPreset, setHasPickedStadiumPreset] = useState(false);
  const [stadiumName, setStadiumName] = useState(initialRegion.defaultStadiumName);
  const [stadiumCapacity, setStadiumCapacity] = useState(initialStadiumPreset.recommendedCapacity);
  const [leftM, setLeftM] = useState(initialStadiumPreset.dimensions.leftM);
  const [centerM, setCenterM] = useState(initialStadiumPreset.dimensions.centerM);
  const [rightM, setRightM] = useState(initialStadiumPreset.dimensions.rightM);
  const [fenceHeightM, setFenceHeightM] = useState(initialStadiumPreset.dimensions.fenceHeightM);

  const [difficulty, setDifficulty] = useState<GameDifficulty>('어려움');
  const [editorEnabled, setEditorEnabled] = useState(defaultEditorEnabled);
  const [uploadingKey, setUploadingKey] = useState<string | null>(null);
  const [notice, setNotice] = useState<{ tone: 'ok' | 'err'; text: string } | null>(null);
  const [approvalResult, setApprovalResult] = useState<ExpansionApprovalEvaluation | null>(null);

  const selectedRegion = EXPANSION_REGION_PROFILES[regionId] ?? EXPANSION_REGION_PROFILES['기타'];
  const cityLabel = regionId === '기타' ? customRegionName.trim() || '신규 연고지' : selectedRegion.name;
  const selectedCompanyPreset = useMemo(
    () => findRealParentCompanyById(parentCompanyId),
    [parentCompanyId]
  );
  const selectedCompanyLogoUrl = useMemo(
    () => (selectedCompanyPreset ? buildRealCompanyLogoDataUrl(selectedCompanyPreset) : undefined),
    [selectedCompanyPreset]
  );
  const selectedStadiumPreset = useMemo(
    () => findExpansionStadiumPreset(stadiumPresetId, { baseOnly: true }),
    [stadiumPresetId]
  );

  const filteredCompanies = useMemo(() => {
    const q = companySearch.trim().toLowerCase();
    return REAL_PARENT_COMPANIES.filter((c) => {
      if (companyTierFilter !== '전체' && c.tier !== companyTierFilter) return false;
      if (!q) return true;
      return (
        c.name.toLowerCase().includes(q) ||
        c.englishName.toLowerCase().includes(q) ||
        c.industry.toLowerCase().includes(q)
      );
    });
  }, [companyTierFilter, companySearch]);

  const handleSelectParentCompany = (corp: RealParentCompanyPreset) => {
    setParentCompanyId(corp.id);
    setParentCompanyName(corp.name);
    setParentCompanyTier(corp.tier);
    setCorporateCapitalBillion(corp.suggestedCapitalBillion);
  };

  const handleApplyCompanyColors = (corp: RealParentCompanyPreset) => {
    setPrimaryColor(corp.brandColor);
    setSecondaryColor(corp.brandSecondary);
    setAccentColor(corp.brandAccent);
    setNotice({ tone: 'ok', text: `${corp.name} 브랜드 컬러가 구단 대표 색상에 반영되었습니다.` });
  };

  const handleSelectStadiumPreset = (preset: ExpansionStadiumPreset) => {
    setStadiumPresetId(preset.id);
    setHasPickedStadiumPreset(true);
    setStadiumCapacity(preset.recommendedCapacity);
    setLeftM(preset.dimensions.leftM);
    setCenterM(preset.dimensions.centerM);
    setRightM(preset.dimensions.rightM);
    setFenceHeightM(preset.dimensions.fenceHeightM);
  };

  const draftProfile: ExpansionClubProfile = useMemo(
    () => ({
      franchiseId: 'KBO-EXP-2027-PREVIEW',
      teamId: '신생',
      foundedYear: 2027,
      name,
      englishName,
      shortName,
      regionId,
      customRegionName: regionId === '기타' ? customRegionName : undefined,
      cityLabel,
      parentCompanyId,
      parentCompanyName,
      parentCompanyTier,
      parentCompanyLogoUrl: selectedCompanyLogoUrl,
      primaryColor,
      secondaryColor,
      accentColor,
      assets,
      stadiumPresetId: selectedStadiumPreset.id,
      stadiumImagePath: selectedStadiumPreset.imagePath,
      stadiumName,
      stadiumCapacity,
      stadiumDimensions: { leftM, centerM, rightM, fenceHeightM, isDome: selectedStadiumPreset.isDome },
      clubGoal,
      gmName: gmName.trim() || '창단 단장',
    }),
    [
      name,
      englishName,
      shortName,
      regionId,
      customRegionName,
      cityLabel,
      parentCompanyId,
      parentCompanyName,
      parentCompanyTier,
      selectedCompanyLogoUrl,
      primaryColor,
      secondaryColor,
      accentColor,
      assets,
      selectedStadiumPreset,
      stadiumName,
      stadiumCapacity,
      leftM,
      centerM,
      rightM,
      fenceHeightM,
      clubGoal,
      gmName,
    ]
  );

  const validation = useMemo(() => validateExpansionClubProfile(draftProfile), [draftProfile]);
  const tierMeta = PARENT_COMPANY_TIER_OPERATING_BUDGET[parentCompanyTier];
  const support2027 = computeExpansionSpecialSupportForSeason(2027, tierMeta.baseBudgetBillion);
  const support2028 = computeExpansionSpecialSupportForSeason(2028, tierMeta.baseBudgetBillion);

  const defaultMainLogo = useMemo(
    () => buildDefaultExpansionLogoDataUrl(draftProfile, 'main'),
    [draftProfile]
  );
  const defaultHomeUniform = useMemo(
    () => buildDefaultExpansionUniformDataUrl(draftProfile, 'home'),
    [draftProfile]
  );
  const defaultAwayUniform = useMemo(
    () => buildDefaultExpansionUniformDataUrl(draftProfile, 'away'),
    [draftProfile]
  );
  const defaultSpecialUniform = useMemo(
    () => buildDefaultExpansionUniformDataUrl(draftProfile, 'special'),
    [draftProfile]
  );

  const handleSelectRegion = (rid: ExpansionRegionId) => {
    setRegionId(rid);
    const prof = EXPANSION_REGION_PROFILES[rid];
    setStadiumName(prof.defaultStadiumName);
    if (!hasPickedStadiumPreset) {
      setStadiumCapacity(prof.defaultStadiumCapacity);
    }
    if (rid !== '기타') {
      setShortName(rid);
      setName(`${rid} 웨이브스`);
      setEnglishName(`${rid.toUpperCase()} CLUB`);
    }
  };

  // 심사 대상 조건(구단 정보·자본금·시설·운영계획)이 변경되면 이전 승인 캐시를 무효화해 재심사를 보장
  useEffect(() => {
    setApprovalResult(null);
  }, [draftProfile, corporateCapitalBillion, hasOperatingPlan, hasTrainingFacility]);

  const handleAssetUpload = async (
    key: keyof ExpansionClubAssets,
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setUploadingKey(key);
    setNotice(null);
    try {
      const dataUrl = await processExpansionAssetFile(file, key);
      setAssets((prev) => ({ ...prev, [key]: dataUrl }));
      setNotice({ tone: 'ok', text: '이미지가 보안 검증 및 최적화를 거쳐 정상 등록되었습니다.' });
    } catch (err) {
      setNotice({
        tone: 'err',
        text: err instanceof Error ? err.message : '이미지 업로드에 실패했습니다.',
      });
    } finally {
      setUploadingKey(null);
    }
  };

  const handleRunApproval = () => {
    const ev = evaluateExpansionApproval(draftProfile, {
      corporateCapitalBillion,
      hasOperatingPlan,
      hasTrainingFacility,
      foundingFundCommittedBillion: 500,
    });
    setApprovalResult(ev);
    if (ev.approved) {
      setNotice({
        tone: 'ok',
        text: `KBO 이사회 찬성 ${ev.approveCount}/10표로 제11구단 창단이 최종 가결되었습니다!`,
      });
      setStepIdx(7); // Step 9: 공식 승인 및 로고/유니폼 공개
    } else {
      setNotice({
        tone: 'err',
        text: `심사 미충족 항목(${ev.missingGuides.length}건)을 보완한 뒤 다시 심사를 진행해 주세요.`,
      });
    }
  };

  const handleFinalLaunch = () => {
    // 최종 창단 확정 시 캐시된 결과에 의존하지 않고 항상 최신 입력값으로 재심사
    const finalEval = evaluateExpansionApproval(draftProfile, {
      corporateCapitalBillion,
      hasOperatingPlan,
      hasTrainingFacility,
      foundingFundCommittedBillion: 500,
    });
    if (!finalEval.approved) {
      setApprovalResult(finalEval);
      setStepIdx(6);
      setNotice({ tone: 'err', text: '창단 심사 요건을 모두 충족해야 창단을 확정할 수 있습니다.' });
      return;
    }
    const finalProfile: ExpansionClubProfile = {
      ...draftProfile,
      franchiseId: `KBO-EXP-2027-${Date.now().toString(36).toUpperCase()}`,
    };
    onConfirmExpansion(finalProfile, finalEval, { difficulty, editorEnabled });
  };

  const currentStepMeta = WIZARD_STEPS[stepIdx];

  return (
    <div className="min-h-screen bg-slate-100 dark:bg-slate-950 text-slate-900 dark:text-slate-100 pb-16">
      <div
        className="h-1.5 w-full"
        style={{ background: `linear-gradient(90deg, ${primaryColor}, ${secondaryColor}, ${accentColor})` }}
      />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 space-y-5">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <img
              src={assets.mainLogoUrl || defaultMainLogo}
              alt="신생 구단 로고"
              className="w-12 h-12 rounded-xl object-contain bg-white/95 dark:bg-slate-900 p-1 border border-slate-200 dark:border-slate-700 shadow"
            />
            <div>
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 rounded-full bg-sky-500/15 text-sky-700 dark:text-sky-300 text-[11px] font-extrabold">
                  제11구단 창단 · 2027시즌 즉시 1군 참가
                </span>
                <span className="text-xs font-mono-stats text-slate-500">
                  {currentStepMeta.step}단계 / 23단계
                </span>
              </div>
              <h1 className="text-xl sm:text-2xl font-black tracking-tight">
                나만의 구단 창단 — {currentStepMeta.label}
              </h1>
            </div>
          </div>

          <button
            type="button"
            onClick={onCancel}
            className="px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-bold inline-flex items-center gap-1.5 hover:bg-slate-50 dark:hover:bg-slate-800"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>메인 화면으로</span>
          </button>
        </div>

        {/* Stepper */}
        <div className="flex flex-wrap gap-1.5 p-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
          {WIZARD_STEPS.map((st, idx) => {
            const isActive = idx === stepIdx;
            const isPast = idx < stepIdx;
            const locked = idx === 7 && !approvalResult?.approved;
            return (
              <button
                key={st.key}
                type="button"
                disabled={locked}
                onClick={() => setStepIdx(idx)}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-bold transition-all inline-flex items-center gap-1.5 disabled:opacity-40 ${
                  isActive
                    ? 'bg-sky-600 text-white shadow-xs'
                    : isPast
                    ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                <span className="font-mono-stats text-[10px]">{st.step}.</span>
                <span>{st.label}</span>
              </button>
            );
          })}
        </div>

        {notice && (
          <div
            className={`p-3 rounded-xl border text-xs font-semibold flex items-center gap-2 ${
              notice.tone === 'err'
                ? 'border-rose-500/40 bg-rose-500/10 text-rose-700 dark:text-rose-300'
                : 'border-emerald-500/40 bg-emerald-500/10 text-emerald-800 dark:text-emerald-300'
            }`}
          >
            {notice.tone === 'err' ? (
              <AlertTriangle className="w-4 h-4 shrink-0" />
            ) : (
              <CheckCircle2 className="w-4 h-4 shrink-0" />
            )}
            <span>{notice.text}</span>
          </div>
        )}

        {/* ================= STEP 2: 연고지 선택 ================= */}
        {stepIdx === 0 && (
          <div className="space-y-4">
            <div className="gm-card p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-base font-black flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-sky-500" />
                    <span>연고지 선택 (13개 지역 · 도시 인구만으로 창단 제한 없음)</span>
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    시장 규모, 잠재 팬덤, 지역 후원, 지자체 지원, 야구 인프라, FA 선호도, 원정 이동 부담 및 지역 라이벌이 달라집니다.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {EXPANSION_REGION_LIST.map((reg) => {
                  const active = regionId === reg.id;
                  return (
                    <button
                      key={reg.id}
                      type="button"
                      onClick={() => handleSelectRegion(reg.id)}
                      className={`text-left p-3.5 rounded-xl border transition-all space-y-2 ${
                        active
                          ? 'border-sky-500 bg-sky-500/10 ring-2 ring-sky-500/25'
                          : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 hover:border-slate-400'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-black text-sm">{reg.name}</span>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                          {reg.province}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-snug">
                        {reg.summary}
                      </p>
                      <div className="grid grid-cols-3 gap-1.5 text-[10px] font-mono-stats pt-1 border-t border-slate-200/70 dark:border-slate-800">
                        <div>시장 {reg.marketSizeScore}</div>
                        <div>팬덤 {reg.potentialFandomScore}</div>
                        <div>지자체 {reg.municipalSupportScore}</div>
                        <div>기업후원 {reg.localSponsorScore}</div>
                        <div>FA선호 {reg.playerFaAppealScore}</div>
                        <div>이동부담 {reg.travelBurdenScore}</div>
                      </div>
                      <div className="text-[10px] text-slate-500">
                        예상 평균 관중 {reg.baseAvgAttendance.toLocaleString()}명 · 라이벌:{' '}
                        {reg.regionalRivals.map((r) => KBO_TEAMS[r].shortName).join(', ')}
                      </div>
                    </button>
                  );
                })}
              </div>

              {regionId === '기타' && (
                <div className="p-3.5 rounded-xl border border-sky-500/40 bg-sky-500/5">
                  <label className="block space-y-1 text-xs">
                    <span className="font-bold">사용자 지정 연고지 도시명 *</span>
                    <input
                      type="text"
                      value={customRegionName}
                      onChange={(e) => setCustomRegionName(e.target.value)}
                      placeholder="예: 포항시, 세종특별자치시, 여수시, 김해시 등"
                      className="w-full max-w-md px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
                    />
                  </label>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ================= STEP 3: 모기업 및 규모 ================= */}
        {stepIdx === 1 && (
          <div className="gm-card p-5 space-y-5 text-xs">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="text-base font-black flex items-center gap-2">
                  <Building2 className="w-4 h-4 text-sky-500" />
                  <span>실존 모기업 선택 및 운영 주체 규모 설정</span>
                </h2>
                <p className="text-slate-500 mt-0.5">
                  실제 국내 대표 기업·컨소시엄({REAL_PARENT_COMPANIES.length}곳) 중에서 모기업을 선택하거나 직접 기업명을 입력할 수 있습니다. 초기 창단 자금 500억 원은 모기업이 별도 부담하며 연간 운영비(110~180억 원)와 분리 관리됩니다.
                </p>
              </div>
              {selectedCompanyPreset && selectedCompanyLogoUrl && (
                <div className="flex items-center gap-2.5 px-3 py-2 rounded-xl border border-sky-500/40 bg-sky-500/10">
                  <img
                    src={selectedCompanyLogoUrl}
                    alt={selectedCompanyPreset.name}
                    className="w-10 h-10 rounded-lg object-contain shadow-xs shrink-0"
                  />
                  <div className="min-w-0">
                    <div className="font-black text-slate-900 dark:text-white flex items-center gap-1.5">
                      <span>{selectedCompanyPreset.name}</span>
                      <span className="text-[10px] px-1.5 py-0.5 rounded bg-sky-600 text-white font-bold">
                        {selectedCompanyPreset.tier}
                      </span>
                    </div>
                    <div className="text-[10px] text-slate-600 dark:text-slate-300">
                      {selectedCompanyPreset.industry}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleApplyCompanyColors(selectedCompanyPreset)}
                    className="ml-1 px-2.5 py-1.5 rounded-lg bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-[10px] font-extrabold hover:opacity-90 cursor-pointer shrink-0"
                  >
                    브랜드 컬러 적용
                  </button>
                </div>
              )}
            </div>

            {/* 실존 기업 필터 & 검색 */}
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap gap-1.5">
                  {(['전체', '대기업', '중견기업', '중소기업', '시민구단'] as const).map((tf) => {
                    const count =
                      tf === '전체'
                        ? REAL_PARENT_COMPANIES.length
                        : REAL_PARENT_COMPANIES.filter((c) => c.tier === tf).length;
                    return (
                      <button
                        key={tf}
                        type="button"
                        onClick={() => setCompanyTierFilter(tf)}
                        className={`px-2.5 py-1 rounded-lg font-bold border transition-colors cursor-pointer ${
                          companyTierFilter === tf
                            ? 'bg-sky-600 text-white border-sky-600'
                            : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                        }`}
                      >
                        {tf} ({count})
                      </button>
                    );
                  })}
                </div>
                <input
                  type="text"
                  value={companySearch}
                  onChange={(e) => setCompanySearch(e.target.value)}
                  placeholder="기업명 · 업종 검색 (예: 현대, 네이버, 카카오, 넥슨)"
                  className="w-full sm:w-64 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 max-h-[340px] overflow-y-auto pr-1">
                {filteredCompanies.map((corp) => {
                  const active = parentCompanyId === corp.id && parentCompanyName === corp.name;
                  const logoUrl = buildRealCompanyLogoDataUrl(corp);
                  return (
                    <button
                      key={corp.id}
                      type="button"
                      onClick={() => handleSelectParentCompany(corp)}
                      className={`p-3 rounded-xl border text-left transition-all flex items-start gap-3 cursor-pointer ${
                        active
                          ? 'border-sky-500 bg-sky-500/10 ring-2 ring-sky-500/25'
                          : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 hover:border-slate-400'
                      }`}
                    >
                      <img
                        src={logoUrl}
                        alt={corp.name}
                        className="w-12 h-12 rounded-xl object-contain shrink-0 shadow-xs"
                      />
                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex items-center justify-between gap-1.5">
                          <span className="font-black text-sm text-slate-900 dark:text-white truncate">
                            {corp.name}
                          </span>
                          <span
                            className={`px-1.5 py-0.5 rounded text-[10px] font-bold shrink-0 ${
                              corp.tier === '대기업'
                                ? 'bg-indigo-500/15 text-indigo-700 dark:text-indigo-300'
                                : corp.tier === '중견기업'
                                ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                                : corp.tier === '중소기업'
                                ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
                                : 'bg-sky-500/15 text-sky-700 dark:text-sky-300'
                            }`}
                          >
                            {corp.tier}
                          </span>
                        </div>
                        <div className="text-[10px] font-semibold text-slate-500 dark:text-slate-400 truncate">
                          {corp.englishName} · {corp.industry}
                        </div>
                        <p className="text-[10px] text-slate-600 dark:text-slate-300 leading-snug line-clamp-2">
                          {corp.summary}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-200 dark:border-slate-800">
              <label className="space-y-1">
                <span className="font-bold">모기업 · 운영 주체명 (직접 입력 가능) *</span>
                <input
                  type="text"
                  value={parentCompanyName}
                  onChange={(e) => {
                    const val = e.target.value;
                    setParentCompanyName(val);
                    const matched = REAL_PARENT_COMPANIES.find((c) => c.name === val.trim());
                    setParentCompanyId(matched?.id);
                  }}
                  placeholder="예: 현대자동차, 네이버, 카카오, HD현대, 대한항공"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm font-bold"
                />
              </label>
              <label className="space-y-1">
                <span className="font-bold">법인 자본금 (최소 10억 원 이상)</span>
                <input
                  type="number"
                  min={5}
                  max={500}
                  value={corporateCapitalBillion}
                  onChange={(e) => setCorporateCapitalBillion(Number(e.target.value) || 0)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 font-mono-stats text-sm font-bold"
                />
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {(['대기업', '중견기업', '중소기업', '시민구단'] as ParentCompanyTier[]).map((tier) => {
                const meta = PARENT_COMPANY_TIER_OPERATING_BUDGET[tier];
                const sup27 = computeExpansionSpecialSupportForSeason(2027, meta.baseBudgetBillion);
                const active = parentCompanyTier === tier;
                return (
                  <button
                    key={tier}
                    type="button"
                    onClick={() => setParentCompanyTier(tier)}
                    className={`p-4 rounded-xl border text-left space-y-2 transition-all ${
                      active
                        ? 'border-sky-500 bg-sky-500/10 ring-2 ring-sky-500/25'
                        : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 hover:border-slate-400'
                    }`}
                  >
                    <div className="font-black text-sm">{tier}</div>
                    <div className="font-mono-stats text-lg font-black text-sky-600 dark:text-sky-400">
                      연 {meta.baseBudgetBillion}억 원
                    </div>
                    <div className="text-[11px] text-emerald-700 dark:text-emerald-300 font-bold">
                      2027 특별지원 +{sup27.supportBillion}억 → 실운영 {sup27.effectiveBudgetBillion}억
                    </div>
                    <p className="text-[11px] text-slate-500 leading-snug">{meta.description}</p>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* ================= STEP 4: 구단명 및 기본 정보 ================= */}
        {stepIdx === 2 && (
          <div className="gm-card p-5 space-y-4 text-xs">
            <div>
              <h2 className="text-base font-black flex items-center gap-2">
                <Palette className="w-4 h-4 text-sky-500" />
                <span>구단명 · 약칭 · 대표 색상 · 운영 목표 (창단 연도: 2027년)</span>
              </h2>
              <p className="text-slate-500 mt-0.5">
                기존 KBO 10개 구단과 중복되지 않는 고유 구단명을 입력해 주세요. 창단 시 영구 구단 ID가 발급되어 이후 개명/이전에도 역사가 보존됩니다.
              </p>
            </div>

            {!validation.valid && (
              <div className="p-3 rounded-xl border border-amber-500/40 bg-amber-500/10 text-amber-800 dark:text-amber-300 space-y-1">
                {validation.errors.map((err, i) => (
                  <div key={i} className="font-bold">
                    • {err}
                  </div>
                ))}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
              <label className="space-y-1">
                <span className="font-bold">구단명 *</span>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 font-bold"
                />
              </label>
              <label className="space-y-1">
                <span className="font-bold">영문 구단명 *</span>
                <input
                  type="text"
                  value={englishName}
                  onChange={(e) => setEnglishName(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 font-mono-stats"
                />
              </label>
              <label className="space-y-1">
                <span className="font-bold">구단 약칭 (1~6자) *</span>
                <input
                  type="text"
                  value={shortName}
                  onChange={(e) => setShortName(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 font-bold"
                />
              </label>
              <label className="space-y-1">
                <span className="font-bold">단장 이름</span>
                <input
                  type="text"
                  value={gmName}
                  onChange={(e) => setGmName(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
                />
              </label>
              <label className="space-y-1">
                <span className="font-bold">구단 운영 목표</span>
                <select
                  value={clubGoal}
                  onChange={(e) => setClubGoal(e.target.value as ExpansionClubGoal)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 font-bold"
                >
                  {CLUB_GOALS.map((g) => (
                    <option key={g} value={g}>
                      {g}
                    </option>
                  ))}
                </select>
              </label>
              <label className="space-y-1">
                <span className="font-bold">난이도</span>
                <select
                  value={difficulty}
                  onChange={(e) => setDifficulty(e.target.value as GameDifficulty)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 font-bold"
                >
                  <option value="보통">보통</option>
                  <option value="어려움">어려움 (권장)</option>
                  <option value="극한">극한</option>
                  <option value="레전드">레전드 (리얼 하드코어)</option>
                </select>
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 pt-2">
              <label className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3">
                <div>
                  <div className="font-bold">메인 컬러</div>
                  <div className="font-mono-stats text-[11px] text-slate-500">{primaryColor}</div>
                </div>
                <input
                  type="color"
                  value={primaryColor}
                  onChange={(e) => setPrimaryColor(e.target.value)}
                  className="w-10 h-10 rounded cursor-pointer border-0 bg-transparent"
                />
              </label>
              <label className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3">
                <div>
                  <div className="font-bold">서브 컬러</div>
                  <div className="font-mono-stats text-[11px] text-slate-500">{secondaryColor}</div>
                </div>
                <input
                  type="color"
                  value={secondaryColor}
                  onChange={(e) => setSecondaryColor(e.target.value)}
                  className="w-10 h-10 rounded cursor-pointer border-0 bg-transparent"
                />
              </label>
              <label className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3">
                <div>
                  <div className="font-bold">보조(포인트) 컬러</div>
                  <div className="font-mono-stats text-[11px] text-slate-500">{accentColor}</div>
                </div>
                <input
                  type="color"
                  value={accentColor}
                  onChange={(e) => setAccentColor(e.target.value)}
                  className="w-10 h-10 rounded cursor-pointer border-0 bg-transparent"
                />
              </label>
            </div>

            {/* 팀 컬러별 8종 고유 창단 효과 프리셋 & 실시간 미리보기 */}
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/60 p-3.5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 font-extrabold text-slate-800 dark:text-slate-100">
                  <Sparkles className="w-3.5 h-3.5" style={{ color: colorEffect.ringColor }} />
                  <span>팀 컬러별 고유 창단 효과 (8종 자동 매칭)</span>
                </div>
                <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-slate-900 dark:bg-white text-white dark:text-slate-950">
                  {colorEffect.effectLabel}
                </span>
              </div>

              {/* 8색 빠른 테마 프리셋 */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                {EXPANSION_COLOR_PRESETS.map((preset) => {
                  const isCurrent = colorEffect.family === preset.id;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => {
                        setPrimaryColor(preset.primary);
                        setSecondaryColor(preset.secondary);
                        setAccentColor(preset.accent);
                      }}
                      className={`px-2.5 py-1.5 rounded-lg border text-left transition-all flex items-center gap-2 cursor-pointer ${
                        isCurrent
                          ? 'border-slate-900 dark:border-white bg-white dark:bg-slate-800 shadow-xs'
                          : 'border-slate-200 dark:border-slate-700/80 bg-white/70 dark:bg-slate-950/50 hover:bg-white dark:hover:bg-slate-800/70'
                      }`}
                    >
                      <span
                        className="w-4 h-4 rounded-full shrink-0 border border-black/15"
                        style={{
                          background: `linear-gradient(135deg, ${preset.primary} 55%, ${preset.accent} 100%)`,
                        }}
                      />
                      <span className="min-w-0 leading-tight">
                        <span className="block text-[11px] font-bold text-slate-800 dark:text-slate-100 truncate">
                          {preset.name}
                        </span>
                        <span className="block text-[9px] text-slate-500 dark:text-slate-400 truncate">
                          {preset.effectName}
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* 실시간 창단 인트로 이펙트 미니 스테이지 */}
              <div
                className={`relative rounded-xl overflow-hidden px-4 py-4 flex flex-col sm:flex-row items-center gap-4 text-white border border-white/10 ${colorEffect.effectClass}`}
                style={{
                  ...colorEffect.cssVars,
                  background: colorEffect.backdrop,
                }}
              >
                <div className="relative w-24 h-24 shrink-0 flex items-center justify-center">
                  <div className="club-intro-aura-back" aria-hidden="true" />
                  <div className="club-intro-ring-outer" aria-hidden="true" />
                  <div className="club-intro-ring-inner" aria-hidden="true" />
                  <div className="club-intro-sweep" aria-hidden="true" />
                  <div className="relative z-10 w-13 h-13 rounded-full bg-white shadow-lg flex items-center justify-center p-1.5 overflow-hidden">
                    <img
                      src={assets.mainLogoUrl || defaultMainLogo}
                      alt={name}
                      className="w-full h-full object-contain"
                    />
                  </div>
                </div>
                <div className="text-center sm:text-left space-y-1 min-w-0">
                  <div
                    className="text-[10px] font-black tracking-[0.2em] uppercase"
                    style={{ color: colorEffect.ringColor }}
                  >
                    {colorEffect.badgeText} · LIVE PREVIEW
                  </div>
                  <div className="text-sm font-black text-white">
                    창단 시 적용 효과: {colorEffect.effectLabel}
                  </div>
                  <p className="text-[11px] text-slate-300 leading-relaxed">
                    {colorEffect.effectSubtitle}. 메인·보조 컬러를 바꾸면 창단 승인 및 출범 애니메이션 효과가 실시간으로 달라집니다.
                  </p>
                </div>
              </div>
            </div>

            <label className="flex items-center gap-2 pt-2 cursor-pointer">
              <input
                type="checkbox"
                checked={editorEnabled}
                onChange={(e) => setEditorEnabled(e.target.checked)}
                className="rounded"
              />
              <span className="font-bold">인게임 에디터 사용 허용 (로고·선수·재정 실시간 편집 가능)</span>
            </label>
          </div>
        )}

        {/* ================= STEP 5: 로고 및 유니폼 ================= */}
        {stepIdx === 3 && (
          <div className="gm-card p-5 space-y-4 text-xs">
            <div>
              <h2 className="text-base font-black flex items-center gap-2">
                <ImageIcon className="w-4 h-4 text-sky-500" />
                <span>로고 · 유니폼 · 마스코트 이미지 등록 (미등록 시 구단명·색상 기본 디자인 자동 적용)</span>
              </h2>
              <p className="text-slate-500 mt-0.5">
                PNG(투명 배경 지원)·JPG·WebP·SVG(보안 검증 적용) 형식을 지원하며, 이미지 비율을 유지해 저장됩니다.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
              {ASSET_SLOTS.map((slot) => {
                const uploadedUrl = assets[slot.key];
                const fallbackUrl =
                  slot.key === 'mainLogoUrl'
                    ? defaultMainLogo
                    : slot.key === 'subLogoUrl'
                    ? buildDefaultExpansionLogoDataUrl(draftProfile, 'sub')
                    : slot.key === 'wordmarkUrl'
                    ? buildDefaultExpansionLogoDataUrl(draftProfile, 'wordmark')
                    : slot.key === 'capLogoUrl'
                    ? buildDefaultExpansionLogoDataUrl(draftProfile, 'cap')
                    : slot.key === 'homeUniformUrl'
                    ? defaultHomeUniform
                    : slot.key === 'awayUniformUrl'
                    ? defaultAwayUniform
                    : slot.key === 'specialUniformUrl'
                    ? defaultSpecialUniform
                    : defaultMainLogo;

                return (
                  <div
                    key={slot.key}
                    className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 flex flex-col justify-between gap-2.5"
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className="font-black">{slot.label}</span>
                      <span
                        className={`px-1.5 py-0.5 rounded text-[9px] font-bold ${
                          uploadedUrl
                            ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                            : 'bg-slate-200 dark:bg-slate-800 text-slate-500'
                        }`}
                      >
                        {uploadedUrl ? '업로드됨' : '기본 디자인'}
                      </span>
                    </div>
                    <div className="h-28 rounded-lg bg-white/95 dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 flex items-center justify-center p-2 overflow-hidden">
                      <img
                        src={uploadedUrl || fallbackUrl}
                        alt={slot.label}
                        className="max-w-full max-h-full object-contain"
                      />
                    </div>
                    <p className="text-[10px] text-slate-500 leading-snug">{slot.desc}</p>
                    <div className="flex items-center gap-1.5">
                      <label className="flex-1 text-center px-2.5 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-500 text-white font-bold cursor-pointer inline-flex items-center justify-center gap-1">
                        <Upload className="w-3 h-3" />
                        <span>{uploadingKey === slot.key ? '처리 중...' : '업로드'}</span>
                        <input
                          type="file"
                          accept="image/png,image/jpeg,image/webp,image/svg+xml"
                          disabled={uploadingKey === slot.key}
                          onChange={(e) => void handleAssetUpload(slot.key, e)}
                          className="hidden"
                        />
                      </label>
                      {uploadedUrl && (
                        <button
                          type="button"
                          onClick={() =>
                            setAssets((prev) => {
                              const cp = { ...prev };
                              delete cp[slot.key];
                              return cp;
                            })
                          }
                          className="p-1.5 rounded-lg border border-rose-500/40 bg-rose-500/10 text-rose-600 dark:text-rose-300"
                          title="기본 디자인으로 복원"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ================= STEP 6: 홈구장 및 시설 ================= */}
        {stepIdx === 4 && (
          <div className="gm-card p-5 space-y-5 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-black">나만의 구단 기본 홈구장 선택 · 규격 및 훈련 시설 설정</h2>
                <p className="text-slate-500 mt-0.5">
                  창단 초기에는 기본 구장 3종 중 1곳을 선택해 시즌을 시작합니다. 구단 운영 자금과 팬덤을 키워 추후{' '}
                  <strong className="text-slate-700 dark:text-slate-200">구장 관리 → 신구장 건설</strong>에서 최신 신구장·돔구장으로 업그레이드할 수 있습니다.
                </p>
              </div>
              <span className="px-2.5 py-1 rounded-lg bg-sky-500/10 text-sky-700 dark:text-sky-300 font-bold text-[11px]">
                창단 초기 기본 구장 ({EXPANSION_BASE_STADIUM_PRESETS.length}종)
              </span>
            </div>

            {/* 창단 초기 기본 구장 3종 선택 갤러리 */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              {EXPANSION_BASE_STADIUM_PRESETS.map((preset) => {
                const active = selectedStadiumPreset.id === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => handleSelectStadiumPreset(preset)}
                    className={`text-left rounded-xl border p-3 transition-all space-y-2.5 cursor-pointer ${
                      active
                        ? 'border-sky-500 bg-sky-500/10 ring-2 ring-sky-500/25 shadow-md'
                        : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 hover:border-slate-400'
                    }`}
                  >
                    <StadiumImage
                      imagePath={preset.imagePath}
                      stadiumName={preset.label}
                      stadiumType={preset.stadiumType}
                      aspectClassName="h-36 sm:h-40"
                    />
                    <div className="space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-black text-sm text-slate-900 dark:text-white truncate">
                          {preset.label}
                        </span>
                        <span className="px-1.5 py-0.5 rounded text-[10px] font-extrabold shrink-0 bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                          {preset.stadiumType}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-snug">
                        {preset.description}
                      </p>
                      <div className="flex flex-wrap items-center justify-between gap-1 pt-1 border-t border-slate-200/70 dark:border-slate-800 text-[10px] font-mono-stats text-slate-600 dark:text-slate-300">
                        <span>추천 {preset.recommendedCapacity.toLocaleString()}석</span>
                        <span>
                          좌우 {preset.dimensions.leftM}m · 중앙 {preset.dimensions.centerM}m
                        </span>
                        <span className="font-bold text-sky-600 dark:text-sky-400">
                          시설 {preset.facilityGrade}점
                        </span>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* 추후 업그레이드 가능한 신구장 3종 미리보기 (잠금 안내) */}
            <div className="rounded-xl border border-dashed border-indigo-300/70 dark:border-indigo-800/70 bg-indigo-50/40 dark:bg-indigo-950/20 p-3.5 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 font-extrabold text-indigo-800 dark:text-indigo-200">
                  <Lock className="w-3.5 h-3.5" />
                  <span>향후 업그레이드 가능한 신구장 라인업 (창단 후 구장 관리에서 건설)</span>
                </div>
                <span className="text-[10px] font-bold text-indigo-600 dark:text-indigo-400">
                  구단 운영 중 신구장 건설 프로젝트로 해금
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {EXPANSION_NEW_STADIUM_PRESETS.map((preset) => (
                  <div
                    key={preset.id}
                    className="rounded-lg border border-slate-200/80 dark:border-slate-800 bg-white/70 dark:bg-slate-900/50 p-2.5 space-y-1.5 opacity-85"
                  >
                    <div className="relative">
                      <StadiumImage
                        imagePath={preset.imagePath}
                        stadiumName={preset.label}
                        stadiumType={preset.stadiumType}
                        aspectClassName="h-24"
                      />
                      <span className="absolute top-1.5 right-1.5 inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-slate-900/80 text-white text-[10px] font-bold">
                        <Lock className="w-2.5 h-2.5" />
                        신축 업그레이드
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-1.5">
                      <span className="font-bold text-xs text-slate-800 dark:text-slate-100 truncate">
                        {preset.label}
                      </span>
                      <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 shrink-0">
                        {preset.stadiumType}
                      </span>
                    </div>
                    <div className="text-[10px] text-slate-500 font-mono-stats">
                      {preset.recommendedCapacity.toLocaleString()}석 · 시설 {preset.facilityGrade}점
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 pt-2 border-t border-slate-200 dark:border-slate-800">
              <label className="space-y-1">
                <span className="font-bold">홈구장 이름 *</span>
                <input
                  type="text"
                  value={stadiumName}
                  onChange={(e) => setStadiumName(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 font-bold"
                />
              </label>
              <label className="space-y-1">
                <span className="font-bold flex items-center justify-between">
                  <span>홈구장 수용 인원</span>
                  <span className="text-[10px] font-mono-stats text-slate-500">
                    {KBO_STADIUM_SPEC_LIMITS.expansionCapacity.min.toLocaleString()}~
                    {KBO_STADIUM_SPEC_LIMITS.expansionCapacity.max.toLocaleString()}석
                  </span>
                </span>
                <input
                  type="number"
                  min={KBO_STADIUM_SPEC_LIMITS.expansionCapacity.min}
                  max={KBO_STADIUM_SPEC_LIMITS.expansionCapacity.max}
                  step={KBO_STADIUM_SPEC_LIMITS.expansionCapacity.step}
                  value={stadiumCapacity}
                  onChange={(e) => {
                    const v = Number(e.target.value);
                    if (Number.isFinite(v)) setStadiumCapacity(v);
                  }}
                  onBlur={() =>
                    setStadiumCapacity((prev) =>
                      Math.round(
                        Math.min(
                          KBO_STADIUM_SPEC_LIMITS.expansionCapacity.max,
                          Math.max(
                            KBO_STADIUM_SPEC_LIMITS.expansionCapacity.min,
                            Number.isFinite(prev) ? prev : 20000
                          )
                        ) / 100
                      ) * 100
                    )
                  }
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 font-mono-stats font-bold"
                />
                <input
                  type="range"
                  min={KBO_STADIUM_SPEC_LIMITS.expansionCapacity.min}
                  max={KBO_STADIUM_SPEC_LIMITS.expansionCapacity.max}
                  step={500}
                  value={Math.min(
                    KBO_STADIUM_SPEC_LIMITS.expansionCapacity.max,
                    Math.max(KBO_STADIUM_SPEC_LIMITS.expansionCapacity.min, stadiumCapacity || 20000)
                  )}
                  onChange={(e) => setStadiumCapacity(Number(e.target.value))}
                  className="w-full accent-sky-600"
                />
              </label>
              <label className="space-y-1">
                <span className="font-bold">구장 유형</span>
                <div className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 font-bold text-slate-700 dark:text-slate-200">
                  {selectedStadiumPreset.stadiumType} (창단 초기 기본 구장)
                </div>
                <p className="text-[10px] text-slate-500">
                  돔구장·신구장 업그레이드는 창단 후 구장 관리에서 진행 가능
                </p>
              </label>
              <label className="space-y-1">
                <span className="font-bold flex items-center justify-between">
                  <span>좌측 거리 (m)</span>
                  <span className="text-[10px] font-mono-stats text-slate-500">
                    {KBO_STADIUM_SPEC_LIMITS.leftM.min}~{KBO_STADIUM_SPEC_LIMITS.leftM.max}m
                  </span>
                </span>
                <input
                  type="number"
                  min={KBO_STADIUM_SPEC_LIMITS.leftM.min}
                  max={KBO_STADIUM_SPEC_LIMITS.leftM.max}
                  step={1}
                  value={leftM}
                  onChange={(e) => {
                    const v = Number(e.target.value);
                    if (Number.isFinite(v)) setLeftM(v);
                  }}
                  onBlur={() =>
                    setLeftM((prev) =>
                      Number(
                        Math.min(
                          KBO_STADIUM_SPEC_LIMITS.leftM.max,
                          Math.max(KBO_STADIUM_SPEC_LIMITS.leftM.min, Number.isFinite(prev) ? prev : 99)
                        ).toFixed(1)
                      )
                    )
                  }
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 font-mono-stats"
                />
              </label>
              <label className="space-y-1">
                <span className="font-bold flex items-center justify-between">
                  <span>중앙 거리 (m)</span>
                  <span className="text-[10px] font-mono-stats text-slate-500">
                    {KBO_STADIUM_SPEC_LIMITS.centerM.min}~{KBO_STADIUM_SPEC_LIMITS.centerM.max}m
                  </span>
                </span>
                <input
                  type="number"
                  min={KBO_STADIUM_SPEC_LIMITS.centerM.min}
                  max={KBO_STADIUM_SPEC_LIMITS.centerM.max}
                  step={1}
                  value={centerM}
                  onChange={(e) => {
                    const v = Number(e.target.value);
                    if (Number.isFinite(v)) setCenterM(v);
                  }}
                  onBlur={() =>
                    setCenterM((prev) =>
                      Number(
                        Math.min(
                          KBO_STADIUM_SPEC_LIMITS.centerM.max,
                          Math.max(
                            Math.max(
                              KBO_STADIUM_SPEC_LIMITS.centerM.min,
                              Math.max(leftM, rightM) + KBO_STADIUM_SPEC_LIMITS.minCenterLeadOverCornerM
                            ),
                            Number.isFinite(prev) ? prev : 122
                          )
                        ).toFixed(1)
                      )
                    )
                  }
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 font-mono-stats"
                />
              </label>
              <label className="space-y-1">
                <span className="font-bold flex items-center justify-between">
                  <span>우측 거리 (m)</span>
                  <span className="text-[10px] font-mono-stats text-slate-500">
                    {KBO_STADIUM_SPEC_LIMITS.rightM.min}~{KBO_STADIUM_SPEC_LIMITS.rightM.max}m
                  </span>
                </span>
                <input
                  type="number"
                  min={KBO_STADIUM_SPEC_LIMITS.rightM.min}
                  max={KBO_STADIUM_SPEC_LIMITS.rightM.max}
                  step={1}
                  value={rightM}
                  onChange={(e) => {
                    const v = Number(e.target.value);
                    if (Number.isFinite(v)) setRightM(v);
                  }}
                  onBlur={() =>
                    setRightM((prev) =>
                      Number(
                        Math.min(
                          KBO_STADIUM_SPEC_LIMITS.rightM.max,
                          Math.max(KBO_STADIUM_SPEC_LIMITS.rightM.min, Number.isFinite(prev) ? prev : 99)
                        ).toFixed(1)
                      )
                    )
                  }
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 font-mono-stats"
                />
              </label>
              <label className="space-y-1">
                <span className="font-bold flex items-center justify-between">
                  <span>외야 펜스 높이 (m)</span>
                  <span className="text-[10px] font-mono-stats text-slate-500">
                    {KBO_STADIUM_SPEC_LIMITS.fenceHeightM.min.toFixed(1)}~
                    {KBO_STADIUM_SPEC_LIMITS.fenceHeightM.max.toFixed(1)}m
                  </span>
                </span>
                <input
                  type="number"
                  min={KBO_STADIUM_SPEC_LIMITS.fenceHeightM.min}
                  max={KBO_STADIUM_SPEC_LIMITS.fenceHeightM.max}
                  step={0.1}
                  value={fenceHeightM}
                  onChange={(e) => {
                    const v = Number(e.target.value);
                    if (Number.isFinite(v)) setFenceHeightM(v);
                  }}
                  onBlur={() =>
                    setFenceHeightM((prev) =>
                      Number(
                        Math.min(
                          KBO_STADIUM_SPEC_LIMITS.fenceHeightM.max,
                          Math.max(
                            KBO_STADIUM_SPEC_LIMITS.fenceHeightM.min,
                            Number.isFinite(prev) ? prev : 3.2
                          )
                        ).toFixed(1)
                      )
                    )
                  }
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 font-mono-stats"
                />
              </label>
            </div>

            {(() => {
              const specErrs = validateStadiumSpecRules({
                capacity: stadiumCapacity,
                capacityRange: KBO_STADIUM_SPEC_LIMITS.expansionCapacity,
                leftM,
                centerM,
                rightM,
                fenceHeightM,
              });
              const previewDims = sanitizeStadiumDimensionsInput({
                leftM,
                centerM,
                rightM,
                fenceHeightM,
              });
              const pf = computeParkFactorsFromSpec(
                previewDims,
                selectedStadiumPreset.stadiumType,
                '천연잔디'
              );
              const pfLabel =
                pf.runs >= 104 ? '타자친화 구장' : pf.runs <= 96 ? '투수친화 구장' : '투·타 균형 구장';
              return (
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 text-[11px]">
                    <span className="text-slate-600 dark:text-slate-300">
                      KBO 창단 규격: 수용 {KBO_STADIUM_SPEC_LIMITS.expansionCapacity.min.toLocaleString()}~
                      {KBO_STADIUM_SPEC_LIMITS.expansionCapacity.max.toLocaleString()}석 · 좌/우{' '}
                      {KBO_STADIUM_SPEC_LIMITS.leftM.min}~{KBO_STADIUM_SPEC_LIMITS.leftM.max}m (좌우 차 ≤
                      {KBO_STADIUM_SPEC_LIMITS.maxCornerAsymmetryM}m) · 중앙 {KBO_STADIUM_SPEC_LIMITS.centerM.min}~
                      {KBO_STADIUM_SPEC_LIMITS.centerM.max}m · 펜스 {KBO_STADIUM_SPEC_LIMITS.fenceHeightM.min.toFixed(1)}~
                      {KBO_STADIUM_SPEC_LIMITS.fenceHeightM.max.toFixed(1)}m
                    </span>
                    <span className="font-mono-stats font-bold text-sky-700 dark:text-sky-300">
                      예상 성향: {pfLabel} (득점 PF {pf.runs} · 홈런 PF {pf.hr})
                    </span>
                  </div>
                  {specErrs.length > 0 && (
                    <div className="p-2.5 rounded-lg border border-amber-500/50 bg-amber-50/90 dark:bg-amber-950/35 text-amber-900 dark:text-amber-200 flex flex-wrap items-center justify-between gap-2 text-[11px]">
                      <div className="space-y-0.5">
                        {specErrs.map((errMsg, idx) => (
                          <div key={idx} className="font-semibold">
                            • {errMsg}
                          </div>
                        ))}
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setStadiumCapacity(
                            Math.round(
                              Math.min(
                                KBO_STADIUM_SPEC_LIMITS.expansionCapacity.max,
                                Math.max(
                                  KBO_STADIUM_SPEC_LIMITS.expansionCapacity.min,
                                  Number.isFinite(stadiumCapacity) ? stadiumCapacity : 20000
                                )
                              ) / 100
                            ) * 100
                          );
                          const fixed = sanitizeStadiumDimensionsInput({
                            leftM,
                            centerM,
                            rightM,
                            fenceHeightM,
                          });
                          setLeftM(fixed.leftM);
                          setCenterM(fixed.centerM);
                          setRightM(fixed.rightM);
                          setFenceHeightM(fixed.fenceHeightM);
                        }}
                        className="px-2.5 py-1 rounded bg-amber-600 hover:bg-amber-700 text-white font-bold cursor-pointer shrink-0"
                      >
                        KBO 규격 자동 보정
                      </button>
                    </div>
                  )}
                </div>
              );
            })()}

            <div className="flex flex-wrap gap-4 pt-2 border-t border-slate-200 dark:border-slate-800">
              <label className="flex items-center gap-2 cursor-pointer font-bold">
                <input
                  type="checkbox"
                  checked={hasTrainingFacility}
                  onChange={(e) => setHasTrainingFacility(e.target.checked)}
                />
                <span>2군 전용 훈련장 · 실내 연습장 · 웨이트/재활 시설 확보 확정 (창단 준비비 70억 배정)</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer font-bold">
                <input
                  type="checkbox"
                  checked={hasOperatingPlan}
                  onChange={(e) => setHasOperatingPlan(e.target.checked)}
                />
                <span>KBO 5년 장기 구단 운영 계획서 제출 확정</span>
              </label>
            </div>
          </div>
        )}

        {/* ================= STEP 7: 창단 자금 및 연간 운영비 확인 ================= */}
        {stepIdx === 5 && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 text-xs">
            <div className="gm-card p-5 space-y-3">
              <h2 className="text-base font-black flex items-center gap-2">
                <Coins className="w-4 h-4 text-amber-500" />
                <span>초기 창단 자금 500억 원 (모기업 별도 출연 · 연간 운영비 완전 분리)</span>
              </h2>
              <div className="divide-y divide-slate-200 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
                {[
                  ['KBO 가입금', `${EXPANSION_FOUNDING_FUND_BREAKDOWN.kboJoinFeeBillion}억 원`, '가입 승인 시 정산'],
                  ['야구발전기금', `${EXPANSION_FOUNDING_FUND_BREAKDOWN.baseballDevelopmentFundBillion}억 원`, 'KBO 리그 발전 출연'],
                  ['가입 예치금 (제한 자금)', `${EXPANSION_FOUNDING_FUND_BREAKDOWN.securityDepositBillion}억 원`, '5년 참가 유지 시 반환'],
                  ['창단 특별 지명 보상금', `${EXPANSION_FOUNDING_FUND_BREAKDOWN.specialDraftCompBudgetBillion}억 원`, '기존 10구단 × 10억 원'],
                  ['초기 선수단 구성비', `${EXPANSION_FOUNDING_FUND_BREAKDOWN.initialRosterFundBillion}억 원`, 'FA·신인 초기 계약금 전용'],
                  ['훈련 시설 및 구장 준비비', `${EXPANSION_FOUNDING_FUND_BREAKDOWN.facilityPrepFundBillion}억 원`, '홈구장·2군 훈련장 정비'],
                ].map(([label, amt, note]) => (
                  <div key={label} className="px-3.5 py-2.5 flex items-center justify-between gap-2 bg-white dark:bg-slate-900/50">
                    <div>
                      <div className="font-bold">{label}</div>
                      <div className="text-[10px] text-slate-500">{note}</div>
                    </div>
                    <span className="font-mono-stats font-black text-sm">{amt}</span>
                  </div>
                ))}
                <div className="px-3.5 py-3 flex items-center justify-between bg-slate-900 text-white font-black">
                  <span>총 창단 자금 (연간 운영비와 분리)</span>
                  <span className="font-mono-stats text-base text-amber-400">500억 원</span>
                </div>
              </div>
            </div>

            <div className="gm-card p-5 space-y-4">
              <h2 className="text-base font-black">연간 운영비 & 신생 구단 특례 규정 확인</h2>
              <div className="p-3.5 rounded-xl border border-sky-500/30 bg-sky-500/10 space-y-1.5">
                <div className="font-bold">선택 모기업 규모: {parentCompanyName} ({parentCompanyTier})</div>
                <div className="font-mono-stats text-sm">
                  • 기본 연간 운영비: <strong>{tierMeta.baseBudgetBillion}억 원</strong>
                </div>
                <div className="font-mono-stats text-sm text-emerald-700 dark:text-emerald-300">
                  • 2027시즌 특별 지원: +{support2027.supportBillion}억 → <strong>총 {support2027.effectiveBudgetBillion}억 원</strong> (상한 180억)
                </div>
                <div className="font-mono-stats text-sm text-emerald-700 dark:text-emerald-300">
                  • 2028시즌 특별 지원: +{support2028.supportBillion}억 → <strong>총 {support2028.effectiveBudgetBillion}억 원</strong> (2029년 지원 종료)
                </div>
              </div>

              <div className="space-y-2 p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60">
                <div className="font-black text-slate-800 dark:text-slate-100">제11구단 2027시즌 핵심 규정</div>
                <ul className="space-y-1 text-[11px] text-slate-600 dark:text-slate-300">
                  <li>• <strong>2027시즌 즉시 1군 참가</strong> (퓨처스 의무 대기 기간 없음 · 11구단 팀당 140경기 / 총 770경기)</li>
                  <li>• <strong>1군 엔트리 추가 특례 없음</strong> — 기존 구단과 동일하게 <strong>소속 68명 · 1군 기본 등록 30명</strong> 적용</li>
                  <li>• <strong>외국인 특례</strong> — 2027~2028 일반 외국인 4명 + 아시아쿼터 1명 (2029년부터 3+1)</li>
                  <li>• <strong>신인 드래프트 특례 (매년 9월 15일 공식 개최)</strong> — 2027.09.15(2028 드래프트) 총 18장(우선 2 + 추가 특별 5 + 일반 11), 2028.09.15(2029 드래프트) 총 13장(우선 2 + 일반 11), 2029.09.15부터 일반 11장</li>
                </ul>
              </div>
            </div>
          </div>
        )}

        {/* ================= STEP 8: KBO 가입 심사 ================= */}
        {stepIdx === 6 && (
          <div className="gm-card p-5 space-y-4 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-black flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-sky-500" />
                  <span>KBO 제11구단 가입 심사 & 기존 10개 구단 이사회 투표</span>
                </h2>
                <p className="text-slate-500 mt-0.5">
                  실제 NC·KT 창단 심사 절차를 기준으로 7대 요건과 기존 10개 구단 찬반 투표(7표 이상 가결)를 심사합니다.
                </p>
              </div>
              <button
                type="button"
                onClick={handleRunApproval}
                className="px-5 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white font-black text-sm shadow-lg inline-flex items-center gap-2"
              >
                <Sparkles className="w-4 h-4" />
                <span>KBO 이사회 가입 심사 제출</span>
              </button>
            </div>

            {approvalResult && (
              <div className="space-y-4 pt-2">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {[
                    ['기업 재정 평가', approvalResult.scores.corporateFinance],
                    ['연고지 시장 평가', approvalResult.scores.regionMarket],
                    ['홈구장 평가', approvalResult.scores.stadiumReadiness],
                    ['장기 운영 가능성', approvalResult.scores.longTermSustainability],
                  ].map(([lbl, sc]) => (
                    <div key={String(lbl)} className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900">
                      <div className="text-[11px] text-slate-500">{lbl}</div>
                      <div className="text-xl font-black font-mono-stats text-sky-600 dark:text-sky-400">
                        {sc} / 100
                      </div>
                    </div>
                  ))}
                </div>

                <div className="space-y-1.5">
                  {approvalResult.checks.map((ch) => (
                    <div
                      key={ch.key}
                      className={`p-2.5 rounded-lg border flex items-start justify-between gap-2 ${
                        ch.passed
                          ? 'border-emerald-500/30 bg-emerald-500/10'
                          : 'border-rose-500/40 bg-rose-500/10'
                      }`}
                    >
                      <div className="flex items-start gap-2">
                        {ch.passed ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                        ) : (
                          <XCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                        )}
                        <div>
                          <div className="font-bold">{ch.label}</div>
                          <div className="text-[11px] text-slate-600 dark:text-slate-300">{ch.detail}</div>
                          {ch.remedy && (
                            <div className="text-[11px] font-bold text-rose-600 dark:text-rose-400 mt-0.5">
                              해결 방법: {ch.remedy}
                            </div>
                          )}
                        </div>
                      </div>
                      <span className={`font-extrabold ${ch.passed ? 'text-emerald-700' : 'text-rose-600'}`}>
                        {ch.passed ? '통과' : '미충족'}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                  {approvalResult.votes.map((v) => (
                    <div
                      key={v.teamId}
                      className={`p-2.5 rounded-lg border text-center space-y-1 ${
                        v.approved
                          ? 'border-emerald-500/30 bg-emerald-500/5'
                          : 'border-rose-500/30 bg-rose-500/5'
                      }`}
                    >
                      <div className="flex items-center justify-center gap-1.5">
                        <TeamLogo teamId={v.teamId} size="xs" />
                        <span className="font-bold">{KBO_TEAMS[v.teamId].shortName}</span>
                      </div>
                      <div className={`text-[11px] font-black ${v.approved ? 'text-emerald-600' : 'text-rose-600'}`}>
                        {v.approved ? '찬성' : '반대'}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* ================= STEP 9: 창단 공식 승인 & 로고·유니폼 공개 ================= */}
        {stepIdx === 7 && approvalResult?.approved && (
          <div
            className={`relative rounded-2xl p-6 sm:p-8 text-white shadow-2xl space-y-6 overflow-hidden ${colorEffect.effectClass}`}
            style={{
              ...colorEffect.cssVars,
              background: colorEffect.backdrop,
            }}
          >
            <div className="flex flex-col sm:flex-row items-center gap-5 relative z-10">
              <div className="relative w-36 h-36 shrink-0 flex items-center justify-center">
                <div className="club-intro-aura-back" aria-hidden="true" />
                <div className="club-intro-ring-outer" aria-hidden="true" />
                <div className="club-intro-ring-inner" aria-hidden="true" />
                <div className="club-intro-sweep" aria-hidden="true" />
                <img
                  src={assets.mainLogoUrl || defaultMainLogo}
                  alt={name}
                  className="relative z-10 w-24 h-24 rounded-full object-contain bg-white/95 p-2.5 shadow-xl ring-2 ring-white/50"
                />
              </div>
              <div className="text-center sm:text-left space-y-1.5">
                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-1.5">
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/20 text-xs font-extrabold">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>KBO 이사회 찬성 {approvalResult.approveCount}/10표 · 제11구단 공식 승인</span>
                  </div>
                  <div
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/35 border text-[11px] font-black"
                    style={{ borderColor: colorEffect.ringColor, color: colorEffect.ringColor }}
                  >
                    <span>{colorEffect.effectLabel}</span>
                  </div>
                </div>
                <h2 className="text-2xl sm:text-3xl font-black tracking-tight">{name}</h2>
                <p className="text-sm text-white/85 font-semibold">
                  {englishName} · 연고지 {cityLabel} · 모기업 {parentCompanyName} ({parentCompanyTier}) · 홈구장 {stadiumName} ({stadiumCapacity.toLocaleString()}석)
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-3 bg-black/25 rounded-xl p-4">
              <div className="text-center space-y-1.5">
                <StadiumImage
                  imagePath={selectedStadiumPreset.imagePath}
                  stadiumName={stadiumName}
                  stadiumType={selectedStadiumPreset.stadiumType}
                  aspectClassName="h-28"
                />
                <div className="text-xs font-bold truncate">홈구장 · {stadiumName}</div>
              </div>
              {[
                ['홈 유니폼', assets.homeUniformUrl || defaultHomeUniform],
                ['원정 유니폼', assets.awayUniformUrl || defaultAwayUniform],
                ['특별 유니폼', assets.specialUniformUrl || defaultSpecialUniform],
              ].map(([lbl, src]) => (
                <div key={lbl} className="text-center space-y-1.5">
                  <div className="h-28 rounded-lg bg-white/10 flex items-center justify-center p-2">
                    <img src={src} alt={lbl} className="max-h-full max-w-full object-contain" />
                  </div>
                  <div className="text-xs font-bold">{lbl}</div>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <div className="text-xs text-white/85">
                승인 확정 시 제11구단 커리어가 자동 생성·저장되며, 10단계 신임 단장 취임식 및 코치 선임·특별 지명으로 이어집니다.
              </div>
              <button
                type="button"
                onClick={handleFinalLaunch}
                className="px-6 py-3 rounded-xl bg-white text-slate-950 hover:bg-slate-100 font-black text-sm shadow-xl inline-flex items-center gap-2 cursor-pointer"
              >
                <span>제11구단 공식 창단 · 단장 취임식 입장</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* Bottom Prev / Next Bar */}
        <div className="flex items-center justify-between pt-2">
          <button
            type="button"
            disabled={stepIdx === 0}
            onClick={() => setStepIdx((i) => Math.max(0, i - 1))}
            className="px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 disabled:opacity-40 text-xs font-bold inline-flex items-center gap-1.5"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>이전 단계</span>
          </button>

          {stepIdx < 6 ? (
            <button
              type="button"
              onClick={() => {
                if (stepIdx === 4) {
                  const stErrs = validateStadiumSpecRules({
                    capacity: stadiumCapacity,
                    capacityRange: KBO_STADIUM_SPEC_LIMITS.expansionCapacity,
                    leftM,
                    centerM,
                    rightM,
                    fenceHeightM,
                  });
                  if (stErrs.length > 0) {
                    setNotice({
                      tone: 'err',
                      text: `홈구장 규격을 먼저 보정해 주세요: ${stErrs[0]}`,
                    });
                    return;
                  }
                }
                setNotice(null);
                setStepIdx((i) => Math.min(6, i + 1));
              }}
              className="px-5 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-black inline-flex items-center gap-1.5 shadow cursor-pointer"
            >
              <span>다음 단계</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          ) : stepIdx === 6 && approvalResult?.approved ? (
            <button
              type="button"
              onClick={() => setStepIdx(7)}
              className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-black inline-flex items-center gap-1.5 shadow"
            >
              <span>공식 승인 화면 보기</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          ) : null}
        </div>
      </div>
    </div>
  );
};
