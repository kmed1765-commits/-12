import { useEffect, useMemo, useRef, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { Header } from './components/Header';
import { CommunityFeed } from './components/CommunityFeed';
import { PayDoctorRecruiting } from './components/PayDoctorRecruiting';
import { OpeningRoadmap } from './components/OpeningRoadmap';
import { PostDetailModal } from './components/PostDetailModal';
import { WritePostModal } from './components/WritePostModal';
import { LicenseVerifyModal } from './components/LicenseVerifyModal';
import { OpeningPartners } from './components/OpeningPartners';
import { LocationAnalyzer } from './components/LocationAnalyzer';
import { UsedMarketplace } from './components/UsedMarketplace';
import { ManagementCalculators } from './components/ManagementCalculators';
import { PointShop } from './components/PointShop';
import { MyPage } from './components/MyPage';
import { ClinicOperations } from './components/ClinicOperations';
import { InsuranceAdvisory } from './components/InsuranceAdvisory';
import {
  INITIAL_AD_ORDERS,
  INITIAL_BILLING_ORDERS,
  INITIAL_CHECKLIST,
  INITIAL_DENTIST_PROFILE,
  INITIAL_MARKET_ITEMS,
  INITIAL_PAY_DOCTOR_JOBS,
  INITIAL_POINT_HISTORY,
  INITIAL_POSTS,
  OPENING_PARTNERS,
} from './data/mockData';
import {
  AdCampaignOrder,
  BillingAdvisoryOrder,
  CommunityPost,
  DentistProfile,
  JobApplication,
  MainTab,
  MarketEscrowRequest,
  MarketItem,
  OpeningChecklistItem,
  PartnerInquiry,
  PayDoctorJob,
  PointHistoryItem,
} from './types';

const STORAGE_KEY = 'chisik_state_v3';

interface PersistedState {
  profile: DentistProfile;
  posts: CommunityPost[];
  payDoctorJobs: PayDoctorJob[];
  jobApplications: JobApplication[];
  marketItems: MarketItem[];
  escrowRequests: MarketEscrowRequest[];
  inquiries: PartnerInquiry[];
  checklist: OpeningChecklistItem[];
  roadmapCompletedTaskIds: string[];
  completedOpsTaskIds: string[];
  billingOrders: BillingAdvisoryOrder[];
  pointHistory: PointHistoryItem[];
  adOrders: AdCampaignOrder[];
  unlockedDistrictIds: string[];
  hasClaimedToday: boolean;
}

const DEFAULT_ROADMAP_TASKS = ['rm-1-1', 'rm-1-2', 'rm-1-3', 'rm-2-1'];
const DEFAULT_OPS_TASKS = ['ops-m1', 'ops-m2'];

function loadInitialState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PersistedState>;
      const mergedProfile: DentistProfile = {
        ...INITIAL_DENTIST_PROFILE,
        ...(parsed.profile ?? {}),
        qualification: parsed.profile?.qualification ?? INITIAL_DENTIST_PROFILE.qualification,
        specialistBoard:
          (parsed.profile?.qualification ?? INITIAL_DENTIST_PROFILE.qualification) === '전문의'
            ? parsed.profile?.specialistBoard ?? INITIAL_DENTIST_PROFILE.specialistBoard
            : undefined,
      };
      return {
        profile: mergedProfile,
        posts: parsed.posts ?? INITIAL_POSTS,
        payDoctorJobs: parsed.payDoctorJobs ?? INITIAL_PAY_DOCTOR_JOBS,
        jobApplications: parsed.jobApplications ?? [],
        marketItems: parsed.marketItems ?? INITIAL_MARKET_ITEMS,
        escrowRequests: parsed.escrowRequests ?? [],
        inquiries: parsed.inquiries ?? [],
        checklist: parsed.checklist ?? INITIAL_CHECKLIST,
        roadmapCompletedTaskIds: parsed.roadmapCompletedTaskIds ?? DEFAULT_ROADMAP_TASKS,
        completedOpsTaskIds: parsed.completedOpsTaskIds ?? DEFAULT_OPS_TASKS,
        billingOrders: parsed.billingOrders ?? INITIAL_BILLING_ORDERS,
        pointHistory: parsed.pointHistory ?? INITIAL_POINT_HISTORY,
        adOrders: parsed.adOrders ?? INITIAL_AD_ORDERS,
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
    payDoctorJobs: INITIAL_PAY_DOCTOR_JOBS,
    jobApplications: [],
    marketItems: INITIAL_MARKET_ITEMS,
    escrowRequests: [],
    inquiries: [],
    checklist: INITIAL_CHECKLIST,
    roadmapCompletedTaskIds: DEFAULT_ROADMAP_TASKS,
    completedOpsTaskIds: DEFAULT_OPS_TASKS,
    billingOrders: INITIAL_BILLING_ORDERS,
    pointHistory: INITIAL_POINT_HISTORY,
    adOrders: INITIAL_AD_ORDERS,
    unlockedDistrictIds: ['loc-jamsil'],
    hasClaimedToday: false,
  };
}

export default function App() {
  const initial = useMemo(() => loadInitialState(), []);

  const [activeTab, setActiveTab] = useState<MainTab>('community');
  const [profile, setProfile] = useState<DentistProfile>(initial.profile);
  const [posts, setPosts] = useState<CommunityPost[]>(initial.posts);
  const [payDoctorJobs, setPayDoctorJobs] = useState<PayDoctorJob[]>(initial.payDoctorJobs);
  const [jobApplications, setJobApplications] = useState<JobApplication[]>(initial.jobApplications);
  const [marketItems, setMarketItems] = useState<MarketItem[]>(initial.marketItems);
  const [escrowRequests, setEscrowRequests] = useState<MarketEscrowRequest[]>(
    initial.escrowRequests
  );
  const [inquiries, setInquiries] = useState<PartnerInquiry[]>(initial.inquiries);
  const [checklist] = useState<OpeningChecklistItem[]>(initial.checklist);
  const [roadmapCompletedTaskIds, setRoadmapCompletedTaskIds] = useState<string[]>(
    initial.roadmapCompletedTaskIds
  );
  const [completedOpsTaskIds, setCompletedOpsTaskIds] = useState<string[]>(
    initial.completedOpsTaskIds
  );
  const [billingOrders, setBillingOrders] = useState<BillingAdvisoryOrder[]>(
    initial.billingOrders
  );
  const [pointHistory, setPointHistory] = useState<PointHistoryItem[]>(initial.pointHistory);
  const [adOrders, setAdOrders] = useState<AdCampaignOrder[]>(initial.adOrders);
  const [unlockedDistrictIds, setUnlockedDistrictIds] = useState<string[]>(
    initial.unlockedDistrictIds
  );
  const [hasClaimedToday, setHasClaimedToday] = useState<boolean>(initial.hasClaimedToday);

  const [selectedPostId, setSelectedPostId] = useState<string | null>(null);
  const [isWriteOpen, setIsWriteOpen] = useState(false);
  const [isVerifyOpen, setIsVerifyOpen] = useState(false);

  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const showToast = (message: string) => {
    setToastMsg(message);
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMsg(null);
      toastTimerRef.current = null;
    }, 2600);
  };

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  useEffect(() => {
    try {
      const payload: PersistedState = {
        profile,
        posts,
        payDoctorJobs,
        jobApplications,
        marketItems,
        escrowRequests,
        inquiries,
        checklist,
        roadmapCompletedTaskIds,
        completedOpsTaskIds,
        billingOrders,
        pointHistory,
        adOrders,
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
    payDoctorJobs,
    jobApplications,
    marketItems,
    escrowRequests,
    inquiries,
    checklist,
    roadmapCompletedTaskIds,
    completedOpsTaskIds,
    billingOrders,
    pointHistory,
    adOrders,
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
    showToast('치과의사 프로필 구분 정보가 저장되었습니다.');
  };

  const handleToggleLike = (postId: string) => {
    if (!profile.isVerified) {
      setIsVerifyOpen(true);
      return;
    }
    const target = posts.find((p) => p.id === postId);
    const nextLiked = target ? !target.isLiked : true;
    setPosts((prev) =>
      prev.map((p) => {
        if (p.id !== postId) return p;
        return {
          ...p,
          isLiked: nextLiked,
          likes: nextLiked ? p.likes + 1 : Math.max(0, p.likes - 1),
        };
      })
    );
    showToast(nextLiked ? '게시글을 추천했습니다.' : '추천을 취소했습니다.');
  };

  const handleToggleBookmark = (postId: string) => {
    const target = posts.find((p) => p.id === postId);
    const nextBookmarked = target ? !target.isBookmarked : true;
    setPosts((prev) =>
      prev.map((p) => (p.id === postId ? { ...p, isBookmarked: nextBookmarked } : p))
    );
    showToast(nextBookmarked ? '스크랩 보관함에 저장했습니다.' : '스크랩을 해제했습니다.');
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
    showToast('투표가 반영되었습니다.');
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
              authorQualification: profile.qualification,
              authorSpecialistBoard: profile.specialistBoard,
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
    showToast('댓글이 등록되었습니다. (+30P)');
  };

  const handleSubmitPost = (
    newPost: Omit<CommunityPost, 'id' | 'createdAt' | 'views' | 'likes' | 'comments'>
  ) => {
    const created: CommunityPost = {
      ...newPost,
      id: `post-${Date.now()}`,
      isMine: true,
      createdAt: '방금 전',
      views: 1,
      likes: 0,
      comments: [],
    };
    setPosts((prev) => [created, ...prev]);
    addPoints(100, `게시글 작성 적립 (${newPost.title.slice(0, 16)}...)`);
    setActiveTab('community');
    showToast('게시글이 등록되었습니다. (+100P)');
  };

  const handleCreatePayDoctorJob = (
    job: Omit<PayDoctorJob, 'id' | 'createdAt' | 'isMine'>
  ) => {
    const created: PayDoctorJob = {
      ...job,
      id: `job-${Date.now()}`,
      createdAt: '방금 전',
      isMine: true,
    };
    setPayDoctorJobs((prev) => [created, ...prev]);
    showToast('치과의사 초빙 공고가 등록되었습니다.');
  };

  const handleToggleSaveJob = (jobId: string) => {
    const target = payDoctorJobs.find((j) => j.id === jobId);
    const nextSaved = target ? !target.isSaved : true;
    setPayDoctorJobs((prev) =>
      prev.map((j) => (j.id === jobId ? { ...j, isSaved: nextSaved } : j))
    );
    showToast(nextSaved ? '관심 초빙 공고에 저장했습니다.' : '관심 공고를 해제했습니다.');
  };

  const handleSubmitJobApplication = (
    application: Omit<JobApplication, 'id' | 'createdAt' | 'status'>
  ) => {
    const created: JobApplication = {
      ...application,
      id: `app-${Date.now()}`,
      createdAt: new Date().toISOString().slice(0, 10),
      status: '안심 서류 전달완료',
    };
    setJobApplications((prev) => [created, ...prev]);
    showToast('초빙 전담 매니저에게 지원서가 전달되었습니다.');
  };

  const handleSubmitInquiry = (inq: Omit<PartnerInquiry, 'id' | 'createdAt' | 'status'>) => {
    const created: PartnerInquiry = {
      ...inq,
      id: `inq-${Date.now()}`,
      createdAt: new Date().toISOString().slice(0, 10),
      status: '접수완료',
    };
    setInquiries((prev) => [created, ...prev]);
    showToast(`${inq.partnerName} 견적·상담 신청이 접수되었습니다.`);
  };

  const handleUnlockDistrict = (districtId: string, cost: number, districtName: string): boolean => {
    if (unlockedDistrictIds.includes(districtId)) return true;
    if (profile.points < cost) return false;
    addPoints(-cost, `입지분석 PRO 리포트 열람 (${districtName})`);
    setUnlockedDistrictIds((prev) => [...prev, districtId]);
    showToast(`${districtName} 상세 리포트가 영구 열람되었습니다.`);
    return true;
  };

  const handleCreateMarketListing = (item: Omit<MarketItem, 'id' | 'createdAt' | 'likes'>) => {
    const created: MarketItem = {
      ...item,
      id: `mkt-${Date.now()}`,
      createdAt: '방금 전',
      likes: 0,
    };
    setMarketItems((prev) => [created, ...prev]);
    showToast('안심 검수 중고 장비 매물이 등록되었습니다.');
  };

  const handleToggleMarketBookmark = (itemId: string) => {
    const target = marketItems.find((m) => m.id === itemId);
    const nextSaved = target ? !target.isBookmarked : true;
    setMarketItems((prev) =>
      prev.map((m) => (m.id === itemId ? { ...m, isBookmarked: nextSaved } : m))
    );
    showToast(nextSaved ? '관심 매물에 찜했습니다.' : '찜을 해제했습니다.');
  };

  const handleSubmitEscrowRequest = (
    req: Omit<MarketEscrowRequest, 'id' | 'createdAt' | 'status'>
  ) => {
    const created: MarketEscrowRequest = {
      ...req,
      id: `esc-${Date.now()}`,
      createdAt: new Date().toISOString().slice(0, 10),
      status: '검수 매니저 배정중',
    };
    setEscrowRequests((prev) => [created, ...prev]);
    showToast('공식 안심검수·에스크로 신청이 접수되었습니다.');
  };

  const handleToggleRoadmapTask = (taskId: string) => {
    setRoadmapCompletedTaskIds((prev) =>
      prev.includes(taskId) ? prev.filter((id) => id !== taskId) : [...prev, taskId]
    );
  };

  const handleToggleOpsTask = (taskId: string) => {
    setCompletedOpsTaskIds((prev) =>
      prev.includes(taskId) ? prev.filter((id) => id !== taskId) : [...prev, taskId]
    );
  };

  const handleSubmitBillingOrder = (
    order: Omit<BillingAdvisoryOrder, 'id' | 'createdAt' | 'status'>
  ) => {
    const created: BillingAdvisoryOrder = {
      ...order,
      id: `advord-${Date.now()}`,
      createdAt: new Date().toISOString().slice(0, 10),
      status: '전담 심사역 배정',
    };
    setBillingOrders((prev) => [created, ...prev]);
    showToast(`${order.clinicName} 보험·심사 어드바이저리 접수가 완료되었습니다.`);
  };

  const handleSubmitAdOrder = (
    order: Omit<AdCampaignOrder, 'id' | 'createdAt' | 'status'>
  ) => {
    if (order.usedPoints > 0 && profile.points >= order.usedPoints) {
      addPoints(-order.usedPoints, `광고센터 대행료 차감 (${order.packageTitle.slice(0, 16)}...)`);
    }
    const created: AdCampaignOrder = {
      ...order,
      id: `adord-${Date.now()}`,
      createdAt: new Date().toISOString().slice(0, 10),
      status: '전담 AE 배정',
    };
    setAdOrders((prev) => [created, ...prev]);
    showToast(`${order.clinicName} 광고 대행 신청이 접수되었습니다.`);
  };

  const handleClaimDailyCheckIn = () => {
    if (hasClaimedToday) return;
    setHasClaimedToday(true);
    addPoints(50, '데일리 출석체크 포인트 적립');
    showToast('오늘 출석체크 완료! +50P가 적립되었습니다.');
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F5F7] text-[#0F172A]">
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
        {(activeTab === 'roadmap' || activeTab === 'location' || activeTab === 'partners') && (
          <div className="bg-white border-b border-neutral-200/80">
            <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 overflow-x-auto">
                {[
                  { id: 'roadmap' as MainTab, label: '1. 개원 로드맵' },
                  { id: 'location' as MainTab, label: '2. 상권·입지분석' },
                  { id: 'partners' as MainTab, label: '3. 개원 파트너 견적' },
                ].map((sub) => {
                  const isActive = activeTab === sub.id;
                  return (
                    <button
                      key={sub.id}
                      type="button"
                      onClick={() => setActiveTab(sub.id)}
                      className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        isActive
                          ? 'bg-[#0F172A] text-white'
                          : 'text-[#4B5563] hover:bg-neutral-100 hover:text-[#0F172A]'
                      }`}
                    >
                      {sub.label}
                    </button>
                  );
                })}
              </div>
              <span className="text-xs text-[#64748B] hidden md:inline">
                개원 준비 순서에 맞춰 단계별로 확인하세요
              </span>
            </div>
          </div>
        )}
        {activeTab === 'community' && (
          <CommunityFeed
            posts={posts}
            profile={profile}
            onSelectPost={(post) => setSelectedPostId(post.id)}
            onToggleLike={handleToggleLike}
            onToggleBookmark={handleToggleBookmark}
            onVotePoll={handleVotePoll}
            onOpenVerifyModal={() => setIsVerifyOpen(true)}
            onOpenWritePost={() => setIsWriteOpen(true)}
            onNavigateTab={setActiveTab}
          />
        )}

        {activeTab === 'recruiting' && (
          <PayDoctorRecruiting
            jobs={payDoctorJobs}
            applications={jobApplications}
            profile={profile}
            onCreateJob={handleCreatePayDoctorJob}
            onToggleSaveJob={handleToggleSaveJob}
            onSubmitApplication={handleSubmitJobApplication}
            onRequireVerify={() => setIsVerifyOpen(true)}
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

        {activeTab === 'operations' && (
          <ClinicOperations
            completedOpsTaskIds={completedOpsTaskIds}
            onToggleOpsTask={handleToggleOpsTask}
            onNavigateTab={setActiveTab}
          />
        )}

        {activeTab === 'billing' && (
          <InsuranceAdvisory
            profile={profile}
            orders={billingOrders}
            onSubmitOrder={handleSubmitBillingOrder}
            onRequireVerify={() => setIsVerifyOpen(true)}
            onNavigateTab={setActiveTab}
          />
        )}

        {activeTab === 'market' && (
          <UsedMarketplace
            items={marketItems}
            escrowRequests={escrowRequests}
            profile={profile}
            onCreateListing={handleCreateMarketListing}
            onToggleBookmark={handleToggleMarketBookmark}
            onSubmitEscrowRequest={handleSubmitEscrowRequest}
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
            campaignOrders={adOrders}
            onSubmitAdOrder={handleSubmitAdOrder}
            onClaimDailyCheckIn={handleClaimDailyCheckIn}
            hasClaimedToday={hasClaimedToday}
            onRequireVerify={() => setIsVerifyOpen(true)}
            onNavigateTab={setActiveTab}
          />
        )}

        {activeTab === 'mypage' && (
          <MyPage
            profile={profile}
            posts={posts}
            jobs={payDoctorJobs}
            marketItems={marketItems}
            applications={jobApplications}
            escrowRequests={escrowRequests}
            inquiries={inquiries}
            adOrders={adOrders}
            billingOrders={billingOrders}
            opsCompletedCount={completedOpsTaskIds.length}
            pointHistory={pointHistory}
            roadmapCompletedTaskIds={roadmapCompletedTaskIds}
            onSelectPost={(post) => setSelectedPostId(post.id)}
            onOpenVerifyModal={() => setIsVerifyOpen(true)}
            onOpenWritePost={() => setIsWriteOpen(true)}
            onNavigateTab={setActiveTab}
          />
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-neutral-200 bg-white py-8 mt-12">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs text-[#64748B]">
          <div>
            <span className="brand-wordmark text-[13px] text-[#0B0F17]">치식창고</span>
            <span className="mx-2">·</span>
            <span>전문의·일반치과의사 커뮤니티 & 개원·병원운영·보험·심사 어드바이저리</span>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <button type="button" onClick={() => setActiveTab('community')} className="hover:text-[#0F172A] transition-colors cursor-pointer">
              커뮤니티
            </button>
            <button type="button" onClick={() => setActiveTab('recruiting')} className="hover:text-[#0F172A] transition-colors cursor-pointer">
              의사 초빙
            </button>
            <button type="button" onClick={() => setActiveTab('roadmap')} className="hover:text-[#0F172A] transition-colors cursor-pointer">
              개원준비
            </button>
            <button type="button" onClick={() => setActiveTab('operations')} className="hover:text-[#0F172A] transition-colors cursor-pointer">
              병원운영
            </button>
            <button type="button" onClick={() => setActiveTab('billing')} className="hover:text-[#0F172A] transition-colors cursor-pointer">
              보험·심사
            </button>
            <button type="button" onClick={() => setActiveTab('market')} className="hover:text-[#0F172A] transition-colors cursor-pointer">
              중고장터
            </button>
            <button type="button" onClick={() => setActiveTab('calculators')} className="hover:text-[#0F172A] transition-colors cursor-pointer">
              병원계산기
            </button>
            <button type="button" onClick={() => setActiveTab('pointshop')} className="hover:text-[#0F172A] transition-colors cursor-pointer">
              광고센터
            </button>
            <button type="button" onClick={() => setActiveTab('mypage')} className="hover:text-[#0F172A] transition-colors cursor-pointer">
              마이페이지
            </button>
            {typeof window !== 'undefined' && window.location.protocol !== 'file:' && (
              <a
                href="./chisikchango.html"
                download="치식창고.html"
                className="text-[#2563EB] font-semibold hover:underline"
              >
                단일 HTML 다운로드
              </a>
            )}
          </div>
        </div>
      </footer>

      {/* Interactive Floating Toast */}
      {toastMsg && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-6 left-1/2 z-50 flex items-center gap-2 px-4 py-2.5 bg-[#0F172A] text-white text-xs font-semibold rounded-xl shadow-lg animate-toast-pop pointer-events-none"
        >
          <CheckCircle2 className="w-4 h-4 text-[#60A5FA] shrink-0" />
          <span>{toastMsg}</span>
        </div>
      )}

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
