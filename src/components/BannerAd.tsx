import React, { useEffect, useState } from 'react';
import { ArrowUpRight, X } from 'lucide-react';
import { MainTab, PageBannerAd } from '../types';

interface BannerAdProps {
  banner: PageBannerAd;
  onNavigateTab: (tab: MainTab) => void;
  compact?: boolean;
}

export const BannerAd: React.FC<BannerAdProps> = ({ banner, onNavigateTab, compact = false }) => {
  const [detailOpen, setDetailOpen] = useState(false);

  useEffect(() => {
    if (!detailOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setDetailOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [detailOpen]);

  return (
    <>
      <button
        type="button"
        onClick={() => setDetailOpen(true)}
        className={`group w-full text-left surface-card surface-card-interactive overflow-hidden cursor-pointer ${
          compact ? 'p-4' : 'px-5 py-3.5'
        }`}
      >
        <div className={`flex ${compact ? 'flex-col gap-2.5' : 'flex-col sm:flex-row sm:items-center justify-between gap-4'}`}>
          <div className="flex items-center gap-4 min-w-0">
            {banner.imageUrl && !compact && (
              <div className="w-20 h-14 rounded-lg shrink-0 bg-neutral-100 overflow-hidden hidden sm:block">
                <img
                  src={banner.imageUrl}
                  alt={banner.headline}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
              </div>
            )}
            <div className="min-w-0">
              <div className="flex items-center gap-2 text-[11px] text-[#6B7280]">
                <span className="font-semibold text-[#111827]">{banner.sponsor}</span>
                <span aria-hidden="true">·</span>
                <span>제휴 스폰서</span>
              </div>
              <h3 className="mt-0.5 text-[13.5px] font-bold text-[#111827] group-hover:text-[#2563EB] transition-colors leading-snug truncate">
                {banner.headline}
              </h3>
              <p className="mt-0.5 text-xs text-[#6B7280] line-clamp-1">{banner.subcopy}</p>
            </div>
          </div>

          <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#2563EB] shrink-0 whitespace-nowrap">
            <span>{banner.ctaLabel}</span>
            <ArrowUpRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </span>
        </div>
      </button>

      {detailOpen && (
        <div
          onClick={() => setDetailOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 backdrop-blur-[2px] p-4 animate-backdrop-fade"
          role="dialog"
          aria-modal="true"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-white border border-neutral-200 rounded-2xl p-6 space-y-4 shadow-xl animate-modal-pop"
          >
            <div className="flex items-center justify-between border-b border-neutral-100 pb-3">
              <span className="text-xs font-bold text-[#2563EB]">{banner.sponsor} · 파트너 안내</span>
              <button
                type="button"
                onClick={() => setDetailOpen(false)}
                aria-label="닫기"
                className="p-1.5 text-neutral-400 hover:text-neutral-900 rounded-lg hover:bg-neutral-100 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            {banner.imageUrl && (
              <div className="h-40 rounded-xl overflow-hidden bg-neutral-100">
                <img
                  src={banner.imageUrl}
                  alt={banner.headline}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
            )}
            <h4 className="text-base font-bold text-[#111827] leading-snug">{banner.headline}</h4>
            <p className="text-[13px] text-[#4B5563] leading-relaxed">{banner.subcopy}</p>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setDetailOpen(false)}
                className="px-4 py-2 text-xs font-semibold text-[#4B5563] border border-neutral-200 rounded-lg hover:bg-neutral-50 transition-colors cursor-pointer"
              >
                닫기
              </button>
              <button
                type="button"
                onClick={() => {
                  setDetailOpen(false);
                  onNavigateTab(banner.targetTab);
                }}
                className="px-4 py-2 text-xs font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-lg transition-colors active:scale-[0.98] cursor-pointer"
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
