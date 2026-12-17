import React, { useState } from 'react';
import { ExternalLink, X } from 'lucide-react';
import { MainTab, PageBannerAd } from '../types';

interface BannerAdProps {
  banner: PageBannerAd;
  onNavigateTab: (tab: MainTab) => void;
  compact?: boolean;
}

export const BannerAd: React.FC<BannerAdProps> = ({ banner, onNavigateTab, compact = false }) => {
  const [detailOpen, setDetailOpen] = useState(false);

  return (
    <>
      <div className="border border-neutral-200 rounded-md bg-[#F8F9FA] overflow-hidden">
        <div
          className={`flex ${
            compact ? 'flex-col p-4 gap-3' : 'flex-col sm:flex-row items-stretch justify-between'
          }`}
        >
          {banner.imageUrl && !compact && (
            <div className="sm:w-52 h-28 sm:h-auto shrink-0 bg-neutral-100 border-b sm:border-b-0 sm:border-r border-neutral-200 overflow-hidden">
              <img
                src={banner.imageUrl}
                alt={banner.headline}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
          )}

          <div className={`flex-1 flex flex-col justify-between gap-2 ${compact ? '' : 'px-5 py-3.5'}`}>
            <div>
              <div className="flex items-center justify-between gap-2 text-[11px] text-[#64748B]">
                <span className="font-semibold text-[#18181B]">{banner.sponsor}</span>
                <span className="font-mono">AD</span>
              </div>
              <h3 className="mt-1 text-sm font-bold text-[#18181B] leading-snug">{banner.headline}</h3>
              <p className="mt-0.5 text-xs text-[#64748B] line-clamp-2">{banner.subcopy}</p>
            </div>

            <div className="flex items-center justify-end">
              <button
                type="button"
                onClick={() => setDetailOpen(true)}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#1D4ED8] hover:underline cursor-pointer whitespace-nowrap"
              >
                {banner.ctaLabel}
                <ExternalLink className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {detailOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md bg-white border border-neutral-200 rounded-md p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-neutral-100 pb-3">
              <span className="text-xs font-bold text-[#1D4ED8]">{banner.sponsor} · 스폰서 안내</span>
              <button
                type="button"
                onClick={() => setDetailOpen(false)}
                aria-label="닫기"
                className="p-1 text-neutral-500 hover:text-neutral-900 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <h4 className="text-base font-bold text-[#18181B]">{banner.headline}</h4>
            <p className="text-xs text-[#4B5563] leading-relaxed">{banner.subcopy}</p>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setDetailOpen(false)}
                className="px-3.5 py-2 text-xs font-semibold border border-neutral-200 rounded-md cursor-pointer"
              >
                닫기
              </button>
              <button
                type="button"
                onClick={() => {
                  setDetailOpen(false);
                  onNavigateTab(banner.targetTab);
                }}
                className="px-4 py-2 text-xs font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-md cursor-pointer"
              >
                관련 페이지로 이동
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
