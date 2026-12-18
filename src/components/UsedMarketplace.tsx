import React, { useEffect, useMemo, useState } from 'react';
import { Search, Plus, Bookmark, X, ShieldCheck, Wrench, CheckCircle2 } from 'lucide-react';
import {
  DentistProfile,
  ItemCondition,
  MainTab,
  MarketCategory,
  MarketEscrowRequest,
  MarketItem,
} from '../types';
import { PAGE_BANNERS } from '../data/mockData';
import { BannerAd } from './BannerAd';
import { VerifiedDentistBadge } from './VerifiedDentistBadge';

interface UsedMarketplaceProps {
  items: MarketItem[];
  escrowRequests: MarketEscrowRequest[];
  profile: DentistProfile;
  onCreateListing: (item: Omit<MarketItem, 'id' | 'createdAt' | 'likes'>) => void;
  onToggleBookmark: (itemId: string) => void;
  onSubmitEscrowRequest: (
    request: Omit<MarketEscrowRequest, 'id' | 'createdAt' | 'status'>
  ) => void;
  onRequireVerify: () => void;
  onNavigateTab: (tab: MainTab) => void;
}

const MARKET_CATEGORIES: MarketCategory[] = [
  '전체',
  '유니트체어·CT',
  '스캐너·CAD/CAM',
  '핸드피스·소장비',
  '임플란트·교정키트',
  '소모품·기타',
];

export const UsedMarketplace: React.FC<UsedMarketplaceProps> = ({
  items,
  escrowRequests,
  profile,
  onCreateListing,
  onToggleBookmark,
  onSubmitEscrowRequest,
  onRequireVerify,
  onNavigateTab,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<MarketCategory>('전체');
  const [searchQuery, setSearchQuery] = useState('');
  const [conditionFilter, setConditionFilter] = useState<'전체' | ItemCondition>('전체');
  const [selectedItemId, setSelectedItemId] = useState<string | null>(null);

  const [inspectionType, setInspectionType] = useState<MarketEscrowRequest['inspectionType']>(
    '방문 실물 시연·검수 중개'
  );
  const [preferredRegion, setPreferredRegion] = useState(profile.region || '서울');
  const [escrowNote, setEscrowNote] = useState('');
  const [escrowError, setEscrowError] = useState('');

  const [createOpen, setCreateOpen] = useState(false);
  const [newCategory, setNewCategory] = useState<Exclude<MarketCategory, '전체'>>('핸드피스·소장비');
  const [newTitle, setNewTitle] = useState('');
  const [newManufacturer, setNewManufacturer] = useState('');
  const [newYear, setNewYear] = useState(2024);
  const [newPrice, setNewPrice] = useState(350);
  const [newOrigPrice, setNewOrigPrice] = useState(600);
  const [newCondition, setNewCondition] = useState<ItemCondition>('A급 (1년 미만)');
  const [newRegion, setNewRegion] = useState(profile.region);
  const [newShipping, setNewShipping] = useState('치식창고 안심 검수 · 에스크로 중개');
  const [newDesc, setNewDesc] = useState('');
  const [formError, setFormError] = useState('');

  useEffect(() => {
    if (!selectedItemId && !createOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelectedItemId(null);
        setCreateOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedItemId, createOpen]);

  const requestedItemIds = useMemo(
    () => new Set(escrowRequests.map((r) => r.itemId)),
    [escrowRequests]
  );

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return items.filter((item) => {
      if (selectedCategory !== '전체' && item.category !== selectedCategory) return false;
      if (conditionFilter !== '전체' && item.condition !== conditionFilter) return false;
      if (q) {
        const hay = `${item.title} ${item.manufacturer} ${item.region} ${item.description}`.toLowerCase();
        return hay.includes(q);
      }
      return true;
    });
  }, [items, selectedCategory, conditionFilter, searchQuery]);

  const activeItem = useMemo(
    () => items.find((i) => i.id === selectedItemId) ?? null,
    [items, selectedItemId]
  );

  const handleOpenCreate = () => {
    if (!profile.isVerified) {
      onRequireVerify();
      return;
    }
    setCreateOpen(true);
  };

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newManufacturer.trim() || !newDesc.trim()) {
      setFormError('장비명, 제조사, 상세 설명을 모두 입력해 주세요.');
      return;
    }
    setFormError('');
    onCreateListing({
      category: newCategory,
      title: newTitle.trim(),
      manufacturer: newManufacturer.trim(),
      modelYear: newYear,
      priceManwon: newPrice,
      originalPriceManwon: newOrigPrice,
      condition: newCondition,
      region: newRegion.trim() || '서울',
      shippingType: newShipping,
      sellerTrack: profile.careerTrack,
      sellerQualification: profile.qualification,
      sellerSpecialistBoard: profile.specialistBoard,
      sellerYears: profile.yearsOfExperience,
      description: newDesc.trim(),
    });
    setNewTitle('');
    setNewManufacturer('');
    setNewDesc('');
    setCreateOpen(false);
  };

  const handleOpenItemDetail = (itemId: string) => {
    setEscrowError('');
    setEscrowNote('');
    setSelectedItemId(itemId);
  };

  const handleEscrowSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeItem) return;
    if (!profile.isVerified) {
      onRequireVerify();
      return;
    }
    if (!preferredRegion.trim()) {
      setEscrowError('설치·수령 희망 지역을 입력해 주세요.');
      return;
    }
    onSubmitEscrowRequest({
      itemId: activeItem.id,
      itemTitle: activeItem.title,
      priceManwon: activeItem.priceManwon,
      inspectionType,
      preferredRegion: preferredRegion.trim(),
      note: escrowNote.trim() || '장비 시리얼 확인 및 검수 일정 조율 요청',
    });
    setEscrowNote('');
    setSelectedItemId(null);
  };

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-6 space-y-6 animate-view-enter">
      {/* Header */}
      <div className="pb-4 border-b border-neutral-200 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-[#0F172A] tracking-tight">
            치과의사 기구·장비 안심 중고장터
          </h1>
          <p className="text-xs sm:text-sm text-[#64748B] mt-1">
            치과의사 원장님 전용 · 개인 쪽지 없이 치식창고 공식 검수·에스크로 중개
          </p>
        </div>

        <button
          type="button"
          onClick={handleOpenCreate}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-lg transition-colors active:scale-[0.98] whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          장비 판매 등록
        </button>
      </div>

      {/* Quiet Policy Note */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#64748B]">
        <span className="inline-flex items-center gap-1.5">
          <ShieldCheck className="w-3.5 h-3.5 text-[#2563EB] shrink-0" />
          개인 쪽지·연락처 교환 없이 검수 매니저가 시리얼 조회·이전설치·에스크로를 중개합니다.
        </span>
        <span className="font-semibold text-[#2563EB] tabular-nums">
          내 검수·에스크로 신청 {escrowRequests.length}건
        </span>
      </div>

      {/* Filters & Search */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {MARKET_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                selectedCategory === cat
                  ? 'bg-[#0F172A] text-white border-[#0F172A]'
                  : 'bg-white text-[#64748B] border-neutral-200 hover:border-neutral-300 hover:text-[#0F172A]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={conditionFilter}
            onChange={(e) => setConditionFilter(e.target.value as typeof conditionFilter)}
            aria-label="상태 필터"
            className="px-2.5 py-1.5 text-xs border border-neutral-200 rounded-lg bg-white text-[#0F172A]"
          >
            <option value="전체">상태 전체</option>
            <option value="S급 (미개봉/전시)">S급 (미개봉/전시)</option>
            <option value="A급 (1년 미만)">A급 (1년 미만)</option>
            <option value="B급 (사용감 양호)">B급 (사용감 양호)</option>
          </select>

          <div className="relative">
            <Search className="w-3.5 h-3.5 text-[#94A3B8] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="장비명, 제조사, 지역"
              aria-label="중고장터 검색"
              className="pl-8 pr-3 py-1.5 text-xs border border-neutral-200 rounded-lg bg-white focus:outline-none focus:border-[#2563EB]"
            />
          </div>
        </div>
      </div>

      {/* Items Grid */}
      {filteredItems.length === 0 ? (
        <div className="surface-card p-12 text-center">
          <p className="text-sm font-semibold text-[#0F172A]">검색 조건에 맞는 중고 기구가 없습니다.</p>
          <button
            type="button"
            onClick={() => {
              setSelectedCategory('전체');
              setConditionFilter('전체');
              setSearchQuery('');
            }}
            className="mt-3 px-4 py-1.5 text-xs font-semibold text-white bg-[#0F172A] rounded-lg cursor-pointer"
          >
            전체 매물 보기
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredItems.map((item) => {
            const discountPct = Math.max(
              0,
              Math.round(((item.originalPriceManwon - item.priceManwon) / item.originalPriceManwon) * 100)
            );
            const hasRequested = requestedItemIds.has(item.id);

            return (
              <div
                key={item.id}
                className="group surface-card surface-card-interactive overflow-hidden flex flex-col justify-between"
              >
                <div>
                  <button
                    type="button"
                    onClick={() => handleOpenItemDetail(item.id)}
                    className="block w-full text-left cursor-pointer"
                  >
                    {item.imageUrl ? (
                      <div className="h-44 bg-neutral-100 border-b border-neutral-200 overflow-hidden">
                        <img
                          src={item.imageUrl}
                          alt={item.title}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                        />
                      </div>
                    ) : (
                      <div className="h-44 bg-[#F8FAFC] border-b border-neutral-200 p-5 flex flex-col justify-between">
                        <div className="flex items-center justify-between text-xs text-[#64748B]">
                          <span className="font-semibold text-[#0F172A]">{item.manufacturer}</span>
                          <span className="tabular-nums">{item.modelYear}년식</span>
                        </div>
                        <div className="flex items-center gap-2 text-[#64748B]">
                          <Wrench className="w-5 h-5 text-[#0F172A]" />
                          <span className="text-xs font-semibold text-[#0F172A]">{item.category}</span>
                        </div>
                        <span className="text-xs text-[#94A3B8]">{item.condition}</span>
                      </div>
                    )}
                  </button>

                  <div className="p-4 space-y-2">
                    <div className="flex items-center gap-1.5 text-xs text-[#64748B]">
                      <span className="font-semibold text-[#2563EB]">{item.category}</span>
                      <span aria-hidden="true">·</span>
                      <span>{item.condition}</span>
                      <span aria-hidden="true">·</span>
                      <span>{item.region}</span>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleOpenItemDetail(item.id)}
                      className="text-left block w-full cursor-pointer"
                    >
                      <h2 className="text-sm font-bold text-[#0F172A] group-hover:text-[#2563EB] transition-colors line-clamp-2 leading-snug">
                        {item.title}
                      </h2>
                    </button>

                    <div className="flex items-baseline gap-2 pt-1 tabular-nums">
                      <span className="text-lg font-extrabold text-[#0F172A]">
                        {item.priceManwon.toLocaleString()}만원
                      </span>
                      <span className="text-xs text-[#94A3B8] line-through">
                        신품 {item.originalPriceManwon.toLocaleString()}만
                      </span>
                      {discountPct > 0 && (
                        <span className="text-xs font-bold text-[#2563EB]">-{discountPct}%</span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="px-4 py-3 border-t border-neutral-100 flex items-center justify-between gap-2 text-xs text-[#64748B]">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="font-medium text-[#0F172A]">
                      익명 · {item.sellerTrack} {item.sellerYears}년차
                    </span>
                    <VerifiedDentistBadge
                      isVerified
                      qualification={item.sellerQualification}
                      specialistBoard={item.sellerSpecialistBoard}
                    />
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => onToggleBookmark(item.id)}
                      aria-label={`${item.title} 찜하기`}
                      className={`p-1.5 rounded-lg transition-all active:scale-95 cursor-pointer ${
                        item.isBookmarked
                          ? 'text-[#2563EB] bg-[#EFF6FF]'
                          : 'text-[#94A3B8] hover:text-[#0F172A] hover:bg-neutral-100'
                      }`}
                    >
                      <Bookmark className={`w-4 h-4 ${item.isBookmarked ? 'fill-[#2563EB]' : ''}`} />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleOpenItemDetail(item.id)}
                      className={`px-3 py-1.5 font-semibold rounded-lg transition-colors active:scale-[0.98] cursor-pointer ${
                        hasRequested
                          ? 'bg-[#ECFDF5] text-[#15803D] border border-[#BBF7D0]'
                          : 'text-white bg-[#0F172A] hover:bg-[#1E293B]'
                      }`}
                    >
                      {hasRequested ? '검수 접수됨' : '상세·안심검수'}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Bottom Partner Banner */}
      <BannerAd banner={PAGE_BANNERS.market} onNavigateTab={onNavigateTab} />

      {/* Item Detail & Platform-Mediated Escrow Inspection Modal (Zero Peer-to-Peer Chat) */}
      {activeItem && (
        <div
          onClick={() => setSelectedItemId(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 backdrop-blur-[2px] p-4 animate-backdrop-fade"
          role="dialog"
          aria-modal="true"
          aria-labelledby="market-item-title"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl max-h-[90vh] flex flex-col bg-white border border-neutral-200 rounded-2xl overflow-hidden shadow-xl animate-modal-pop"
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-neutral-200">
              <div className="flex flex-wrap items-center gap-2 text-xs text-[#64748B]">
                <span className="font-bold text-[#0F172A]">
                  판매자 · {activeItem.sellerTrack} {activeItem.sellerYears}년차
                </span>
                <VerifiedDentistBadge
                  isVerified
                  qualification={activeItem.sellerQualification}
                  specialistBoard={activeItem.sellerSpecialistBoard}
                />
                <span aria-hidden="true">·</span>
                <span>{activeItem.region}</span>
              </div>
              <button
                type="button"
                onClick={() => setSelectedItemId(null)}
                aria-label="닫기"
                className="p-1.5 text-neutral-400 hover:text-neutral-900 rounded-lg hover:bg-neutral-100 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-5">
              <div>
                <h3 id="market-item-title" className="text-lg font-bold text-[#0F172A]">
                  {activeItem.title}
                </h3>
                <div className="mt-2 flex items-baseline gap-3 tabular-nums">
                  <span className="text-2xl font-extrabold text-[#2563EB]">
                    {activeItem.priceManwon.toLocaleString()}만원
                  </span>
                  <span className="text-xs text-[#64748B]">
                    제조사: {activeItem.manufacturer} · {activeItem.modelYear}년식 · {activeItem.condition}
                  </span>
                </div>
              </div>

              <div className="p-4 bg-[#F8FAFC] border border-neutral-200/80 rounded-xl text-sm text-[#0F172A] leading-relaxed">
                {activeItem.description}
                <p className="mt-2 text-xs text-[#64748B]">중개 방식: {activeItem.shippingType}</p>
              </div>

              <div className="p-3.5 bg-[#EFF6FF] border border-[#BFDBFE] rounded-xl text-xs text-[#1E3A8A] leading-relaxed">
                <strong>회원 간 개인 쪽지·직접 연락 차단 안내:</strong> 판매 원장님과의 개인 쪽지 및 연락처 교환은 지원하지 않습니다. 아래 공식 안심검수·에스크로 신청을 접수하시면 치식창고 장비 매니저가 시리얼 조회, 제조사 이전설치 및 에스크로 대금 보관을 대행합니다.
              </div>

              {requestedItemIds.has(activeItem.id) ? (
                <div className="p-4 bg-[#ECFDF5] border border-[#BBF7D0] rounded-xl flex items-center gap-2 text-xs font-semibold text-[#15803D]">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>이미 안심검수·에스크로 신청이 접수되었습니다. 마이페이지 &gt; 지원·중개 내역에서 진행 상태를 확인하세요.</span>
                </div>
              ) : (
                <form onSubmit={handleEscrowSubmit} className="border border-neutral-200 rounded-xl p-4 space-y-3 bg-white">
                  <div className="flex items-center gap-2 text-xs font-bold text-[#0F172A]">
                    <ShieldCheck className="w-4 h-4 text-[#2563EB]" />
                    <span>치식창고 안심 검수·에스크로 신청</span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label htmlFor="escrow-type" className="block text-xs font-semibold text-[#0F172A] mb-1">
                        희망 검수·거래 방식
                      </label>
                      <select
                        id="escrow-type"
                        value={inspectionType}
                        onChange={(e) =>
                          setInspectionType(e.target.value as MarketEscrowRequest['inspectionType'])
                        }
                        className="w-full px-3 py-2 text-xs border border-neutral-200 rounded-lg bg-white"
                      >
                        <option value="방문 실물 시연·검수 중개">방문 실물 시연·검수 중개</option>
                        <option value="공식 엔지니어 동행 이전설치">공식 엔지니어 동행 이전설치</option>
                        <option value="에스크로 안심 택배">에스크로 안심 택배</option>
                      </select>
                    </div>
                    <div>
                      <label htmlFor="escrow-region" className="block text-xs font-semibold text-[#0F172A] mb-1">
                        설치·수령 희망 지역
                      </label>
                      <input
                        id="escrow-region"
                        type="text"
                        value={preferredRegion}
                        onChange={(e) => setPreferredRegion(e.target.value)}
                        className="w-full px-3 py-2 text-xs border border-neutral-200 rounded-lg focus:outline-none focus:border-[#2563EB]"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="escrow-note" className="block text-xs font-semibold text-[#0F172A] mb-1">
                      검수 요청 사항 (시리얼·설치 일정 등)
                    </label>
                    <textarea
                      id="escrow-note"
                      rows={2}
                      value={escrowNote}
                      onChange={(e) => setEscrowNote(e.target.value)}
                      placeholder="예: 정품 시리얼 이전 여부 확인 및 다음 주 평일 오전 검수 희망"
                      className="w-full px-3 py-2 text-xs border border-neutral-200 rounded-lg focus:outline-none focus:border-[#2563EB]"
                    />
                  </div>

                  {escrowError && <p className="text-xs text-[#DC2626]">{escrowError}</p>}

                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setSelectedItemId(null)}
                      className="px-4 py-2 text-xs font-semibold text-[#475569] border border-neutral-200 rounded-lg cursor-pointer"
                    >
                      닫기
                    </button>
                    <button
                      type="submit"
                      className="px-4 py-2 text-xs font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-lg transition-colors cursor-pointer"
                    >
                      안심검수·에스크로 접수
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Create Listing Modal */}
      {createOpen && (
        <div
          onClick={() => setCreateOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 backdrop-blur-[2px] p-4 animate-backdrop-fade"
          role="dialog"
          aria-modal="true"
          aria-labelledby="create-market-title"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg bg-white border border-neutral-200 rounded-2xl overflow-hidden shadow-xl animate-modal-pop"
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-neutral-200">
              <h3 id="create-market-title" className="text-base font-bold text-[#0F172A]">
                중고 치과 기구·장비 판매 등록
              </h3>
              <button
                type="button"
                onClick={() => setCreateOpen(false)}
                aria-label="닫기"
                className="p-1.5 text-neutral-400 hover:text-neutral-900 rounded-lg hover:bg-neutral-100 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateSubmit} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="mkt-cat" className="block text-xs font-semibold text-[#0F172A] mb-1">
                    카테고리
                  </label>
                  <select
                    id="mkt-cat"
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value as Exclude<MarketCategory, '전체'>)}
                    className="w-full px-3 py-2 text-xs border border-neutral-200 rounded-lg bg-white"
                  >
                    {MARKET_CATEGORIES.filter((c) => c !== '전체').map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="mkt-cond" className="block text-xs font-semibold text-[#0F172A] mb-1">
                    상태 등급
                  </label>
                  <select
                    id="mkt-cond"
                    value={newCondition}
                    onChange={(e) => setNewCondition(e.target.value as ItemCondition)}
                    className="w-full px-3 py-2 text-xs border border-neutral-200 rounded-lg bg-white"
                  >
                    <option value="S급 (미개봉/전시)">S급 (미개봉/전시)</option>
                    <option value="A급 (1년 미만)">A급 (1년 미만)</option>
                    <option value="B급 (사용감 양호)">B급 (사용감 양호)</option>
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="mkt-title" className="block text-xs font-semibold text-[#0F172A] mb-1">
                  매물 제목
                </label>
                <input
                  id="mkt-title"
                  type="text"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="예: 오스템 임플란트 엔진 + 핸드피스 세트"
                  className="w-full px-3 py-2 text-sm border border-neutral-200 rounded-lg focus:outline-none focus:border-[#2563EB]"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label htmlFor="mkt-maker" className="block text-xs font-semibold text-[#0F172A] mb-1">
                    제조사
                  </label>
                  <input
                    id="mkt-maker"
                    type="text"
                    value={newManufacturer}
                    onChange={(e) => setNewManufacturer(e.target.value)}
                    placeholder="Osstem / NSK"
                    className="w-full px-3 py-2 text-xs border border-neutral-200 rounded-lg"
                  />
                </div>
                <div>
                  <label htmlFor="mkt-year" className="block text-xs font-semibold text-[#0F172A] mb-1">
                    연식
                  </label>
                  <input
                    id="mkt-year"
                    type="number"
                    value={newYear}
                    onChange={(e) => setNewYear(Number(e.target.value))}
                    className="w-full px-3 py-2 text-xs border border-neutral-200 rounded-lg tabular-nums"
                  />
                </div>
                <div>
                  <label htmlFor="mkt-region" className="block text-xs font-semibold text-[#0F172A] mb-1">
                    거래 지역
                  </label>
                  <input
                    id="mkt-region"
                    type="text"
                    value={newRegion}
                    onChange={(e) => setNewRegion(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-neutral-200 rounded-lg"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="mkt-price" className="block text-xs font-semibold text-[#0F172A] mb-1">
                    판매 희망가 (만원)
                  </label>
                  <input
                    id="mkt-price"
                    type="number"
                    value={newPrice}
                    onChange={(e) => setNewPrice(Number(e.target.value))}
                    className="w-full px-3 py-2 text-xs border border-neutral-200 rounded-lg tabular-nums"
                  />
                </div>
                <div>
                  <label htmlFor="mkt-orig" className="block text-xs font-semibold text-[#0F172A] mb-1">
                    신품 출고가 (만원)
                  </label>
                  <input
                    id="mkt-orig"
                    type="number"
                    value={newOrigPrice}
                    onChange={(e) => setNewOrigPrice(Number(e.target.value))}
                    className="w-full px-3 py-2 text-xs border border-neutral-200 rounded-lg tabular-nums"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="mkt-ship" className="block text-xs font-semibold text-[#0F172A] mb-1">
                  중개·인도 방식
                </label>
                <select
                  id="mkt-ship"
                  value={newShipping}
                  onChange={(e) => setNewShipping(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-neutral-200 rounded-lg bg-white"
                >
                  <option value="치식창고 안심 검수 · 에스크로 중개">치식창고 안심 검수 · 에스크로 중개</option>
                  <option value="공식 엔지니어 동행 이전설치 · 에스크로">공식 엔지니어 동행 이전설치 · 에스크로</option>
                  <option value="에스크로 안심 택배 / 플랫폼 검수">에스크로 안심 택배 / 플랫폼 검수</option>
                </select>
              </div>

              <div>
                <label htmlFor="mkt-desc" className="block text-xs font-semibold text-[#0F172A] mb-1">
                  장비 상태 및 특이사항
                </label>
                <textarea
                  id="mkt-desc"
                  rows={3}
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                  placeholder="실사용 기간, A/S 이력, 시리얼 이전 가능 여부 등을 적어주세요. (개인 연락처 기재 불가)"
                  className="w-full px-3 py-2 text-xs border border-neutral-200 rounded-lg focus:outline-none focus:border-[#2563EB]"
                />
              </div>

              {formError && <p className="text-xs text-[#DC2626]">{formError}</p>}

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setCreateOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-[#475569] border border-neutral-200 rounded-lg cursor-pointer"
                >
                  취소
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-lg transition-colors active:scale-[0.98] cursor-pointer"
                >
                  안심 매물 등록
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
