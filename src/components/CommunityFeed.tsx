import React, { useEffect, useMemo, useState } from 'react';
import {
  Search,
  ThumbsUp,
  MessageSquare,
  Eye,
  Gift,
  TrendingUp,
  Check,
  Lock,
  ChevronLeft,
  ChevronRight,
  ArrowRight,
  Flame,
  Bookmark,
} from 'lucide-react';
import {
  CommunityCategory,
  CommunityPost,
  DentistProfile,
  DoctorQualification,
  MainTab,
} from '../types';
import { HERO_SLIDES, TRENDING_KEYWORDS } from '../data/mockData';
import { VerifiedDentistBadge } from './VerifiedDentistBadge';

interface CommunityFeedProps {
  posts: CommunityPost[];
  profile: DentistProfile;
  onSelectPost: (post: CommunityPost) => void;
  onToggleLike: (postId: string) => void;
  onToggleBookmark: (postId: string) => void;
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
  onToggleBookmark,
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
  const [qualFilter, setQualFilter] = useState<'all' | DoctorQualification>('all');
  const [poppingLikeId, setPoppingLikeId] = useState<string | null>(null);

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

  const handleLikeClick = (postId: string) => {
    setPoppingLikeId(postId);
    window.setTimeout(() => setPoppingLikeId((prev) => (prev === postId ? null : prev)), 280);
    onToggleLike(postId);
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
      if (qualFilter !== 'all' && (post.authorQualification ?? '일반치과의사') !== qualFilter) {
        return false;
      }

      if (q) {
        const hay = `${post.title} ${post.content} ${post.category} ${post.authorRegion} ${post.authorSpecialistBoard ?? ''}`.toLowerCase();
        return hay.includes(q);
      }
      return true;
    });

    if (sortBy === 'likes') return [...list].sort((a, b) => b.likes - a.likes);
    if (sortBy === 'comments') return [...list].sort((a, b) => b.comments.length - a.comments.length);
    return list;
  }, [posts, selectedCategory, searchQuery, sortBy, yearsFilter, qualFilter]);

  const hotTopPosts = useMemo(
    () => [...posts].sort((a, b) => b.likes - a.likes).slice(0, 5),
    [posts]
  );

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-5 space-y-6 animate-view-enter">
      {/* Unverified Visitor Gate */}
      {!profile.isVerified && (
        <div className="surface-card p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <Lock className="w-4 h-4 text-[#2563EB] shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-bold text-[#111827]">
                전문의·일반치과의사 프로필 등록 후 글쓰기 및 의사 초빙·라운지 참여가 가능합니다
              </p>
              <p className="text-xs text-[#6B7280] mt-0.5">
                프로필 등록 시 닉네임 옆 전문의/일반치과의사 구분 표기 및 광고센터·입지 리포트용 1,500P가 지급됩니다.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onOpenVerifyModal}
            className="px-4 py-2 text-xs font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-lg transition-colors active:scale-[0.98] whitespace-nowrap shrink-0 cursor-pointer"
          >
            의사 프로필 등록
          </button>
        </div>
      )}

      {/* Sleek Compact Flagship Hero Slide Banner */}
      <section
        aria-label="치식창고 주요 기능 및 스폰서 배너"
        onMouseEnter={() => setIsCarouselPaused(true)}
        onMouseLeave={() => setIsCarouselPaused(false)}
        onKeyDown={(e) => {
          if (e.key === 'ArrowLeft') handlePrevSlide();
          if (e.key === 'ArrowRight') handleNextSlide();
        }}
        className="relative w-full h-[235px] sm:h-[245px] rounded-2xl overflow-hidden border border-neutral-200/80 bg-[#0F172A] shadow-sm"
      >
        {HERO_SLIDES.map((slide, idx) => {
          const isActive = idx === activeSlideIdx;
          return (
            <div
              key={slide.id}
              aria-hidden={!isActive}
              className={`absolute inset-0 transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                isActive ? 'opacity-100 scale-100 pointer-events-auto' : 'opacity-0 scale-[1.03] pointer-events-none'
              }`}
            >
              <img
                src={slide.imageUrl}
                alt={slide.title}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-[#0F172A]/92 via-[#0F172A]/72 to-[#0F172A]/20" />
            </div>
          );
        })}

        {/* Hero Copy Overlay */}
        <div className="relative z-10 h-full flex flex-col justify-between p-5 sm:p-6 lg:p-7 max-w-2xl">
          <div className="flex items-center gap-2 text-[11px] sm:text-xs font-medium text-neutral-300 truncate">
            <span className="font-semibold text-[#93C5FD] truncate">{currentSlide.eyebrow}</span>
            {currentSlide.sponsorTag && (
              <>
                <span aria-hidden="true" className="hidden sm:inline">·</span>
                <span className="hidden sm:inline">{currentSlide.sponsorTag}</span>
              </>
            )}
          </div>

          <div key={currentSlide.id} className="space-y-1.5 sm:space-y-2 animate-view-enter">
            <h1 className="text-lg sm:text-2xl lg:text-[26px] font-bold text-white leading-snug tracking-tight break-keep line-clamp-2">
              {currentSlide.title}
            </h1>
            <p className="text-xs sm:text-[13px] text-neutral-200 leading-relaxed max-w-xl break-keep line-clamp-2 sm:line-clamp-1">
              {currentSlide.subtitle}
            </p>
            <div className="pt-1">
              <button
                type="button"
                onClick={() => onNavigateTab(currentSlide.targetTab)}
                className="group inline-flex items-center gap-1.5 px-3.5 py-1.5 sm:px-4 sm:py-2 text-xs font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-lg transition-all active:scale-[0.98] cursor-pointer"
              >
                <span>{currentSlide.ctaLabel}</span>
                <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
              </button>
            </div>
          </div>

          {/* Slide Indicators + Live Auto-Advance Progress */}
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5" role="tablist" aria-label="배너 슬라이드 선택">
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
                    className={`relative h-1.5 rounded-full overflow-hidden transition-all duration-300 cursor-pointer ${
                      isActive ? 'w-10 bg-white/30' : 'w-2.5 bg-white/35 hover:bg-white/65'
                    }`}
                  >
                    {isActive && (
                      <span
                        key={`${activeSlideIdx}-${isCarouselPaused}`}
                        className={`absolute inset-0 bg-white rounded-full ${
                          isCarouselPaused ? 'w-full' : 'animate-slide-progress'
                        }`}
                      />
                    )}
                  </button>
                );
              })}
            </div>
            <span className="text-[11px] font-semibold text-neutral-300 tabular-nums">
              {activeSlideIdx + 1} / {HERO_SLIDES.length}
            </span>
          </div>
        </div>

        {/* Right Bottom Prev/Next Navigation Controls */}
        <div className="absolute bottom-4 right-4 sm:bottom-6 sm:right-6 z-20 flex items-center gap-2">
          <button
            type="button"
            onClick={handlePrevSlide}
            aria-label="이전 슬라이드"
            className="w-9 h-9 rounded-full bg-black/40 hover:bg-black/65 text-white border border-white/20 flex items-center justify-center transition-all active:scale-95 cursor-pointer backdrop-blur-sm"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={handleNextSlide}
            aria-label="다음 슬라이드"
            className="w-9 h-9 rounded-full bg-black/40 hover:bg-black/65 text-white border border-white/20 flex items-center justify-center transition-all active:scale-95 cursor-pointer backdrop-blur-sm"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </section>

      {/* Main 2-Column Community Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left / Center Feed Sheet (8 cols) */}
        <section className="lg:col-span-8 min-w-0 surface-card overflow-hidden">
          {/* Feed Header & Filter Controls */}
          <div className="p-5 sm:p-6 pb-0 space-y-4">
            <div className="space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1">
                <h2 className="text-[18px] font-bold text-[#111827] tracking-tight">치과의사 익명 라운지</h2>
                <p className="text-xs text-[#6B7280]">
                  실명 비공개 · 직역 및 연차 표기 · 추천 1건당 +50P 적립
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
                <div className="relative sm:col-span-5">
                  <Search className="w-3.5 h-3.5 text-[#9CA3AF] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="키워드·지역 검색"
                    aria-label="커뮤니티 게시글 검색"
                    className="w-full pl-8 pr-2.5 py-2 text-xs bg-[#F9FAFB] border border-neutral-200 rounded-lg focus:bg-white focus:outline-none focus:border-[#2563EB] transition-colors"
                  />
                </div>

                <div className="sm:col-span-7 grid grid-cols-3 gap-2">
                  <label htmlFor="feed-qual" className="sr-only">자격 구분 필터</label>
                  <select
                    id="feed-qual"
                    value={qualFilter}
                    onChange={(e) => setQualFilter(e.target.value as typeof qualFilter)}
                    className="w-full min-w-0 px-2 py-2 text-xs font-medium border border-neutral-200 rounded-lg bg-[#F9FAFB] text-[#111827] focus:outline-none focus:border-[#2563EB] cursor-pointer truncate"
                  >
                    <option value="all">전문의·일반의 전체</option>
                    <option value="전문의">전문의만</option>
                    <option value="일반치과의사">일반치과의사만</option>
                  </select>

                  <label htmlFor="feed-years" className="sr-only">연차 필터</label>
                  <select
                    id="feed-years"
                    value={yearsFilter}
                    onChange={(e) => setYearsFilter(e.target.value as typeof yearsFilter)}
                    className="w-full min-w-0 px-2 py-2 text-xs font-medium border border-neutral-200 rounded-lg bg-[#F9FAFB] text-[#111827] focus:outline-none focus:border-[#2563EB] cursor-pointer truncate"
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
                    className="w-full min-w-0 px-2 py-2 text-xs font-medium border border-neutral-200 rounded-lg bg-[#F9FAFB] text-[#111827] focus:outline-none focus:border-[#2563EB] cursor-pointer truncate"
                  >
                    <option value="latest">최신순</option>
                    <option value="likes">추천 많은순</option>
                    <option value="comments">댓글 많은순</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Interactive Category Tabs */}
            <div className="flex items-center gap-5 overflow-x-auto border-b border-neutral-200">
              {CATEGORIES.map((cat) => {
                const active = selectedCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedCategory(cat)}
                    className={`relative pb-3 text-[13px] font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active ? 'text-[#2563EB]' : 'text-[#6B7280] hover:text-[#111827]'
                    }`}
                  >
                    {cat}
                    <span
                      aria-hidden="true"
                      className={`absolute inset-x-0 bottom-0 h-[2px] bg-[#2563EB] transition-transform duration-200 origin-center ${
                        active ? 'scale-x-100' : 'scale-x-0'
                      }`}
                    />
                  </button>
                );
              })}
            </div>
          </div>

          {/* Spacious, Scannable Post List */}
          {filteredPosts.length === 0 ? (
            <div className="py-16 px-6 text-center">
              <p className="text-sm font-semibold text-[#111827]">조건에 맞는 게시글이 없습니다.</p>
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory('전체');
                  setYearsFilter('all');
                  setQualFilter('all');
                  setSearchQuery('');
                }}
                className="mt-3 px-4 py-2 text-xs font-semibold text-white bg-[#111827] hover:bg-[#2563EB] rounded-lg transition-colors cursor-pointer"
              >
                전체 목록 보기
              </button>
            </div>
          ) : (
            <div className="divide-y divide-neutral-100">
              {filteredPosts.map((post) => {
                const pollTotal = post.poll
                  ? post.poll.options.reduce((s, o) => s + o.votes, 0)
                  : 0;
                const maxVotes = post.poll
                  ? Math.max(...post.poll.options.map((o) => o.votes))
                  : 0;

                return (
                  <article
                    key={post.id}
                    className="p-5 sm:px-6 hover:bg-[#F9FAFB]/80 transition-colors"
                  >
                    {/* Metadata */}
                    <div className="flex items-start justify-between gap-2 text-xs text-[#6B7280]">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 min-w-0">
                        <span className="font-semibold text-[#2563EB]">{post.category}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-semibold text-[#111827]">
                          익명 · {post.authorTrack} {post.authorYears}년차
                        </span>
                        <VerifiedDentistBadge
                          isVerified
                          qualification={post.authorQualification}
                          specialistBoard={post.authorSpecialistBoard}
                        />
                        <span aria-hidden="true">·</span>
                        <span>{post.authorRegion}</span>
                        <span aria-hidden="true">·</span>
                        <span>{post.createdAt}</span>
                      </div>

                      <button
                        type="button"
                        onClick={() => onToggleBookmark(post.id)}
                        aria-label={post.isBookmarked ? '북마크 해제' : '북마크 저장'}
                        className={`p-1 rounded-md transition-colors cursor-pointer ${
                          post.isBookmarked ? 'text-[#2563EB]' : 'text-[#9CA3AF] hover:text-[#111827]'
                        }`}
                      >
                        <Bookmark className={`w-3.5 h-3.5 ${post.isBookmarked ? 'fill-[#2563EB]' : ''}`} />
                      </button>
                    </div>

                    {/* Title + Body Excerpt */}
                    <button
                      type="button"
                      onClick={() => onSelectPost(post)}
                      className="block w-full text-left mt-2 group cursor-pointer"
                    >
                      <h3 className="text-[16px] sm:text-[17px] font-bold text-[#111827] group-hover:text-[#2563EB] transition-colors leading-snug">
                        {post.title}
                      </h3>
                      <p className="mt-1.5 text-[13.5px] text-[#4B5563] line-clamp-2 leading-[1.65]">
                        {post.content}
                      </p>
                    </button>

                    {/* Interactive Animated Poll */}
                    {post.poll && (
                      <div className="mt-3.5 p-3.5 bg-[#F9FAFB] border border-neutral-200/80 rounded-xl space-y-2">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-bold text-[#111827]">{post.poll.question}</span>
                          <span className="text-[#6B7280] tabular-nums">{pollTotal}명 참여</span>
                        </div>
                        <div className="grid grid-cols-1 gap-1.5">
                          {post.poll.options.map((opt) => {
                            const pct = pollTotal > 0 ? Math.round((opt.votes / pollTotal) * 100) : 0;
                            const isPicked = post.poll?.votedOptionId === opt.id;
                            const isLeader = Boolean(post.poll?.votedOptionId) && opt.votes === maxVotes;
                            return (
                              <button
                                key={opt.id}
                                type="button"
                                onClick={() => onVotePoll(post.id, opt.id)}
                                className={`relative w-full text-left px-3 py-2 text-xs border rounded-lg bg-white overflow-hidden cursor-pointer transition-all active:scale-[0.995] ${
                                  isPicked
                                    ? 'border-[#2563EB] ring-1 ring-[#2563EB]/20'
                                    : 'border-neutral-200 hover:border-neutral-300'
                                }`}
                              >
                                <div
                                  className={`absolute inset-y-0 left-0 transition-[width] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                                    isPicked ? 'bg-[#2563EB]/12' : isLeader ? 'bg-neutral-200/60' : 'bg-neutral-100'
                                  }`}
                                  style={{ width: `${post.poll?.votedOptionId ? pct : 0}%` }}
                                />
                                <div className="relative flex items-center justify-between gap-2">
                                  <span className={isPicked ? 'font-semibold text-[#2563EB]' : 'text-[#111827]'}>
                                    {isPicked && <Check className="inline w-3.5 h-3.5 mr-1 -mt-0.5" />}
                                    {opt.label}
                                  </span>
                                  {post.poll?.votedOptionId && (
                                    <span className="font-bold text-[#111827] tabular-nums shrink-0">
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

                    {/* Interactive Engagement Row */}
                    <div className="mt-3.5 flex items-center gap-5 text-xs text-[#6B7280] tabular-nums">
                      <button
                        type="button"
                        onClick={() => handleLikeClick(post.id)}
                        className={`inline-flex items-center gap-1.5 font-semibold cursor-pointer transition-colors ${
                          post.isLiked ? 'text-[#2563EB]' : 'hover:text-[#111827]'
                        }`}
                      >
                        <ThumbsUp
                          className={`w-3.5 h-3.5 ${poppingLikeId === post.id ? 'animate-like-pop' : ''}`}
                        />
                        <span>추천 {post.likes}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onSelectPost(post)}
                        className="inline-flex items-center gap-1.5 hover:text-[#111827] transition-colors cursor-pointer"
                      >
                        <MessageSquare className="w-3.5 h-3.5" />
                        <span>댓글 {post.comments.length}</span>
                      </button>
                      <span className="inline-flex items-center gap-1.5">
                        <Eye className="w-3.5 h-3.5" />
                        <span>조회 {post.views.toLocaleString()}</span>
                      </span>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        {/* Focused Right Rail (4 cols) */}
        <aside className="lg:col-span-4 space-y-5 lg:sticky lg:top-20">
          {/* Verified Dentist Profile & Point Card */}
          <div className="surface-card p-5 space-y-4">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <VerifiedDentistBadge
                  isVerified={profile.isVerified}
                  compact={false}
                  qualification={profile.qualification}
                  specialistBoard={profile.specialistBoard}
                />
                <p className="mt-2 text-[15px] font-bold text-[#111827] flex flex-wrap items-center gap-1.5">
                  <span>익명 · {profile.careerTrack} {profile.yearsOfExperience}년차</span>
                </p>
                <p className="text-xs text-[#6B7280] mt-0.5">
                  {profile.specialty} · {profile.region}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigateTab('mypage')}
                className="px-2.5 py-1 text-xs font-semibold text-[#4B5563] border border-neutral-200 rounded-lg hover:border-[#111827] hover:text-[#111827] transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                마이페이지
              </button>
            </div>

            <div className="pt-3.5 border-t border-neutral-100 flex items-center justify-between">
              <div>
                <span className="text-xs text-[#6B7280]">광고·리포트 지원 포인트</span>
                <p className="text-xl font-extrabold text-[#111827] tabular-nums tracking-tight">
                  {profile.points.toLocaleString()}P
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigateTab('pointshop')}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#111827] bg-[#F4F5F7] hover:bg-neutral-200/80 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
              >
                <Gift className="w-3.5 h-3.5 text-[#2563EB]" />
                광고센터
              </button>
            </div>

            <button
              type="button"
              onClick={profile.isVerified ? onOpenWritePost : onOpenVerifyModal}
              className="w-full py-2.5 text-[13px] font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-lg transition-colors active:scale-[0.98] cursor-pointer"
            >
              {profile.isVerified ? '익명 글쓰기 (+100P)' : '의사 프로필 등록하고 글쓰기'}
            </button>
          </div>

          {/* Hot Top 5 Topics */}
          <div className="surface-card p-5 space-y-3">
            <div className="flex items-center justify-between pb-2.5 border-b border-neutral-100">
              <div className="flex items-center gap-1.5">
                <Flame className="w-4 h-4 text-[#2563EB]" />
                <h3 className="text-xs font-bold text-[#111827]">실시간 인기 글</h3>
              </div>
              <span className="text-[11px] text-[#6B7280]">추천수 기준</span>
            </div>
            <ol className="space-y-2.5">
              {hotTopPosts.map((item, idx) => (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => onSelectPost(item)}
                    className="w-full flex items-start justify-between gap-2.5 text-left group cursor-pointer"
                  >
                    <div className="flex items-start gap-2.5 min-w-0">
                      <span
                        className={`text-xs font-extrabold w-4 shrink-0 tabular-nums mt-0.5 ${
                          idx < 3 ? 'text-[#2563EB]' : 'text-[#9CA3AF]'
                        }`}
                      >
                        {idx + 1}
                      </span>
                      <span className="text-[12.5px] font-medium text-[#111827] group-hover:text-[#2563EB] transition-colors line-clamp-2 leading-snug">
                        {item.title}
                      </span>
                    </div>
                    <span className="text-[11px] font-semibold text-[#6B7280] tabular-nums shrink-0 mt-0.5">
                      {item.likes}
                    </span>
                  </button>
                </li>
              ))}
            </ol>
          </div>

          {/* Compact Trending Keywords */}
          <div className="surface-card p-5 space-y-3">
            <div className="flex items-center gap-1.5 pb-2.5 border-b border-neutral-100">
              <TrendingUp className="w-4 h-4 text-[#2563EB]" />
              <h3 className="text-xs font-bold text-[#111827]">많이 찾는 키워드</h3>
            </div>
            <div className="grid grid-cols-2 gap-x-3 gap-y-2">
              {TRENDING_KEYWORDS.slice(0, 8).map((kw, index) => (
                <button
                  key={kw}
                  type="button"
                  onClick={() => setSearchQuery(kw.split(' ')[0])}
                  className="flex items-center gap-2 text-xs text-left group cursor-pointer truncate py-0.5"
                >
                  <span className="text-[11px] font-bold text-[#9CA3AF] w-3.5 shrink-0 tabular-nums">
                    {index + 1}
                  </span>
                  <span className="text-[#374151] group-hover:text-[#2563EB] truncate transition-colors">
                    {kw}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};
