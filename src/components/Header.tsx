import React from 'react';
import { ShieldCheck } from 'lucide-react';
import { MainTab } from '../types';

interface HeaderProps {
  activeTab: MainTab;
  onSelectTab: (tab: MainTab) => void;
  isVerified: boolean;
  points: number;
  onOpenWritePost: () => void;
  onOpenVerifyModal: () => void;
}

const NAV_ITEMS: Array<{ id: MainTab; label: string }> = [
  { id: 'community', label: '커뮤니티' },
  { id: 'roadmap', label: '개원로드맵' },
  { id: 'location', label: '입지분석' },
  { id: 'partners', label: '개원파트너' },
  { id: 'market', label: '중고장터' },
  { id: 'calculators', label: '경영·세무' },
  { id: 'pointshop', label: '포인트샵' },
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
    <header className="sticky top-0 z-40 bg-white border-b border-neutral-200">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4">
        <div className="flex items-center gap-7 min-w-0">
          {/* Wordmark */}
          <button
            type="button"
            onClick={() => onSelectTab('community')}
            className="text-lg sm:text-xl font-extrabold tracking-tight text-[#18181B] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8]"
          >
            치식<span className="text-[#1D4ED8]">창고</span>
          </button>

          {/* Desktop Navigation */}
          <nav aria-label="주 메뉴" className="hidden md:flex items-center gap-5">
            {NAV_ITEMS.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectTab(item.id)}
                  className={`py-4 text-[13px] font-semibold border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#1D4ED8] ${
                    isActive
                      ? 'border-[#1D4ED8] text-[#18181B]'
                      : 'border-transparent text-[#64748B] hover:text-[#18181B]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Right Controls */}
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => onSelectTab('pointshop')}
            className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-mono font-semibold text-[#18181B] bg-[#F8F9FA] border border-neutral-200 rounded-md hover:border-neutral-300 cursor-pointer tabular-nums"
          >
            {points.toLocaleString()} P
          </button>

          <button
            type="button"
            onClick={onOpenVerifyModal}
            aria-label="면허인증 및 연차 설정"
            className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-[#4B5563] border border-neutral-200 rounded-md hover:border-neutral-300 hover:text-[#18181B] cursor-pointer whitespace-nowrap"
          >
            <ShieldCheck className={`w-3.5 h-3.5 ${isVerified ? 'text-[#16A34A]' : 'text-[#94A3B8]'}`} />
            {isVerified ? '인증완료' : '미인증'}
          </button>

          {isVerified ? (
            <button
              type="button"
              onClick={onOpenWritePost}
              className="px-3.5 py-1.5 text-xs font-semibold text-white bg-[#18181B] hover:bg-[#27272A] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8]"
            >
              글쓰기
            </button>
          ) : (
            <button
              type="button"
              onClick={onOpenVerifyModal}
              className="px-3.5 py-1.5 text-xs font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8]"
            >
              면허인증
            </button>
          )}
        </div>
      </div>

      {/* Mobile Horizontal Sub-Navigation */}
      <nav
        aria-label="모바일 메뉴"
        className="md:hidden flex items-center gap-4 px-4 overflow-x-auto border-t border-neutral-100 bg-white"
      >
        {NAV_ITEMS.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              className={`py-2 text-xs font-semibold border-b-2 whitespace-nowrap shrink-0 cursor-pointer ${
                isActive ? 'border-[#1D4ED8] text-[#18181B]' : 'border-transparent text-[#64748B]'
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
