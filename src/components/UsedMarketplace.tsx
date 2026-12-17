import React, { useMemo, useState } from 'react';
import { Search, Plus, MessageCircle, Bookmark, X, Send, ShieldCheck, Wrench } from 'lucide-react';
import { DentistProfile, ItemCondition, MainTab, MarketCategory, MarketItem } from '../types';
import { PAGE_BANNERS } from '../data/mockData';
import { BannerAd } from './BannerAd';

interface UsedMarketplaceProps {
  items: MarketItem[];
  profile: DentistProfile;
  onCreateListing: (item: Omit<MarketItem, 'id' | 'createdAt' | 'likes' | 'messages'>) => void;
  onToggleBookmark: (itemId: string) => void;
  onSendMessage: (itemId: string, text: string) => void;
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
  profile,
  onCreateListing,
  onToggleBookmark,
  onSendMessage,
  onRequireVerify,
  onNavigateTab,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<MarketCategory>('전체');
  const [searchQuery, setSearchQuery] = useState('');
  const [conditionFilter, setConditionFilter] = useState<'전체' | ItemCondition>('전체');
  const [selectedItemId, setSelectedItemId] = useState<string | null>(null);
  const [chatInput, setChatInput] = useState('');
  const [createOpen, setCreateOpen] = useState(false);

  const [newCategory, setNewCategory] = useState<Exclude<MarketCategory, '전체'>>('핸드피스·소장비');
  const [newTitle, setNewTitle] = useState('');
  const [newManufacturer, setNewManufacturer] = useState('');
  const [newYear, setNewYear] = useState(2024);
  const [newPrice, setNewPrice] = useState(350);
  const [newOrigPrice, setNewOrigPrice] = useState(600);
  const [newCondition, setNewCondition] = useState<ItemCondition>('A급 (1년 미만)');
  const [newRegion, setNewRegion] = useState(profile.region);
  const [newShipping, setNewShipping] = useState('직거래 / 택배 모두 가능');
  const [newDesc, setNewDesc] = useState('');
  const [formError, setFormError] = useState('');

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
      sellerYears: profile.yearsOfExperience,
      description: newDesc.trim(),
    });
    setNewTitle('');
    setNewManufacturer('');
    setNewDesc('');
    setCreateOpen(false);
  };

  const handleSendChat = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeItem) return;
    if (!profile.isVerified) {
      onRequireVerify();
      return;
    }
    if (!chatInput.trim()) return;
    onSendMessage(activeItem.id, chatInput.trim());
    setChatInput('');
  };

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-6 space-y-6">
      <BannerAd banner={PAGE_BANNERS.market} onNavigateTab={onNavigateTab} />

      {/* Header */}
      <div className="pb-5 border-b border-neutral-200 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-[#18181B] tracking-tight">
            치과의사 기구·장비 중고장터
          </h1>
          <p className="text-xs sm:text-sm text-[#64748B] mt-1">
            면허인증 원장님 간 100% 직거래 · 공식 엔지니어 이전설치 연계
          </p>
        </div>

        <button
          type="button"
          onClick={handleOpenCreate}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-md whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          장비 판매 등록
        </button>
      </div>

      {/* Filters & Search */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {MARKET_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                selectedCategory === cat
                  ? 'bg-[#18181B] text-white'
                  : 'bg-[#F8F9FA] text-[#64748B] hover:text-[#18181B]'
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
            className="px-2.5 py-1.5 text-xs border border-neutral-200 rounded-md bg-white text-[#18181B]"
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
              className="pl-8 pr-3 py-1.5 text-xs border border-neutral-200 rounded-md bg-white focus:outline-none focus:border-[#1D4ED8]"
            />
          </div>
        </div>
      </div>

      {/* Items Grid */}
      {filteredItems.length === 0 ? (
        <div className="p-12 text-center border border-neutral-200 rounded-md bg-[#F8F9FA]">
          <p className="text-sm font-semibold text-[#18181B]">검색 조건에 맞는 중고 기구가 없습니다.</p>
          <button
            type="button"
            onClick={() => {
              setSelectedCategory('전체');
              setConditionFilter('전체');
              setSearchQuery('');
            }}
            className="mt-3 px-4 py-1.5 text-xs font-semibold text-white bg-[#18181B] rounded-md cursor-pointer"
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

            return (
              <div
                key={item.id}
                className="border border-neutral-200 rounded-md bg-white overflow-hidden flex flex-col justify-between"
              >
                <div>
                  <button
                    type="button"
                    onClick={() => setSelectedItemId(item.id)}
                    className="block w-full text-left cursor-pointer"
                  >
                    {item.imageUrl ? (
                      <div className="h-44 bg-neutral-100 border-b border-neutral-200 overflow-hidden">
                        <img
                          src={item.imageUrl}
                          alt={item.title}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover hover:scale-[1.02] transition-transform"
                        />
                      </div>
                    ) : (
                      <div className="h-44 bg-[#F8F9FA] border-b border-neutral-200 p-5 flex flex-col justify-between">
                        <div className="flex items-center justify-between text-xs text-[#64748B]">
                          <span className="font-semibold text-[#18181B]">{item.manufacturer}</span>
                          <span className="font-mono tabular-nums">{item.modelYear}년식</span>
                        </div>
                        <div className="flex items-center gap-2 text-[#64748B]">
                          <Wrench className="w-5 h-5 text-[#18181B]" />
                          <span className="text-xs font-semibold text-[#18181B]">{item.category}</span>
                        </div>
                        <span className="text-xs text-[#94A3B8]">{item.condition}</span>
                      </div>
                    )}
                  </button>

                  <div className="p-4 space-y-2">
                    <div className="flex items-center gap-1.5 text-xs text-[#64748B]">
                      <span className="font-semibold text-[#1D4ED8]">{item.category}</span>
                      <span aria-hidden="true">·</span>
                      <span>{item.condition}</span>
                      <span aria-hidden="true">·</span>
                      <span>{item.region}</span>
                    </div>

                    <button
                      type="button"
                      onClick={() => setSelectedItemId(item.id)}
                      className="text-left block w-full cursor-pointer"
                    >
                      <h2 className="text-sm font-bold text-[#18181B] hover:text-[#1D4ED8] line-clamp-2 leading-snug">
                        {item.title}
                      </h2>
                    </button>

                    <div className="flex items-baseline gap-2 pt-1 tabular-nums">
                      <span className="text-lg font-extrabold font-mono text-[#18181B]">
                        {item.priceManwon.toLocaleString()}만원
                      </span>
                      <span className="text-xs text-[#94A3B8] line-through">
                        신품 {item.originalPriceManwon.toLocaleString()}만
                      </span>
                      {discountPct > 0 && (
                        <span className="text-xs font-bold text-[#1D4ED8]">-{discountPct}%</span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="px-4 py-3 border-t border-neutral-100 flex items-center justify-between text-xs text-[#64748B]">
                  <span>
                    익명 · {item.sellerTrack} {item.sellerYears}년차
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onToggleBookmark(item.id)}
                      aria-label={`${item.title} 찜하기`}
                      className={`p-1 rounded cursor-pointer ${
                        item.isBookmarked ? 'text-[#1D4ED8]' : 'text-[#94A3B8] hover:text-[#18181B]'
                      }`}
                    >
                      <Bookmark className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setSelectedItemId(item.id)}
                      className="px-2.5 py-1 font-semibold text-white bg-[#18181B] hover:bg-[#27272A] rounded cursor-pointer"
                    >
                      상세·직거래톡
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Item Detail & 1:1 Chat Modal */}
      {activeItem && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="market-item-title"
        >
          <div className="w-full max-w-2xl max-h-[90vh] flex flex-col bg-white border border-neutral-200 rounded-md overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-neutral-200">
              <div className="flex items-center gap-2 text-xs text-[#64748B]">
                <ShieldCheck className="w-4 h-4 text-[#16A34A]" />
                <span className="font-semibold text-[#18181B]">
                  판매자 면허인증 · {activeItem.sellerTrack} {activeItem.sellerYears}년차
                </span>
                <span aria-hidden="true">·</span>
                <span>{activeItem.region}</span>
              </div>
              <button
                type="button"
                onClick={() => setSelectedItemId(null)}
                aria-label="닫기"
                className="p-1 text-neutral-500 hover:text-neutral-900 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-5">
              <div>
                <h3 id="market-item-title" className="text-lg font-bold text-[#18181B]">
                  {activeItem.title}
                </h3>
                <div className="mt-2 flex items-baseline gap-3 tabular-nums">
                  <span className="text-2xl font-extrabold font-mono text-[#1D4ED8]">
                    {activeItem.priceManwon.toLocaleString()}만원
                  </span>
                  <span className="text-xs text-[#64748B]">
                    제조사: {activeItem.manufacturer} · {activeItem.modelYear}년식 · {activeItem.condition}
                  </span>
                </div>
              </div>

              <div className="p-4 bg-[#F8F9FA] border border-neutral-200 rounded-md text-sm text-[#18181B] leading-relaxed">
                {activeItem.description}
                <p className="mt-2 text-xs text-[#64748B]">거래 방식: {activeItem.shippingType}</p>
              </div>

              <div className="border border-neutral-200 rounded-md overflow-hidden">
                <div className="px-4 py-2.5 bg-[#F8F9FA] border-b border-neutral-200 flex items-center gap-2 text-xs font-bold text-[#18181B]">
                  <MessageCircle className="w-4 h-4 text-[#1D4ED8]" />
                  <span>1:1 익명 직거래 채팅</span>
                </div>
                <div className="p-4 space-y-3 max-h-48 overflow-y-auto bg-white">
                  {activeItem.messages.length === 0 ? (
                    <p className="text-xs text-[#94A3B8] text-center py-4">
                      시리얼 조회, 상태 확인, 방문 시연 일정을 문의하세요.
                    </p>
                  ) : (
                    activeItem.messages.map((msg) => (
                      <div
                        key={msg.id}
                        className={`flex flex-col ${
                          msg.sender === 'me' ? 'items-end' : 'items-start'
                        }`}
                      >
                        <span className="text-[11px] text-[#94A3B8] mb-0.5">
                          {msg.senderLabel} · {msg.time}
                        </span>
                        <div
                          className={`px-3 py-2 rounded-md text-xs max-w-[85%] ${
                            msg.sender === 'me'
                              ? 'bg-[#18181B] text-white'
                              : 'bg-[#F8F9FA] text-[#18181B] border border-neutral-200'
                          }`}
                        >
                          {msg.text}
                        </div>
                      </div>
                    ))
                  )}
                </div>
                <form onSubmit={handleSendChat} className="p-3 border-t border-neutral-200 bg-[#F8F9FA] flex gap-2">
                  <input
                    type="text"
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    placeholder={
                      profile.isVerified
                        ? '판매 원장님께 직거래 문의 보내기'
                        : '면허인증 후 연락 가능합니다.'
                    }
                    className="flex-1 px-3 py-2 text-xs bg-white border border-neutral-300 rounded-md focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1 px-3.5 py-2 text-xs font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-md cursor-pointer"
                  >
                    <Send className="w-3.5 h-3.5" />
                    전송
                  </button>
                </form>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Create Listing Modal */}
      {createOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="create-market-title"
        >
          <div className="w-full max-w-lg bg-white border border-neutral-200 rounded-md overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-neutral-200">
              <h3 id="create-market-title" className="text-base font-bold text-[#18181B]">
                중고 치과 기구·장비 판매 등록
              </h3>
              <button
                type="button"
                onClick={() => setCreateOpen(false)}
                aria-label="닫기"
                className="p-1 text-neutral-500 hover:text-neutral-900 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateSubmit} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="mkt-cat" className="block text-xs font-semibold text-[#18181B] mb-1">
                    카테고리
                  </label>
                  <select
                    id="mkt-cat"
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value as Exclude<MarketCategory, '전체'>)}
                    className="w-full px-3 py-2 text-xs border border-neutral-300 rounded-md bg-white"
                  >
                    {MARKET_CATEGORIES.filter((c) => c !== '전체').map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="mkt-cond" className="block text-xs font-semibold text-[#18181B] mb-1">
                    상태 등급
                  </label>
                  <select
                    id="mkt-cond"
                    value={newCondition}
                    onChange={(e) => setNewCondition(e.target.value as ItemCondition)}
                    className="w-full px-3 py-2 text-xs border border-neutral-300 rounded-md bg-white"
                  >
                    <option value="S급 (미개봉/전시)">S급 (미개봉/전시)</option>
                    <option value="A급 (1년 미만)">A급 (1년 미만)</option>
                    <option value="B급 (사용감 양호)">B급 (사용감 양호)</option>
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="mkt-title" className="block text-xs font-semibold text-[#18181B] mb-1">
                  매물 제목
                </label>
                <input
                  id="mkt-title"
                  type="text"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="예: 오스템 임플란트 엔진 + 핸드피스 세트"
                  className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-md"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label htmlFor="mkt-maker" className="block text-xs font-semibold text-[#18181B] mb-1">
                    제조사
                  </label>
                  <input
                    id="mkt-maker"
                    type="text"
                    value={newManufacturer}
                    onChange={(e) => setNewManufacturer(e.target.value)}
                    placeholder="Osstem / NSK"
                    className="w-full px-3 py-2 text-xs border border-neutral-300 rounded-md"
                  />
                </div>
                <div>
                  <label htmlFor="mkt-year" className="block text-xs font-semibold text-[#18181B] mb-1">
                    연식
                  </label>
                  <input
                    id="mkt-year"
                    type="number"
                    value={newYear}
                    onChange={(e) => setNewYear(Number(e.target.value))}
                    className="w-full px-3 py-2 text-xs border border-neutral-300 rounded-md font-mono tabular-nums"
                  />
                </div>
                <div>
                  <label htmlFor="mkt-region" className="block text-xs font-semibold text-[#18181B] mb-1">
                    거래 지역
                  </label>
                  <input
                    id="mkt-region"
                    type="text"
                    value={newRegion}
                    onChange={(e) => setNewRegion(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-neutral-300 rounded-md"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="mkt-price" className="block text-xs font-semibold text-[#18181B] mb-1">
                    판매 희망가 (만원)
                  </label>
                  <input
                    id="mkt-price"
                    type="number"
                    value={newPrice}
                    onChange={(e) => setNewPrice(Number(e.target.value))}
                    className="w-full px-3 py-2 text-xs border border-neutral-300 rounded-md font-mono tabular-nums"
                  />
                </div>
                <div>
                  <label htmlFor="mkt-orig" className="block text-xs font-semibold text-[#18181B] mb-1">
                    신품 출고가 (만원)
                  </label>
                  <input
                    id="mkt-orig"
                    type="number"
                    value={newOrigPrice}
                    onChange={(e) => setNewOrigPrice(Number(e.target.value))}
                    className="w-full px-3 py-2 text-xs border border-neutral-300 rounded-md font-mono tabular-nums"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="mkt-desc" className="block text-xs font-semibold text-[#18181B] mb-1">
                  장비 상태 및 특이사항
                </label>
                <textarea
                  id="mkt-desc"
                  rows={3}
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                  placeholder="실사용 기간, A/S 이력, 시리얼 이전 가능 여부 등을 적어주세요."
                  className="w-full px-3 py-2 text-xs border border-neutral-300 rounded-md"
                />
              </div>

              {formError && <p className="text-xs text-[#DC2626]">{formError}</p>}

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setCreateOpen(false)}
                  className="px-4 py-2 text-xs font-semibold border border-neutral-200 rounded-md cursor-pointer"
                >
                  취소
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-md cursor-pointer"
                >
                  등록 완료
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
