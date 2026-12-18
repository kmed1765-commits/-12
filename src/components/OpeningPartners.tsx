import React, { useEffect, useMemo, useState } from 'react';
import { Star, Building2, CheckCircle2, X, ClipboardList } from 'lucide-react';
import { DentistProfile, MainTab, OpeningPartner, PartnerCategory, PartnerInquiry } from '../types';
import { PAGE_BANNERS } from '../data/mockData';
import { BannerAd } from './BannerAd';

interface OpeningPartnersProps {
  partners: OpeningPartner[];
  inquiries: PartnerInquiry[];
  profile: DentistProfile;
  onSubmitInquiry: (inquiry: Omit<PartnerInquiry, 'id' | 'createdAt' | 'status'>) => void;
  onRequireVerify: () => void;
  onNavigateTab: (tab: MainTab) => void;
}

const CATEGORIES: PartnerCategory[] = [
  '전체',
  '인테리어·설계',
  '입지·부동산',
  '의료장비·CT',
  '세무·노무',
  '마케팅·간판',
];

export const OpeningPartners: React.FC<OpeningPartnersProps> = ({
  partners,
  inquiries,
  profile,
  onSubmitInquiry,
  onRequireVerify,
  onNavigateTab,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<PartnerCategory>('전체');
  const [regionFilter, setRegionFilter] = useState<string>('전체');
  const [selectedPartner, setSelectedPartner] = useState<OpeningPartner | null>(null);

  const [targetRegion, setTargetRegion] = useState('서울 송파구');
  const [targetPyeong, setTargetPyeong] = useState(45);
  const [budgetRange, setBudgetRange] = useState('3억 ~ 5억');
  const [note, setNote] = useState('');
  const [formError, setFormError] = useState('');

  useEffect(() => {
    if (!selectedPartner) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedPartner(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedPartner]);

  const filteredPartners = useMemo(() => {
    return partners.filter((p) => {
      if (selectedCategory !== '전체' && p.category !== selectedCategory) return false;
      if (regionFilter !== '전체') {
        const joined = p.regions.join(' ');
        if (!joined.includes(regionFilter) && !joined.includes('전국')) return false;
      }
      return true;
    });
  }, [partners, selectedCategory, regionFilter]);

  const handleOpenQuote = (partner: OpeningPartner) => {
    if (!profile.isVerified) {
      onRequireVerify();
      return;
    }
    setSelectedPartner(partner);
    setFormError('');
  };

  const handleSubmitQuote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPartner) return;
    if (!targetRegion.trim()) {
      setFormError('개원 예정 지역을 입력해 주세요.');
      return;
    }
    onSubmitInquiry({
      partnerId: selectedPartner.id,
      partnerName: selectedPartner.name,
      category: selectedPartner.category,
      targetRegion: targetRegion.trim(),
      targetPyeong,
      budgetRange,
      note: note.trim() || '상세 도면 및 견적 브리핑 요청드립니다.',
    });
    setNote('');
    setSelectedPartner(null);
  };

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-6 space-y-6 animate-view-enter">
      {/* Header */}
      <div className="pb-4 border-b border-neutral-200 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-[#111827] tracking-tight">
            치과 개원 파트너스
          </h1>
          <p className="text-xs sm:text-sm text-[#6B7280] mt-1">
            개원의 실사용 후기 검증 · 치과 인테리어, 메디컬 입지, 장비, 세무·노무 비교 견적
          </p>
        </div>
        <div className="text-xs text-[#6B7280] tabular-nums">
          입점 파트너 <strong className="text-[#111827]">{partners.length}개사</strong> · 내 견적 신청{' '}
          <strong className="text-[#2563EB]">{inquiries.length}건</strong>
        </div>
      </div>

      {/* Category & Region Filter */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                selectedCategory === cat
                  ? 'bg-[#111827] text-white border-[#111827]'
                  : 'bg-white text-[#6B7280] border-neutral-200 hover:border-neutral-300 hover:text-[#111827]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <label htmlFor="partner-region" className="text-xs text-[#6B7280]">
            시공·지원 권역:
          </label>
          <select
            id="partner-region"
            value={regionFilter}
            onChange={(e) => setRegionFilter(e.target.value)}
            className="px-2.5 py-1.5 text-xs border border-neutral-200 rounded-lg bg-white text-[#111827]"
          >
            <option value="전체">전국 전체</option>
            <option value="서울">서울</option>
            <option value="경기">경기·분당</option>
            <option value="부산">부산·영남</option>
          </select>
        </div>
      </div>

      {/* Partner Grid */}
      {filteredPartners.length === 0 ? (
        <div className="surface-card p-10 text-center">
          <p className="text-sm font-semibold text-[#111827]">선택한 분야의 입점 파트너가 없습니다.</p>
          <button
            type="button"
            onClick={() => {
              setSelectedCategory('전체');
              setRegionFilter('전체');
            }}
            className="mt-3 px-4 py-1.5 text-xs font-semibold text-white bg-[#111827] rounded-lg cursor-pointer"
          >
            전체 파트너 보기
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredPartners.map((partner) => (
            <div
              key={partner.id}
              className="group surface-card surface-card-interactive overflow-hidden flex flex-col justify-between"
            >
              <div>
                {partner.imageUrl ? (
                  <div className="h-44 bg-neutral-100 border-b border-neutral-200 overflow-hidden">
                    <img
                      src={partner.imageUrl}
                      alt={partner.name}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                  </div>
                ) : (
                  <div className="px-5 py-4 bg-[#F9FAFB] border-b border-neutral-200 flex items-center justify-between">
                    <div className="flex items-center gap-2 text-xs font-semibold text-[#6B7280]">
                      <Building2 className="w-4 h-4 text-[#111827]" />
                      <span>{partner.category}</span>
                    </div>
                    <span className="text-xs font-semibold text-[#111827] tabular-nums">
                      누적 치과 {partner.completedClinics}곳
                    </span>
                  </div>
                )}

                <div className="p-5 space-y-3">
                  <div className="flex items-center justify-between gap-2 text-xs text-[#6B7280]">
                    <span className="font-semibold text-[#2563EB]">{partner.category}</span>
                    <div className="flex items-center gap-1.5 tabular-nums">
                      <Star className="w-3.5 h-3.5 text-[#D97706] fill-[#D97706]" />
                      <span className="font-bold text-[#111827]">{partner.rating.toFixed(1)}</span>
                      <span>({partner.reviewCount}건)</span>
                      <span aria-hidden="true">·</span>
                      <span>준공 {partner.completedClinics}곳</span>
                    </div>
                  </div>

                  <div>
                    <h2 className="text-base font-bold text-[#111827]">{partner.name}</h2>
                    <p className="text-xs font-semibold text-[#6B7280] mt-0.5">{partner.tagline}</p>
                  </div>

                  <p className="text-sm text-[#4B5563] leading-relaxed">{partner.description}</p>

                  <div className="pt-2 border-t border-neutral-100 grid grid-cols-3 gap-2 text-xs">
                    <div>
                      <span className="text-[#9CA3AF] block">예상 단가</span>
                      <span className="font-semibold text-[#111827] tabular-nums">{partner.priceRange}</span>
                    </div>
                    <div>
                      <span className="text-[#9CA3AF] block">소요 기간</span>
                      <span className="font-semibold text-[#111827] tabular-nums">{partner.leadTime}</span>
                    </div>
                    <div>
                      <span className="text-[#9CA3AF] block">보증·책임</span>
                      <span className="font-semibold text-[#111827]">{partner.warranty}</span>
                    </div>
                  </div>

                  <div className="p-3 bg-[#F9FAFB] rounded-xl text-xs text-[#4B5563]">
                    <span className="font-semibold text-[#111827] block mb-0.5">
                      실사용 후기 · {partner.recentReview.authorMeta}
                    </span>
                    “{partner.recentReview.comment}”
                  </div>
                </div>
              </div>

              <div className="px-5 py-3.5 border-t border-neutral-100 bg-white flex items-center justify-between gap-3">
                <span className="text-xs text-[#6B7280] truncate">
                  {partner.highlights.join(' · ')}
                </span>
                <button
                  type="button"
                  onClick={() => handleOpenQuote(partner)}
                  className="px-4 py-2 text-xs font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-lg transition-colors active:scale-[0.98] whitespace-nowrap shrink-0 cursor-pointer"
                >
                  견적·상담 신청
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Submitted Inquiries Tracker */}
      {inquiries.length > 0 && (
        <section className="pt-4 space-y-3">
          <div className="flex items-center gap-2">
            <ClipboardList className="w-4 h-4 text-[#111827]" />
            <h2 className="text-sm font-bold text-[#111827]">내 개원 파트너 견적 신청 내역</h2>
          </div>
          <div className="surface-card divide-y divide-neutral-200 overflow-hidden">
            {inquiries.map((inq) => (
              <div
                key={inq.id}
                className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
              >
                <div>
                  <span className="font-bold text-[#111827]">{inq.partnerName}</span>
                  <span className="mx-1.5 text-[#9CA3AF]">·</span>
                  <span className="text-[#6B7280]">{inq.category}</span>
                  <span className="mx-1.5 text-[#9CA3AF]">·</span>
                  <span className="text-[#111827]">
                    {inq.targetRegion} ({inq.targetPyeong}평, 예산 {inq.budgetRange})
                  </span>
                  <p className="text-[#6B7280] mt-0.5">{inq.note}</p>
                </div>
                <div className="flex items-center gap-3 shrink-0 tabular-nums">
                  <span className="text-[#9CA3AF]">{inq.createdAt}</span>
                  <span className="inline-flex items-center gap-1 font-semibold text-[#16A34A]">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    {inq.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Bottom Partner Banner */}
      <BannerAd banner={PAGE_BANNERS.partners} onNavigateTab={onNavigateTab} />

      {/* Quote Request Modal */}
      {selectedPartner && (
        <div
          onClick={() => setSelectedPartner(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 backdrop-blur-[2px] p-4 animate-backdrop-fade"
          role="dialog"
          aria-modal="true"
          aria-labelledby="quote-modal-title"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-white border border-neutral-200 rounded-2xl overflow-hidden shadow-xl animate-modal-pop"
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-neutral-200">
              <div>
                <h3 id="quote-modal-title" className="text-base font-bold text-[#111827]">
                  {selectedPartner.name} 견적 신청
                </h3>
                <p className="text-xs text-[#6B7280] mt-0.5">
                  치과의사 원장님 전용 · 안심번호 공식 중개
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedPartner(null)}
                aria-label="닫기"
                className="p-1.5 text-neutral-400 hover:text-neutral-900 rounded-lg hover:bg-neutral-100 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmitQuote} className="p-6 space-y-4">
              <div>
                <label htmlFor="quote-region" className="block text-xs font-semibold text-[#111827] mb-1">
                  개원 예정 지역
                </label>
                <input
                  id="quote-region"
                  type="text"
                  value={targetRegion}
                  onChange={(e) => setTargetRegion(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-neutral-200 rounded-lg focus:outline-none focus:border-[#2563EB]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="quote-pyeong" className="block text-xs font-semibold text-[#111827] mb-1">
                    예상 전용평수 (평)
                  </label>
                  <input
                    id="quote-pyeong"
                    type="number"
                    min={15}
                    max={200}
                    value={targetPyeong}
                    onChange={(e) => setTargetPyeong(Number(e.target.value))}
                    className="w-full px-3 py-2 text-sm border border-neutral-200 rounded-lg tabular-nums focus:outline-none focus:border-[#2563EB]"
                  />
                </div>
                <div>
                  <label htmlFor="quote-budget" className="block text-xs font-semibold text-[#111827] mb-1">
                    총 개원 예산
                  </label>
                  <select
                    id="quote-budget"
                    value={budgetRange}
                    onChange={(e) => setBudgetRange(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-neutral-200 rounded-lg bg-white"
                  >
                    <option value="2억 ~ 3억">2억 ~ 3억</option>
                    <option value="3억 ~ 5억">3억 ~ 5억</option>
                    <option value="5억 ~ 8억">5억 ~ 8억</option>
                    <option value="8억 이상">8억 이상</option>
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="quote-note" className="block text-xs font-semibold text-[#111827] mb-1">
                  요청 사항
                </label>
                <textarea
                  id="quote-note"
                  rows={3}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="예: 5체어 규모 10월 오픈 예정입니다. 상세 시공 견적서 요청합니다."
                  className="w-full px-3 py-2 text-sm border border-neutral-200 rounded-lg focus:outline-none focus:border-[#2563EB]"
                />
              </div>

              {formError && <p className="text-xs text-[#DC2626]">{formError}</p>}

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setSelectedPartner(null)}
                  className="px-4 py-2 text-xs font-semibold text-[#4B5563] border border-neutral-200 rounded-lg hover:bg-neutral-50 transition-colors cursor-pointer"
                >
                  취소
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-lg transition-colors active:scale-[0.98] cursor-pointer"
                >
                  상담 신청 접수
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
