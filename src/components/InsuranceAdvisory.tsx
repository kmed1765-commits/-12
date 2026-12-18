import React, { useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowDown,
  ArrowRight,
  Check,
  CheckCircle2,
  Copy,
  FileCheck2,
  ShieldCheck,
} from 'lucide-react';
import {
  BillingAdvisoryOrder,
  BillingRedFlagItem,
  DentistProfile,
  MainTab,
} from '../types';
import {
  BILLING_ADVISORY_PLANS,
  BILLING_RED_FLAGS,
  PAGE_BANNERS,
} from '../data/mockData';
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

const EMR_OPTIONS = ['덴트웹 (DentWeb)', '두번에 (오스템)', '하나로', '아이프로 (i-Pro)', '기타 전자차트'];

const AUDIT_ISSUES_CHECKLIST = [
  '치주치료·치근활택술 단계 누락',
  '근관확대·마취·러버댐 가산 누락',
  '만 65세 임플란트·틀니 공단 등록',
  '난발치·CBCT 판독소견 삭감 방어',
  '매월 요양급여 청구(EDI) 직접 대행',
  '원내 위생사·코디 차팅 교육',
];

const AUDIT_DETAILS: Record<
  BillingRedFlagItem['id'],
  {
    tabLabel: string;
    beforeState: string;
    afterAction: string;
    monthlyImpact: string;
  }
> = {
  'rf-1': {
    tabLabel: '치주·잇몸',
    beforeState: '전악 스케일링 후 후속 치근활택술·치주소파술 내원 예약이 연결되지 않거나, 치주낭 깊이(PD)·출혈 기록 누락으로 심사 조정 빈발',
    afterAction: '치주 6부위 차팅 매크로를 전자차트에 직접 적용하고, 1주 간격 재내원 환자의 활택·소파술 청구 누락을 월 마감 전 전수 보완 청구',
    monthlyImpact: '월 +35~55만원 수가 보전',
  },
  'rf-2': {
    tabLabel: '근관·신경치료',
    beforeState: '근관확대 횟수, 근관장 측정(WL), 당일발수근충 가산 및 러버댐·전달마취 가산이 체어 스태프 바쁜 일정 중 수시로 누락됨',
    afterAction: '근관 수(1~4근관)별 전자차트 세트 처방을 정비하고, 청구 파일(EDI) 생성 전 누락 가산 항목을 당사 심사역이 직접 추가 검수·청구',
    monthlyImpact: '월 +25~40만원 가산 보전',
  },
  'rf-3': {
    tabLabel: '발치·매복치',
    beforeState: '치조골 삭제·치관분할 술식이나 하치조신경 근접 판독 근거가 간략 기재되어 심평원에서 단순발치로 하향 삭감됨',
    afterAction: '난발치·완전매복치 산정 요건에 맞춰 술식 기록과 CT 판독 연동 체크를 진행하고, 기삭감 건은 재심사조정청구까지 직접 대행',
    monthlyImpact: '건당 4~9만원 삭감 방어',
  },
  'rf-4': {
    tabLabel: '만65세 임플란트',
    beforeState: '공단 요양기관정보마당 사전 등록 번호 연동 착오 또는 1·2·3단계 종결일 불일치로 고액 지급 불능이 사후 발생',
    afterAction: '환자별 평생 2치 잔여 횟수 사전 확인부터 1·2·3단계 공단 등록·단계 정산·보철 완료 청구까지 전담 심사역이 책임 대행',
    monthlyImpact: '건당 수백만원 지급불능 예방',
  },
  'rf-5': {
    tabLabel: '파노라마·CBCT',
    beforeState: '파노라마·치근단·CBCT 촬영 후 판독소견란이 공란으로 남아 지표연동자율개선제·자율점검 시 일괄 환수 위험 노출',
    afterAction: '촬영 목적별 2~3줄 표준 판독소견 입력 체계를 원내에 세팅하고, 매월 청구 전 영상 촬영 건 대비 소견서 누락 여부를 100% 대조 검증',
    monthlyImpact: '자율점검·환수 위험 차단',
  },
};

const PROCESS_STEPS = [
  {
    step: '01',
    title: '최근 3개월 차트 문제 항목 진단',
    desc: '사용 중인 덴트웹·두번에 청구 내역에서 빠진 수가 항목과 심평원 삭감 위험 코드를 전수 적출합니다.',
  },
  {
    step: '02',
    title: '원내 차팅 기준·매크로 적용',
    desc: '적출된 문제 원인을 원장님께 보고하고, 진료실과 데스크가 바로 쓸 수 있는 전자차트 매크로를 세팅합니다.',
  },
  {
    step: '03',
    title: '매월 요양급여 청구 직접 대행',
    desc: '매월 청구 마감 전 사전 검수를 완료한 뒤, 치식창고 전담 심사팀이 요양급여·의료급여 청구(EDI)를 대신 접수합니다.',
  },
  {
    step: '04',
    title: '삭감 이의신청·공단 정산 책임 대응',
    desc: '조정·보류 내역이 발생하면 사유 분석과 재심사조정청구 서류 제출까지 원내 스태프 부담 없이 끝까지 처리합니다.',
  },
];

export const InsuranceAdvisory: React.FC<InsuranceAdvisoryProps> = ({
  profile,
  orders,
  onSubmitOrder,
  onRequireVerify,
  onNavigateTab,
}) => {
  const [activeFlagId, setActiveFlagId] = useState<string>(BILLING_RED_FLAGS[0].id);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Embedded Direct Application Form State
  const [selectedPlanId, setSelectedPlanId] = useState<string>(BILLING_ADVISORY_PLANS[1].id);
  const [clinicName, setClinicName] = useState('');
  const [chairCount, setChairCount] = useState(5);
  const [emrSoftware, setEmrSoftware] = useState(EMR_OPTIONS[0]);
  const [preferredStartMonth, setPreferredStartMonth] = useState('2027-01');
  const [selectedIssues, setSelectedIssues] = useState<string[]>([
    AUDIT_ISSUES_CHECKLIST[0],
    AUDIT_ISSUES_CHECKLIST[4],
  ]);
  const [focusNote, setFocusNote] = useState('');
  const [formError, setFormError] = useState('');

  const applySectionRef = useRef<HTMLElement | null>(null);
  const clinicInputRef = useRef<HTMLInputElement | null>(null);

  const activeFlag = useMemo(
    () => BILLING_RED_FLAGS.find((f) => f.id === activeFlagId) ?? BILLING_RED_FLAGS[0],
    [activeFlagId]
  );
  const activeDetail = AUDIT_DETAILS[activeFlag.id];

  const selectedPlan = useMemo(
    () => BILLING_ADVISORY_PLANS.find((p) => p.id === selectedPlanId) ?? BILLING_ADVISORY_PLANS[1],
    [selectedPlanId]
  );

  const scrollToApplyForm = (planId?: string) => {
    if (planId) setSelectedPlanId(planId);
    applySectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    window.setTimeout(() => {
      clinicInputRef.current?.focus();
    }, 350);
  };

  const toggleIssue = (issue: string) => {
    setSelectedIssues((prev) =>
      prev.includes(issue) ? prev.filter((item) => item !== issue) : [...prev, issue]
    );
  };

  const handleCopyGuideline = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // clipboard fallback ignored in restricted frames
    }
    setCopiedId(id);
    window.setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 1800);
  };

  const handleOrderSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile.isVerified) {
      onRequireVerify();
      return;
    }
    if (!clinicName.trim()) {
      setFormError('치과명(또는 개원 예정 지역·별칭)을 입력해 주세요.');
      clinicInputRef.current?.focus();
      return;
    }
    setFormError('');

    const issueSummary =
      selectedIssues.length > 0 ? `[희망 점검] ${selectedIssues.join(', ')}` : '';
    const combinedNote = [issueSummary, focusNote.trim()].filter(Boolean).join(' / ');

    onSubmitOrder({
      planId: selectedPlan.id,
      planTier: selectedPlan.tier,
      clinicName: clinicName.trim(),
      chairCount,
      emrSoftware,
      preferredStartMonth,
      monthlyFeeManwon: selectedPlan.monthlyFeeManwon,
      focusNote:
        combinedNote || '원내 전자차트 문제 항목 정밀 진단 및 월별 요양급여 청구 대행 신청',
    });

    setClinicName('');
    setFocusNote('');
  };

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-6 space-y-10 animate-view-enter">
      {/* Band 1: Promotional Hero — Direct Insurance Audit & Claims Filing Service */}
      <section className="rounded-2xl bg-[#0B0F17] text-white p-6 sm:p-10 lg:p-12 border border-neutral-800 overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          <div className="lg:col-span-7 space-y-5">
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-semibold text-[#93C5FD]">
              <span>치식창고 보험심사·청구 전담팀</span>
              <span aria-hidden="true" className="text-neutral-600">·</span>
              <span className="text-neutral-300">치과 전문 심사역 직접 대행</span>
            </div>

            <h1 className="text-2xl sm:text-3xl lg:text-[36px] font-extrabold text-white leading-[1.24] tracking-tight break-keep">
              차트 문제 항목 파악부터 매월 요양급여 청구까지, 치식창고가 직접 대행합니다
            </h1>

            <p className="text-sm sm:text-[15px] text-neutral-300 leading-relaxed max-w-2xl break-keep">
              바쁜 진료 일정 때문에 위생사가 놓치는 치주·근관·가산 수가와 심평원 삭감 위험 항목을 전담 심사팀이 먼저 적출하고, 매월 실제 청구(EDI)와 이의신청까지 대신 처리해 드립니다.
            </p>

            <div className="pt-2 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => scrollToApplyForm()}
                className="inline-flex items-center gap-2 px-5 py-3 text-xs sm:text-sm font-bold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-xl transition-all active:scale-[0.98] cursor-pointer"
              >
                <span>보험심사·청구 대행 신청하기</span>
                <ArrowDown className="w-4 h-4" />
              </button>
              <a
                href="#audit-showcase"
                className="inline-flex items-center gap-1.5 px-4 py-3 text-xs sm:text-sm font-semibold text-neutral-200 border border-white/15 hover:bg-white/5 rounded-xl transition-colors"
              >
                <span>적출 사례 직접 확인</span>
                <ArrowRight className="w-4 h-4" />
              </a>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-xl bg-white/[0.04] border border-white/10 p-5 sm:p-6 space-y-5">
              <div className="flex items-center justify-between pb-3 border-b border-white/10">
                <span className="text-xs font-bold text-neutral-200">치식창고 직접 대행 기준</span>
                <span className="text-[11px] text-[#93C5FD] font-semibold">4~6체어 치과 평균</span>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <span className="text-[11px] text-neutral-400 block">월 누락 수가 보전</span>
                  <p className="text-2xl font-extrabold text-white tabular-nums">+284만원</p>
                </div>
                <div className="space-y-1">
                  <span className="text-[11px] text-neutral-400 block">청구 전 사전 검수</span>
                  <p className="text-2xl font-extrabold text-[#60A5FA] tabular-nums">100%</p>
                </div>
              </div>

              <div className="space-y-2.5 pt-3 border-t border-white/10 text-xs text-neutral-300">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#60A5FA] shrink-0" />
                  <span>덴트웹 · 두번에 · 하나로 전자차트 전수 점검 지원</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#60A5FA] shrink-0" />
                  <span>문제 항목만 알려주는 상담이 아닌 매월 실제 청구 대행</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#60A5FA] shrink-0" />
                  <span>만 65세 임플란트·틀니 등록 및 삭감 이의신청 포함</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Band 2: Interactive Problem Audit Case Showcase (Before -> After) */}
      <section id="audit-showcase" className="surface-card p-6 sm:p-8 space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-4 border-b border-neutral-100">
          <div>
            <span className="text-xs font-semibold text-[#2563EB] block mb-1">
              문제 항목 적출 · 보완 사례
            </span>
            <h2 className="text-lg sm:text-xl font-bold text-[#0B0F17] tracking-tight">
              원내에서 어떤 항목이 새고 있는지 직접 확인하세요
            </h2>
            <p className="text-xs sm:text-sm text-[#64748B] mt-1">
              치과별 다빈도 누락·삭감 항목을 선택하면 치식창고 심사팀의 실제 적출 기준과 대행 처리 내역을 확인할 수 있습니다.
            </p>
          </div>
        </div>

        {/* Category Switcher */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1" role="tablist" aria-label="보험심사 주요 적출 항목">
          {BILLING_RED_FLAGS.map((flag) => {
            const detail = AUDIT_DETAILS[flag.id];
            const isSelected = flag.id === activeFlag.id;
            return (
              <button
                key={flag.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setActiveFlagId(flag.id)}
                className={`px-4 py-2 text-xs font-semibold rounded-lg border transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                  isSelected
                    ? 'bg-[#0B0F17] text-white border-[#0B0F17]'
                    : 'bg-[#F8FAFC] text-[#475569] border-neutral-200 hover:border-neutral-300 hover:text-[#0B0F17]'
                }`}
              >
                {detail.tabLabel}
              </button>
            );
          })}
        </div>

        {/* Before -> After Comparison Panel */}
        <div className="space-y-4 animate-view-enter" key={activeFlag.id}>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-neutral-100">
            <div className="space-y-0.5">
              <div className="flex items-center gap-2 text-xs text-[#64748B] tabular-nums">
                <span className="font-bold text-[#2563EB]">{activeFlag.category}</span>
                <span aria-hidden="true">·</span>
                <span>주요 코드 {activeFlag.codeHint}</span>
                <span aria-hidden="true">·</span>
                <span className={activeFlag.riskType === '삭감 주의' ? 'text-[#DC2626] font-semibold' : 'text-[#15803D] font-semibold'}>
                  {activeFlag.riskType}
                </span>
              </div>
              <h3 className="text-base sm:text-lg font-bold text-[#0B0F17]">{activeFlag.title}</h3>
            </div>
            <span className="text-xs sm:text-sm font-extrabold text-[#2563EB] tabular-nums shrink-0">
              {activeDetail.monthlyImpact}
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* Before */}
            <div className="p-5 rounded-xl bg-[#F8FAFC] border border-neutral-200 space-y-2.5">
              <div className="flex items-center gap-2 text-xs font-bold text-[#DC2626]">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>대행 전 · 기존 원내 청구에서 발생하는 문제</span>
              </div>
              <p className="text-xs sm:text-[13px] text-[#334155] leading-relaxed">
                {activeDetail.beforeState}
              </p>
              <p className="text-xs font-semibold text-[#64748B] pt-1">
                영향 규모: {activeFlag.lossOrRiskExample}
              </p>
            </div>

            {/* After */}
            <div className="p-5 rounded-xl bg-[#F0F7FF] border border-[#BFDBFE] space-y-2.5">
              <div className="flex items-center gap-2 text-xs font-bold text-[#1D4ED8]">
                <FileCheck2 className="w-4 h-4 shrink-0" />
                <span>대행 후 · 치식창고 전담 심사팀 직접 처리</span>
              </div>
              <p className="text-xs sm:text-[13px] text-[#0F172A] leading-relaxed font-medium">
                {activeDetail.afterAction}
              </p>
              <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-t border-[#BFDBFE]/70">
                <p className="text-[11.5px] text-[#1E3A8A] leading-snug">
                  <strong>필수 차팅 기준:</strong> {activeFlag.chartingGuideline}
                </p>
                <button
                  type="button"
                  onClick={() => handleCopyGuideline(activeFlag.id, activeFlag.chartingGuideline)}
                  className={`inline-flex items-center gap-1 px-3 py-1.5 text-[11.5px] font-semibold rounded-lg border shrink-0 transition-colors cursor-pointer ${
                    copiedId === activeFlag.id
                      ? 'bg-[#ECFDF5] text-[#15803D] border-[#BBF7D0]'
                      : 'bg-white text-[#0B0F17] border-[#BFDBFE] hover:bg-neutral-50'
                  }`}
                >
                  {copiedId === activeFlag.id ? (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      <span>복사됨</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>차팅 기준 복사</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Band 3: 4-Step Direct Agency Process */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <span className="text-xs font-semibold text-[#2563EB] block mb-1">직접 대행 진행 절차</span>
            <h2 className="text-lg sm:text-xl font-bold text-[#0B0F17] tracking-tight">
              원장님은 진료만 하세요. 진단부터 청구까지 4단계로 대행합니다
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigateTab('operations')}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#475569] hover:text-[#0B0F17] cursor-pointer self-start sm:self-auto"
          >
            <span>병원운영 손익 진단기 함께 보기</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {PROCESS_STEPS.map((item) => (
            <div
              key={item.step}
              className="surface-card p-5 flex flex-col justify-between space-y-3"
            >
              <div className="space-y-2">
                <span className="text-xs font-black text-[#2563EB] tabular-nums">{item.step}.</span>
                <h3 className="text-sm font-bold text-[#0B0F17] leading-snug">{item.title}</h3>
                <p className="text-xs text-[#64748B] leading-relaxed">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Band 4: Service Plans + Direct Application Form */}
      <section ref={applySectionRef} id="billing-apply-section" className="space-y-6 pt-2">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <span className="text-xs font-semibold text-[#2563EB] block mb-1">요금제 및 신청</span>
            <h2 className="text-lg sm:text-xl font-bold text-[#0B0F17] tracking-tight">
              치과 규모에 맞는 보험심사·청구 대행 플랜을 선택하고 바로 신청하세요
            </h2>
          </div>
          <span className="text-xs text-[#64748B] inline-flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-[#2563EB]" />
            회원 간 개인 연락 없이 치식창고 공식 전담 심사팀이 직접 배정됩니다
          </span>
        </div>

        {/* 3 Plan Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {BILLING_ADVISORY_PLANS.map((plan) => {
            const isSelected = selectedPlanId === plan.id;
            return (
              <article
                key={plan.id}
                className={`surface-card p-6 flex flex-col justify-between space-y-5 transition-all ${
                  isSelected
                    ? 'ring-2 ring-[#2563EB] border-[#2563EB]'
                    : 'hover:border-neutral-300'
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

                <div className="space-y-2.5 pt-3 border-t border-neutral-100">
                  <p className="text-[11px] text-[#64748B]">{plan.slaNote}</p>
                  <button
                    type="button"
                    onClick={() => scrollToApplyForm(plan.id)}
                    className={`w-full py-2.5 text-xs font-bold rounded-xl transition-all active:scale-[0.98] cursor-pointer ${
                      isSelected
                        ? 'bg-[#2563EB] text-white'
                        : 'bg-[#0B0F17] hover:bg-[#2563EB] text-white'
                    }`}
                  >
                    {isSelected ? '선택된 플랜 (아래에서 신청 작성)' : '이 플랜으로 신청하기'}
                  </button>
                </div>
              </article>
            );
          })}
        </div>

        {/* Direct Embedded Application Form */}
        <div className="surface-card p-6 sm:p-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-4 space-y-3">
              <span className="text-xs font-bold text-[#2563EB] block">직접 대행 신청서</span>
              <h3 className="text-lg font-bold text-[#0B0F17] leading-snug">
                {selectedPlan.tier} 신청
              </h3>
              <p className="text-xs text-[#64748B] leading-relaxed">
                신청서 접수 후 전담 심사역이 배정되어 최근 3개월 청구·차트에서 어떤 항목이 문제인지 먼저 진단해 드리고, 매월 청구 대행 일정을 안내합니다.
              </p>

              <div className="p-4 rounded-xl bg-[#F8FAFC] border border-neutral-200 space-y-1.5 text-xs tabular-nums">
                <div className="flex items-center justify-between">
                  <span className="text-[#64748B]">선택 서비스</span>
                  <span className="font-bold text-[#0B0F17]">{selectedPlan.tier}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#64748B]">월 대행 수수료</span>
                  <span className="font-extrabold text-[#2563EB]">
                    월 {selectedPlan.monthlyFeeManwon.toLocaleString()}만원 (VAT 별도)
                  </span>
                </div>
              </div>
            </div>

            <form onSubmit={handleOrderSubmit} className="lg:col-span-8 space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="billing-clinic" className="block text-xs font-semibold text-[#0B0F17] mb-1.5">
                    치과명 (또는 개원 예정 별칭)
                  </label>
                  <input
                    ref={clinicInputRef}
                    id="billing-clinic"
                    type="text"
                    value={clinicName}
                    onChange={(e) => setClinicName(e.target.value)}
                    placeholder="예: 송파 바른플란트치과의원"
                    className="w-full px-3.5 py-2.5 text-xs border border-neutral-200 rounded-lg bg-[#F8FAFC] focus:bg-white focus:outline-none focus:border-[#2563EB]"
                  />
                </div>

                <div>
                  <label htmlFor="billing-plan" className="block text-xs font-semibold text-[#0B0F17] mb-1.5">
                    신청 대행 플랜
                  </label>
                  <select
                    id="billing-plan"
                    value={selectedPlanId}
                    onChange={(e) => setSelectedPlanId(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-xs border border-neutral-200 rounded-lg bg-[#F8FAFC] focus:bg-white focus:outline-none focus:border-[#2563EB] cursor-pointer"
                  >
                    {BILLING_ADVISORY_PLANS.map((plan) => (
                      <option key={plan.id} value={plan.id}>
                        {plan.tier} (월 {plan.monthlyFeeManwon}만원)
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="billing-chairs" className="block text-xs font-semibold text-[#0B0F17] mb-1.5">
                    가동 체어 수
                  </label>
                  <input
                    id="billing-chairs"
                    type="number"
                    min={1}
                    max={30}
                    value={chairCount}
                    onChange={(e) => setChairCount(Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 text-xs border border-neutral-200 rounded-lg bg-[#F8FAFC] focus:bg-white tabular-nums"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="billing-emr" className="block text-xs font-semibold text-[#0B0F17] mb-1.5">
                      사용 전자차트
                    </label>
                    <select
                      id="billing-emr"
                      value={emrSoftware}
                      onChange={(e) => setEmrSoftware(e.target.value)}
                      className="w-full px-2.5 py-2.5 text-xs border border-neutral-200 rounded-lg bg-[#F8FAFC] focus:bg-white cursor-pointer"
                    >
                      {EMR_OPTIONS.map((emr) => (
                        <option key={emr} value={emr}>
                          {emr}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label htmlFor="billing-month" className="block text-xs font-semibold text-[#0B0F17] mb-1.5">
                      대행 시작 희망월
                    </label>
                    <input
                      id="billing-month"
                      type="month"
                      value={preferredStartMonth}
                      onChange={(e) => setPreferredStartMonth(e.target.value)}
                      className="w-full px-2.5 py-2.5 text-xs border border-neutral-200 rounded-lg bg-[#F8FAFC] focus:bg-white tabular-nums"
                    />
                  </div>
                </div>
              </div>

              {/* Multi-select Problem Checkboxes */}
              <div className="space-y-2">
                <span className="block text-xs font-semibold text-[#0B0F17]">
                  우선 점검·대행이 필요한 항목 (중복 선택 가능)
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                  {AUDIT_ISSUES_CHECKLIST.map((issue) => {
                    const checked = selectedIssues.includes(issue);
                    return (
                      <button
                        key={issue}
                        type="button"
                        aria-pressed={checked}
                        onClick={() => toggleIssue(issue)}
                        className={`px-3 py-2 text-left text-xs rounded-lg border flex items-center gap-2 transition-colors cursor-pointer ${
                          checked
                            ? 'bg-[#EFF6FF] border-[#2563EB] text-[#1D4ED8] font-semibold'
                            : 'bg-white border-neutral-200 text-[#475569] hover:border-neutral-300'
                        }`}
                      >
                        <span
                          className={`w-4 h-4 rounded flex items-center justify-center shrink-0 ${
                            checked ? 'bg-[#2563EB] text-white' : 'border border-neutral-300 bg-white'
                          }`}
                        >
                          {checked && <Check className="w-3 h-3" />}
                        </span>
                        <span className="truncate">{issue}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label htmlFor="billing-note" className="block text-xs font-semibold text-[#0B0F17] mb-1.5">
                  현재 원내 보험청구 고민 및 요청사항 (선택)
                </label>
                <textarea
                  id="billing-note"
                  rows={2}
                  value={focusNote}
                  onChange={(e) => setFocusNote(e.target.value)}
                  placeholder="예: 위생사 이직 후 치주·신경치료 가산 누락이 걱정됩니다. 최근 3개월 내역부터 점검 후 월별 청구 위탁 희망합니다."
                  className="w-full px-3.5 py-2 text-xs border border-neutral-200 rounded-lg bg-[#F8FAFC] focus:bg-white focus:outline-none focus:border-[#2563EB]"
                />
              </div>

              {formError && <p className="text-xs font-semibold text-[#DC2626]">{formError}</p>}

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
                <p className="text-[11px] text-[#64748B]">
                  접수 시 마이페이지 ‘보험심사·청구 대행 신청 현황’에서 진행 상태를 바로 확인할 수 있습니다.
                </p>
                <button
                  type="submit"
                  className="px-6 py-2.5 text-xs sm:text-sm font-bold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-xl transition-colors active:scale-[0.98] whitespace-nowrap shrink-0 cursor-pointer"
                >
                  보험심사·청구 대행 접수하기
                </button>
              </div>
            </form>
          </div>
        </div>
      </section>

      {/* Band 5: Active Orders Strip */}
      {orders.length > 0 && (
        <section className="surface-card p-5 sm:p-6 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-[#0B0F17] flex items-center gap-2">
              <FileCheck2 className="w-4 h-4 text-[#2563EB]" />
              내 보험심사·청구 대행 신청 현황 ({orders.length})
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
    </div>
  );
};
