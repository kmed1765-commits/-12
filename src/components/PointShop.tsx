import React, { useState } from 'react';
import { Gift, Award, CheckCircle2, Ticket, AlertCircle } from 'lucide-react';
import { DentistProfile, GifticonItem, MainTab, PointHistoryItem, RedeemedCoupon } from '../types';
import { GIFTICON_CATALOG, PAGE_BANNERS } from '../data/mockData';
import { BannerAd } from './BannerAd';

interface PointShopProps {
  profile: DentistProfile;
  history: PointHistoryItem[];
  coupons: RedeemedCoupon[];
  onRedeemItem: (item: GifticonItem) => void;
  onClaimDailyCheckIn: () => void;
  hasClaimedToday: boolean;
  onNavigateTab: (tab: MainTab) => void;
}

export const PointShop: React.FC<PointShopProps> = ({
  profile,
  history,
  coupons,
  onRedeemItem,
  onClaimDailyCheckIn,
  hasClaimedToday,
  onNavigateTab,
}) => {
  const [catFilter, setCatFilter] = useState<'전체' | GifticonItem['category']>('전체');
  const [notice, setNotice] = useState<string>('');

  const filteredCatalog = GIFTICON_CATALOG.filter(
    (item) => catFilter === '전체' || item.category === catFilter
  );

  const handleExchange = (item: GifticonItem) => {
    if (profile.points < item.pointCost) {
      setNotice(
        `포인트가 부족합니다. (필요: ${item.pointCost.toLocaleString()}P / 보유: ${profile.points.toLocaleString()}P)`
      );
      return;
    }
    setNotice('');
    onRedeemItem(item);
  };

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-6 space-y-6">
      <BannerAd banner={PAGE_BANNERS.pointshop} onNavigateTab={onNavigateTab} />

      {/* Header & Wallet */}
      <div className="pb-5 border-b border-neutral-200 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-[#18181B] tracking-tight">
            포인트 · 기프티콘 · 광고권 교환샵
          </h1>
          <p className="text-xs sm:text-sm text-[#64748B] mt-1">
            커뮤니티 추천 +50P · 베스트글 선정 +500P · 기프티콘, 입지 리포트 및 배너 광고권 교환
          </p>
        </div>

        <div className="flex items-center gap-4 p-4 bg-[#F8F9FA] border border-neutral-200 rounded-md">
          <div>
            <span className="text-xs text-[#64748B] block">사용 가능 포인트</span>
            <span className="text-2xl font-extrabold font-mono text-[#1D4ED8] tabular-nums">
              {profile.points.toLocaleString()} P
            </span>
          </div>
          <button
            type="button"
            disabled={hasClaimedToday}
            onClick={onClaimDailyCheckIn}
            className={`px-3.5 py-2 text-xs font-semibold rounded-md whitespace-nowrap cursor-pointer ${
              hasClaimedToday
                ? 'bg-neutral-200 text-[#64748B] cursor-not-allowed'
                : 'bg-[#18181B] text-white hover:bg-[#27272A]'
            }`}
          >
            {hasClaimedToday ? '오늘 출석 완료' : '출석체크 +50P'}
          </button>
        </div>
      </div>

      {/* Point Earning Rules Strip */}
      <div className="border border-neutral-200 rounded-md bg-white grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 sm:divide-x divide-neutral-200 text-xs">
        {[
          { label: '글·댓글 추천 1건', pts: '+50 P', desc: '동료 치과의사 추천 시 즉시 적립' },
          { label: '토픽 베스트 선정', pts: '+500 P', desc: '추천 100건 이상 인기글 보너스' },
          { label: '익명 게시글 작성', pts: '+100 P', desc: '임상·개원·노무 정보 공유' },
          { label: '치과의사 면허인증', pts: '+1,500 P', desc: '최초 정회원 인증 시 1회 지급' },
        ].map((rule) => (
          <div key={rule.label} className="p-4">
            <div className="flex items-center justify-between">
              <span className="font-bold text-[#18181B]">{rule.label}</span>
              <span className="font-mono font-bold text-[#1D4ED8] tabular-nums">{rule.pts}</span>
            </div>
            <p className="mt-1 text-[#64748B]">{rule.desc}</p>
          </div>
        ))}
      </div>

      {notice && (
        <div className="p-3.5 bg-[#DC2626]/5 border border-[#DC2626]/30 rounded-md flex items-center gap-2 text-xs font-semibold text-[#DC2626]">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{notice}</span>
        </div>
      )}

      {/* Catalog Filter */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
        {(['전체', '카페·식음료', '쇼핑·생활', '치과 광고·패스'] as const).map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCatFilter(cat)}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md whitespace-nowrap shrink-0 cursor-pointer ${
              catFilter === cat ? 'bg-[#18181B] text-white' : 'bg-[#F8F9FA] text-[#64748B] hover:text-[#18181B]'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Gifticon & Ad Voucher Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredCatalog.map((item) => {
          const affordable = profile.points >= item.pointCost;
          return (
            <div
              key={item.id}
              className="border border-neutral-200 rounded-md bg-white p-5 flex flex-col justify-between space-y-4"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs text-[#64748B]">
                  <span className="font-semibold text-[#1D4ED8]">{item.category}</span>
                  <span>{item.stockNote}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Gift className="w-4 h-4 text-[#18181B] shrink-0" />
                  <span className="text-xs font-bold text-[#64748B]">{item.brand}</span>
                </div>
                <h2 className="text-sm font-bold text-[#18181B] leading-snug">{item.title}</h2>
                <p className="text-xs text-[#4B5563] leading-relaxed">{item.description}</p>
              </div>

              <div className="pt-3 border-t border-neutral-100 flex items-center justify-between gap-2">
                <div className="tabular-nums">
                  <span className="text-base font-extrabold font-mono text-[#18181B] block">
                    {item.pointCost.toLocaleString()} P
                  </span>
                  <span className="text-[11px] text-[#94A3B8]">{item.retailValue}</span>
                </div>
                <button
                  type="button"
                  onClick={() => handleExchange(item)}
                  className={`px-3.5 py-2 text-xs font-semibold rounded-md whitespace-nowrap cursor-pointer ${
                    affordable
                      ? 'bg-[#1D4ED8] hover:bg-[#1E40AF] text-white'
                      : 'bg-neutral-200 text-[#64748B]'
                  }`}
                >
                  교환하기
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Bottom 2-Column: My Redeemed Coupons & Point History */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pt-4 border-t border-neutral-200">
        <section className="space-y-3">
          <div className="flex items-center gap-2">
            <Ticket className="w-4 h-4 text-[#1D4ED8]" />
            <h2 className="text-sm font-bold text-[#18181B]">내 기프티콘·광고권 보관함 ({coupons.length})</h2>
          </div>
          <div className="border border-neutral-200 rounded-md divide-y divide-neutral-200 bg-white">
            {coupons.map((cp) => (
              <div key={cp.id} className="p-4 flex items-center justify-between gap-3">
                <div>
                  <span className="text-xs font-semibold text-[#64748B]">{cp.brand}</span>
                  <p className="text-sm font-bold text-[#18181B]">{cp.itemTitle}</p>
                  <p className="text-xs text-[#94A3B8] mt-0.5 tabular-nums">
                    교환일 {cp.redeemedAt} · 유효기간 ~{cp.expiresAt}
                  </p>
                </div>
                <div className="text-right shrink-0">
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#16A34A] mb-1">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    발급완료
                  </span>
                  <div className="px-2.5 py-1 bg-[#F8F9FA] border border-neutral-200 rounded font-mono text-xs font-bold text-[#18181B] tabular-nums">
                    {cp.couponCode}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="space-y-3">
          <div className="flex items-center gap-2">
            <Award className="w-4 h-4 text-[#18181B]" />
            <h2 className="text-sm font-bold text-[#18181B]">포인트 적립·사용 내역</h2>
          </div>
          <div className="border border-neutral-200 rounded-md divide-y divide-neutral-100 bg-white">
            {history.slice(0, 8).map((h) => (
              <div key={h.id} className="px-4 py-3 flex items-center justify-between gap-3 text-xs tabular-nums">
                <div>
                  <p className="font-medium text-[#18181B]">{h.title}</p>
                  <span className="text-[#94A3B8]">{h.createdAt}</span>
                </div>
                <span
                  className={`font-mono font-bold shrink-0 ${
                    h.amount > 0 ? 'text-[#16A34A]' : 'text-[#18181B]'
                  }`}
                >
                  {h.amount > 0 ? `+${h.amount.toLocaleString()} P` : `${h.amount.toLocaleString()} P`}
                </span>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};
