import React, { useMemo, useRef, useState } from 'react';
import {
  MapPin,
  TrendingUp,
  AlertTriangle,
  ArrowLeftRight,
  Building2,
  Lock,
  CheckCircle2,
  Layers,
  Zap,
  Droplets,
  Car,
  SlidersHorizontal,
} from 'lucide-react';
import { LOCATION_DISTRICTS, PAGE_BANNERS } from '../data/mockData';
import { analyzeLocationDistrict } from '../utils/calculators';
import { MainTab } from '../types';
import { BannerAd } from './BannerAd';
import { DistrictLeafletMap, InspectTarget } from './DistrictLeafletMap';

interface LocationAnalyzerProps {
  points: number;
  unlockedDistrictIds: string[];
  onUnlockDistrict: (districtId: string, cost: number, districtName: string) => boolean;
  onNavigateTab: (tab: MainTab) => void;
}

export const LocationAnalyzer: React.FC<LocationAnalyzerProps> = ({
  points,
  unlockedDistrictIds,
  onUnlockDistrict,
  onNavigateTab,
}) => {
  const [selectedId, setSelectedId] = useState<string>(LOCATION_DISTRICTS[0].id);
  const [compareId, setCompareId] = useState<string>(LOCATION_DISTRICTS[2].id);
  const [compareMode, setCompareMode] = useState<boolean>(false);

  const [radiusMeters, setRadiusMeters] = useState<300 | 500 | 1000>(500);
  const [pyeong, setPyeong] = useState<number>(50);
  const [chairs, setChairs] = useState<number>(5);
  const [useCustomRent, setUseCustomRent] = useState<boolean>(false);
  const [customRentPerPyeong, setCustomRentPerPyeong] = useState<number>(15);

  const [showClinicsLayer, setShowClinicsLayer] = useState<boolean>(true);
  const [showPropertyLayer, setShowPropertyLayer] = useState<boolean>(true);
  const [showZoneLayer, setShowZoneLayer] = useState<boolean>(true);
  const [showHeatLayer, setShowHeatLayer] = useState<boolean>(true);

  const [inspectTarget, setInspectTarget] = useState<InspectTarget>({
    kind: 'property',
    data: LOCATION_DISTRICTS[0].properties[0],
  });
  const [hoveredTarget, setHoveredTarget] = useState<InspectTarget>(null);
  const [hoverMonth, setHoverMonth] = useState<number | null>(null);
  const [unlockError, setUnlockError] = useState<string>('');
  const chartSvgRef = useRef<SVGSVGElement | null>(null);

  const district = useMemo(
    () => LOCATION_DISTRICTS.find((d) => d.id === selectedId) ?? LOCATION_DISTRICTS[0],
    [selectedId]
  );

  const compareDistrict = useMemo(
    () => LOCATION_DISTRICTS.find((d) => d.id === compareId) ?? LOCATION_DISTRICTS[1],
    [compareId]
  );

  const isUnlocked = unlockedDistrictIds.includes(district.id);

  const analysis = useMemo(
    () =>
      analyzeLocationDistrict(district, {
        pyeong,
        chairs,
        radiusMeters,
        customRentPerPyeongManwon: useCustomRent ? customRentPerPyeong : undefined,
      }),
    [district, pyeong, chairs, radiusMeters, useCustomRent, customRentPerPyeong]
  );

  const compareAnalysis = useMemo(
    () =>
      analyzeLocationDistrict(compareDistrict, {
        pyeong,
        chairs,
        radiusMeters,
      }),
    [compareDistrict, pyeong, chairs, radiusMeters]
  );

  const handleSelectDistrict = (locId: string) => {
    const next = LOCATION_DISTRICTS.find((d) => d.id === locId);
    if (!next) return;
    setSelectedId(locId);
    setCustomRentPerPyeong(next.avgRentPerPyeongManwon);
    setUnlockError('');
    setHoveredTarget(null);
    setHoverMonth(null);
    if (next.properties.length > 0) {
      setInspectTarget({ kind: 'property', data: next.properties[0] });
    } else if (next.clinicPins.length > 0) {
      setInspectTarget({ kind: 'clinic', data: next.clinicPins[0] });
    } else {
      setInspectTarget(null);
    }
  };

  const handleUnlock = () => {
    const ok = onUnlockDistrict(district.id, district.reportPricePoints, district.name);
    if (!ok) {
      setUnlockError(
        `보유 포인트가 부족합니다. (필요 ${district.reportPricePoints.toLocaleString()}P / 보유 ${points.toLocaleString()}P)`
      );
    } else {
      setUnlockError('');
    }
  };

  const pinColorMap = {
    general: '#111827',
    implant: '#2563EB',
    ortho: '#0F766E',
    pediatric: '#D97706',
  };

  const pinLabelMap = {
    general: '일반·통합',
    implant: '임플란트',
    ortho: '치아교정',
    pediatric: '소아치과',
  };

  // Build SVG coordinates for 36-month cumulative BEP curve
  const chartGeom = useMemo(() => {
    const w = 560;
    const h = 215;
    const padL = 50;
    const padR = 18;
    const padT = 28;
    const padB = 28;
    const innerW = w - padL - padR;
    const innerH = h - padT - padB;

    const vals = analysis.cashflowCurve.map((c) => c.cumulativeNet);
    const minVal = Math.min(-analysis.estimatedCapExManwon, ...vals, -5000);
    const maxVal = Math.max(5000, ...vals);
    const span = Math.max(1, maxVal - minVal);

    const toX = (month: number) => padL + ((month - 1) / 35) * innerW;
    const toY = (val: number) => padT + ((maxVal - val) / span) * innerH;

    const linePts = analysis.cashflowCurve
      .map((pt) => `${toX(pt.month).toFixed(1)},${toY(pt.cumulativeNet).toFixed(1)}`)
      .join(' ');

    const zeroY = toY(0);
    const areaPts = `${toX(1).toFixed(1)},${zeroY.toFixed(1)} ${linePts} ${toX(36).toFixed(1)},${zeroY.toFixed(1)}`;
    const bepPt = analysis.cashflowCurve.find((c) => c.cumulativeNet >= 0);

    return { w, h, padL, padR, padT, padB, innerW, linePts, areaPts, zeroY, toX, toY, bepPt, minVal, maxVal };
  }, [analysis]);

  const activePoint = useMemo(() => {
    const fallbackMonth = chartGeom.bepPt?.month ?? 24;
    const targetMonth = hoverMonth ?? fallbackMonth;
    return (
      analysis.cashflowCurve.find((c) => c.month === targetMonth) ??
      analysis.cashflowCurve[analysis.cashflowCurve.length - 1]
    );
  }, [analysis.cashflowCurve, chartGeom.bepPt, hoverMonth]);

  const handleChartPointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    const svg = chartSvgRef.current;
    if (!svg) return;
    const rect = svg.getBoundingClientRect();
    if (rect.width <= 0) return;
    const svgX = ((e.clientX - rect.left) / rect.width) * chartGeom.w;
    const ratio = (svgX - chartGeom.padL) / chartGeom.innerW;
    const clamped = Math.max(0, Math.min(1, ratio));
    const m = Math.round(clamped * 35) + 1;
    setHoverMonth(m);
  };

  const formatManwonToEok = (manwon: number) => {
    const abs = Math.abs(manwon);
    const sign = manwon < 0 ? '-' : manwon > 0 ? '+' : '';
    if (abs >= 10000) {
      return `${sign}${(abs / 10000).toFixed(2)}억`;
    }
    return `${sign}${abs.toLocaleString()}만`;
  };

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-6 space-y-6 animate-view-enter">
      {/* Header */}
      <div className="pb-4 border-b border-neutral-200 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <span className="text-xs font-semibold text-[#2563EB] block mb-1">
            치식창고 상권분석 · 심평원 · 건보공단 · 건축물대장 실사 연동
          </span>
          <h1 className="text-xl sm:text-2xl font-bold text-[#111827] tracking-tight">
            치과 개원 상권 입지분석 및 손익 시뮬레이터
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setCompareMode((prev) => !prev)}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg border cursor-pointer transition-colors ${
              compareMode
                ? 'bg-[#111827] text-white border-[#111827]'
                : 'bg-white text-[#111827] border-neutral-200 hover:border-neutral-300'
            }`}
          >
            <ArrowLeftRight className="w-3.5 h-3.5" />
            {compareMode ? '1:1 비교 닫기' : '타 상권 1:1 비교'}
          </button>
          <button
            type="button"
            onClick={() => onNavigateTab('partners')}
            className="px-4 py-2 text-xs font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-lg transition-colors active:scale-[0.98] cursor-pointer whitespace-nowrap"
          >
            입지·매물 현장실사 신청
          </button>
        </div>
      </div>

      {/* District Tabs with Lock / Unlocked Indicator */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {LOCATION_DISTRICTS.map((loc) => {
          const active = loc.id === district.id;
          const unlocked = unlockedDistrictIds.includes(loc.id);
          return (
            <button
              key={loc.id}
              type="button"
              onClick={() => handleSelectDistrict(loc.id)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg border transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                active
                  ? 'bg-[#111827] text-white border-[#111827] shadow-sm'
                  : 'bg-white text-[#4B5563] border-neutral-200 hover:border-neutral-300 hover:text-[#111827]'
              }`}
            >
              {unlocked ? (
                <CheckCircle2 className={`w-3.5 h-3.5 ${active ? 'text-[#60A5FA]' : 'text-[#16A34A]'}`} />
              ) : (
                <Lock className={`w-3.5 h-3.5 ${active ? 'text-neutral-300' : 'text-[#94A3B8]'}`} />
              )}
              <span>{loc.name}</span>
            </button>
          );
        })}
      </div>

      {/* Slim Parameter Strip */}
      <div className="surface-card p-4 sm:p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 items-end">
        <div>
          <span className="flex items-center gap-1.5 text-xs font-semibold text-[#111827] mb-2">
            <SlidersHorizontal className="w-3.5 h-3.5 text-[#2563EB]" />
            진료권 분석 반경
          </span>
          <div className="grid grid-cols-3 gap-1 p-1 bg-[#F4F5F7] rounded-lg">
            {([300, 500, 1000] as const).map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setRadiusMeters(r)}
                className={`py-1.5 text-xs font-semibold rounded-md transition-all cursor-pointer ${
                  radiusMeters === r
                    ? 'bg-white text-[#2563EB] shadow-sm'
                    : 'text-[#6B7280] hover:text-[#111827]'
                }`}
              >
                {r === 1000 ? '1km' : `${r}m`}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label htmlFor="loc-pyeong" className="flex justify-between text-xs font-semibold text-[#111827] mb-2">
            <span>계획 전용면적</span>
            <span className="font-bold text-[#2563EB] tabular-nums">{pyeong}평</span>
          </label>
          <input
            id="loc-pyeong"
            type="range"
            min={25}
            max={100}
            value={pyeong}
            onChange={(e) => setPyeong(Number(e.target.value))}
            className="w-full accent-[#2563EB] cursor-pointer"
          />
        </div>

        <div>
          <label htmlFor="loc-chairs" className="flex justify-between text-xs font-semibold text-[#111827] mb-2">
            <span>목표 유니트체어</span>
            <span className="font-bold text-[#2563EB] tabular-nums">{chairs}대</span>
          </label>
          <input
            id="loc-chairs"
            type="range"
            min={2}
            max={12}
            value={chairs}
            onChange={(e) => setChairs(Number(e.target.value))}
            className="w-full accent-[#2563EB] cursor-pointer"
          />
        </div>

        <div>
          <div className="flex items-center justify-between text-xs font-semibold text-[#111827] mb-1.5">
            <label className="inline-flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                checked={useCustomRent}
                onChange={(e) => setUseCustomRent(e.target.checked)}
                className="accent-[#2563EB]"
              />
              임차 평당가 직접 입력
            </label>
            <span className="font-bold tabular-nums text-[#2563EB]">
              {useCustomRent ? customRentPerPyeong : district.avgRentPerPyeongManwon}만/평
            </span>
          </div>
          <input
            type="number"
            min={5}
            max={50}
            disabled={!useCustomRent}
            value={useCustomRent ? customRentPerPyeong : district.avgRentPerPyeongManwon}
            onChange={(e) => setCustomRentPerPyeong(Number(e.target.value))}
            aria-label="평당 월세 만원"
            className="w-full px-3 py-1.5 text-xs bg-[#F9FAFB] border border-neutral-200 rounded-lg tabular-nums disabled:opacity-50 focus:outline-none focus:border-[#2563EB]"
          />
        </div>
      </div>

      {/* Real-World GIS Split-Screen Workbench */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left: Real Interactive Street GIS Map (8 cols) */}
        <div className="lg:col-span-8 surface-card p-4 sm:p-5 flex flex-col justify-between">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <div>
                <h2 className="text-sm font-bold text-[#111827]">
                  {district.name} 실사 상권 GIS 지도 ({radiusMeters === 1000 ? '1km' : `${radiusMeters}m`})
                </h2>
                <p className="text-xs text-[#6B7280] mt-0.5">
                  중심: {district.station} · 마커를 클릭하면 우측 현장실사 인스펙터가 연동됩니다
                </p>
              </div>

              {/* Layer Toggles */}
              <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                <span className="inline-flex items-center gap-1 text-[#6B7280] mr-0.5">
                  <Layers className="w-3.5 h-3.5" />
                </span>
                {[
                  { label: '경쟁치과', active: showClinicsLayer, toggle: () => setShowClinicsLayer((v) => !v) },
                  { label: '임차매물', active: showPropertyLayer, toggle: () => setShowPropertyLayer((v) => !v) },
                  { label: '역·배후단지', active: showZoneLayer, toggle: () => setShowZoneLayer((v) => !v) },
                  { label: '유동밀집', active: showHeatLayer, toggle: () => setShowHeatLayer((v) => !v) },
                ].map((layer) => (
                  <button
                    key={layer.label}
                    type="button"
                    onClick={layer.toggle}
                    className={`px-2.5 py-1 rounded-md border font-medium cursor-pointer transition-colors ${
                      layer.active
                        ? 'bg-[#111827] text-white border-[#111827]'
                        : 'bg-white text-[#6B7280] border-neutral-200 hover:border-neutral-300'
                    }`}
                  >
                    {layer.label}
                  </button>
                ))}
              </div>
            </div>

            <DistrictLeafletMap
              district={district}
              radiusMeters={radiusMeters}
              isUnlocked={isUnlocked}
              showClinicsLayer={showClinicsLayer}
              showPropertyLayer={showPropertyLayer}
              showZoneLayer={showZoneLayer}
              showHeatLayer={showHeatLayer}
              inspectTarget={inspectTarget}
              hoveredTarget={hoveredTarget}
              onSelectTarget={setInspectTarget}
              onHoverTarget={setHoveredTarget}
            />
          </div>

          <div className="mt-3 pt-3 border-t border-neutral-100 flex flex-wrap items-center justify-between gap-3 text-xs text-[#6B7280]">
            <div className="flex flex-wrap items-center gap-3.5">
              {Object.entries(pinLabelMap).map(([key, label]) => (
                <span key={key} className="inline-flex items-center gap-1.5">
                  <span
                    className="w-2.5 h-2.5 rounded-full inline-block"
                    style={{ backgroundColor: pinColorMap[key as keyof typeof pinColorMap] }}
                  />
                  {label}
                </span>
              ))}
              <span className="inline-flex items-center gap-1.5 font-semibold text-[#2563EB]">
                <span className="w-2.5 h-2.5 rounded-full inline-block bg-[#2563EB]" />
                추천 임차매물
              </span>
            </div>
            <span className="font-semibold text-[#111827] tabular-nums">
              배후 {district.households500m.toLocaleString()}세대
            </span>
          </div>
        </div>

        {/* Right: Docked Inspector or PRO Report Unlock Gate (4 cols) */}
        <div className="lg:col-span-4 flex flex-col justify-between gap-4">
          {!isUnlocked ? (
            <div className="h-full surface-card p-6 flex flex-col justify-between gap-6">
              <div className="space-y-4">
                <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#2563EB]">
                  <Lock className="w-4 h-4" />
                  <span>상권 실사 리포트 · {district.city}</span>
                </div>

                <div>
                  <h2 className="text-lg font-bold text-[#111827] leading-snug">
                    {district.name} 경쟁실사·BEP·임차조건 열람
                  </h2>
                  <p className="mt-2 text-xs text-[#4B5563] leading-relaxed">
                    지도 내 치과별 추정 체어수, 36개월 누적 현금흐름 곡선, 급배수·3상전기 확인 매물의 보증금·임대료를 영구 열람합니다.
                  </p>
                </div>

                <div className="rounded-xl divide-y divide-neutral-200 bg-[#F9FAFB] border border-neutral-200/80 text-xs tabular-nums">
                  <div className="px-4 py-2.5 flex justify-between">
                    <span className="text-[#6B7280]">중심 역세권</span>
                    <strong className="text-[#111827]">{district.station}</strong>
                  </div>
                  <div className="px-4 py-2.5 flex justify-between">
                    <span className="text-[#6B7280]">반경 500m 치과 수</span>
                    <strong className="text-[#111827]">{district.radius500mClinics}개소</strong>
                  </div>
                  <div className="px-4 py-2.5 flex justify-between">
                    <span className="text-[#6B7280]">평균 평당 임대료</span>
                    <strong className="text-[#111827]">{district.avgRentPerPyeongManwon}만원/평</strong>
                  </div>
                  <div className="px-4 py-2.5 flex justify-between">
                    <span className="text-[#6B7280]">상권 성장 추세</span>
                    <strong className="text-[#2563EB]">{district.growthTrend}</strong>
                  </div>
                </div>

                {unlockError && <p className="text-xs font-semibold text-[#DC2626]">{unlockError}</p>}
              </div>

              <div className="space-y-2.5 pt-4 border-t border-neutral-100">
                <div className="flex items-center justify-between text-xs text-[#6B7280] tabular-nums">
                  <span>내 보유 포인트</span>
                  <strong className="text-[#111827]">{points.toLocaleString()} P</strong>
                </div>
                <button
                  type="button"
                  onClick={handleUnlock}
                  className="w-full py-3 text-xs sm:text-sm font-bold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-xl transition-colors active:scale-[0.99] cursor-pointer"
                >
                  {district.reportPricePoints.toLocaleString()}P로 상세 리포트 열람
                </button>
              </div>
            </div>
          ) : (
            <>
              {/* Interactive Pin Detail Inspector */}
              <div className="surface-card p-5 space-y-4">
                <div className="flex items-center justify-between border-b border-neutral-100 pb-3">
                  <span className="text-xs font-bold text-[#2563EB]">
                    {inspectTarget?.kind === 'property'
                      ? '선택 임차매물 현장실사'
                      : inspectTarget?.kind === 'clinic'
                      ? '선택 경쟁치과 상세 현황'
                      : '상세 인스펙터'}
                  </span>
                  <span className="text-[11px] text-[#6B7280]">지도 마커 연동</span>
                </div>

                {inspectTarget?.kind === 'property' && (
                  <div className="space-y-3 text-xs">
                    <div>
                      <h3 className="text-base font-bold text-[#111827]">{inspectTarget.data.buildingName}</h3>
                      <p className="text-[#6B7280] mt-0.5">
                        {inspectTarget.data.floor} · 전용 {inspectTarget.data.pyeong}평 · 주차 {inspectTarget.data.parkingCount}대
                      </p>
                    </div>

                    <div className="grid grid-cols-3 gap-2 py-2.5 px-3 bg-[#F9FAFB] rounded-xl border border-neutral-200/80 tabular-nums">
                      <div>
                        <span className="text-[#6B7280] block">보증금</span>
                        <strong className="text-sm font-bold text-[#111827]">
                          {inspectTarget.data.depositManwon.toLocaleString()}만
                        </strong>
                      </div>
                      <div>
                        <span className="text-[#6B7280] block">월 임대료</span>
                        <strong className="text-sm font-bold text-[#2563EB]">
                          {inspectTarget.data.rentManwon.toLocaleString()}만
                        </strong>
                      </div>
                      <div>
                        <span className="text-[#6B7280] block">시설권리금</span>
                        <strong className="text-sm font-bold text-[#111827]">
                          {inspectTarget.data.premiumManwon === 0
                            ? '무권리'
                            : `${inspectTarget.data.premiumManwon.toLocaleString()}만`}
                        </strong>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-3 text-xs">
                      <span className="inline-flex items-center gap-1 font-medium text-[#111827]">
                        <Droplets className={`w-3.5 h-3.5 ${inspectTarget.data.plumbingReady ? 'text-[#16A34A]' : 'text-[#94A3B8]'}`} />
                        급배수 코어 {inspectTarget.data.plumbingReady ? '가능' : '확인필요'}
                      </span>
                      <span className="inline-flex items-center gap-1 font-medium text-[#111827]">
                        <Zap className={`w-3.5 h-3.5 ${inspectTarget.data.power3Phase ? 'text-[#16A34A]' : 'text-[#D97706]'}`} />
                        3상 전기 {inspectTarget.data.power3Phase ? '승압완료' : '증설필요'}
                      </span>
                      <span className="inline-flex items-center gap-1 font-medium text-[#111827]">
                        <Car className="w-3.5 h-3.5 text-[#6B7280]" />
                        주차 {inspectTarget.data.parkingCount}대
                      </span>
                    </div>

                    <p className="text-[#4B5563] leading-relaxed">{inspectTarget.data.note}</p>
                  </div>
                )}

                {inspectTarget?.kind === 'clinic' && (
                  <div className="space-y-3 text-xs">
                    <div>
                      <div className="flex items-center justify-between">
                        <h3 className="text-base font-bold text-[#111827]">{inspectTarget.data.label}</h3>
                        <span className="font-semibold text-[#2563EB]">{pinLabelMap[inspectTarget.data.type]}</span>
                      </div>
                      <p className="text-[#6B7280] mt-0.5 tabular-nums">
                        역 중심 거리 {inspectTarget.data.distanceMeters}m · 개원 {inspectTarget.data.estYear}년
                      </p>
                    </div>

                    <div className="grid grid-cols-3 gap-2 py-2.5 px-3 bg-[#F9FAFB] rounded-xl border border-neutral-200/80 tabular-nums">
                      <div>
                        <span className="text-[#6B7280] block">추정 체어수</span>
                        <strong className="text-sm font-bold text-[#111827]">{inspectTarget.data.chairsEstimate}대</strong>
                      </div>
                      <div>
                        <span className="text-[#6B7280] block">야간진료</span>
                        <strong className="text-sm font-bold text-[#111827]">
                          {inspectTarget.data.nightClinic ? '운영 중' : '미운영'}
                        </strong>
                      </div>
                      <div>
                        <span className="text-[#6B7280] block">환자 리뷰</span>
                        <strong className="text-sm font-bold text-[#111827]">
                          {inspectTarget.data.reviewCount.toLocaleString()}건
                        </strong>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Demographics + Strategic Diagnosis */}
              <div className="surface-card p-5 space-y-4 flex-1">
                <h2 className="text-sm font-bold text-[#111827]">배후 연령 구조 & 진료 컨셉</h2>
                <div className="space-y-2.5">
                  {[
                    { label: '2030 직장인·청년 (심미·교정·보존)', pct: district.ageMix.young2030, color: '#111827' },
                    { label: '4050 가족 세대 (보철·소아·검진)', pct: district.ageMix.family4050, color: '#2563EB' },
                    { label: '60+ 시니어 (임플란트·보험틀니)', pct: district.ageMix.senior60plus, color: '#6B7280' },
                  ].map((row) => (
                    <div key={row.label} className="space-y-1">
                      <div className="flex justify-between text-xs">
                        <span className="text-[#4B5563]">{row.label}</span>
                        <span className="font-bold text-[#111827] tabular-nums">{row.pct}%</span>
                      </div>
                      <div className="h-2 w-full bg-[#F3F4F6] rounded-full overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all duration-500 ease-out"
                          style={{ width: `${row.pct}%`, backgroundColor: row.color }}
                        />
                      </div>
                    </div>
                  ))}
                </div>

                <div className="pt-3 border-t border-neutral-100 space-y-2.5 text-xs">
                  <div className="flex items-start gap-2">
                    <TrendingUp className="w-4 h-4 text-[#2563EB] shrink-0 mt-0.5" />
                    <div>
                      <span className="font-bold text-[#111827] block">권장 진료 포지셔닝</span>
                      <p className="text-[#4B5563] mt-0.5 leading-relaxed">{district.recommendedConcept}</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-2">
                    <AlertTriangle className="w-4 h-4 text-[#D97706] shrink-0 mt-0.5" />
                    <div>
                      <span className="font-bold text-[#111827] block">임차·경쟁 리스크 체크</span>
                      <p className="text-[#4B5563] mt-0.5 leading-relaxed">{district.riskWarning}</p>
                    </div>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Unlocked Deep Analytics: KPI Strip, Interactive BEP Curve, Competitor Table, Properties */}
      {isUnlocked && (
        <>
          <div className="surface-card grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 sm:divide-x divide-neutral-200">
            <div className="p-4 sm:p-5">
              <span className="text-xs text-[#6B7280]">상권 입지 종합지수</span>
              <div className="mt-1 flex items-baseline gap-2">
                <span className="text-2xl font-extrabold text-[#2563EB] tabular-nums">
                  {analysis.score}점
                </span>
                <span className="text-xs font-semibold text-[#111827]">{analysis.saturationGrade}</span>
              </div>
              <p className="mt-1 text-xs text-[#6B7280] tabular-nums">
                1치과당 배후 {analysis.populationPerClinic.toLocaleString()}명 · 가구소득 월 {district.avgHouseholdIncomeManwon}만
              </p>
            </div>

            <div className="p-4 sm:p-5">
              <span className="text-xs text-[#6B7280]">반경 {radiusMeters === 1000 ? '1km' : `${radiusMeters}m`} 경쟁 현황</span>
              <div className="mt-1 flex items-baseline gap-2">
                <span className="text-2xl font-extrabold text-[#111827] tabular-nums">
                  {analysis.competitorCount}개소
                </span>
                <span className="text-xs font-medium text-[#6B7280]">추세 {district.growthTrend}</span>
              </div>
              <p className="mt-1 text-xs text-[#6B7280] tabular-nums">
                예상 일 신환 {analysis.projectedDailyNewPatients}명 · 일 유동 {(district.dailyFootTraffic / 10000).toFixed(1)}만명
              </p>
            </div>

            <div className="p-4 sm:p-5">
              <span className="text-xs text-[#6B7280]">안정화 월매출 · 순이익</span>
              <div className="mt-1 flex items-baseline gap-2">
                <span className="text-2xl font-extrabold text-[#111827] tabular-nums">
                  {(analysis.projectedMonthlyRevenueManwon / 10000).toFixed(2)}억
                </span>
                <span className="text-xs font-bold text-[#16A34A] tabular-nums">
                  순익 {analysis.projectedMonthlyProfitManwon.toLocaleString()}만
                </span>
              </div>
              <p className="mt-1 text-xs text-[#6B7280] tabular-nums">
                월세 {analysis.estimatedMonthlyRentManwon.toLocaleString()}만 (매출대비 {analysis.rentToRevenuePct}%)
              </p>
            </div>

            <div className="p-4 sm:p-5">
              <span className="text-xs text-[#6B7280]">초기투자 · 누적 BEP</span>
              <div className="mt-1 flex items-baseline gap-2">
                <span className="text-2xl font-extrabold text-[#111827] tabular-nums">
                  {analysis.bepMonths}개월
                </span>
                <span className="text-xs text-[#6B7280] tabular-nums">
                  초기 {(analysis.estimatedCapExManwon / 10000).toFixed(2)}억
                </span>
              </div>
              <p className="mt-1 text-xs text-[#6B7280] tabular-nums">
                임차 보증금 {(analysis.estimatedDepositManwon / 10000).toFixed(1)}억 기준
              </p>
            </div>
          </div>

          {/* 36-Month Interactive Cashflow Curve & Hourly Demand */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Interactive 36-Month BEP Curve */}
            <div className="lg:col-span-7 surface-card p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-sm font-bold text-[#111827]">
                    개원 36개월 누적 현금흐름 & 투자회수(BEP) 곡선
                  </h2>
                  <p className="text-xs text-[#6B7280] tabular-nums">
                    초기투자 {(analysis.estimatedCapExManwon / 10000).toFixed(2)}억 반영 · 그래프 위를 움직여 월별 손익을 확인하세요
                  </p>
                </div>
                <span className="text-xs font-bold text-[#2563EB] tabular-nums">
                  예상 BEP {analysis.bepMonths}개월차
                </span>
              </div>

              {/* Live Scrub Readout Bar */}
              <div className="px-3.5 py-2.5 rounded-xl bg-[#F9FAFB] border border-neutral-200/80 flex flex-wrap items-center justify-between gap-2 text-xs tabular-nums">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-[#111827]">{activePoint.month}개월차</span>
                  <span className="text-[#9CA3AF]">|</span>
                  <span className="text-[#6B7280]">
                    누적 순현금{' '}
                    <strong
                      className={
                        activePoint.cumulativeNet >= 0 ? 'text-[#16A34A]' : 'text-[#DC2626]'
                      }
                    >
                      {formatManwonToEok(activePoint.cumulativeNet)}
                    </strong>
                  </span>
                </div>
                <div className="flex items-center gap-3 text-[#4B5563]">
                  <span>월매출 {activePoint.monthlyRevenue.toLocaleString()}만</span>
                  <span>
                    월순익{' '}
                    <strong className="text-[#111827]">
                      {activePoint.monthlyProfit >= 0 ? '+' : ''}
                      {activePoint.monthlyProfit.toLocaleString()}만
                    </strong>
                  </span>
                </div>
              </div>

              <div className="w-full overflow-x-auto">
                <svg
                  ref={chartSvgRef}
                  viewBox={`0 0 ${chartGeom.w} ${chartGeom.h}`}
                  onPointerMove={handleChartPointerMove}
                  onPointerLeave={() => setHoverMonth(null)}
                  className="w-full min-w-[440px] h-52 cursor-crosshair select-none touch-none"
                  role="img"
                  aria-label="36개월 누적 현금흐름 인터랙티브 그래프"
                >
                  <defs>
                    <linearGradient id="cf-grad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#2563EB" stopOpacity="0.22" />
                      <stop offset="100%" stopColor="#2563EB" stopOpacity="0.02" />
                    </linearGradient>
                  </defs>

                  {/* Horizontal reference grid */}
                  {[chartGeom.minVal, 0, chartGeom.maxVal].map((val, i) => {
                    const y = chartGeom.toY(val);
                    const isZero = i === 1;
                    return (
                      <g key={i}>
                        <line
                          x1={chartGeom.padL}
                          y1={y}
                          x2={chartGeom.w - chartGeom.padR}
                          y2={y}
                          stroke={isZero ? '#94A3B8' : '#E5E7EB'}
                          strokeWidth="1"
                          strokeDasharray={isZero ? '4 4' : undefined}
                        />
                        <text
                          x={chartGeom.padL - 8}
                          y={y + 3}
                          textAnchor="end"
                          fontSize="9.5"
                          fill="#6B7280"
                        >
                          {val === 0 ? '0원' : `${(val / 10000).toFixed(1)}억`}
                        </text>
                      </g>
                    );
                  })}

                  <polygon points={chartGeom.areaPts} fill="url(#cf-grad)" />
                  <polyline
                    points={chartGeom.linePts}
                    fill="none"
                    stroke="#2563EB"
                    strokeWidth="2.4"
                    strokeLinejoin="round"
                  />

                  {/* BEP point highlight */}
                  {chartGeom.bepPt && (
                    <g>
                      <circle
                        cx={chartGeom.toX(chartGeom.bepPt.month)}
                        cy={chartGeom.toY(chartGeom.bepPt.cumulativeNet)}
                        r="4.5"
                        fill="#16A34A"
                        stroke="#FFFFFF"
                        strokeWidth="1.5"
                      />
                      <text
                        x={chartGeom.toX(chartGeom.bepPt.month)}
                        y={chartGeom.toY(chartGeom.bepPt.cumulativeNet) - 10}
                        textAnchor="middle"
                        fontSize="10"
                        fontWeight="700"
                        fill="#16A34A"
                      >
                        BEP {chartGeom.bepPt.month}개월
                      </text>
                    </g>
                  )}

                  {/* Active interactive scrub crosshair & node */}
                  {(() => {
                    const cx = chartGeom.toX(activePoint.month);
                    const cy = chartGeom.toY(activePoint.cumulativeNet);
                    const tooltipW = 114;
                    const tooltipX = Math.max(
                      chartGeom.padL,
                      Math.min(chartGeom.w - chartGeom.padR - tooltipW, cx - tooltipW / 2)
                    );
                    const tooltipY = cy > chartGeom.padT + 38 ? cy - 34 : cy + 12;

                    return (
                      <g className="pointer-events-none">
                        <line
                          x1={cx}
                          y1={chartGeom.padT}
                          x2={cx}
                          y2={chartGeom.h - chartGeom.padB}
                          stroke="#111827"
                          strokeWidth="1"
                          strokeDasharray="3 3"
                          opacity="0.45"
                        />
                        <circle
                          cx={cx}
                          cy={cy}
                          r="6"
                          fill="#2563EB"
                          opacity="0.2"
                        />
                        <circle
                          cx={cx}
                          cy={cy}
                          r="4"
                          fill="#2563EB"
                          stroke="#FFFFFF"
                          strokeWidth="1.8"
                        />
                        {hoverMonth !== null && (
                          <g transform={`translate(${tooltipX}, ${tooltipY})`}>
                            <rect
                              width={tooltipW}
                              height="24"
                              rx="6"
                              fill="#111827"
                            />
                            <text
                              x={tooltipW / 2}
                              y="15.5"
                              textAnchor="middle"
                              fontSize="10"
                              fontWeight="600"
                              fill="#FFFFFF"
                            >
                              {activePoint.month}M · {formatManwonToEok(activePoint.cumulativeNet)}
                            </text>
                          </g>
                        )}
                      </g>
                    );
                  })()}

                  {[1, 6, 12, 18, 24, 30, 36].map((m) => (
                    <text
                      key={m}
                      x={chartGeom.toX(m)}
                      y={chartGeom.h - 6}
                      textAnchor="middle"
                      fontSize="9.5"
                      fontWeight={activePoint.month === m ? '700' : '500'}
                      fill={activePoint.month === m ? '#2563EB' : '#6B7280'}
                    >
                      {m}M
                    </text>
                  ))}
                </svg>
              </div>
            </div>

            {/* Hourly Patient Demand & Revenue Mix */}
            <div className="lg:col-span-5 surface-card p-5 space-y-5">
              <div className="space-y-3">
                <h2 className="text-sm font-bold text-[#111827]">시간대별 내원·유동 수요 비중</h2>
                <div className="space-y-2.5">
                  {district.hourlyDemand.map((slot) => (
                    <div key={slot.slot} className="flex items-center gap-3 text-xs tabular-nums">
                      <span className="w-14 text-[#6B7280] shrink-0">{slot.slot}</span>
                      <div className="flex-1 h-2 bg-[#F3F4F6] rounded-full overflow-hidden">
                        <div
                          className="h-full bg-[#2563EB] rounded-full transition-all duration-500 ease-out"
                          style={{ width: `${Math.min(100, slot.ratio * 2.6)}%` }}
                        />
                      </div>
                      <span className="w-9 text-right font-semibold text-[#111827]">
                        {slot.ratio}%
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-4 border-t border-neutral-100 space-y-2.5">
                <h3 className="text-xs font-bold text-[#111827]">상권 예상 진료 매출 구성비</h3>
                <div className="h-2.5 w-full rounded-full overflow-hidden flex">
                  <div className="bg-[#111827] transition-all duration-500" style={{ width: `${district.revenueMix.insured}%` }} />
                  <div className="bg-[#2563EB] transition-all duration-500" style={{ width: `${district.revenueMix.implantProsthetic}%` }} />
                  <div className="bg-[#0F766E] transition-all duration-500" style={{ width: `${district.revenueMix.orthoAesthetic}%` }} />
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#4B5563] tabular-nums">
                  <span>보험·보존 {district.revenueMix.insured}%</span>
                  <span>임플란트·보철 {district.revenueMix.implantProsthetic}%</span>
                  <span>교정·심미 {district.revenueMix.orthoAesthetic}%</span>
                </div>
              </div>
            </div>
          </div>

          {/* Competitor Table & Verified Commercial Properties */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Competitor Dental Clinics Table */}
            <section className="lg:col-span-6 surface-card overflow-hidden">
              <div className="px-5 py-3.5 bg-[#F9FAFB] border-b border-neutral-200 flex items-center justify-between">
                <h2 className="text-xs font-bold text-[#111827]">핵심 반경 주요 경쟁치과 현황</h2>
                <span className="text-xs text-[#6B7280] tabular-nums">
                  {district.clinicPins.length}개소 샘플 실사
                </span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left">
                  <thead>
                    <tr className="border-b border-neutral-200 text-[#6B7280]">
                      <th className="py-2.5 px-4 font-semibold">치과명</th>
                      <th className="py-2.5 px-3 font-semibold">포지션</th>
                      <th className="py-2.5 px-3 font-semibold text-right">거리</th>
                      <th className="py-2.5 px-3 font-semibold text-right">추정체어</th>
                      <th className="py-2.5 px-4 font-semibold text-right">야간</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-100 tabular-nums">
                    {district.clinicPins.map((clinic) => {
                      const isActive =
                        inspectTarget?.kind === 'clinic' && inspectTarget.data.id === clinic.id;
                      return (
                        <tr
                          key={clinic.id}
                          onClick={() => setInspectTarget({ kind: 'clinic', data: clinic })}
                          onMouseEnter={() => setHoveredTarget({ kind: 'clinic', data: clinic })}
                          onMouseLeave={() => setHoveredTarget(null)}
                          className={`transition-colors cursor-pointer ${
                            isActive ? 'bg-[#2563EB]/6' : 'hover:bg-[#F9FAFB]'
                          }`}
                        >
                          <td className="py-2.5 px-4 font-semibold text-[#111827]">{clinic.label}</td>
                          <td className="py-2.5 px-3 text-[#4B5563]">{pinLabelMap[clinic.type]}</td>
                          <td className="py-2.5 px-3 text-right text-[#4B5563]">{clinic.distanceMeters}m</td>
                          <td className="py-2.5 px-3 text-right font-semibold text-[#111827]">
                            {clinic.chairsEstimate}대
                          </td>
                          <td className="py-2.5 px-4 text-right">
                            {clinic.nightClinic ? (
                              <span className="text-[#2563EB] font-semibold">야간</span>
                            ) : (
                              <span className="text-[#9CA3AF]">주간</span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </section>

            {/* Verified Commercial Property Listings */}
            <section className="lg:col-span-6 surface-card overflow-hidden">
              <div className="px-5 py-3.5 bg-[#F9FAFB] border-b border-neutral-200 flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  <Building2 className="w-4 h-4 text-[#2563EB]" />
                  <h2 className="text-xs font-bold text-[#111827]">개원 가능 실사 완료 임차 매물</h2>
                </div>
                <span className="text-xs text-[#6B7280] tabular-nums">{district.properties.length}건</span>
              </div>
              <div className="divide-y divide-neutral-100">
                {district.properties.map((prop) => {
                  const isActive =
                    inspectTarget?.kind === 'property' && inspectTarget.data.id === prop.id;
                  return (
                    <div
                      key={prop.id}
                      onClick={() => setInspectTarget({ kind: 'property', data: prop })}
                      onMouseEnter={() => setHoveredTarget({ kind: 'property', data: prop })}
                      onMouseLeave={() => setHoveredTarget(null)}
                      className={`p-4 transition-colors cursor-pointer space-y-1.5 text-xs ${
                        isActive ? 'bg-[#2563EB]/6' : 'hover:bg-[#F9FAFB]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-sm text-[#111827]">
                          {prop.buildingName} · {prop.floor}
                        </span>
                        <span className="font-bold text-[#2563EB] tabular-nums">
                          보 {prop.depositManwon.toLocaleString()} / 월 {prop.rentManwon.toLocaleString()}만
                        </span>
                      </div>
                      <div className="flex flex-wrap items-center gap-3 text-[#6B7280] tabular-nums">
                        <span>전용 {prop.pyeong}평</span>
                        <span>·</span>
                        <span>{prop.premiumManwon === 0 ? '무권리' : `권리금 ${prop.premiumManwon.toLocaleString()}만`}</span>
                        <span>·</span>
                        <span>급배수 {prop.plumbingReady ? '가능' : '협의'}</span>
                        <span>·</span>
                        <span>3상전기 {prop.power3Phase ? '완료' : '증설필요'}</span>
                      </div>
                      <p className="text-[#4B5563]">{prop.note}</p>
                    </div>
                  );
                })}
              </div>
            </section>
          </div>
        </>
      )}

      {/* Side-by-Side Comparison Matrix */}
      {compareMode && (
        <section className="surface-card p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-neutral-200">
            <div className="flex items-center gap-2">
              <MapPin className="w-4 h-4 text-[#2563EB]" />
              <h2 className="text-sm font-bold text-[#111827]">
                상권 1:1 비교 ({pyeong}평 · {chairs}체어 동일 조건)
              </h2>
            </div>
            <div className="flex items-center gap-2 text-xs">
              <span className="text-[#6B7280]">비교 상권:</span>
              <select
                value={compareId}
                onChange={(e) => setCompareId(e.target.value)}
                aria-label="비교 상권 선택"
                className="px-3 py-1.5 border border-neutral-200 rounded-lg bg-white text-[#111827]"
              >
                {LOCATION_DISTRICTS.map((loc) => (
                  <option key={loc.id} value={loc.id}>
                    {loc.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead>
                <tr className="border-b border-neutral-200 text-[#6B7280]">
                  <th className="py-2 pr-4 font-semibold">비교 항목</th>
                  <th className="py-2 px-4 font-bold text-[#2563EB]">{district.name}</th>
                  <th className="py-2 px-4 font-bold text-[#111827]">{compareDistrict.name}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100 tabular-nums">
                <tr>
                  <td className="py-2.5 pr-4 text-[#6B7280]">종합 입지 지수</td>
                  <td className="py-2.5 px-4 font-bold text-[#111827]">
                    {analysis.score}점 ({analysis.saturationGrade})
                  </td>
                  <td className="py-2.5 px-4 font-bold text-[#111827]">
                    {compareAnalysis.score}점 ({compareAnalysis.saturationGrade})
                  </td>
                </tr>
                <tr>
                  <td className="py-2.5 pr-4 text-[#6B7280]">반경 {radiusMeters}m 경쟁 치과</td>
                  <td className="py-2.5 px-4">{analysis.competitorCount}개소</td>
                  <td className="py-2.5 px-4">{compareAnalysis.competitorCount}개소</td>
                </tr>
                <tr>
                  <td className="py-2.5 pr-4 text-[#6B7280]">1치과당 배후인구</td>
                  <td className="py-2.5 px-4">{analysis.populationPerClinic.toLocaleString()}명</td>
                  <td className="py-2.5 px-4">{compareAnalysis.populationPerClinic.toLocaleString()}명</td>
                </tr>
                <tr>
                  <td className="py-2.5 pr-4 text-[#6B7280]">예상 월 임대료 ({pyeong}평)</td>
                  <td className="py-2.5 px-4">{analysis.estimatedMonthlyRentManwon.toLocaleString()}만원</td>
                  <td className="py-2.5 px-4">{compareAnalysis.estimatedMonthlyRentManwon.toLocaleString()}만원</td>
                </tr>
                <tr>
                  <td className="py-2.5 pr-4 text-[#6B7280]">안정화 월 순이익</td>
                  <td className="py-2.5 px-4 font-semibold text-[#16A34A]">
                    {analysis.projectedMonthlyProfitManwon.toLocaleString()}만원
                  </td>
                  <td className="py-2.5 px-4 font-semibold text-[#16A34A]">
                    {compareAnalysis.projectedMonthlyProfitManwon.toLocaleString()}만원
                  </td>
                </tr>
                <tr>
                  <td className="py-2.5 pr-4 text-[#6B7280]">누적 투자회수(BEP)</td>
                  <td className="py-2.5 px-4 font-bold text-[#111827]">{analysis.bepMonths}개월</td>
                  <td className="py-2.5 px-4 font-bold text-[#111827]">{compareAnalysis.bepMonths}개월</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Partner Banner placed cleanly below workspace */}
      <BannerAd banner={PAGE_BANNERS.location} onNavigateTab={onNavigateTab} />
    </div>
  );
};
