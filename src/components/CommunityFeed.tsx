import React, { useEffect, useMemo, useState } from 'react';
import {
  Search,
  ThumbsUp,
  MessageSquare,
  Eye,
  ShieldCheck,
  Gift,
  TrendingUp,
  Check,
  Lock,
  ChevronLeft,
  ChevronRight,
  ArrowRight,
  Flame,
} from 'lucide-react';
import {
  CommunityCategory,
  CommunityPost,
  DentistProfile,
  MainTab,
} from '../types';
import { HERO_SLIDES, PAGE_BANNERS, TRENDING_KEYWORDS } from '../data/mockData';
import { BannerAd } from './BannerAd';

interface CommunityFeedProps {
  posts: CommunityPost[];
  profile: DentistProfile;
  onSelectPost: (post: CommunityPost) => void;
  onToggleLike: (postId: string) => void;
  onVotePoll: (postId: string, optionId: string) => void;
  onOpenVerifyModal: () => void;
  onOpenWritePost: () => void;
  onNavigateTab: (tab: MainTab) => void;
}

const CATEGORIES: CommunityCategory[] = [
  '전체',
  '인기 베스트',
  '개원·경영',
  '페이·조건',
  '진료·케이스',
  '직원·노무',
  '장비·재료',
  '연차별 라운지',
];

export const CommunityFeed: React.FC<CommunityFeedProps> = ({
  posts,
  profile,
  onSelectPost,
  onToggleLike,
  onVotePoll,
  onOpenVerifyModal,
  onOpenWritePost,
  onNavigateTab,
}) => {
  const [activeSlideIdx, setActiveSlideIdx] = useState(0);
  const [isCarouselPaused, setIsCarouselPaused] = useState(false);

  const [selectedCategory, setSelectedCategory] = useState<CommunityCategory>('전체');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'latest' | 'likes' | 'comments'>('latest');
  const [yearsFilter, setYearsFilter] = useState<'all' | '1-3' | '4-7' | '8+'>('all');

  useEffect(() => {
    if (isCarouselPaused) return;
    const timer = window.setInterval(() => {
      setActiveSlideIdx((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 6000);
    return () => window.clearInterval(timer);
  }, [isCarouselPaused]);

  const currentSlide = HERO_SLIDES[activeSlideIdx] ?? HERO_SLIDES[0];

  const handlePrevSlide = () => {
    setActiveSlideIdx((prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length);
  };

  const handleNextSlide = () => {
    setActiveSlideIdx((prev) => (prev + 1) % HERO_SLIDES.length);
  };

  const filteredPosts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = posts.filter((post) => {
      if (selectedCategory === '인기 베스트' && !post.isHot && post.likes < 100) return false;
      if (
        selectedCategory !== '전체' &&
        selectedCategory !== '인기 베스트' &&
        post.category !== selectedCategory
      ) {
        return false;
      }

      if (yearsFilter === '1-3' && post.authorYears > 3) return false;
      if (yearsFilter === '4-7' && (post.authorYears < 4 || post.authorYears > 7)) return false;
      if (yearsFilter === '8+' && post.authorYears < 8) return false;

      if (q) {
        const hay = `${post.title} ${post.content} ${post.category} ${post.authorRegion}`.toLowerCase();
        return hay.includes(q);
      }
      return true;
    });

    if (sortBy === 'likes') return [...list].sort((a, b) => b.likes - a.likes);
    if (sortBy === 'comments') return [...list].sort((a, b) => b.comments.length - a.comments.length);
    return list;
  }, [posts, selectedCategory, searchQuery, sortBy, yearsFilter]);

  const hotTopPosts = useMemo(
    () => [...posts].sort((a, b) => b.likes - a.likes).slice(0, 5),
    [posts]
  );

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-6 space-y-8">
      {/* Unverified Visitor Gate */}
      {!profile.isVerified && (
        <div className="p-4 bg-[#F8F9FA] border border-neutral-200 rounded-md flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <Lock className="w-4 h-4 text-[#1D4ED8] shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-bold text-[#18181B]">
                치과의사 면허인증 후 글쓰기 및 댓글 참여가 가능합니다
              </p>
              <p className="text-xs text-[#64748B] mt-0.5">
                보건복지부 치과의사 면허번호 인증 시 익명 직역·연차 배지 및 가입 1,500P가 지급됩니다.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onOpenVerifyModal}
            className="px-4 py-2 text-xs font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-md whitespace-nowrap shrink-0 cursor-pointer"
          >
            면허번호 인증하기
          </button>
        </div>
      )}

      {/* Flagship Hero Slide Banner Carousel */}
      <section
        aria-label="치식창고 주요 기능 및 스폰서 배너"
        onMouseEnter={() => setIsCarouselPaused(true)}
        onMouseLeave={() => setIsCarouselPaused(false)}
        className="relative w-full h-[290px] sm:h-[340px] lg:h-[380px] rounded-lg overflow-hidden border border-neutral-200 bg-[#0F172A]"
      >
        {HERO_SLIDES.map((slide, idx) => (
          <div
            key={slide.id}
            aria-hidden={idx !== activeSlideIdx}
            className={`absolute inset-0 transition-opacity duration-500 ${
              idx === activeSlideIdx ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
            }`}
          >
            <img
              src={slide.imageUrl}
              alt={slide.title}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#0F172A]/90 via-[#0F172A]/70 to-[#0F172A]/20" />
          </div>
        ))}

        {/* Hero Copy Overlay */}
        <div className="relative z-10 h-full flex flex-col justify-between p-6 sm:p-10 lg:p-12 max-w-2xl">
          <div className="flex items-center gap-2 text-xs font-medium text-neutral-300">
            <span className="font-semibold text-[#93C5FD]">{currentSlide.eyebrow}</span>
            {currentSlide.sponsorTag && (
              <>
                <span aria-hidden="true">·</span>
                <span>{currentSlide.sponsorTag}</span>
              </>
            )}
          </div>

          <div className="space-y-3 my-auto">
            <h1 className="text-xl sm:text-3xl lg:text-[32px] font-bold text-white leading-snug tracking-tight break-keep">
              {currentSlide.title}
            </h1>
            <p className="text-xs sm:text-sm text-neutral-200 leading-relaxed max-w-xl break-keep">
              {currentSlide.subtitle}
            </p>
            <div className="pt-2">
              <button
                type="button"
                onClick={() => onNavigateTab(currentSlide.targetTab)}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-xs sm:text-sm font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-md transition-colors cursor-pointer"
              >
                <span>{currentSlide.ctaLabel}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Bottom Controls: Slide Indicators + Prev/Next */}
          <div className="flex items-center justify-between gap-4 pt-2">
            <div className="flex items-center gap-2" role="tablist" aria-label="배너 슬라이드 선택">
              {HERO_SLIDES.map((slide, idx) => {
                const isActive = idx === activeSlideIdx;
                return (
                  <button
                    key={slide.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    aria-label={`${idx + 1}번 배너: ${slide.eyebrow}`}
                    onClick={() => setActiveSlideIdx(idx)}
                    className={`h-1.5 rounded-full transition-all cursor-pointer ${
                      isActive ? 'w-8 bg-white' : 'w-3 bg-white/40 hover:bg-white/70'
                    }`}
                  />
                );
              })}
              <span className="ml-2 text-[11px] font-mono text-neutral-300 tabular-nums">
                {activeSlideIdx + 1} / {HERO_SLIDES.length}
              </span>
            </div>
          </div>
        </div>

        {/* Right Bottom Prev/Next Navigation Buttons */}
        <div className="absolute bottom-5 right-5 sm:bottom-8 sm:right-8 z-20 flex items-center gap-2">
          <button
            type="button"
            onClick={handlePrevSlide}
            aria-label="이전 슬라이드"
            className="w-9 h-9 rounded-full bg-black/45 hover:bg-black/70 text-white border border-white/20 flex items-center justify-center transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={handleNextSlide}
            aria-label="다음 슬라이드"
            className="w-9 h-9 rounded-full bg-black/45 hover:bg-black/70 text-white border border-white/20 flex items-center justify-center transition-colors cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </section>

      {/* Main 2-Column Community Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left / Center Feed (8 cols) */}
        <div className="lg:col-span-8 min-w-0 space-y-5">
          {/* Clean Section Heading + Search/Filter */}
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-[#18181B] tracking-tight">치과의사 익명 라운지</h2>
                <p className="text-xs text-[#64748B] mt-0.5">
                  실명 비공개 · 직역 및 연차 자동 표시 · 추천 1건당 +50P 적립
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <div className="relative flex-1 sm:w-52">
                  <Search className="w-3.5 h-3.5 text-[#94A3B8] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="키워드·지역 검색"
                    aria-label="커뮤니티 게시글 검색"
                    className="w-full pl-8 pr-2.5 py-1.5 text-xs bg-white border border-neutral-300 rounded-md focus:outline-none focus:border-[#1D4ED8]"
                  />
                </div>

                <label htmlFor="feed-years" className="sr-only">연차 필터</label>
                <select
                  id="feed-years"
                  value={yearsFilter}
                  onChange={(e) => setYearsFilter(e.target.value as typeof yearsFilter)}
                  className="px-2.5 py-1.5 text-xs border border-neutral-300 rounded-md bg-white text-[#18181B]"
                >
                  <option value="all">전체 연차</option>
                  <option value="1-3">1~3년차</option>
                  <option value="4-7">4~7년차</option>
                  <option value="8+">8년차 이상</option>
                </select>

                <label htmlFor="feed-sort" className="sr-only">정렬 기준</label>
                <select
                  id="feed-sort"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
                  className="px-2.5 py-1.5 text-xs border border-neutral-300 rounded-md bg-white text-[#18181B]"
                >
                  <option value="latest">최신순</option>
                  <option value="likes">추천 많은순</option>
                  <option value="comments">댓글 많은순</option>
                </select>
              </div>
            </div>

            {/* Clean Underline Category Tabs */}
            <div className="flex items-center gap-5 overflow-x-auto border-b border-neutral-200">
              {CATEGORIES.map((cat) => {
                const active = selectedCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedCategory(cat)}
                    className={`pb-3 text-xs sm:text-[13px] font-semibold border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'border-[#1D4ED8] text-[#18181B]'
                        : 'border-transparent text-[#64748B] hover:text-[#18181B]'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Spacious, Scannable Post List */}
          {filteredPosts.length === 0 ? (
            <div className="py-14 text-center border border-neutral-200 rounded-md bg-[#F8F9FA]">
              <p className="text-sm font-semibold text-[#18181B]">조건에 맞는 게시글이 없습니다.</p>
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory('전체');
                  setYearsFilter('all');
                  setSearchQuery('');
                }}
                className="mt-3 px-4 py-1.5 text-xs font-semibold text-white bg-[#18181B] rounded-md cursor-pointer"
              >
                전체 목록 보기
              </button>
            </div>
          ) : (
            <div className="divide-y divide-neutral-200 border-b border-neutral-200">
              {filteredPosts.map((post) => {
                const pollTotal = post.poll
                  ? post.poll.options.reduce((s, o) => s + o.votes, 0)
                  : 0;

                return (
                  <article key={post.id} className="py-5 first:pt-2 hover:bg-[#F8F9FA]/60 transition-colors px-1">
                    {/* Metadata */}
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#64748B]">
                      <span className="font-semibold text-[#1D4ED8]">{post.category}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-medium text-[#18181B]">
                        익명 · {post.authorTrack} {post.authorYears}년차
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{post.authorRegion}</span>
                      <span aria-hidden="true">·</span>
                      <span>{post.createdAt}</span>
                    </div>

                    {/* Title + Body Excerpt */}
                    <button
                      type="button"
                      onClick={() => onSelectPost(post)}
                      className="block w-full text-left mt-2 group cursor-pointer"
                    >
                      <h3 className="text-[16px] sm:text-[17px] font-bold text-[#18181B] group-hover:text-[#1D4ED8] transition-colors leading-snug">
                        {post.title}
                      </h3>
                      <p className="mt-1.5 text-sm text-[#4B5563] line-clamp-2 leading-[1.65]">
                        {post.content}
                      </p>
                    </button>

                    {/* Inline Poll */}
                    {post.poll && (
                      <div className="mt-3.5 p-3.5 bg-[#F8F9FA] border border-neutral-200 rounded-md space-y-2">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-bold text-[#18181B]">{post.poll.question}</span>
                          <span className="text-[#64748B] tabular-nums">{pollTotal}명 참여</span>
                        </div>
                        <div className="grid grid-cols-1 gap-1.5">
                          {post.poll.options.map((opt) => {
                            const pct = pollTotal > 0 ? Math.round((opt.votes / pollTotal) * 100) : 0;
                            const isPicked = post.poll?.votedOptionId === opt.id;
                            return (
                              <button
                                key={opt.id}
                                type="button"
                                onClick={() => onVotePoll(post.id, opt.id)}
                                className={`relative w-full text-left px-3 py-2 text-xs border rounded bg-white overflow-hidden cursor-pointer transition-colors ${
                                  isPicked ? 'border-[#1D4ED8]' : 'border-neutral-200 hover:border-neutral-300'
                                }`}
                              >
                                <div
                                  className={`absolute inset-y-0 left-0 ${
                                    isPicked ? 'bg-[#1D4ED8]/10' : 'bg-neutral-100'
                                  }`}
                                  style={{ width: `${post.poll?.votedOptionId ? pct : 0}%` }}
                                />
                                <div className="relative flex items-center justify-between gap-2">
                                  <span className={isPicked ? 'font-semibold text-[#1D4ED8]' : 'text-[#18181B]'}>
                                    {isPicked && <Check className="inline w-3.5 h-3.5 mr-1 -mt-0.5" />}
                                    {opt.label}
                                  </span>
                                  {post.poll?.votedOptionId && (
                                    <span className="font-mono font-semibold text-[#18181B] tabular-nums">
                                      {pct}%
                                    </span>
                                  )}
                                </div>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {/* Engagement Row */}
                    <div className="mt-3.5 flex items-center gap-5 text-xs text-[#64748B] tabular-nums">
                      <button
                        type="button"
                        onClick={() => onToggleLike(post.id)}
                        className={`inline-flex items-center gap-1.5 font-medium cursor-pointer transition-colors ${
                          post.isLiked ? 'text-[#1D4ED8] font-semibold' : 'hover:text-[#18181B]'
                        }`}
                      >
                        <ThumbsUp className="w-3.5 h-3.5" />
                        추천 {post.likes}
                      </button>
                      <button
                        type="button"
                        onClick={() => onSelectPost(post)}
                        className="inline-flex items-center gap-1.5 hover:text-[#18181B] cursor-pointer"
                      >
                        <MessageSquare className="w-3.5 h-3.5" />
                        댓글 {post.comments.length}
                      </button>
                      <span className="inline-flex items-center gap-1.5">
                        <Eye className="w-3.5 h-3.5" />
                        조회 {post.views.toLocaleString()}
                      </span>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>

        {/* Focused Right Rail (4 cols) */}
        <aside className="lg:col-span-4 space-y-5">
          {/* Verified Dentist Identity & Point Wallet */}
          <div className="p-5 border border-neutral-200 rounded-md bg-white space-y-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="flex items-center gap-1.5 text-xs font-bold text-[#18181B]">
                  <ShieldCheck className={`w-4 h-4 ${profile.isVerified ? 'text-[#16A34A]' : 'text-[#94A3B8]'}`} />
                  <span>{profile.isVerified ? '치과의사 면허인증' : '미인증 계정'}</span>
                </div>
                <p className="mt-1 text-sm font-bold text-[#18181B]">
                  익명 · {profile.careerTrack} {profile.yearsOfExperience}년차
                </p>
                <p className="text-xs text-[#64748B] mt-0.5">
                  {profile.specialty} · {profile.region}
                </p>
              </div>
              <button
                type="button"
                onClick={onOpenVerifyModal}
                className="px-2.5 py-1 text-xs font-semibold text-[#4B5563] border border-neutral-200 rounded hover:border-[#18181B] hover:text-[#18181B] cursor-pointer whitespace-nowrap"
              >
                인증 설정
              </button>
            </div>

            <div className="pt-3 border-t border-neutral-200 flex items-center justify-between">
              <div>
                <span className="text-xs text-[#64748B]">보유 포인트</span>
                <p className="text-xl font-bold font-mono text-[#18181B] tabular-nums">
                  {profile.points.toLocaleString()} P
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigateTab('pointshop')}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-white bg-[#18181B] hover:bg-[#27272A] rounded-md cursor-pointer whitespace-nowrap"
              >
                <Gift className="w-3.5 h-3.5" />
                포인트샵
              </button>
            </div>

            <button
              type="button"
              onClick={profile.isVerified ? onOpenWritePost : onOpenVerifyModal}
              className="w-full py-2.5 text-xs font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-md cursor-pointer"
            >
              {profile.isVerified ? '익명 글쓰기 (+100P)' : '면허 인증하고 글쓰기'}
            </button>
          </div>

          {/* Hot Top 5 Topics */}
          <div className="p-5 border border-neutral-200 rounded-md bg-white space-y-3">
            <div className="flex items-center justify-between pb-2.5 border-b border-neutral-200">
              <div className="flex items-center gap-1.5">
                <Flame className="w-4 h-4 text-[#1D4ED8]" />
                <h3 className="text-xs font-bold text-[#18181B]">실시간 인기 글</h3>
              </div>
              <span className="text-[11px] text-[#64748B]">추천수 기준</span>
            </div>
            <ol className="space-y-2.5">
              {hotTopPosts.map((item, idx) => (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => onSelectPost(item)}
                    className="w-full flex items-start justify-between gap-2.5 text-left group cursor-pointer"
                  >
                    <div className="flex items-start gap-2 min-w-0">
                      <span
                        className={`font-mono text-xs font-bold w-4 shrink-0 tabular-nums mt-0.5 ${
                          idx < 3 ? 'text-[#1D4ED8]' : 'text-[#64748B]'
                        }`}
                      >
                        {idx + 1}
                      </span>
                      <span className="text-xs font-medium text-[#18181B] group-hover:underline line-clamp-2 leading-snug">
                        {item.title}
                      </span>
                    </div>
                    <span className="text-[11px] font-mono text-[#64748B] tabular-nums shrink-0 mt-0.5">
                      {item.likes}
                    </span>
                  </button>
                </li>
              ))}
            </ol>
          </div>

          {/* Compact Trending Keywords */}
          <div className="p-5 border border-neutral-200 rounded-md bg-white space-y-3">
            <div className="flex items-center gap-1.5 pb-2.5 border-b border-neutral-200">
              <TrendingUp className="w-4 h-4 text-[#1D4ED8]" />
              <h3 className="text-xs font-bold text-[#18181B]">많이 찾는 키워드</h3>
            </div>
            <div className="grid grid-cols-2 gap-x-3 gap-y-2">
              {TRENDING_KEYWORDS.slice(0, 8).map((kw, index) => (
                <button
                  key={kw}
                  type="button"
                  onClick={() => setSearchQuery(kw.split(' ')[0])}
                  className="flex items-center gap-1.5 text-xs text-left hover:text-[#1D4ED8] cursor-pointer truncate"
                >
                  <span className="font-mono text-[11px] font-bold text-[#64748B] w-3.5 shrink-0 tabular-nums">
                    {index + 1}
                  </span>
                  <span className="text-[#18181B] truncate hover:underline">{kw}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Single Compact Right Rail Sponsor Banner */}
          <BannerAd banner={PAGE_BANNERS.community} onNavigateTab={onNavigateTab} compact />
        </aside>
      </div>
    </div>
  );
};
