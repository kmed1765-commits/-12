import React, { useMemo, useState } from 'react';
import {
  Bookmark,
  BriefcaseMedical,
  Building2,
  CheckCircle2,
  Compass,
  FileText,
  Megaphone,
  PenSquare,
  ShieldAlert,
  UserCheck,
  Wrench,
} from 'lucide-react';
import {
  AdCampaignOrder,
  BillingAdvisoryOrder,
  CommunityPost,
  DentistProfile,
  JobApplication,
  MainTab,
  MarketEscrowRequest,
  MarketItem,
  PartnerInquiry,
  PayDoctorJob,
  PointHistoryItem,
} from '../types';
import { CLINIC_OPS_ROUTINES, PAGE_BANNERS, ROADMAP_STAGES } from '../data/mockData';
import { BannerAd } from './BannerAd';
import { VerifiedDentistBadge } from './VerifiedDentistBadge';

interface MyPageProps {
  profile: DentistProfile;
  posts: CommunityPost[];
  jobs: PayDoctorJob[];
  marketItems: MarketItem[];
  applications: JobApplication[];
  escrowRequests: MarketEscrowRequest[];
  inquiries: PartnerInquiry[];
  adOrders: AdCampaignOrder[];
  billingOrders: BillingAdvisoryOrder[];
  opsCompletedCount: number;
  pointHistory: PointHistoryItem[];
  roadmapCompletedTaskIds: string[];
  onSelectPost: (post: CommunityPost) => void;
  onOpenVerifyModal: () => void;
  onOpenWritePost: () => void;
  onNavigateTab: (tab: MainTab) => void;
}

type MyPageSubTab = 'posts' | 'saved' | 'requests' | 'ads' | 'roadmap';

export const MyPage: React.FC<MyPageProps> = ({
  profile,
  posts,
  jobs,
  marketItems,
  applications,
  escrowRequests,
  inquiries,
  adOrders,
  billingOrders,
  opsCompletedCount,
  pointHistory,
  roadmapCompletedTaskIds,
  onSelectPost,
  onOpenVerifyModal,
  onOpenWritePost,
  onNavigateTab,
}) => {
  const [subTab, setSubTab] = useState<MyPageSubTab>('posts');

  const myPosts = useMemo(
    () =>
      posts.filter(
        (p) =>
          p.isMine ||
          (p.authorTrack === profile.careerTrack && p.authorYears === profile.yearsOfExperience)
      ),
    [posts, profile.careerTrack, profile.yearsOfExperience]
  );

  const savedPosts = useMemo(() => posts.filter((p) => p.isBookmarked), [posts]);
  const savedJobs = useMemo(() => jobs.filter((j) => j.isSaved), [jobs]);
  const savedMarketItems = useMemo(() => marketItems.filter((m) => m.isBookmarked), [marketItems]);

  const totalRoadmapTasks = useMemo(
    () => ROADMAP_STAGES.reduce((acc, st) => acc + st.tasks.length, 0),
    []
  );
  const completedRoadmapCount = useMemo(
    () =>
      ROADMAP_STAGES.reduce(
        (acc, st) =>
          acc + st.tasks.filter((t) => roadmapCompletedTaskIds.includes(t.id)).length,
        0
      ),
    [roadmapCompletedTaskIds]
  );
  const roadmapPct = totalRoadmapTasks
    ? Math.round((completedRoadmapCount / totalRoadmapTasks) * 100)
    : 0;

  const totalSavedCount = savedPosts.length + savedJobs.length + savedMarketItems.length;
  const totalMediatedCount =
    applications.length + escrowRequests.length + inquiries.length + billingOrders.length;

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-6 space-y-6 animate-view-enter">
      {/* Credential & Profile Header */}
      <section className="surface-card p-6 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-lg sm:text-xl font-bold text-[#0F172A]">
                익명 · {profile.careerTrack} {profile.yearsOfExperience}년차
              </span>
              <VerifiedDentistBadge
                isVerified={profile.isVerified}
                compact={false}
                qualification={profile.qualification}
                specialistBoard={profile.specialistBoard}
              />
            </div>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#64748B] tabular-nums">
              <span>진료 분야: <strong className="text-[#0F172A]">{profile.specialty || '미입력'}</strong></span>
              <span aria-hidden="true">·</span>
              <span>활동 지역: <strong className="text-[#0F172A]">{profile.region}</strong></span>
              <span aria-hidden="true">·</span>
              <span>
                면허번호:{' '}
                <strong className="text-[#0F172A]">
                  {profile.licenseNumber ? `제${profile.licenseNumber}호 (암호화 보관)` : '미등록'}
                </strong>
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="px-4 py-2 bg-[#F8FAFC] border border-neutral-200 rounded-xl text-right tabular-nums">
              <span className="text-[11px] text-[#64748B] block">보유 광고·리포트 포인트</span>
              <span className="text-base font-extrabold text-[#2563EB]">
                {profile.points.toLocaleString()} P
              </span>
            </div>
            <button
              type="button"
              onClick={onOpenVerifyModal}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 text-xs font-semibold text-[#0F172A] bg-white border border-neutral-200 hover:bg-neutral-50 rounded-xl transition-colors cursor-pointer"
            >
              <UserCheck className="w-4 h-4 text-[#2563EB]" />
              면허·프로필 수정
            </button>
            <button
              type="button"
              onClick={onOpenWritePost}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 text-xs font-semibold text-white bg-[#0F172A] hover:bg-[#1E293B] rounded-xl transition-colors cursor-pointer"
            >
              <PenSquare className="w-4 h-4" />
              새 글 작성
            </button>
          </div>
        </div>

        {/* Strict Anti-DM Policy Box */}
        <div className="px-4 py-3 bg-[#F8FAFC] border border-neutral-200/80 rounded-xl flex items-start sm:items-center gap-2.5 text-xs text-[#334155]">
          <ShieldAlert className="w-4 h-4 text-[#2563EB] shrink-0 mt-0.5 sm:mt-0" />
          <span>
            <strong>회원 간 개인 쪽지·연락 완전 차단 모드:</strong> 치식창고는 원장님 간 개인 쪽지 및 연락처 교환 기능을 제공하지 않으며, 모든 채용 지원·중고장비 검수·개원 파트너 상담은 플랫폼 공식 중개 창구로만 안전하게 처리됩니다.
          </span>
        </div>
      </section>

      {/* 4-Column Activity KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <button
          type="button"
          onClick={() => setSubTab('posts')}
          className={`surface-card p-4 text-left transition-all cursor-pointer ${
            subTab === 'posts' ? 'ring-2 ring-[#2563EB]' : 'hover:border-neutral-300'
          }`}
        >
          <span className="text-xs text-[#64748B] block">내 작성 게시글</span>
          <span className="text-2xl font-extrabold text-[#0F172A] mt-1 block tabular-nums">
            {myPosts.length}건
          </span>
          <span className="text-[11px] text-[#2563EB] mt-1 block">누적 추천 {profile.receivedLikes}회</span>
        </button>

        <button
          type="button"
          onClick={() => setSubTab('saved')}
          className={`surface-card p-4 text-left transition-all cursor-pointer ${
            subTab === 'saved' ? 'ring-2 ring-[#2563EB]' : 'hover:border-neutral-300'
          }`}
        >
          <span className="text-xs text-[#64748B] block">스크랩 · 관심목록</span>
          <span className="text-2xl font-extrabold text-[#0F172A] mt-1 block tabular-nums">
            {totalSavedCount}건
          </span>
          <span className="text-[11px] text-[#64748B] mt-1 block">
            글 {savedPosts.length} · 초빙 {savedJobs.length} · 장비 {savedMarketItems.length}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setSubTab('requests')}
          className={`surface-card p-4 text-left transition-all cursor-pointer ${
            subTab === 'requests' ? 'ring-2 ring-[#2563EB]' : 'hover:border-neutral-300'
          }`}
        >
          <span className="text-xs text-[#64748B] block">지원 · 중개 · 어드바이저리</span>
          <span className="text-2xl font-extrabold text-[#0F172A] mt-1 block tabular-nums">
            {totalMediatedCount}건
          </span>
          <span className="text-[11px] text-[#64748B] mt-1 block">
            심사 {billingOrders.length} · 초빙/견적 {applications.length + escrowRequests.length + inquiries.length}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setSubTab('roadmap')}
          className={`surface-card p-4 text-left transition-all cursor-pointer ${
            subTab === 'roadmap' ? 'ring-2 ring-[#2563EB]' : 'hover:border-neutral-300'
          }`}
        >
          <span className="text-xs text-[#64748B] block">개원 · 운영 체크율</span>
          <span className="text-2xl font-extrabold text-[#2563EB] mt-1 block tabular-nums">
            {roadmapPct}%
          </span>
          <span className="text-[11px] text-[#64748B] mt-1 block tabular-nums">
            개원 {completedRoadmapCount}/{totalRoadmapTasks} · 운영 {opsCompletedCount}/{CLINIC_OPS_ROUTINES.length}
          </span>
        </button>
      </div>

      {/* Sub-tab Navigation */}
      <div className="flex items-center gap-1 border-b border-neutral-200 overflow-x-auto">
        {(
          [
            { id: 'posts', label: `내 작성글 (${myPosts.length})` },
            { id: 'saved', label: `스크랩·관심 (${totalSavedCount})` },
            { id: 'requests', label: `지원·중개 내역 (${totalMediatedCount})` },
            { id: 'ads', label: `광고 대행·포인트 (${adOrders.length})` },
            { id: 'roadmap', label: `개원 로드맵 (${roadmapPct}%)` },
          ] as Array<{ id: MyPageSubTab; label: string }>
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setSubTab(tab.id)}
            className={`px-4 py-2.5 text-xs sm:text-sm font-semibold border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              subTab === tab.id
                ? 'border-[#2563EB] text-[#2563EB]'
                : 'border-transparent text-[#64748B] hover:text-[#0F172A]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Sub-tab Content */}
      {subTab === 'posts' && (
        <section className="surface-card divide-y divide-neutral-200 overflow-hidden">
          {myPosts.length === 0 ? (
            <div className="p-10 text-center space-y-3">
              <FileText className="w-7 h-7 text-[#94A3B8] mx-auto" />
              <p className="text-sm font-semibold text-[#0F172A]">아직 작성한 익명 게시글이 없습니다.</p>
              <button
                type="button"
                onClick={onOpenWritePost}
                className="px-4 py-2 text-xs font-semibold text-white bg-[#2563EB] rounded-lg cursor-pointer"
              >
                첫 게시글 작성하기 (+100P)
              </button>
            </div>
          ) : (
            myPosts.map((post) => (
              <div
                key={post.id}
                className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-[#F8FAFC] transition-colors"
              >
                <button
                  type="button"
                  onClick={() => onSelectPost(post)}
                  className="text-left flex-1 cursor-pointer"
                >
                  <div className="flex items-center gap-2 text-xs text-[#64748B] mb-1">
                    <span className="font-semibold text-[#2563EB]">{post.category}</span>
                    <span>·</span>
                    <span>{post.createdAt}</span>
                  </div>
                  <h3 className="text-sm font-bold text-[#0F172A] hover:text-[#2563EB] transition-colors">
                    {post.title}
                  </h3>
                </button>
                <div className="flex items-center gap-4 text-xs text-[#64748B] tabular-nums shrink-0">
                  <span>조회 {post.views.toLocaleString()}</span>
                  <span>추천 {post.likes}</span>
                  <span>댓글 {post.comments.length}</span>
                </div>
              </div>
            ))
          )}
        </section>
      )}

      {subTab === 'saved' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {/* Saved Community Posts */}
          <section className="surface-card p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-[#0F172A] flex items-center gap-1.5">
                <Bookmark className="w-4 h-4 text-[#2563EB]" />
                스크랩한 글 ({savedPosts.length})
              </h3>
              <button
                type="button"
                onClick={() => onNavigateTab('community')}
                className="text-xs font-semibold text-[#2563EB] hover:underline cursor-pointer"
              >
                커뮤니티 →
              </button>
            </div>
            {savedPosts.length === 0 ? (
              <p className="text-xs text-[#94A3B8] py-4">스크랩한 커뮤니티 게시글이 없습니다.</p>
            ) : (
              <div className="divide-y divide-neutral-100">
                {savedPosts.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => onSelectPost(p)}
                    className="py-2.5 text-left w-full block hover:text-[#2563EB] cursor-pointer"
                  >
                    <span className="text-[11px] font-semibold text-[#2563EB]">{p.category}</span>
                    <p className="text-xs font-semibold text-[#0F172A] line-clamp-2 mt-0.5">{p.title}</p>
                  </button>
                ))}
              </div>
            )}
          </section>

          {/* Saved Recruiting Jobs */}
          <section className="surface-card p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-[#0F172A] flex items-center gap-1.5">
                <BriefcaseMedical className="w-4 h-4 text-[#2563EB]" />
                관심 초빙 공고 ({savedJobs.length})
              </h3>
              <button
                type="button"
                onClick={() => onNavigateTab('recruiting')}
                className="text-xs font-semibold text-[#2563EB] hover:underline cursor-pointer"
              >
                의사 초빙 →
              </button>
            </div>
            {savedJobs.length === 0 ? (
              <p className="text-xs text-[#94A3B8] py-4">저장한 의사 초빙 공고가 없습니다.</p>
            ) : (
              <div className="divide-y divide-neutral-100">
                {savedJobs.map((j) => (
                  <div key={j.id} className="py-2.5">
                    <span className="text-[11px] font-semibold text-[#2563EB]">
                      {j.position} · {j.workDays}
                    </span>
                    <p className="text-xs font-bold text-[#0F172A] mt-0.5">{j.clinicAlias}</p>
                    <p className="text-[11px] text-[#64748B] tabular-nums">{j.payDisplay}</p>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Saved Market Equipment */}
          <section className="surface-card p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-[#0F172A] flex items-center gap-1.5">
                <Wrench className="w-4 h-4 text-[#2563EB]" />
                찜한 중고 장비 ({savedMarketItems.length})
              </h3>
              <button
                type="button"
                onClick={() => onNavigateTab('market')}
                className="text-xs font-semibold text-[#2563EB] hover:underline cursor-pointer"
              >
                중고장터 →
              </button>
            </div>
            {savedMarketItems.length === 0 ? (
              <p className="text-xs text-[#94A3B8] py-4">찜한 중고 치과 장비가 없습니다.</p>
            ) : (
              <div className="divide-y divide-neutral-100">
                {savedMarketItems.map((m) => (
                  <div key={m.id} className="py-2.5">
                    <span className="text-[11px] font-semibold text-[#64748B]">{m.category}</span>
                    <p className="text-xs font-bold text-[#0F172A] line-clamp-2 mt-0.5">{m.title}</p>
                    <p className="text-xs font-bold text-[#2563EB] tabular-nums mt-0.5">
                      {m.priceManwon.toLocaleString()}만원
                    </p>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      )}

      {subTab === 'requests' && (
        <div className="space-y-5">
          {/* Job Applications */}
          <section className="surface-card p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-[#0F172A] flex items-center gap-2">
                <BriefcaseMedical className="w-4 h-4 text-[#2563EB]" />
                의사 초빙 지원 내역 ({applications.length})
              </h3>
              <button
                type="button"
                onClick={() => onNavigateTab('recruiting')}
                className="text-xs font-semibold text-[#2563EB] hover:underline cursor-pointer"
              >
                초빙 라운지 →
              </button>
            </div>
            {applications.length === 0 ? (
              <p className="text-xs text-[#94A3B8] py-2">접수한 의사 초빙 지원서가 없습니다.</p>
            ) : (
              <div className="divide-y divide-neutral-100">
                {applications.map((app) => (
                  <div key={app.id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                    <div>
                      <span className="font-bold text-[#0F172A]">{app.clinicAlias}</span>
                      <span className="mx-1.5 text-[#94A3B8]">·</span>
                      <span className="text-[#2563EB] font-semibold">{app.position}</span>
                      <p className="text-[#475569] mt-0.5">{app.proceduresSummary}</p>
                    </div>
                    <span className="inline-flex items-center gap-1 font-semibold text-[#15803D] shrink-0">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      {app.status} ({app.createdAt})
                    </span>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Market Escrow Requests */}
          <section className="surface-card p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-[#0F172A] flex items-center gap-2">
                <Wrench className="w-4 h-4 text-[#2563EB]" />
                중고장비 안심검수·에스크로 신청 ({escrowRequests.length})
              </h3>
              <button
                type="button"
                onClick={() => onNavigateTab('market')}
                className="text-xs font-semibold text-[#2563EB] hover:underline cursor-pointer"
              >
                중고장터 보기 →
              </button>
            </div>
            {escrowRequests.length === 0 ? (
              <p className="text-xs text-[#94A3B8] py-2">신청한 중고장비 검수·에스크로 건이 없습니다.</p>
            ) : (
              <div className="divide-y divide-neutral-100">
                {escrowRequests.map((req) => (
                  <div key={req.id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                    <div>
                      <span className="font-bold text-[#0F172A]">{req.itemTitle}</span>
                      <span className="mx-1.5 text-[#94A3B8]">·</span>
                      <span className="font-bold text-[#2563EB] tabular-nums">
                        {req.priceManwon.toLocaleString()}만원
                      </span>
                      <p className="text-[#475569] mt-0.5">
                        {req.inspectionType} ({req.preferredRegion}) — {req.note}
                      </p>
                    </div>
                    <span className="inline-flex items-center gap-1 font-semibold text-[#15803D] shrink-0">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      {req.status}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Partner Inquiries */}
          <section className="surface-card p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-[#0F172A] flex items-center gap-2">
                <Building2 className="w-4 h-4 text-[#2563EB]" />
                개원 파트너 견적·상담 신청 ({inquiries.length})
              </h3>
              <button
                type="button"
                onClick={() => onNavigateTab('partners')}
                className="text-xs font-semibold text-[#2563EB] hover:underline cursor-pointer"
              >
                개원파트너 보기 →
              </button>
            </div>
            {inquiries.length === 0 ? (
              <p className="text-xs text-[#94A3B8] py-2">신청한 개원 파트너 견적이 없습니다.</p>
            ) : (
              <div className="divide-y divide-neutral-100">
                {inquiries.map((inq) => (
                  <div key={inq.id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                    <div>
                      <span className="font-bold text-[#0F172A]">{inq.partnerName}</span>
                      <span className="mx-1.5 text-[#94A3B8]">·</span>
                      <span className="text-[#64748B]">
                        {inq.targetRegion} · {inq.targetPyeong}평 · {inq.budgetRange}
                      </span>
                      <p className="text-[#475569] mt-0.5">{inq.note}</p>
                    </div>
                    <span className="inline-flex items-center gap-1 font-semibold text-[#15803D] shrink-0">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      {inq.status}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Insurance & Billing Advisory Orders */}
          <section className="surface-card p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-[#0F172A] flex items-center gap-2">
                <FileText className="w-4 h-4 text-[#2563EB]" />
                보험·심사 어드바이저리 현황 ({billingOrders.length})
              </h3>
              <button
                type="button"
                onClick={() => onNavigateTab('billing')}
                className="text-xs font-semibold text-[#2563EB] hover:underline cursor-pointer"
              >
                어드바이저리 보기 →
              </button>
            </div>
            {billingOrders.length === 0 ? (
              <p className="text-xs text-[#94A3B8] py-2">신청한 보험·심사 어드바이저리 내역이 없습니다.</p>
            ) : (
              <div className="divide-y divide-neutral-100">
                {billingOrders.map((ord) => (
                  <div key={ord.id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                    <div>
                      <span className="font-bold text-[#0F172A]">{ord.planTier}</span>
                      <span className="mx-1.5 text-[#94A3B8]">·</span>
                      <span className="text-[#64748B]">
                        {ord.clinicName} · {ord.chairCount}체어 · {ord.emrSoftware} · 월 {ord.monthlyFeeManwon}만원
                      </span>
                      <p className="text-[#475569] mt-0.5">{ord.focusNote}</p>
                    </div>
                    <span className="inline-flex items-center gap-1 font-semibold text-[#2563EB] shrink-0">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      {ord.status}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      )}

      {subTab === 'ads' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <section className="surface-card p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-[#0F172A] flex items-center gap-2">
                <Megaphone className="w-4 h-4 text-[#2563EB]" />
                광고 대행 신청 현황 ({adOrders.length})
              </h3>
              <button
                type="button"
                onClick={() => onNavigateTab('pointshop')}
                className="text-xs font-semibold text-[#2563EB] hover:underline cursor-pointer"
              >
                광고센터 이동 →
              </button>
            </div>
            {adOrders.length === 0 ? (
              <p className="text-xs text-[#94A3B8] py-4">진행 중인 광고 대행 신청이 없습니다.</p>
            ) : (
              <div className="divide-y divide-neutral-100">
                {adOrders.map((ord) => (
                  <div key={ord.id} className="py-3 space-y-1 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-[#0F172A]">{ord.packageTitle}</span>
                      <span className="font-semibold text-[#2563EB]">{ord.status}</span>
                    </div>
                    <p className="text-[#64748B]">
                      {ord.clinicName} · {ord.region} · {ord.mainSubject}
                    </p>
                    <p className="font-bold text-[#0F172A] tabular-nums">
                      최종 대행료 {ord.finalFeeManwon.toLocaleString()}만원
                      {ord.pointDiscountManwon > 0 && ` (포인트 -${ord.pointDiscountManwon}만원 적용)`}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="surface-card p-5 space-y-3">
            <h3 className="text-sm font-bold text-[#0F172A]">포인트 적립·차감 내역</h3>
            <div className="divide-y divide-neutral-100">
              {pointHistory.slice(0, 8).map((h) => (
                <div key={h.id} className="py-2.5 flex items-center justify-between text-xs tabular-nums">
                  <div>
                    <p className="font-medium text-[#0F172A]">{h.title}</p>
                    <span className="text-[#94A3B8]">{h.createdAt}</span>
                  </div>
                  <span className={`font-bold ${h.amount > 0 ? 'text-[#15803D]' : 'text-[#0F172A]'}`}>
                    {h.amount > 0 ? `+${h.amount.toLocaleString()} P` : `${h.amount.toLocaleString()} P`}
                  </span>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {subTab === 'roadmap' && (
        <section className="surface-card p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-[#0F172A] flex items-center gap-2">
              <Compass className="w-4 h-4 text-[#2563EB]" />
              내 개원 로드맵 단계별 진행 현황
            </h3>
            <button
              type="button"
              onClick={() => onNavigateTab('roadmap')}
              className="px-3.5 py-1.5 text-xs font-semibold text-white bg-[#2563EB] rounded-lg cursor-pointer"
            >
              개원 워크벤치 열기
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {ROADMAP_STAGES.map((st) => {
              const done = st.tasks.filter((t) => roadmapCompletedTaskIds.includes(t.id)).length;
              const pct = Math.round((done / st.tasks.length) * 100);
              return (
                <div key={st.id} className="p-3.5 bg-[#F8FAFC] border border-neutral-200/80 rounded-xl space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-[#0F172A]">
                      {st.dDay} · {st.shortLabel}
                    </span>
                    <span className="font-bold text-[#2563EB] tabular-nums">
                      {done}/{st.tasks.length} ({pct}%)
                    </span>
                  </div>
                  <div className="h-2 bg-neutral-200 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#2563EB] rounded-full transition-all"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      <BannerAd banner={PAGE_BANNERS.mypage} onNavigateTab={onNavigateTab} />
    </div>
  );
};
