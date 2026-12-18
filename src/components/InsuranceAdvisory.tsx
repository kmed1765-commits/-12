import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ClipboardCheck,
  Copy,
  FileCheck2,
  ShieldCheck,
  Sparkles,
  X,
} from 'lucide-react';
import {
  BillingAdvisoryOrder,
  BillingAdvisoryPlan,
  BillingRedFlagItem,
  DentistProfile,
  MainTab,
} from '../types';
import {
  BILLING_ADVISORY_PLANS,
  BILLING_RED_FLAGS,
  PAGE_BANNERS,
} from '../data/mockData';
import { calculateInsuranceAdvisoryDiagnostic } from '../utils/calculators';
import { BannerAd } from './BannerAd';

interface InsuranceAdvisoryProps {
  profile: DentistProfile;
  orders: BillingAdvisoryOrder[];
  onSubmitOrder: (
    order: Omit<BillingAdvisoryOrder, 'id' | 'createdAt' | 'status'>
  ) => void;
  onRequireVerify: () => void;
  onNavigateTab: (tab: MainTab) => void;
}

const ARCHIVE_CATS: Array<'전체' | BillingRedFlagItem['category']> = [
  '전체',
  '치주·잇몸',
  '근관·보존',
  '발치·외과',
  '임플란트·틀니',
  '영상·방사선',
];

const EMR_OPTIONS = ['덴트웹 (DentWeb)', '두번에 (오스템)', '하나로', '아이프로 (i-Pro)', '기타 전자차트'];

export const InsuranceAdvisory: React.FC<InsuranceAdvisoryProps> = ({
  profile,
  orders,
  onSubmitOrder,
  onRequireVerify,
  onNavigateTab,
}) => {
  // Interactive Diagnostic Simulator State
  const [monthlyInsuredRev, setMonthlyInsuredRev] = useState(2800);
  const [monthlyImplants, setMonthlyImplants] = useState(18);
  const [monthlyEndo, setMonthlyEndo] = useState(35);
  const [hasDedicatedStaff, setHasDedicatedStaff] = useState(false);
  const [checksPerio, setChecksPerio] = useState(false);
  const [checksRadiograph, setChecksRadiograph] = useState(true);

  // Interactive Red-Flag Archive State
  const [selectedCat, setSelectedCat] = useState<'전체' | BillingRedFlagItem['category']>('전체');
  const [riskFilter, setRiskFilter] = useState<'전체' | '누락 다빈도' | '삭감 주의'>('전체');
  const [expandedFlagId, setExpandedFlagId] = useState<string | null>('rf-1');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Advisory Retainer Request Modal State
  const [selectedPlan, setSelectedPlan] = useState<BillingAdvisoryPlan | null>(null);
  const [clinicName, setClinicName] = useState('');
  const [chairCount, setChairCount] = useState(5);
  const [emrSoftware, setEmrSoftware] = useState(EMR_OPTIONS[0]);
  const [preferredStartMonth, setPreferredStartMonth] = useState('2027-01');
  const [focusNote, setFocusNote] = useState('');
  const [formError, setFormError] = useState('');

  useEffect(() => {
    if (!selectedPlan) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedPlan(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedPlan]);

  const diagnostic = useMemo(
    () =>
      calculateInsuranceAdvisoryDiagnostic({
        monthlyInsuredRevenueManwon: monthlyInsuredRev,
        monthlyImplantCount: monthlyImplants,
        monthlyEndoCases: monthlyEndo,
        hasDedicatedBillingStaff: hasDedicatedStaff,
        checksPeriodontalCharting: checksPerio,
        checksRadiographReadings: checksRadiograph,
      }),
    [
      monthlyInsuredRev,
      monthlyImplants,
      monthlyEndo,
      hasDedicatedStaff,
      checksPerio,
      checksRadiograph,
    ]
  );

  const visibleFlags = useMemo(() => {
    return BILLING_RED_FLAGS.filter((item) => {
      if (selectedCat !== '전체' && item.category !== selectedCat) return false;
      if (riskFilter !== '전체' && item.riskType !== riskFilter) return false;
      return true;
    });
  }, [selectedCat, riskFilter]);

  const handleCopyGuideline = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // clipboard fallback ignored in restricted frames
    }
    setCopiedId(id);
    window.setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 1800);
  };

  const handleOpenPlanModal = (plan: BillingAdvisoryPlan) => {
    if (!profile.isVerified) {
      onRequireVerify();
      return;
    }
    setFormError('');
    setSelectedPlan(plan);
  };

  const handleOrderSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPlan) return;
    if (!clinicName.trim()) {
      setFormError('치과명(또는 개원 예정 지역·별칭)을 입력해 주세요.');
      return;
    }
    onSubmitOrder({
      planId: selectedPlan.id,
      planTier: selectedPlan.tier,
      clinicName: clinicName.trim(),
      chairCount,
      emrSoftware,
      preferredStartMonth,
      monthlyFeeManwon: selectedPlan.monthlyFeeManwon,
      focusNote:
        focusNote.trim() || '월간 요양급여 차트 사전 검수 및 누락 수가 진단 요청',
    });
    setClinicName('');
    setFocusNote('');
    setSelectedPlan(null);
  };

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-6 space-y-6 animate-view-enter">
      {/* Header */}
      <div className="pb-4 border-b border-neutral-200 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-[#2563EB] mb-1">
            <FileCheck2 className="w-4 h-4" />
            <span>요양급여 심사·수가 컨설팅</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-bold text-[#0B0F17] tracking-tight">
            보험·심사 어드바이저리
          </h1>
          <p className="text-xs sm:text-sm text-[#64748B] mt-1">
            단순 입력을 넘어 치주·근관·외과 차팅 정합성을 사전 검수하고, 누락 보험수가 보전과 심평원 삭감 방어를 동시에 설계합니다.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onNavigateTab('operations')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#334155] bg-white border border-neutral-200 hover:bg-neutral-50 rounded-lg transition-all active:scale-[0.98] cursor-pointer"
          >
            <span>병원운영 진단기</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Section 1: Interactive Missing Fee & Audit-Risk Diagnostic */}
      <section className="surface-card p-5 sm:p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-neutral-100">
          <div>
            <h2 className="text-base sm:text-lg font-bold text-[#0B0F17]">
              누락 수가 · 심사 리스크 자가 진단기
            </h2>
            <p className="text-xs text-[#64748B] mt-0.5">
              우리 치과의 월 보험매출과 차팅 관리 수준을 입력하면 매월 보전 가능한 예상 수가와 삭감 방어 규모를 산출합니다.
            </p>
          </div>
          <span
            className={`text-xs font-bold px-3 py-1 rounded-lg self-start sm:self-auto ${
              diagnostic.riskLevel === '집중관리'
                ? 'bg-[#FEF2F2] text-[#DC2626]'
                : diagnostic.riskLevel === '주의'
                ? 'bg-[#FEF3C7] text-[#B45309]'
                : 'bg-[#ECFDF5] text-[#15803D]'
            }`}
          >
            현재 심사 리스크: {diagnostic.riskLevel}
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Controls (6 cols) */}
          <div className="lg:col-span-6 space-y-4">
            <div className="p-4 bg-[#F8FAFC] border border-neutral-200/80 rounded-xl space-y-3.5">
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <label htmlFor="adv-rev" className="font-semibold text-[#0B0F17]">
                    월 요양급여(보험) 총매출
                  </label>
                  <span className="font-extrabold text-[#2563EB] tabular-nums">
                    {monthlyInsuredRev.toLocaleString()}만원
                  </span>
                </div>
                <input
                  id="adv-rev"
                  type="range"
                  min={800}
                  max={8000}
                  step={100}
                  value={monthlyInsuredRev}
                  onChange={(e) => setMonthlyInsuredRev(Number(e.target.value))}
                  className="w-full"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <label htmlFor="adv-imp" className="font-semibold text-[#0B0F17]">
                      월 급여 임플란트(만65세+)
                    </label>
                    <span className="font-bold text-[#0B0F17] tabular-nums">{monthlyImplants}건</span>
                  </div>
                  <input
                    id="adv-imp"
                    type="range"
                    min={0}
                    max={60}
                    step={1}
                    value={monthlyImplants}
                    onChange={(e) => setMonthlyImplants(Number(e.target.value))}
                    className="w-full"
                  />
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <label htmlFor="adv-endo" className="font-semibold text-[#0B0F17]">
                      월 근관치료(신경치료)
                    </label>
                    <span className="font-bold text-[#0B0F17] tabular-nums">{monthlyEndo}건</span>
                  </div>
                  <input
                    id="adv-endo"
                    type="range"
                    min={0}
                    max={120}
                    step={5}
                    value={monthlyEndo}
                    onChange={(e) => setMonthlyEndo(Number(e.target.value))}
                    className="w-full"
                  />
                </div>
              </div>
            </div>

            {/* Interactive Switch Toggles */}
            <div className="space-y-2">
              {[
                {
                  label: '전담 보험청구 인력(3년차+ 심사 전담) 상주 여부',
                  value: hasDedicatedStaff,
                  setter: setHasDedicatedStaff,
                },
                {
                  label: '치주치료 전 치주낭 깊이(PD)·출혈 6부위 차팅 준수',
                  value: checksPerio,
                  setter: setChecksPerio,
                },
                {
                  label: '파노라마·치근단·CBCT 판독소견서 당일 100% 기록',
                  value: checksRadiograph,
                  setter: setChecksRadiograph,
                },
              ].map((sw) => (
                <div
                  key={sw.label}
                  className="px-4 py-3 border border-neutral-200 rounded-xl bg-white flex items-center justify-between gap-3"
                >
                  <span className="text-xs font-semibold text-[#0B0F17]">{sw.label}</span>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={sw.value}
                    onClick={() => sw.setter(!sw.value)}
                    className={`relative w-11 h-6 rounded-full transition-colors cursor-pointer shrink-0 ${
                      sw.value ? 'bg-[#2563EB]' : 'bg-neutral-300'
                    }`}
                  >
                    <span
                      className={`block w-4.5 h-4.5 bg-white rounded-full shadow-xs transition-transform duration-200 ${
                        sw.value ? 'translate-x-5.5' : 'translate-x-1'
                      }`}
                    />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Live Results (6 cols) */}
          <div className="lg:col-span-6 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="p-4 rounded-xl bg-[#0F172A] text-white space-y-1">
                <span className="text-[11px] text-neutral-300 block">월 누락 수가 보전 추정</span>
                <p className="text-xl font-extrabold tabular-nums">
                  +{diagnostic.estimatedRecoverableMonthlyManwon.toLocaleString()}만원
                </p>
                <span className="text-[11px] text-[#93C5FD] block">근관·치주·가산 합산</span>
              </div>

              <div className="p-4 rounded-xl bg-[#EFF6FF] border border-[#BFDBFE] space-y-1">
                <span className="text-[11px] text-[#1E3A8A] block">월 삭감·환수 방어액</span>
                <p className="text-xl font-extrabold text-[#1D4ED8] tabular-nums">
                  {diagnostic.auditDefenseSavingsMonthlyManwon.toLocaleString()}만원
                </p>
                <span className="text-[11px] text-[#2563EB] block">심사 조정 예방 기준</span>
              </div>

              <div className="p-4 rounded-xl bg-[#F8FAFC] border border-neutral-200 space-y-1">
                <span className="text-[11px] text-[#64748B] block">연간 순개선 기대효과</span>
                <p className="text-xl font-extrabold text-[#0B0F17] tabular-nums">
                  {diagnostic.annualNetBenefitManwon.toLocaleString()}만원
                </p>
                <span className="text-[11px] text-[#15803D] font-semibold block">12개월 누적 환산</span>
              </div>
            </div>

            <div className="p-4 border border-neutral-200 rounded-xl bg-white space-y-2.5">
              <div className="flex items-center gap-1.5 text-xs font-bold text-[#0B0F17]">
                <AlertTriangle className="w-4 h-4 text-[#2563EB]" />
                <span>차트·청구 우선 보완 권고</span>
              </div>
              <ul className="space-y-1.5">
                {diagnostic.actionNotes.map((note, idx) => (
                  <li key={idx} className="text-xs text-[#334155] leading-relaxed flex items-start gap-2">
                    <span className="text-[#2563EB] font-bold mt-0.5">•</span>
                    <span>{note}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Section 2: Interactive HIRA Audit Defense & Charting Archive */}
      <section className="surface-card p-5 sm:p-6 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div>
            <h2 className="text-base sm:text-lg font-bold text-[#0B0F17] flex items-center gap-2">
              <ClipboardCheck className="w-4.5 h-4.5 text-[#2563EB]" />
              다빈도 삭감·누락 방어 아카이브
            </h2>
            <p className="text-xs text-[#64748B] mt-0.5">
              항목을 펼쳐 전자차트 필수 기록 가이드와 매크로 문구를 바로 복사해 원내 차팅에 적용하세요.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {(['전체', '누락 다빈도', '삭감 주의'] as const).map((rt) => (
              <button
                key={rt}
                type="button"
                onClick={() => setRiskFilter(rt)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition-all cursor-pointer ${
                  riskFilter === rt
                    ? 'bg-[#2563EB] text-white border-[#2563EB]'
                    : 'bg-white text-[#64748B] border-neutral-200 hover:text-[#0B0F17]'
                }`}
              >
                {rt}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {ARCHIVE_CATS.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCat(cat)}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg border transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                selectedCat === cat
                  ? 'bg-[#0F172A] text-white border-[#0F172A]'
                  : 'bg-[#F8FAFC] text-[#475569] border-neutral-200 hover:border-neutral-300'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="divide-y divide-neutral-200 border border-neutral-200 rounded-xl overflow-hidden bg-white">
          {visibleFlags.map((flag) => {
            const isOpen = expandedFlagId === flag.id;
            const isCopied = copiedId === flag.id;
            return (
              <div key={flag.id} className="transition-colors hover:bg-[#FAFBFC]">
                <button
                  type="button"
                  onClick={() => setExpandedFlagId(isOpen ? null : flag.id)}
                  aria-expanded={isOpen}
                  className="w-full p-4 flex items-start justify-between gap-3 text-left cursor-pointer"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] font-semibold">
                      <span className="text-[#2563EB]">{flag.category}</span>
                      <span className="text-[#94A3B8]">·</span>
                      <span className="text-[#64748B] tabular-nums">{flag.codeHint}</span>
                      <span className="text-[#94A3B8]">·</span>
                      <span
                        className={
                          flag.riskType === '삭감 주의' ? 'text-[#DC2626]' : 'text-[#15803D]'
                        }
                      >
                        {flag.riskType}
                      </span>
                    </div>
                    <p className="text-sm font-bold text-[#0B0F17]">{flag.title}</p>
                    <p className="text-xs text-[#64748B]">{flag.lossOrRiskExample}</p>
                  </div>
                  <span className="p-1 text-[#64748B] shrink-0 mt-1">
                    {isOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                  </span>
                </button>

                {isOpen && (
                  <div className="px-4 pb-4 space-y-3 animate-view-enter">
                    <div className="p-3.5 rounded-xl bg-[#F8FAFC] border border-neutral-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="text-xs text-[#0B0F17] leading-relaxed">
                        <strong className="text-[#2563EB] block mb-0.5">필수 차팅 프로토콜</strong>
                        {flag.chartingGuideline}
                      </div>
                      <button
                        type="button"
                        onClick={() => handleCopyGuideline(flag.id, flag.chartingGuideline)}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border shrink-0 transition-all cursor-pointer ${
                          isCopied
                            ? 'bg-[#ECFDF5] text-[#15803D] border-[#BBF7D0]'
                            : 'bg-white text-[#0B0F17] border-neutral-200 hover:bg-neutral-50'
                        }`}
                      >
                        {isCopied ? (
                          <>
                            <Check className="w-3.5 h-3.5" />
                            <span>복사됨</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" />
                            <span>가이드 복사</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Section 3: Executive Advisory Retainer Tiers */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <h2 className="text-base sm:text-lg font-bold text-[#0B0F17] flex items-center gap-2">
              <Sparkles className="w-4.5 h-4.5 text-[#2563EB]" />
              전담 심사·수가 파트너십 플랜
            </h2>
            <p className="text-xs text-[#64748B] mt-0.5">
              병원 규모와 전자차트 환경에 맞춰 전담 치과 전문 심사역이 원내 청구·심사를 체계적으로 매니징합니다.
            </p>
          </div>
          <span className="text-xs text-[#64748B] inline-flex items-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5 text-[#2563EB]" />
            회원 간 직접 연락 없이 치식창고 공식 심사 매니저가 배정됩니다
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {BILLING_ADVISORY_PLANS.map((plan) => {
            const isBest = plan.id === 'adv-pro';
            return (
              <article
                key={plan.id}
                className={`surface-card surface-card-interactive p-5 flex flex-col justify-between space-y-5 ${
                  isBest ? 'ring-2 ring-[#2563EB]/25 border-[#2563EB]/50' : ''
                }`}
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-bold text-[#2563EB]">{plan.badge}</span>
                    <span className="text-[#64748B]">{plan.targetScale.split('·')[0]}</span>
                  </div>

                  <div>
                    <h3 className="text-base font-bold text-[#0B0F17]">{plan.tier}</h3>
                    <p className="mt-2 flex items-baseline gap-1 tabular-nums">
                      <span className="text-2xl font-extrabold text-[#0B0F17]">
                        월 {plan.monthlyFeeManwon.toLocaleString()}만원
                      </span>
                      <span className="text-xs text-[#64748B]">(VAT 별도)</span>
                    </p>
                    <p className="text-xs text-[#475569] mt-2 leading-relaxed">{plan.summary}</p>
                  </div>

                  <ul className="space-y-2 pt-3 border-t border-neutral-100">
                    {plan.includedScopes.map((sc) => (
                      <li key={sc} className="text-xs text-[#334155] flex items-start gap-2 leading-relaxed">
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#2563EB] shrink-0 mt-0.5" />
                        <span>{sc}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="space-y-2.5 pt-2 border-t border-neutral-100">
                  <p className="text-[11px] text-[#64748B]">{plan.slaNote}</p>
                  <button
                    type="button"
                    onClick={() => handleOpenPlanModal(plan)}
                    className={`w-full py-2.5 text-xs font-semibold rounded-xl transition-all active:scale-[0.98] cursor-pointer ${
                      isBest
                        ? 'bg-[#2563EB] hover:bg-[#1D4ED8] text-white'
                        : 'bg-[#0F172A] hover:bg-[#1E293B] text-white'
                    }`}
                  >
                    어드바이저리 파트너십 신청
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Active Advisory Orders Strip */}
      {orders.length > 0 && (
        <section className="surface-card p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-[#0B0F17] flex items-center gap-2">
              <FileCheck2 className="w-4 h-4 text-[#2563EB]" />
              내 보험·심사 어드바이저리 진행 현황 ({orders.length})
            </h2>
            <button
              type="button"
              onClick={() => onNavigateTab('mypage')}
              className="text-xs font-semibold text-[#2563EB] hover:underline cursor-pointer"
            >
              마이페이지에서 전체 관리 →
            </button>
          </div>
          <div className="divide-y divide-neutral-100">
            {orders.map((ord) => (
              <div
                key={ord.id}
                className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
              >
                <div>
                  <span className="font-bold text-[#0B0F17]">{ord.planTier}</span>
                  <span className="mx-1.5 text-[#94A3B8]">·</span>
                  <span className="text-[#475569]">
                    {ord.clinicName} ({ord.chairCount}체어 · {ord.emrSoftware})
                  </span>
                  <p className="text-[#64748B] mt-0.5">{ord.focusNote}</p>
                </div>
                <div className="flex items-center gap-3 shrink-0 tabular-nums">
                  <span className="font-bold text-[#0B0F17]">월 {ord.monthlyFeeManwon}만원</span>
                  <span className="inline-flex items-center gap-1 font-semibold text-[#2563EB]">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    {ord.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      <BannerAd banner={PAGE_BANNERS.billing} onNavigateTab={onNavigateTab} />

      {/* Advisory Request Modal */}
      {selectedPlan && (
        <div
          onClick={() => setSelectedPlan(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 backdrop-blur-[2px] p-4 animate-backdrop-fade"
          role="dialog"
          aria-modal="true"
          aria-labelledby="advisory-modal-title"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg bg-white border border-neutral-200 rounded-2xl overflow-hidden shadow-xl animate-modal-pop"
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-neutral-200">
              <div>
                <h3 id="advisory-modal-title" className="text-base font-bold text-[#0B0F17]">
                  {selectedPlan.tier} 신청
                </h3>
                <p className="text-xs text-[#64748B] mt-0.5 tabular-nums">
                  월 {selectedPlan.monthlyFeeManwon}만원 · 치식창고 전담 심사 매니저 배정
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedPlan(null)}
                aria-label="닫기"
                className="p-1.5 text-neutral-400 hover:text-neutral-900 rounded-lg hover:bg-neutral-100 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleOrderSubmit} className="p-6 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="adv-clinic" className="block text-xs font-semibold text-[#0B0F17] mb-1">
                    치과명 (또는 개원 예정 별칭)
                  </label>
                  <input
                    id="adv-clinic"
                    type="text"
                    value={clinicName}
                    onChange={(e) => setClinicName(e.target.value)}
                    placeholder="예: 송파 바른플란트치과"
                    className="w-full px-3 py-2 text-xs border border-neutral-200 rounded-lg focus:outline-none focus:border-[#2563EB]"
                  />
                </div>
                <div>
                  <label htmlFor="adv-chairs" className="block text-xs font-semibold text-[#0B0F17] mb-1">
                    운영 체어 수
                  </label>
                  <input
                    id="adv-chairs"
                    type="number"
                    min={1}
                    max={30}
                    value={chairCount}
                    onChange={(e) => setChairCount(Number(e.target.value))}
                    className="w-full px-3 py-2 text-xs border border-neutral-200 rounded-lg tabular-nums"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="adv-emr" className="block text-xs font-semibold text-[#0B0F17] mb-1">
                    사용 중인 전자차트
                  </label>
                  <select
                    id="adv-emr"
                    value={emrSoftware}
                    onChange={(e) => setEmrSoftware(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-neutral-200 rounded-lg bg-white"
                  >
                    {EMR_OPTIONS.map((emr) => (
                      <option key={emr} value={emr}>
                        {emr}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="adv-month" className="block text-xs font-semibold text-[#0B0F17] mb-1">
                    파트너십 희망 시작월
                  </label>
                  <input
                    id="adv-month"
                    type="month"
                    value={preferredStartMonth}
                    onChange={(e) => setPreferredStartMonth(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-neutral-200 rounded-lg tabular-nums"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="adv-note" className="block text-xs font-semibold text-[#0B0F17] mb-1">
                  중점 심사·컨설팅 희망 영역
                </label>
                <textarea
                  id="adv-note"
                  rows={3}
                  value={focusNote}
                  onChange={(e) => setFocusNote(e.target.value)}
                  placeholder="예: 치주·근관 가산 누락 점검, 65세 임플란트 단계 등록 검수, 신규 위생사 차팅 교육"
                  className="w-full px-3 py-2 text-xs border border-neutral-200 rounded-lg focus:outline-none focus:border-[#2563EB]"
                />
              </div>

              {formError && <p className="text-xs text-[#DC2626]">{formError}</p>}

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setSelectedPlan(null)}
                  className="px-4 py-2 text-xs font-semibold text-[#475569] border border-neutral-200 rounded-lg cursor-pointer"
                >
                  취소
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-lg transition-colors cursor-pointer"
                >
                  어드바이저리 접수하기
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
