import React from 'react';
import { BadgeCheck, User } from 'lucide-react';
import { MainTab } from '../types';

interface HeaderProps {
  activeTab: MainTab;
  onSelectTab: (tab: MainTab) => void;
  isVerified: boolean;
  points: number;
  onOpenWritePost: () => void;
  onOpenVerifyModal: () => void;
}

const NAV_ITEMS: Array<{ id: MainTab; label: string; matchTabs?: MainTab[] }> = [
  { id: 'community', label: '커뮤니티' },
  { id: 'recruiting', label: '의사 초빙' },
  { id: 'roadmap', label: '개원준비', matchTabs: ['roadmap', 'location', 'partners'] },
  { id: 'operations', label: '병원운영' },
  { id: 'billing', label: '보험·심사' },
  { id: 'market', label: '중고장터' },
  { id: 'calculators', label: '병원계산기' },
  { id: 'pointshop', label: '광고센터' },
];

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  onSelectTab,
  isVerified,
  points,
  onOpenWritePost,
  onOpenVerifyModal,
}) => {
  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-neutral-200/80">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-3 lg:gap-5">
        {/* Zone 1: Heavy Tight Gothic Brand Wordmark (No Symbol) */}
        <button
          type="button"
          onClick={() => onSelectTab('community')}
          className="brand-wordmark text-[21px] text-[#0B0F17] whitespace-nowrap shrink-0 cursor-pointer transition-opacity hover:opacity-75 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB]"
        >
          치식창고
        </button>

        {/* Zone 2: Crisp 8-Item Single-Line Navigation */}
        <nav aria-label="주 메뉴" className="hidden md:flex items-center gap-4 lg:gap-5 overflow-x-auto">
          {NAV_ITEMS.map((item) => {
            const isActive = item.matchTabs
              ? item.matchTabs.includes(activeTab)
              : activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className={`relative py-4 text-[13px] font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#2563EB] ${
                  isActive ? 'text-[#2563EB]' : 'text-[#4B5563] hover:text-[#0F172A]'
                }`}
              >
                {item.label}
                <span
                  aria-hidden="true"
                  className={`absolute inset-x-0 bottom-0 h-[2px] rounded-full bg-[#2563EB] transition-transform duration-200 origin-center ${
                    isActive ? 'scale-x-100' : 'scale-x-0'
                  }`}
                />
              </button>
            );
          })}
        </nav>

        {/* Zone 3: MyPage Account Control + Primary Action */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => onSelectTab('mypage')}
            aria-label={`마이페이지 (${points.toLocaleString()}P)`}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-[12.5px] font-semibold rounded-lg border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              activeTab === 'mypage'
                ? 'bg-[#EFF6FF] text-[#1D4ED8] border-[#BFDBFE]'
                : 'bg-[#F8FAFC] text-[#1E293B] border-neutral-200/90 hover:border-neutral-300 hover:bg-white'
            }`}
          >
            {isVerified ? (
              <BadgeCheck className="w-3.5 h-3.5 text-[#2563EB] shrink-0" />
            ) : (
              <User className="w-3.5 h-3.5 text-[#64748B] shrink-0" />
            )}
            <span>마이페이지</span>
            <span className="hidden xl:inline text-[11px] font-bold text-[#2563EB] tabular-nums">
              {points.toLocaleString()}P
            </span>
          </button>

          {isVerified ? (
            <button
              type="button"
              onClick={onOpenWritePost}
              className="px-3.5 py-1.5 text-[12.5px] font-semibold text-white bg-[#0F172A] hover:bg-[#2563EB] rounded-lg transition-colors active:scale-[0.98] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB]"
            >
              글쓰기
            </button>
          ) : (
            <button
              type="button"
              onClick={onOpenVerifyModal}
              className="px-3.5 py-1.5 text-[12.5px] font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-lg transition-colors active:scale-[0.98] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB]"
            >
              의사 등록
            </button>
          )}
        </div>
      </div>

      {/* Mobile Horizontal Sub-Navigation */}
      <nav
        aria-label="모바일 메뉴"
        className="md:hidden flex items-center gap-4 px-4 overflow-x-auto border-t border-neutral-100 bg-white"
      >
        {[...NAV_ITEMS, { id: 'mypage' as MainTab, label: '마이페이지' }].map((item) => {
          const isActive = item.matchTabs
            ? item.matchTabs.includes(activeTab)
            : activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              className={`py-2.5 text-xs font-semibold border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                isActive ? 'border-[#2563EB] text-[#2563EB]' : 'border-transparent text-[#6B7280]'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </nav>
    </header>
  );
};
