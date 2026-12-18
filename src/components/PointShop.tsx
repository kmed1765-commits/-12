import React, { useEffect, useMemo, useState } from 'react';
import {
  Award,
  CheckCircle2,
  Megaphone,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  X,
} from 'lucide-react';
import {
  AdAgencyPackage,
  AdCampaignOrder,
  AdPackageCategory,
  DentistProfile,
  MainTab,
  PointHistoryItem,
} from '../types';
import { AD_AGENCY_PACKAGES, PAGE_BANNERS } from '../data/mockData';
import { BannerAd } from './BannerAd';

interface PointShopProps {
  profile: DentistProfile;
  history: PointHistoryItem[];
  campaignOrders: AdCampaignOrder[];
  onSubmitAdOrder: (
    order: Omit<AdCampaignOrder, 'id' | 'createdAt' | 'status'>
  ) => void;
  onClaimDailyCheckIn: () => void;
  hasClaimedToday: boolean;
  onRequireVerify: () => void;
  onNavigateTab: (tab: MainTab) => void;
}

const AD_CATEGORIES: AdPackageCategory[] = [
  '전체',
  '플레이스·블로그',
  '퍼포먼스·DB',
  '신규개원 올인원',
  '브랜딩·영상',
  '치식창고 독점',
];

export const PointShop: React.FC<PointShopProps> = ({
  profile,
  history,
  campaignOrders,
  onSubmitAdOrder,
  onClaimDailyCheckIn,
  hasClaimedToday,
  onRequireVerify,
  onNavigateTab,
}) => {
  const [catFilter, setCatFilter] = useState<AdPackageCategory>('전체');
  const [selectedPkg, setSelectedPkg] = useState<AdAgencyPackage | null>(null);

  const [clinicName, setClinicName] = useState('');
  const [region, setRegion] = useState(profile.region || '서울 송파구');
  const [mainSubject, setMainSubject] = useState('임플란트 · 자연치아 보존');
  const [monthlyBudgetManwon, setMonthlyBudgetManwon] = useState(300);
  const [applyPointDiscount, setApplyPointDiscount] = useState(true);
  const [goalNote, setGoalNote] = useState('');
  const [formError, setFormError] = useState('');

  useEffect(() => {
    if (!selectedPkg) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedPkg(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedPkg]);

  const filteredPackages = useMemo(
    () =>
      AD_AGENCY_PACKAGES.filter(
        (pkg) => catFilter === '전체' || pkg.category === catFilter
      ),
    [catFilter]
  );

  // 100P = 1만원 광고대행료 차감 (1,000P = 10만원)
  const maxDiscountFromPointsManwon = Math.floor(profile.points / 100);

  const computedDiscountManwon = selectedPkg && applyPointDiscount
    ? Math.min(maxDiscountFromPointsManwon, selectedPkg.maxPointDiscountManwon)
    : 0;
  const computedUsedPoints = computedDiscountManwon * 100;
  const computedFinalFeeManwon = selectedPkg
    ? Math.max(0, selectedPkg.priceManwon - computedDiscountManwon)
    : 0;

  const handleOpenOrderModal = (pkg: AdAgencyPackage) => {
    if (!profile.isVerified) {
      onRequireVerify();
      return;
    }
    setSelectedPkg(pkg);
    setApplyPointDiscount(maxDiscountFromPointsManwon > 0);
    setFormError('');
  };

  const handleSubmitOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPkg) return;
    if (!clinicName.trim() || !region.trim()) {
      setFormError('치과명(또는 개원예정 별칭)과 지역을 입력해 주세요.');
      return;
    }

    onSubmitAdOrder({
      packageId: selectedPkg.id,
      packageTitle: selectedPkg.title,
      clinicName: clinicName.trim(),
      region: region.trim(),
      mainSubject: mainSubject.trim() || '일반·임플란트 통합진료',
      monthlyBudgetManwon,
      usedPoints: computedUsedPoints,
      pointDiscountManwon: computedDiscountManwon,
      finalFeeManwon: computedFinalFeeManwon,
      goalNote: goalNote.trim() || '의료법 준수 상권 점유율 확대 및 신환 유입 최적화',
    });

    setClinicName('');
    setGoalNote('');
    setSelectedPkg(null);
  };

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-6 space-y-6 animate-view-enter">
      {/* Header & Ad Support Points Wallet */}
      <div className="pb-4 border-b border-neutral-200 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-[#2563EB] mb-1">
            <Megaphone className="w-4 h-4" />
            <span>치과 전문 마케팅 · 의료광고 심의 대행</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-bold text-[#0F172A] tracking-tight">
            치식창고 치과 광고센터
          </h1>
          <p className="text-xs sm:text-sm text-[#64748B] mt-1">
            플레이스·퍼포먼스·신규개원 풀부스터·원장님 영상 브랜딩 대행 · 커뮤니티 포인트로 대행료 차감 가능
          </p>
        </div>

        <div className="surface-card flex items-center gap-4 px-5 py-3.5">
          <div>
            <span className="text-xs text-[#64748B] block">
              보유 광고지원 포인트 (100P = 1만원 차감)
            </span>
            <div className="flex items-baseline gap-2 tabular-nums">
              <span className="text-2xl font-extrabold text-[#2563EB]">
                {profile.points.toLocaleString()} P
              </span>
              <span className="text-xs font-semibold text-[#15803D]">
                최대 {maxDiscountFromPointsManwon.toLocaleString()}만원 할인
              </span>
            </div>
          </div>
          <button
            type="button"
            disabled={hasClaimedToday}
            onClick={onClaimDailyCheckIn}
            className={`px-3.5 py-2 text-xs font-semibold rounded-lg transition-all whitespace-nowrap ${
              hasClaimedToday
                ? 'bg-neutral-100 text-[#64748B] cursor-not-allowed'
                : 'bg-[#0F172A] text-white hover:bg-[#1E293B] active:scale-[0.98] cursor-pointer'
            }`}
          >
            {hasClaimedToday ? '오늘 출석 완료' : '출석체크 +50P'}
          </button>
        </div>
      </div>

      {/* Category Filter */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
        {AD_CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCatFilter(cat)}
            className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              catFilter === cat
                ? 'bg-[#0F172A] text-white border-[#0F172A]'
                : 'bg-white text-[#64748B] border-neutral-200 hover:border-neutral-300 hover:text-[#0F172A]'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* High-Ticket Agency Packages Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredPackages.map((pkg) => {
          const usableDiscount = Math.min(maxDiscountFromPointsManwon, pkg.maxPointDiscountManwon);
          return (
            <div
              key={pkg.id}
              className="surface-card surface-card-interactive p-5 flex flex-col justify-between space-y-4"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-[#2563EB]">{pkg.category}</span>
                  <span className="px-2 py-0.5 font-semibold rounded bg-[#EFF6FF] text-[#1D4ED8]">
                    {pkg.badge}
                  </span>
                </div>

                <div>
                  <h2 className="text-base font-bold text-[#0F172A] leading-snug">{pkg.title}</h2>
                  <p className="text-xs text-[#64748B] mt-1 leading-relaxed">{pkg.subtitle}</p>
                </div>

                <ul className="space-y-1.5 pt-2 border-t border-neutral-100 text-xs text-[#334155]">
                  {pkg.deliverables.slice(0, 3).map((del) => (
                    <li key={del} className="flex items-start gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#2563EB] shrink-0 mt-0.5" />
                      <span>{del}</span>
                    </li>
                  ))}
                </ul>

                <p className="text-xs font-semibold text-[#15803D] flex items-center gap-1">
                  <TrendingUp className="w-3.5 h-3.5 shrink-0" />
                  {pkg.expectedOutcome}
                </p>
              </div>

              <div className="pt-3 border-t border-neutral-100 space-y-3">
                <div className="flex items-end justify-between gap-2 tabular-nums">
                  <div>
                    <span className="text-[11px] text-[#94A3B8] line-through block">
                      정상 대행가 {pkg.originalPriceManwon.toLocaleString()}만원
                    </span>
                    <div className="flex items-baseline gap-1.5">
                      <span className="text-xl font-extrabold text-[#0F172A]">
                        {pkg.priceManwon.toLocaleString()}만원
                      </span>
                      <span className="text-[11px] text-[#64748B]">/ VAT 별도</span>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="text-[11px] font-semibold text-[#2563EB] block">
                      포인트 최대 -{pkg.maxPointDiscountManwon}만원
                    </span>
                    <span className="text-[11px] text-[#64748B]">{pkg.durationLabel}</span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => handleOpenOrderModal(pkg)}
                  className="w-full py-2.5 text-xs font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-lg transition-colors active:scale-[0.98] cursor-pointer"
                >
                  광고 대행 신청 {usableDiscount > 0 ? `(내 포인트 -${usableDiscount}만원 적용가능)` : ''}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Bottom 2-Column: Campaign Orders & Point Ledger */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pt-2">
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#2563EB]" />
              <h2 className="text-sm font-bold text-[#0F172A]">
                내 광고 대행 신청 현황 ({campaignOrders.length})
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigateTab('mypage')}
              className="text-xs font-semibold text-[#2563EB] hover:underline cursor-pointer"
            >
              마이페이지 →
            </button>
          </div>
          <div className="surface-card divide-y divide-neutral-200 overflow-hidden">
            {campaignOrders.length === 0 ? (
              <p className="p-6 text-xs text-[#94A3B8] text-center">
                아직 신청한 광고 대행 상품이 없습니다.
              </p>
            ) : (
              campaignOrders.map((ord) => (
                <div key={ord.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 text-xs">
                      <span className="font-bold text-[#2563EB]">{ord.clinicName}</span>
                      <span className="text-[#94A3B8]">·</span>
                      <span className="text-[#64748B]">{ord.region}</span>
                    </div>
                    <p className="text-sm font-bold text-[#0F172A]">{ord.packageTitle}</p>
                    <p className="text-xs text-[#475569]">{ord.goalNote}</p>
                    <p className="text-[11px] text-[#94A3B8] tabular-nums">
                      신청일 {ord.createdAt} · 매체예산 월 {ord.monthlyBudgetManwon.toLocaleString()}만원
                    </p>
                  </div>
                  <div className="text-left sm:text-right shrink-0 tabular-nums space-y-1">
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded bg-[#ECFDF5] text-[#15803D] text-xs font-semibold">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      {ord.status}
                    </span>
                    <p className="text-sm font-extrabold text-[#0F172A]">
                      확정 대행료 {ord.finalFeeManwon.toLocaleString()}만원
                    </p>
                    {ord.pointDiscountManwon > 0 && (
                      <p className="text-[11px] text-[#2563EB]">
                        포인트 -{ord.usedPoints.toLocaleString()}P (-{ord.pointDiscountManwon}만원)
                      </p>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </section>

        <section className="space-y-3">
          <div className="flex items-center gap-2">
            <Award className="w-4 h-4 text-[#0F172A]" />
            <h2 className="text-sm font-bold text-[#0F172A]">광고지원 포인트 적립·차감 내역</h2>
          </div>
          <div className="surface-card divide-y divide-neutral-100 overflow-hidden">
            {history.slice(0, 8).map((h) => (
              <div
                key={h.id}
                className="px-4 py-3 flex items-center justify-between gap-3 text-xs tabular-nums"
              >
                <div>
                  <p className="font-medium text-[#0F172A]">{h.title}</p>
                  <span className="text-[#94A3B8]">{h.createdAt}</span>
                </div>
                <span
                  className={`font-bold shrink-0 ${
                    h.amount > 0 ? 'text-[#15803D]' : 'text-[#0F172A]'
                  }`}
                >
                  {h.amount > 0 ? `+${h.amount.toLocaleString()} P` : `${h.amount.toLocaleString()} P`}
                </span>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Bottom Partner Banner */}
      <BannerAd banner={PAGE_BANNERS.pointshop} onNavigateTab={onNavigateTab} />

      {/* Ad Agency Order Modal */}
      {selectedPkg && (
        <div
          onClick={() => setSelectedPkg(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 backdrop-blur-[2px] p-4 animate-backdrop-fade"
          role="dialog"
          aria-modal="true"
          aria-labelledby="ad-order-modal-title"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg max-h-[90vh] flex flex-col bg-white border border-neutral-200 rounded-2xl overflow-hidden shadow-xl animate-modal-pop"
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-neutral-200">
              <div>
                <h3 id="ad-order-modal-title" className="text-base font-bold text-[#0F172A]">
                  치과 광고 대행 신청서
                </h3>
                <p className="text-xs text-[#64748B] mt-0.5">{selectedPkg.title}</p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedPkg(null)}
                aria-label="닫기"
                className="p-1.5 text-neutral-400 hover:text-neutral-900 rounded-lg hover:bg-neutral-100 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmitOrder} className="p-6 overflow-y-auto space-y-4">
              <div className="p-3.5 bg-[#F8FAFC] border border-neutral-200/80 rounded-xl space-y-1.5 text-xs">
                <p className="text-[#475569]">
                  <strong className="text-[#0F172A]">추천 대상:</strong> {selectedPkg.targetAudience}
                </p>
                <ul className="space-y-1 text-[#334155] pt-1">
                  {selectedPkg.deliverables.map((d) => (
                    <li key={d} className="flex items-start gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#2563EB] shrink-0 mt-0.5" />
                      <span>{d}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="ad-clinic" className="block text-xs font-semibold text-[#0F172A] mb-1">
                    치과명 (개원예정 별칭 가능)
                  </label>
                  <input
                    id="ad-clinic"
                    type="text"
                    value={clinicName}
                    onChange={(e) => setClinicName(e.target.value)}
                    placeholder="예: 송파 서울바른치과의원"
                    className="w-full px-3 py-2 text-xs border border-neutral-200 rounded-lg focus:outline-none focus:border-[#2563EB]"
                  />
                </div>
                <div>
                  <label htmlFor="ad-region" className="block text-xs font-semibold text-[#0F172A] mb-1">
                    치과 위치 (시/구/역)
                  </label>
                  <input
                    id="ad-region"
                    type="text"
                    value={region}
                    onChange={(e) => setRegion(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-neutral-200 rounded-lg focus:outline-none focus:border-[#2563EB]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="ad-subject" className="block text-xs font-semibold text-[#0F172A] mb-1">
                    주력 집중 진료 분야
                  </label>
                  <input
                    id="ad-subject"
                    type="text"
                    value={mainSubject}
                    onChange={(e) => setMainSubject(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-neutral-200 rounded-lg focus:outline-none focus:border-[#2563EB]"
                  />
                </div>
                <div>
                  <label htmlFor="ad-budget" className="block text-xs font-semibold text-[#0F172A] mb-1">
                    희망 월 매체 광고비 (만원)
                  </label>
                  <input
                    id="ad-budget"
                    type="number"
                    min={50}
                    max={5000}
                    step={50}
                    value={monthlyBudgetManwon}
                    onChange={(e) => setMonthlyBudgetManwon(Number(e.target.value))}
                    className="w-full px-3 py-2 text-xs border border-neutral-200 rounded-lg tabular-nums"
                  />
                </div>
              </div>

              {/* Point Discount Box */}
              <div className="p-4 bg-[#F8FAFC] border border-neutral-200/80 rounded-xl space-y-2.5 text-xs">
                <label className="flex items-center justify-between gap-2 cursor-pointer">
                  <span className="font-bold text-[#0F172A]">
                    보유 포인트로 대행 수수료 차감 적용
                  </span>
                  <input
                    type="checkbox"
                    checked={applyPointDiscount && maxDiscountFromPointsManwon > 0}
                    disabled={maxDiscountFromPointsManwon <= 0}
                    onChange={(e) => setApplyPointDiscount(e.target.checked)}
                    className="accent-[#2563EB]"
                  />
                </label>

                <div className="flex items-center justify-between text-[#64748B] tabular-nums">
                  <span>기본 대행료</span>
                  <span>{selectedPkg.priceManwon.toLocaleString()}만원</span>
                </div>
                <div className="flex items-center justify-between text-[#2563EB] tabular-nums">
                  <span>
                    포인트 차감 (보유 {profile.points.toLocaleString()}P · 최대 -{selectedPkg.maxPointDiscountManwon}만원)
                  </span>
                  <span>
                    -{computedDiscountManwon.toLocaleString()}만원 ({computedUsedPoints.toLocaleString()}P 사용)
                  </span>
                </div>
                <div className="pt-2 border-t border-neutral-200 flex items-center justify-between text-sm font-extrabold text-[#0F172A] tabular-nums">
                  <span>최종 예상 대행 수수료</span>
                  <span className="text-[#2563EB]">{computedFinalFeeManwon.toLocaleString()}만원</span>
                </div>
              </div>

              <div>
                <label htmlFor="ad-goal" className="block text-xs font-semibold text-[#0F172A] mb-1">
                  캠페인 목표 및 요청 사항
                </label>
                <textarea
                  id="ad-goal"
                  rows={3}
                  value={goalNote}
                  onChange={(e) => setGoalNote(e.target.value)}
                  placeholder="예: 경쟁치과 밀집 역세권 신환 확보, 임플란트 월 식립 목표 40건"
                  className="w-full px-3 py-2 text-xs border border-neutral-200 rounded-lg focus:outline-none focus:border-[#2563EB]"
                />
              </div>

              <div className="flex items-center gap-2 text-[11px] text-[#64748B]">
                <ShieldCheck className="w-3.5 h-3.5 text-[#2563EB] shrink-0" />
                <span>접수 즉시 전담 치과 마케터가 상권 분석 브리핑 및 의료법 심의 체크리스트를 전달합니다.</span>
              </div>

              {formError && <p className="text-xs text-[#DC2626]">{formError}</p>}

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setSelectedPkg(null)}
                  className="px-4 py-2 text-xs font-semibold text-[#475569] border border-neutral-200 rounded-lg cursor-pointer"
                >
                  취소
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-lg transition-colors active:scale-[0.98] cursor-pointer"
                >
                  광고 대행 신청 접수
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
