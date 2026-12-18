import React, { useEffect, useMemo, useState } from 'react';
import {
  Bookmark,
  BriefcaseMedical,
  Building2,
  CheckCircle2,
  Clock,
  Plus,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Stethoscope,
  Users,
  X,
} from 'lucide-react';
import {
  DentistProfile,
  JobApplication,
  MainTab,
  PayDoctorJob,
  PayDoctorPosition,
  PayStructureType,
  PreferredDoctorQualification,
  WorkDaysType,
} from '../types';
import { PAGE_BANNERS } from '../data/mockData';
import { BannerAd } from './BannerAd';
import { VerifiedDentistBadge } from './VerifiedDentistBadge';

interface PayDoctorRecruitingProps {
  jobs: PayDoctorJob[];
  applications: JobApplication[];
  profile: DentistProfile;
  onCreateJob: (job: Omit<PayDoctorJob, 'id' | 'createdAt' | 'isMine'>) => void;
  onToggleSaveJob: (jobId: string) => void;
  onSubmitApplication: (application: Omit<JobApplication, 'id' | 'createdAt' | 'status'>) => void;
  onRequireVerify: () => void;
  onNavigateTab: (tab: MainTab) => void;
}

const POSITIONS: Array<'전체' | PayDoctorPosition> = [
  '전체',
  '일반·통합진료',
  '임플란트·외과',
  '치아교정',
  '소아·예방',
];

const WORK_DAYS: Array<'전체' | WorkDaysType> = ['전체', '주 4일', '주 5일', '주 3일·파트'];
const PAY_STRUCTURES: Array<'전체' | PayStructureType> = [
  '전체',
  '세후 네트 고정',
  '최소보장(MG)+인센티브',
  '세전 고정+비율제',
];

const PREFERRED_QUALS: Array<'전체' | PreferredDoctorQualification> = [
  '전체',
  '전문의',
  '일반치과의사',
  '전문의·일반의 무관',
];

export const PayDoctorRecruiting: React.FC<PayDoctorRecruitingProps> = ({
  jobs,
  applications,
  profile,
  onCreateJob,
  onToggleSaveJob,
  onSubmitApplication,
  onRequireVerify,
  onNavigateTab,
}) => {
  const [posFilter, setPosFilter] = useState<'전체' | PayDoctorPosition>('전체');
  const [qualFilter, setQualFilter] = useState<'전체' | PreferredDoctorQualification>('전체');
  const [workDaysFilter, setWorkDaysFilter] = useState<'전체' | WorkDaysType>('전체');
  const [payFilter, setPayFilter] = useState<'전체' | PayStructureType>('전체');
  const [noNightOnly, setNoNightOnly] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const [selectedJobId, setSelectedJobId] = useState<string | null>(null);
  const [availableFrom, setAvailableFrom] = useState('즉시 출근 가능 (협의 가능)');
  const [proceduresSummary, setProceduresSummary] = useState('');
  const [desiredPayNote, setDesiredPayNote] = useState('');
  const [applyError, setApplyError] = useState('');

  const [createOpen, setCreateOpen] = useState(false);
  const [newClinicAlias, setNewClinicAlias] = useState('');
  const [newRegion, setNewRegion] = useState(profile.region || '서울 강남구');
  const [newStationNote, setNewStationNote] = useState('');
  const [newClinicScale, setNewClinicScale] = useState('전용 50평 · 체어 5대 · 위생사 4명');
  const [newPosition, setNewPosition] = useState<PayDoctorPosition>('일반·통합진료');
  const [newPreferredQual, setNewPreferredQual] = useState<PreferredDoctorQualification>('전문의·일반의 무관');
  const [newWorkDays, setNewWorkDays] = useState<WorkDaysType>('주 4일');
  const [newSaturdayRule, setNewSaturdayRule] = useState('토요일 격주 근무 (오후 2시 종료)');
  const [newNightClinic, setNewNightClinic] = useState(false);
  const [newPayStructure, setNewPayStructure] = useState<PayStructureType>('세후 네트 고정');
  const [newPayDisplay, setNewPayDisplay] = useState('');
  const [newIncentiveNote, setNewIncentiveNote] = useState('');
  const [newLabFee, setNewLabFee] = useState<PayDoctorJob['labFeeDeduction']>('공제 없음 (병원 전액 부담)');
  const [newPatientLoad, setNewPatientLoad] = useState('일 평균 13~16명 (30분 예약제)');
  const [newHygienist, setNewHygienist] = useState('1인 1위생사 전담 어시스트');
  const [newAutonomy, setNewAutonomy] = useState('과잉진료·매출 압박 없는 소신 진료');
  const [newEquipText, setNewEquipText] = useState('Medit i700, 저선량 CBCT, 오스템 K5');
  const [newDescription, setNewDescription] = useState('');
  const [createError, setCreateError] = useState('');

  useEffect(() => {
    if (!selectedJobId && !createOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelectedJobId(null);
        setCreateOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedJobId, createOpen]);

  const appliedJobIds = useMemo(
    () => new Set(applications.map((a) => a.jobId)),
    [applications]
  );

  const filteredJobs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return jobs.filter((job) => {
      if (posFilter !== '전체' && job.position !== posFilter) return false;
      if (qualFilter !== '전체') {
        const jobQual = job.preferredQualification ?? '전문의·일반의 무관';
        if (jobQual !== qualFilter && jobQual !== '전문의·일반의 무관') return false;
        if (qualFilter === '전문의·일반의 무관' && jobQual !== '전문의·일반의 무관') return false;
      }
      if (workDaysFilter !== '전체' && job.workDays !== workDaysFilter) return false;
      if (payFilter !== '전체' && job.payStructure !== payFilter) return false;
      if (noNightOnly && job.nightClinic) return false;
      if (q) {
        const hay = `${job.clinicAlias} ${job.region} ${job.stationNote} ${job.payDisplay} ${job.equipmentList.join(' ')} ${job.description}`.toLowerCase();
        return hay.includes(q);
      }
      return true;
    });
  }, [jobs, posFilter, qualFilter, workDaysFilter, payFilter, noNightOnly, searchQuery]);

  const activeJob = useMemo(
    () => jobs.find((j) => j.id === selectedJobId) ?? null,
    [jobs, selectedJobId]
  );

  const handleOpenCreate = () => {
    if (!profile.isVerified) {
      onRequireVerify();
      return;
    }
    setCreateError('');
    setCreateOpen(true);
  };

  const handleOpenJobModal = (jobId: string) => {
    setApplyError('');
    setProceduresSummary(
      `${profile.careerTrack} ${profile.yearsOfExperience}년차 (${profile.specialty || '통합진료'}) — 기본 보존·보철 및 발치/임플란트 술식 가능`
    );
    setDesiredPayNote('');
    setSelectedJobId(jobId);
  };

  const handleApplySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeJob) return;
    if (!profile.isVerified) {
      onRequireVerify();
      return;
    }
    if (!proceduresSummary.trim()) {
      setApplyError('가능 술식 및 임상 경력 요약을 입력해 주세요.');
      return;
    }
    onSubmitApplication({
      jobId: activeJob.id,
      clinicAlias: activeJob.clinicAlias,
      region: activeJob.region,
      position: activeJob.position,
      availableFrom: availableFrom.trim() || '협의 가능',
      proceduresSummary: proceduresSummary.trim(),
      desiredPayNote: desiredPayNote.trim() || '공고 조건 기준 협의 희망',
    });
    setSelectedJobId(null);
  };

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newClinicAlias.trim() || !newPayDisplay.trim() || !newDescription.trim()) {
      setCreateError('치과 소개명, 급여 조건, 상세 진료 안내를 모두 입력해 주세요.');
      return;
    }
    const equips = newEquipText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const perks: string[] = [newWorkDays];
    if (!newNightClinic) perks.push('야간진료 없음');
    if (newLabFee.startsWith('공제 없음')) perks.push('기공료 0% 공제');
    if (newAutonomy.includes('압박')) perks.push('과잉진료 압박 없음');

    onCreateJob({
      clinicAlias: newClinicAlias.trim(),
      region: newRegion.trim() || '서울',
      stationNote: newStationNote.trim() || '역세권 도보 5분 내',
      clinicScale: newClinicScale.trim() || '5체어 규모',
      position: newPosition,
      preferredQualification: newPreferredQual,
      workDays: newWorkDays,
      saturdayRule: newSaturdayRule.trim() || '협의',
      nightClinic: newNightClinic,
      payStructure: newPayStructure,
      payDisplay: newPayDisplay.trim(),
      incentiveNote: newIncentiveNote.trim() || '매출 구간별 투명 정산',
      labFeeDeduction: newLabFee,
      dailyPatientLoad: newPatientLoad.trim(),
      dedicatedHygienist: newHygienist.trim(),
      counselingAutonomy: newAutonomy.trim(),
      equipmentList: equips.length > 0 ? equips : ['CBCT', '구강스캐너'],
      perks,
      posterTrack: profile.careerTrack,
      posterQualification: profile.qualification,
      posterSpecialistBoard: profile.specialistBoard,
      posterYears: profile.yearsOfExperience,
      description: newDescription.trim(),
    });

    setNewClinicAlias('');
    setNewPayDisplay('');
    setNewIncentiveNote('');
    setNewDescription('');
    setCreateOpen(false);
  };

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-6 space-y-6 animate-view-enter">
      {/* Header */}
      <div className="pb-4 border-b border-neutral-200 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-[#2563EB] mb-1">
            <BriefcaseMedical className="w-4 h-4" />
            <span>봉직·파트·공동개원 · 전문의·일반의 프라이빗 초빙</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-bold text-[#0F172A] tracking-tight">
            치과의사 초빙 라운지
          </h1>
          <p className="text-xs sm:text-sm text-[#64748B] mt-1">
            네트·MG 기준, 기공료 공제율, 1:1 위생사 어시스트, 일일 체어 부담까지 투명하게 비교하세요.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => onNavigateTab('calculators')}
            className="px-3.5 py-2 text-xs font-semibold text-[#334155] bg-white border border-neutral-200 hover:bg-neutral-50 rounded-lg transition-colors cursor-pointer"
          >
            병원계산기 네트 역산
          </button>
          <button
            type="button"
            onClick={handleOpenCreate}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-lg transition-colors active:scale-[0.98] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            의사 초빙 공고 등록
          </button>
        </div>
      </div>

      {/* Quiet Policy Note */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#64748B]">
        <span className="inline-flex items-center gap-1.5">
          <ShieldCheck className="w-3.5 h-3.5 text-[#2563EB] shrink-0" />
          개인 쪽지·연락처 교환 없이 치식창고 초빙 전담 매니저가 비대면으로 조건을 조율합니다.
        </span>
        <span className="font-semibold text-[#2563EB] tabular-nums">
          내 초빙 지원 {applications.length}건
        </span>
      </div>

      {/* Dental Filters */}
      <div className="surface-card p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            {POSITIONS.map((pos) => (
              <button
                key={pos}
                type="button"
                onClick={() => setPosFilter(pos)}
                className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  posFilter === pos
                    ? 'bg-[#0F172A] text-white border-[#0F172A]'
                    : 'bg-white text-[#64748B] border-neutral-200 hover:border-neutral-300 hover:text-[#0F172A]'
                }`}
              >
                {pos}
              </button>
            ))}
          </div>

          <div className="relative">
            <Search className="w-3.5 h-3.5 text-[#94A3B8] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="지역, 역세권, 스캐너, 초빙 조건 검색"
              aria-label="의사 초빙 공고 검색"
              className="pl-8 pr-3 py-1.5 text-xs border border-neutral-200 rounded-lg bg-white focus:outline-none focus:border-[#2563EB] w-60"
            />
          </div>
        </div>

        <div className="pt-3 border-t border-neutral-100 flex flex-wrap items-center gap-2.5 text-xs">
          <span className="inline-flex items-center gap-1 font-semibold text-[#475569]">
            <SlidersHorizontal className="w-3.5 h-3.5" />
            초빙·근무 조건:
          </span>

          <select
            value={qualFilter}
            onChange={(e) => setQualFilter(e.target.value as typeof qualFilter)}
            aria-label="초빙 자격 구분"
            className="px-2.5 py-1.5 border border-neutral-200 rounded-lg bg-white text-[#0F172A] font-medium"
          >
            {PREFERRED_QUALS.map((q) => (
              <option key={q} value={q}>
                {q === '전체' ? '전문의·일반의 전체' : q}
              </option>
            ))}
          </select>

          <select
            value={workDaysFilter}
            onChange={(e) => setWorkDaysFilter(e.target.value as typeof workDaysFilter)}
            aria-label="주 근무일수"
            className="px-2.5 py-1.5 border border-neutral-200 rounded-lg bg-white text-[#0F172A] font-medium"
          >
            {WORK_DAYS.map((wd) => (
              <option key={wd} value={wd}>
                {wd === '전체' ? '근무일 전체' : wd}
              </option>
            ))}
          </select>

          <select
            value={payFilter}
            onChange={(e) => setPayFilter(e.target.value as typeof payFilter)}
            aria-label="급여 지급 구조"
            className="px-2.5 py-1.5 border border-neutral-200 rounded-lg bg-white text-[#0F172A] font-medium"
          >
            {PAY_STRUCTURES.map((ps) => (
              <option key={ps} value={ps}>
                {ps === '전체' ? '급여구조 전체' : ps}
              </option>
            ))}
          </select>

          <label className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-neutral-200 rounded-lg bg-[#F8FAFC] cursor-pointer select-none">
            <input
              type="checkbox"
              checked={noNightOnly}
              onChange={(e) => setNoNightOnly(e.target.checked)}
              className="accent-[#2563EB]"
            />
            <span className="font-semibold text-[#0F172A]">야간진료 없음만</span>
          </label>
        </div>
      </div>

      {/* Job Listings */}
      {filteredJobs.length === 0 ? (
        <div className="surface-card p-12 text-center">
          <p className="text-sm font-semibold text-[#0F172A]">조건에 일치하는 치과의사 초빙 공고가 없습니다.</p>
          <button
            type="button"
            onClick={() => {
              setPosFilter('전체');
              setQualFilter('전체');
              setWorkDaysFilter('전체');
              setPayFilter('전체');
              setNoNightOnly(false);
              setSearchQuery('');
            }}
            className="mt-3 px-4 py-1.5 text-xs font-semibold text-white bg-[#0F172A] rounded-lg cursor-pointer"
          >
            필터 초기화
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {filteredJobs.map((job) => {
            const hasApplied = appliedJobIds.has(job.id);
            return (
              <article
                key={job.id}
                className="surface-card surface-card-interactive p-5 flex flex-col justify-between space-y-4"
              >
                <div className="space-y-3.5">
                  {/* Top Row */}
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] font-semibold">
                      <span className="text-[#2563EB]">{job.position}</span>
                      <span className="text-[#94A3B8]">·</span>
                      <span className="text-[#0F172A]">
                        {job.preferredQualification ?? '전문의·일반의 무관'}
                      </span>
                      <span className="text-[#94A3B8]">·</span>
                      <span className="text-[#334155]">{job.workDays}</span>
                      <span className="text-[#94A3B8]">·</span>
                      <span className={job.nightClinic ? 'text-[#B45309]' : 'text-[#15803D]'}>
                        {job.nightClinic ? '야간 포함' : '야간 없음'}
                      </span>
                      <span className="text-[#94A3B8] font-normal ml-1">{job.createdAt}</span>
                    </div>

                    <button
                      type="button"
                      onClick={() => onToggleSaveJob(job.id)}
                      aria-label={`${job.clinicAlias} 관심 저장`}
                      className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                        job.isSaved
                          ? 'text-[#2563EB] bg-[#EFF6FF]'
                          : 'text-[#94A3B8] hover:text-[#0F172A] hover:bg-neutral-100'
                      }`}
                    >
                      <Bookmark className={`w-4 h-4 ${job.isSaved ? 'fill-[#2563EB]' : ''}`} />
                    </button>
                  </div>

                  {/* Clinic Title & Location */}
                  <div>
                    <h2 className="text-base font-bold text-[#0F172A] leading-snug">
                      {job.clinicAlias}
                    </h2>
                    <div className="mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#64748B]">
                      <span className="font-medium text-[#334155]">
                        {job.region} · {job.stationNote}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{job.clinicScale}</span>
                    </div>
                  </div>

                  {/* Pay Structure Highlight */}
                  <div className="p-3.5 bg-[#F8FAFC] border border-neutral-200/80 rounded-xl space-y-1 tabular-nums">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-semibold text-[#64748B]">
                        {job.payStructure}
                      </span>
                      <span className="text-[11px] font-semibold text-[#15803D]">
                        {job.labFeeDeduction}
                      </span>
                    </div>
                    <p className="text-base font-extrabold text-[#0F172A]">{job.payDisplay}</p>
                    <p className="text-xs text-[#475569]">{job.incentiveNote}</p>
                  </div>

                  {/* Clean Scannable 3-Line Key Conditions */}
                  <div className="space-y-1.5 text-xs text-[#475569]">
                    <div className="flex items-center gap-2">
                      <Clock className="w-3.5 h-3.5 text-[#94A3B8] shrink-0" />
                      <span className="truncate">
                        <strong className="text-[#0F172A]">{job.saturdayRule}</strong> · {job.dailyPatientLoad}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Users className="w-3.5 h-3.5 text-[#94A3B8] shrink-0" />
                      <span className="truncate">
                        <strong className="text-[#0F172A]">{job.dedicatedHygienist}</strong> · {job.counselingAutonomy}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Card Footer with Verified Badge */}
                <div className="pt-3 border-t border-neutral-100 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5 text-xs text-[#64748B]">
                    <span className="font-medium text-[#0F172A]">
                      익명 · {job.posterTrack} {job.posterYears}년차
                    </span>
                    <VerifiedDentistBadge
                      isVerified
                      qualification={job.posterQualification}
                      specialistBoard={job.posterSpecialistBoard}
                    />
                  </div>

                  <button
                    type="button"
                    onClick={() => handleOpenJobModal(job.id)}
                    className={`px-4 py-2 text-xs font-semibold rounded-lg transition-colors active:scale-[0.98] cursor-pointer ${
                      hasApplied
                        ? 'bg-[#ECFDF5] text-[#15803D] border border-[#BBF7D0]'
                        : 'bg-[#0F172A] hover:bg-[#1E293B] text-white'
                    }`}
                  >
                    {hasApplied ? '초빙 지원 완료 (상세보기)' : '상세 조건 · 초빙 지원'}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* My Applications Strip */}
      {applications.length > 0 && (
        <section className="space-y-3 pt-2">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-[#0F172A] flex items-center gap-2">
              <Stethoscope className="w-4 h-4 text-[#2563EB]" />
              내 의사 초빙 지원 현황 ({applications.length})
            </h2>
            <button
              type="button"
              onClick={() => onNavigateTab('mypage')}
              className="text-xs font-semibold text-[#2563EB] hover:underline cursor-pointer"
            >
              마이페이지에서 전체 관리 →
            </button>
          </div>
          <div className="surface-card divide-y divide-neutral-200 overflow-hidden">
            {applications.map((app) => (
              <div
                key={app.id}
                className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
              >
                <div>
                  <span className="font-bold text-[#0F172A]">{app.clinicAlias}</span>
                  <span className="mx-1.5 text-[#94A3B8]">·</span>
                  <span className="text-[#2563EB] font-semibold">{app.position}</span>
                  <span className="mx-1.5 text-[#94A3B8]">·</span>
                  <span className="text-[#64748B]">출근 가능: {app.availableFrom}</span>
                  <p className="text-[#475569] mt-0.5">{app.proceduresSummary}</p>
                </div>
                <div className="flex items-center gap-3 shrink-0 tabular-nums">
                  <span className="text-[#94A3B8]">{app.createdAt}</span>
                  <span className="inline-flex items-center gap-1 font-semibold text-[#15803D]">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    {app.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      <BannerAd banner={PAGE_BANNERS.recruiting} onNavigateTab={onNavigateTab} />

      {/* Job Detail & Platform-Mediated Application Modal */}
      {activeJob && (
        <div
          onClick={() => setSelectedJobId(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 backdrop-blur-[2px] p-4 animate-backdrop-fade"
          role="dialog"
          aria-modal="true"
          aria-labelledby="job-modal-title"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl max-h-[90vh] flex flex-col bg-white border border-neutral-200 rounded-2xl overflow-hidden shadow-xl animate-modal-pop"
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-neutral-200">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="font-bold text-[#0F172A]">
                  익명 · {activeJob.posterTrack} {activeJob.posterYears}년차
                </span>
                <VerifiedDentistBadge
                  isVerified
                  qualification={activeJob.posterQualification}
                  specialistBoard={activeJob.posterSpecialistBoard}
                />
                <span className="text-[#94A3B8]">· {activeJob.region}</span>
              </div>
              <button
                type="button"
                onClick={() => setSelectedJobId(null)}
                aria-label="닫기"
                className="p-1.5 text-neutral-400 hover:text-neutral-900 rounded-lg hover:bg-neutral-100 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-5">
              <div>
                <div className="flex flex-wrap items-center gap-1.5 text-xs font-semibold mb-1.5">
                  <span className="text-[#2563EB]">{activeJob.position}</span>
                  <span className="text-[#94A3B8]">·</span>
                  <span className="text-[#0F172A]">
                    {activeJob.preferredQualification ?? '전문의·일반의 무관'}
                  </span>
                  <span className="text-[#94A3B8]">·</span>
                  <span className="text-[#0F172A]">{activeJob.workDays}</span>
                  <span className="text-[#94A3B8]">·</span>
                  <span className="text-[#64748B]">{activeJob.clinicScale}</span>
                </div>
                <h3 id="job-modal-title" className="text-lg font-bold text-[#0F172A]">
                  {activeJob.clinicAlias}
                </h3>
                <p className="text-xs text-[#64748B] mt-0.5">{activeJob.stationNote}</p>
              </div>

              <div className="p-4 bg-[#F8FAFC] border border-neutral-200/80 rounded-xl space-y-2 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-[#64748B]">{activeJob.payStructure}</span>
                  <span className="font-bold text-[#15803D]">{activeJob.labFeeDeduction}</span>
                </div>
                <p className="text-lg font-extrabold text-[#0F172A] tabular-nums">
                  {activeJob.payDisplay}
                </p>
                <p className="text-[#475569]">{activeJob.incentiveNote}</p>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                {activeJob.equipmentList.map((eq) => (
                  <span
                    key={eq}
                    className="px-2.5 py-1 text-[11px] font-medium text-[#475569] bg-neutral-100 rounded-md"
                  >
                    {eq}
                  </span>
                ))}
              </div>

              <div className="text-sm text-[#334155] leading-relaxed whitespace-pre-line">
                {activeJob.description}
              </div>

              <div className="p-3.5 bg-[#EFF6FF] border border-[#BFDBFE] rounded-xl text-xs text-[#1E3A8A] leading-relaxed">
                <strong>안심 초빙 중개 안내:</strong> 회원 간 개인 쪽지·전화번호 직접 교환은 엄격히 제한됩니다. 아래 비대면 지원서를 제출하면 치식창고 초빙 매니저가 전문의·일반의 자격 구분과 희망 조건만 병원에 우선 전달한 뒤 비대면 면접 일정을 조율해 드립니다.
              </div>

              {appliedJobIds.has(activeJob.id) ? (
                <div className="p-4 bg-[#ECFDF5] border border-[#BBF7D0] rounded-xl flex items-center gap-2 text-xs font-semibold text-[#15803D]">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>이미 안심 지원서가 접수되었습니다. 마이페이지 &gt; 지원·중개 내역에서 진행 상태를 확인할 수 있습니다.</span>
                </div>
              ) : (
                <form onSubmit={handleApplySubmit} className="space-y-3 pt-2 border-t border-neutral-200">
                  <h4 className="text-sm font-bold text-[#0F172A]">익명 안심 지원서 제출</h4>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label htmlFor="apply-avail" className="block text-xs font-semibold text-[#0F172A] mb-1">
                        출근 가능 시기
                      </label>
                      <input
                        id="apply-avail"
                        type="text"
                        value={availableFrom}
                        onChange={(e) => setAvailableFrom(e.target.value)}
                        className="w-full px-3 py-2 text-xs border border-neutral-200 rounded-lg focus:outline-none focus:border-[#2563EB]"
                      />
                    </div>
                    <div>
                      <label htmlFor="apply-paynote" className="block text-xs font-semibold text-[#0F172A] mb-1">
                        희망 조건·근무 요일 메모
                      </label>
                      <input
                        id="apply-paynote"
                        type="text"
                        value={desiredPayNote}
                        onChange={(e) => setDesiredPayNote(e.target.value)}
                        placeholder="예: 화~금 근무 선호, 학회 일정 조율 가능"
                        className="w-full px-3 py-2 text-xs border border-neutral-200 rounded-lg focus:outline-none focus:border-[#2563EB]"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="apply-proc" className="block text-xs font-semibold text-[#0F172A] mb-1">
                      가능 술식 및 주요 임상 경력 요약
                    </label>
                    <textarea
                      id="apply-proc"
                      rows={3}
                      value={proceduresSummary}
                      onChange={(e) => setProceduresSummary(e.target.value)}
                      placeholder="예: 수련의/페이닥터 경력, 임플란트 식립 케이스 수, 사랑니 발치 및 엔도 숙련도 등"
                      className="w-full px-3 py-2 text-xs border border-neutral-200 rounded-lg focus:outline-none focus:border-[#2563EB]"
                    />
                  </div>

                  {applyError && <p className="text-xs text-[#DC2626]">{applyError}</p>}

                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setSelectedJobId(null)}
                      className="px-4 py-2 text-xs font-semibold text-[#475569] border border-neutral-200 rounded-lg cursor-pointer"
                    >
                      닫기
                    </button>
                    <button
                      type="submit"
                      className="px-4 py-2 text-xs font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-lg transition-colors cursor-pointer"
                    >
                      안심 매니저에게 지원서 접수
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Create PayDoctor Recruiting Listing Modal */}
      {createOpen && (
        <div
          onClick={() => setCreateOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 backdrop-blur-[2px] p-4 animate-backdrop-fade"
          role="dialog"
          aria-modal="true"
          aria-labelledby="create-job-title"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl max-h-[90vh] flex flex-col bg-white border border-neutral-200 rounded-2xl overflow-hidden shadow-xl animate-modal-pop"
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-neutral-200">
              <div>
                <h3 id="create-job-title" className="text-base font-bold text-[#0F172A]">
                  치과의사 초빙 공고 등록
                </h3>
                <p className="text-xs text-[#64748B] mt-0.5">
                  실명 치과명 대신 상권·규모 기반 익명 별칭으로 안전하게 공고가 게시됩니다.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setCreateOpen(false)}
                aria-label="닫기"
                className="p-1.5 text-neutral-400 hover:text-neutral-900 rounded-lg hover:bg-neutral-100 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateSubmit} className="p-6 overflow-y-auto space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="job-alias" className="block text-xs font-semibold text-[#0F172A] mb-1">
                    치과 익명 타이틀
                  </label>
                  <input
                    id="job-alias"
                    type="text"
                    value={newClinicAlias}
                    onChange={(e) => setNewClinicAlias(e.target.value)}
                    placeholder="예: 송파 문정 법조타운 5체어 통합치과"
                    className="w-full px-3 py-2 text-xs border border-neutral-200 rounded-lg"
                  />
                </div>
                <div>
                  <label htmlFor="job-region" className="block text-xs font-semibold text-[#0F172A] mb-1">
                    지역 (구/시)
                  </label>
                  <input
                    id="job-region"
                    type="text"
                    value={newRegion}
                    onChange={(e) => setNewRegion(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-neutral-200 rounded-lg"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                <div>
                  <label htmlFor="job-pos" className="block text-xs font-semibold text-[#0F172A] mb-1">
                    초빙 분야
                  </label>
                  <select
                    id="job-pos"
                    value={newPosition}
                    onChange={(e) => setNewPosition(e.target.value as PayDoctorPosition)}
                    className="w-full px-3 py-2 text-xs border border-neutral-200 rounded-lg bg-white"
                  >
                    <option value="일반·통합진료">일반·통합진료</option>
                    <option value="임플란트·외과">임플란트·외과</option>
                    <option value="치아교정">치아교정</option>
                    <option value="소아·예방">소아·예방</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="job-qual" className="block text-xs font-semibold text-[#0F172A] mb-1">
                    초빙 자격
                  </label>
                  <select
                    id="job-qual"
                    value={newPreferredQual}
                    onChange={(e) => setNewPreferredQual(e.target.value as PreferredDoctorQualification)}
                    className="w-full px-3 py-2 text-xs border border-neutral-200 rounded-lg bg-white"
                  >
                    <option value="전문의·일반의 무관">전문의·일반의 무관</option>
                    <option value="전문의">전문의 우대/필수</option>
                    <option value="일반치과의사">일반치과의사</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="job-days" className="block text-xs font-semibold text-[#0F172A] mb-1">
                    근무 일수
                  </label>
                  <select
                    id="job-days"
                    value={newWorkDays}
                    onChange={(e) => setNewWorkDays(e.target.value as WorkDaysType)}
                    className="w-full px-3 py-2 text-xs border border-neutral-200 rounded-lg bg-white"
                  >
                    <option value="주 4일">주 4일</option>
                    <option value="주 5일">주 5일</option>
                    <option value="주 3일·파트">주 3일·파트</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="job-paytype" className="block text-xs font-semibold text-[#0F172A] mb-1">
                    급여 지급 방식
                  </label>
                  <select
                    id="job-paytype"
                    value={newPayStructure}
                    onChange={(e) => setNewPayStructure(e.target.value as PayStructureType)}
                    className="w-full px-3 py-2 text-xs border border-neutral-200 rounded-lg bg-white"
                  >
                    <option value="세후 네트 고정">세후 네트 고정</option>
                    <option value="최소보장(MG)+인센티브">최소보장(MG)+인센티브</option>
                    <option value="세전 고정+비율제">세전 고정+비율제</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="job-pay" className="block text-xs font-semibold text-[#0F172A] mb-1">
                    급여 조건 요약
                  </label>
                  <input
                    id="job-pay"
                    type="text"
                    value={newPayDisplay}
                    onChange={(e) => setNewPayDisplay(e.target.value)}
                    placeholder="예: 세후 네트 월 900만원 고정"
                    className="w-full px-3 py-2 text-xs border border-neutral-200 rounded-lg"
                  />
                </div>
                <div>
                  <label htmlFor="job-lab" className="block text-xs font-semibold text-[#0F172A] mb-1">
                    기공료 공제 기준
                  </label>
                  <select
                    id="job-lab"
                    value={newLabFee}
                    onChange={(e) => setNewLabFee(e.target.value as PayDoctorJob['labFeeDeduction'])}
                    className="w-full px-3 py-2 text-xs border border-neutral-200 rounded-lg bg-white"
                  >
                    <option value="공제 없음 (병원 전액 부담)">공제 없음 (병원 전액 부담)</option>
                    <option value="기공료 50% 공제">기공료 50% 공제</option>
                    <option value="비급여 재료·기공료 30% 공제">비급여 재료·기공료 30% 공제</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="job-station" className="block text-xs font-semibold text-[#0F172A] mb-1">
                    인근 지하철역·접근성
                  </label>
                  <input
                    id="job-station"
                    type="text"
                    value={newStationNote}
                    onChange={(e) => setNewStationNote(e.target.value)}
                    placeholder="예: 8호선 문정역 도보 3분"
                    className="w-full px-3 py-2 text-xs border border-neutral-200 rounded-lg"
                  />
                </div>
                <div>
                  <label htmlFor="job-scale" className="block text-xs font-semibold text-[#0F172A] mb-1">
                    병원 규모·스태프 구성
                  </label>
                  <input
                    id="job-scale"
                    type="text"
                    value={newClinicScale}
                    onChange={(e) => setNewClinicScale(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-neutral-200 rounded-lg"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="job-sat" className="block text-xs font-semibold text-[#0F172A] mb-1">
                    토요일·일일 환자 수
                  </label>
                  <input
                    id="job-sat"
                    type="text"
                    value={newSaturdayRule}
                    onChange={(e) => setNewSaturdayRule(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-neutral-200 rounded-lg"
                  />
                </div>
                <div>
                  <label htmlFor="job-load" className="block text-xs font-semibold text-[#0F172A] mb-1">
                    일 평균 진료 환자 수
                  </label>
                  <input
                    id="job-load"
                    type="text"
                    value={newPatientLoad}
                    onChange={(e) => setNewPatientLoad(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-neutral-200 rounded-lg"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="job-hyg" className="block text-xs font-semibold text-[#0F172A] mb-1">
                    전담 위생사 어시스트
                  </label>
                  <input
                    id="job-hyg"
                    type="text"
                    value={newHygienist}
                    onChange={(e) => setNewHygienist(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-neutral-200 rounded-lg"
                  />
                </div>
                <div>
                  <label htmlFor="job-auto" className="block text-xs font-semibold text-[#0F172A] mb-1">
                    상담·진료 자율성
                  </label>
                  <input
                    id="job-auto"
                    type="text"
                    value={newAutonomy}
                    onChange={(e) => setNewAutonomy(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-neutral-200 rounded-lg"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-center">
                <div>
                  <label htmlFor="job-eq" className="block text-xs font-semibold text-[#0F172A] mb-1">
                    보유 주요 장비 (쉼표로 구분)
                  </label>
                  <input
                    id="job-eq"
                    type="text"
                    value={newEquipText}
                    onChange={(e) => setNewEquipText(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-neutral-200 rounded-lg"
                  />
                </div>
                <label className="inline-flex items-center gap-2 pt-4 text-xs font-semibold text-[#0F172A] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={newNightClinic}
                    onChange={(e) => setNewNightClinic(e.target.checked)}
                    className="accent-[#2563EB]"
                  />
                  주 1회 이상 야간진료 포함
                </label>
              </div>

              <div>
                <label htmlFor="job-desc" className="block text-xs font-semibold text-[#0F172A] mb-1">
                  원내 분위기 및 상세 진료 안내
                </label>
                <textarea
                  id="job-desc"
                  rows={3}
                  value={newDescription}
                  onChange={(e) => setNewDescription(e.target.value)}
                  placeholder="대표원장 진료 분야, 협진 스타일, 원하시는 술식 범위를 상세히 적어주세요."
                  className="w-full px-3 py-2 text-xs border border-neutral-200 rounded-lg"
                />
              </div>

              {createError && <p className="text-xs text-[#DC2626]">{createError}</p>}

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setCreateOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-[#475569] border border-neutral-200 rounded-lg cursor-pointer"
                >
                  취소
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-lg transition-colors cursor-pointer"
                >
                  의사 초빙 공고 게시
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
