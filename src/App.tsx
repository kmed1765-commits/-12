import { useEffect, useMemo, useState } from 'react';
import { Header } from './components/Header';
import { CommunityFeed } from './components/CommunityFeed';
import { OpeningRoadmap } from './components/OpeningRoadmap';
import { PostDetailModal } from './components/PostDetailModal';
import { WritePostModal } from './components/WritePostModal';
import { LicenseVerifyModal } from './components/LicenseVerifyModal';
import { OpeningPartners } from './components/OpeningPartners';
import { LocationAnalyzer } from './components/LocationAnalyzer';
import { UsedMarketplace } from './components/UsedMarketplace';
import { ManagementCalculators } from './components/ManagementCalculators';
import { PointShop } from './components/PointShop';
import {
  INITIAL_CHECKLIST,
  INITIAL_COUPONS,
  INITIAL_DENTIST_PROFILE,
  INITIAL_MARKET_ITEMS,
  INITIAL_POINT_HISTORY,
  INITIAL_POSTS,
  OPENING_PARTNERS,
} from './data/mockData';
import {
  CommunityPost,
  DentistProfile,
  GifticonItem,
  MainTab,
  MarketItem,
  OpeningChecklistItem,
  PartnerInquiry,
  PointHistoryItem,
  RedeemedCoupon,
} from './types';

const STORAGE_KEY = 'chisik_state_v2';

interface PersistedState {
  profile: DentistProfile;
  posts: CommunityPost[];
  marketItems: MarketItem[];
  inquiries: PartnerInquiry[];
  checklist: OpeningChecklistItem[];
  roadmapCompletedTaskIds: string[];
  pointHistory: PointHistoryItem[];
  coupons: RedeemedCoupon[];
  unlockedDistrictIds: string[];
  hasClaimedToday: boolean;
}

const DEFAULT_ROADMAP_TASKS = ['rm-1-1', 'rm-1-2', 'rm-1-3', 'rm-2-1'];

function loadInitialState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PersistedState>;
      return {
        profile: parsed.profile ?? INITIAL_DENTIST_PROFILE,
        posts: parsed.posts ?? INITIAL_POSTS,
        marketItems: parsed.marketItems ?? INITIAL_MARKET_ITEMS,
        inquiries: parsed.inquiries ?? [],
        checklist: parsed.checklist ?? INITIAL_CHECKLIST,
        roadmapCompletedTaskIds: parsed.roadmapCompletedTaskIds ?? DEFAULT_ROADMAP_TASKS,
        pointHistory: parsed.pointHistory ?? INITIAL_POINT_HISTORY,
        coupons: parsed.coupons ?? INITIAL_COUPONS,
        unlockedDistrictIds: parsed.unlockedDistrictIds ?? ['loc-jamsil'],
        hasClaimedToday: Boolean(parsed.hasClaimedToday),
      };
    }
  } catch {
    // ignore storage errors
  }

  return {
    profile: INITIAL_DENTIST_PROFILE,
    posts: INITIAL_POSTS,
    marketItems: INITIAL_MARKET_ITEMS,
    inquiries: [],
    checklist: INITIAL_CHECKLIST,
    roadmapCompletedTaskIds: DEFAULT_ROADMAP_TASKS,
    pointHistory: INITIAL_POINT_HISTORY,
    coupons: INITIAL_COUPONS,
    unlockedDistrictIds: ['loc-jamsil'],
    hasClaimedToday: false,
  };
}

export default function App() {
  const initial = useMemo(() => loadInitialState(), []);

  const [activeTab, setActiveTab] = useState<MainTab>('community');
  const [profile, setProfile] = useState<DentistProfile>(initial.profile);
  const [posts, setPosts] = useState<CommunityPost[]>(initial.posts);
  const [marketItems, setMarketItems] = useState<MarketItem[]>(initial.marketItems);
  const [inquiries, setInquiries] = useState<PartnerInquiry[]>(initial.inquiries);
  const [checklist] = useState<OpeningChecklistItem[]>(initial.checklist);
  const [roadmapCompletedTaskIds, setRoadmapCompletedTaskIds] = useState<string[]>(
    initial.roadmapCompletedTaskIds
  );
  const [pointHistory, setPointHistory] = useState<PointHistoryItem[]>(initial.pointHistory);
  const [coupons, setCoupons] = useState<RedeemedCoupon[]>(initial.coupons);
  const [unlockedDistrictIds, setUnlockedDistrictIds] = useState<string[]>(initial.unlockedDistrictIds);
  const [hasClaimedToday, setHasClaimedToday] = useState<boolean>(initial.hasClaimedToday);

  const [selectedPostId, setSelectedPostId] = useState<string | null>(null);
  const [isWriteOpen, setIsWriteOpen] = useState(false);
  const [isVerifyOpen, setIsVerifyOpen] = useState(false);

  useEffect(() => {
    try {
      const payload: PersistedState = {
        profile,
        posts,
        marketItems,
        inquiries,
        checklist,
        roadmapCompletedTaskIds,
        pointHistory,
        coupons,
        unlockedDistrictIds,
        hasClaimedToday,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // ignore storage quota
    }
  }, [
    profile,
    posts,
    marketItems,
    inquiries,
    checklist,
    roadmapCompletedTaskIds,
    pointHistory,
    coupons,
    unlockedDistrictIds,
    hasClaimedToday,
  ]);

  const selectedPost = useMemo(
    () => posts.find((p) => p.id === selectedPostId) ?? null,
    [posts, selectedPostId]
  );

  const addPoints = (amount: number, title: string) => {
    const today = new Date().toISOString().slice(0, 10);
    setProfile((prev) => ({ ...prev, points: Math.max(0, prev.points + amount) }));
    setPointHistory((prev) => [
      { id: `ph-${Date.now()}`, type: amount >= 0 ? 'earn' : 'spend', title, amount, createdAt: today },
      ...prev,
    ]);
  };

  const handleSaveVerification = (updated: Partial<DentistProfile>) => {
    setProfile((prev) => ({ ...prev, ...updated }));
  };

  const handleToggleLike = (postId: string) => {
    if (!profile.isVerified) {
      setIsVerifyOpen(true);
      return;
    }
    setPosts((prev) =>
      prev.map((p) => {
        if (p.id !== postId) return p;
        const nextLiked = !p.isLiked;
        return {
          ...p,
          isLiked: nextLiked,
          likes: nextLiked ? p.likes + 1 : Math.max(0, p.likes - 1),
        };
      })
    );
  };

  const handleToggleBookmark = (postId: string) => {
    setPosts((prev) =>
      prev.map((p) => (p.id === postId ? { ...p, isBookmarked: !p.isBookmarked } : p))
    );
  };

  const handleVotePoll = (postId: string, optionId: string) => {
    if (!profile.isVerified) {
      setIsVerifyOpen(true);
      return;
    }
    setPosts((prev) =>
      prev.map((p) => {
        if (p.id !== postId || !p.poll) return p;
        const prevChoice = p.poll.votedOptionId;
        if (prevChoice === optionId) return p;
        return {
          ...p,
          poll: {
            ...p.poll,
            votedOptionId: optionId,
            options: p.poll.options.map((opt) => {
              if (opt.id === optionId) return { ...opt, votes: opt.votes + 1 };
              if (opt.id === prevChoice) return { ...opt, votes: Math.max(0, opt.votes - 1) };
              return opt;
            }),
          },
        };
      })
    );
  };

  const handleAddComment = (postId: string, content: string) => {
    setPosts((prev) =>
      prev.map((p) => {
        if (p.id !== postId) return p;
        return {
          ...p,
          comments: [
            ...p.comments,
            {
              id: `c-${Date.now()}`,
              authorTrack: profile.careerTrack,
              authorYears: profile.yearsOfExperience,
              authorRegion: profile.region,
              content,
              createdAt: '방금 전',
              likes: 0,
            },
          ],
        };
      })
    );
    addPoints(30, '익명 커뮤니티 댓글 작성 적립');
  };

  const handleSubmitPost = (
    newPost: Omit<CommunityPost, 'id' | 'createdAt' | 'views' | 'likes' | 'comments'>
  ) => {
    const created: CommunityPost = {
      ...newPost,
      id: `post-${Date.now()}`,
      createdAt: '방금 전',
      views: 1,
      likes: 0,
      comments: [],
    };
    setPosts((prev) => [created, ...prev]);
    addPoints(100, `게시글 작성 적립 (${newPost.title.slice(0, 16)}...)`);
    setActiveTab('community');
  };

  const handleSubmitInquiry = (inq: Omit<PartnerInquiry, 'id' | 'createdAt' | 'status'>) => {
    const created: PartnerInquiry = {
      ...inq,
      id: `inq-${Date.now()}`,
      createdAt: new Date().toISOString().slice(0, 10),
      status: '접수완료',
    };
    setInquiries((prev) => [created, ...prev]);
  };

  const handleUnlockDistrict = (districtId: string, cost: number, districtName: string): boolean => {
    if (unlockedDistrictIds.includes(districtId)) return true;
    if (profile.points < cost) return false;
    addPoints(-cost, `입지분석 PRO 리포트 열람 (${districtName})`);
    setUnlockedDistrictIds((prev) => [...prev, districtId]);
    return true;
  };

  const handleCreateMarketListing = (
    item: Omit<MarketItem, 'id' | 'createdAt' | 'likes' | 'messages'>
  ) => {
    const created: MarketItem = {
      ...item,
      id: `mkt-${Date.now()}`,
      createdAt: '방금 전',
      likes: 0,
      messages: [],
    };
    setMarketItems((prev) => [created, ...prev]);
  };

  const handleToggleMarketBookmark = (itemId: string) => {
    setMarketItems((prev) =>
      prev.map((m) => (m.id === itemId ? { ...m, isBookmarked: !m.isBookmarked } : m))
    );
  };

  const handleSendMarketMessage = (itemId: string, text: string) => {
    const now = new Date();
    const timeStr = `${now.getHours()}:${String(now.getMinutes()).padStart(2, '0')}`;
    setMarketItems((prev) =>
      prev.map((m) => {
        if (m.id !== itemId) return m;
        return {
          ...m,
          messages: [
            ...m.messages,
            {
              id: `msg-${Date.now()}`,
              sender: 'me',
              senderLabel: `나 (${profile.careerTrack} ${profile.yearsOfExperience}년차)`,
              text,
              time: timeStr,
            },
          ],
        };
      })
    );
  };

  const handleToggleRoadmapTask = (taskId: string) => {
    setRoadmapCompletedTaskIds((prev) =>
      prev.includes(taskId) ? prev.filter((id) => id !== taskId) : [...prev, taskId]
    );
  };

  const handleRedeemGifticon = (item: GifticonItem) => {
    if (profile.points < item.pointCost) return;
    const today = new Date();
    const expires = new Date(today.getTime() + 90 * 24 * 60 * 60 * 1000);
    const code = `${Math.floor(1000 + Math.random() * 9000)}-${Math.floor(1000 + Math.random() * 9000)}-${Math.floor(1000 + Math.random() * 9000)}`;

    addPoints(-item.pointCost, `${item.brand} ${item.title} 교환`);
    setCoupons((prev) => [
      {
        id: `cp-${Date.now()}`,
        itemTitle: item.title,
        brand: item.brand,
        pointCost: item.pointCost,
        couponCode: code,
        redeemedAt: today.toISOString().slice(0, 10),
        expiresAt: expires.toISOString().slice(0, 10),
      },
      ...prev,
    ]);
  };

  const handleClaimDailyCheckIn = () => {
    if (hasClaimedToday) return;
    setHasClaimedToday(true);
    addPoints(50, '데일리 출석체크 포인트 적립');
  };

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#18181B]">
      <Header
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        isVerified={profile.isVerified}
        points={profile.points}
        onOpenWritePost={() => setIsWriteOpen(true)}
        onOpenVerifyModal={() => setIsVerifyOpen(true)}
      />

      {/* Main Viewport */}
      <main className="flex-1">
        {activeTab === 'community' && (
          <CommunityFeed
            posts={posts}
            profile={profile}
            onSelectPost={(post) => setSelectedPostId(post.id)}
            onToggleLike={handleToggleLike}
            onVotePoll={handleVotePoll}
            onOpenVerifyModal={() => setIsVerifyOpen(true)}
            onOpenWritePost={() => setIsWriteOpen(true)}
            onNavigateTab={setActiveTab}
          />
        )}

        {activeTab === 'roadmap' && (
          <OpeningRoadmap
            completedTaskIds={roadmapCompletedTaskIds}
            onToggleTask={handleToggleRoadmapTask}
            onNavigateTab={setActiveTab}
          />
        )}

        {activeTab === 'partners' && (
          <OpeningPartners
            partners={OPENING_PARTNERS}
            inquiries={inquiries}
            profile={profile}
            onSubmitInquiry={handleSubmitInquiry}
            onRequireVerify={() => setIsVerifyOpen(true)}
            onNavigateTab={setActiveTab}
          />
        )}

        {activeTab === 'location' && (
          <LocationAnalyzer
            points={profile.points}
            unlockedDistrictIds={unlockedDistrictIds}
            onUnlockDistrict={handleUnlockDistrict}
            onNavigateTab={setActiveTab}
          />
        )}

        {activeTab === 'market' && (
          <UsedMarketplace
            items={marketItems}
            profile={profile}
            onCreateListing={handleCreateMarketListing}
            onToggleBookmark={handleToggleMarketBookmark}
            onSendMessage={handleSendMarketMessage}
            onRequireVerify={() => setIsVerifyOpen(true)}
            onNavigateTab={setActiveTab}
          />
        )}

        {activeTab === 'calculators' && (
          <ManagementCalculators onNavigateTab={setActiveTab} />
        )}

        {activeTab === 'pointshop' && (
          <PointShop
            profile={profile}
            history={pointHistory}
            coupons={coupons}
            onRedeemItem={handleRedeemGifticon}
            onClaimDailyCheckIn={handleClaimDailyCheckIn}
            hasClaimedToday={hasClaimedToday}
            onNavigateTab={setActiveTab}
          />
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-neutral-200 bg-[#F8F9FA] py-8 mt-12">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs text-[#64748B]">
          <div>
            <span className="font-bold text-[#18181B]">치식창고</span>
            <span className="mx-2">·</span>
            <span>치과의사 면허인증 익명 커뮤니티 & 개원·입지·경영 플랫폼</span>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <button type="button" onClick={() => setActiveTab('community')} className="hover:text-[#18181B] cursor-pointer">
              커뮤니티
            </button>
            <button type="button" onClick={() => setActiveTab('roadmap')} className="hover:text-[#18181B] cursor-pointer">
              개원로드맵
            </button>
            <button type="button" onClick={() => setActiveTab('location')} className="hover:text-[#18181B] cursor-pointer">
              입지분석
            </button>
            <button type="button" onClick={() => setActiveTab('partners')} className="hover:text-[#18181B] cursor-pointer">
              개원파트너
            </button>
            <button type="button" onClick={() => setActiveTab('market')} className="hover:text-[#18181B] cursor-pointer">
              중고장터
            </button>
            <button type="button" onClick={() => setActiveTab('calculators')} className="hover:text-[#18181B] cursor-pointer">
              경영·세무
            </button>
            <button type="button" onClick={() => setActiveTab('pointshop')} className="hover:text-[#18181B] cursor-pointer">
              포인트샵
            </button>
            {typeof window !== 'undefined' && window.location.protocol !== 'file:' && (
              <a
                href="./chisikchango.html"
                download="치식창고.html"
                className="text-[#1D4ED8] font-semibold hover:underline"
              >
                단일 HTML 다운로드
              </a>
            )}
          </div>
        </div>
      </footer>

      {/* Global Modals */}
      <PostDetailModal
        post={selectedPost}
        profile={profile}
        onClose={() => setSelectedPostId(null)}
        onToggleLike={handleToggleLike}
        onToggleBookmark={handleToggleBookmark}
        onVotePoll={handleVotePoll}
        onAddComment={handleAddComment}
        onRequireVerify={() => setIsVerifyOpen(true)}
      />

      <WritePostModal
        isOpen={isWriteOpen}
        profile={profile}
        onClose={() => setIsWriteOpen(false)}
        onSubmitPost={handleSubmitPost}
      />

      <LicenseVerifyModal
        isOpen={isVerifyOpen}
        profile={profile}
        onClose={() => setIsVerifyOpen(false)}
        onSaveVerification={handleSaveVerification}
      />
    </div>
  );
}
