import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  Building2,
  Calendar,
  Check,
  CheckCircle2,
  CheckSquare,
  ChevronLeft,
  ChevronRight,
  Clock,
  FileText,
  GanttChart,
  Layers,
  Square,
  Wallet,
} from 'lucide-react';
import { MainTab } from '../types';
import { PAGE_BANNERS, ROADMAP_STAGES } from '../data/mockData';
import { BannerAd } from './BannerAd';

interface OpeningRoadmapProps {
  completedTaskIds: string[];
  onToggleTask: (taskId: string) => void;
  onNavigateTab: (tab: MainTab) => void;
}

const WORKSTREAMS: Array<{
  name: '자금·입지' | '설계·시공' | '장비·재료' | '인력·OJT' | '인허가·세무';
  spanStartIdx: number;
  spanEndIdx: number;
  color: string;
  desc: string;
}> = [
  {
    name: '자금·입지',
    spanStartIdx: 0,
    spanEndIdx: 2,
    color: '#2563EB',
    desc: '닥터론 한도 · 상권 임장 · 임대차 특약',
  },
  {
    name: '설계·시공',
    spanStartIdx: 2,
    spanEndIdx: 4,
    color: '#0F172A',
    desc: '용도·전기 실사 · 납차폐 · 치과 인테리어',
  },
  {
    name: '장비·재료',
    spanStartIdx: 4,
    spanEndIdx: 5,
    color: '#0284C7',
    desc: '체어·CT·스캐너 반입 · 기공소·재료상 계약',
  },
  {
    name: '인력·OJT',
    spanStartIdx: 5,
    spanEndIdx: 7,
    color: '#0F766E',
    desc: '위생사·실장 채용 · 세전 계약 · 모의진료',
  },
  {
    name: '인허가·세무',
    spanStartIdx: 3,
    spanEndIdx: 7,
    color: '#4F46E5',
    desc: '방사선 방어검사 · 보건소 · 심평원·세무서',
  },
];

function computeTargetDateLabel(targetOpenDateStr: string, offsetDays: number): string {
  const base = new Date(`${targetOpenDateStr}T00:00:00`);
  if (Number.isNaN(base.getTime())) return '';
  const dt = new Date(base.getTime() + offsetDays * 86400000);
  const y = dt.getFullYear();
  const m = String(dt.getMonth() + 1).padStart(2, '0');
  const d = String(dt.getDate()).padStart(2, '0');
  return `${y}.${m}.${d}`;
}

export const OpeningRoadmap: React.FC<OpeningRoadmapProps> = ({
  completedTaskIds,
  onToggleTask,
  onNavigateTab,
}) => {
  const [activeStageIdx, setActiveStageIdx] = useState<number>(0);
  const [viewMode, setViewMode] = useState<'board' | 'timeline'>('board');
  const [targetOpenDate, setTargetOpenDate] = useState<string>('2027-06-01');
  const [checkedDocs, setCheckedDocs] = useState<Record<string, boolean>>({});

  const [chairBasis, setChairBasis] = useState<number>(5);
  const [selectedRoleGuide, setSelectedRoleGuide] = useState<'위생사' | '상담실장' | '간호조무사'>('위생사');

  const activeStage = ROADMAP_STAGES[activeStageIdx] ?? ROADMAP_STAGES[0];
  const activeStageDate = computeTargetDateLabel(targetOpenDate, activeStage.dDayOffset);

  const allTaskIds = useMemo(
    () => ROADMAP_STAGES.flatMap((s) => s.tasks.map((t) => t.id)),
    []
  );

  const completedTotalCount = useMemo(
    () => allTaskIds.filter((id) => completedTaskIds.includes(id)).length,
    [allTaskIds, completedTaskIds]
  );

  const overallPct = Math.round((completedTotalCount / Math.max(1, allTaskIds.length)) * 100);

  const totalCapExManwon = useMemo(
    () => ROADMAP_STAGES.reduce((acc, s) => acc + s.budgetCapExManwon, 0),
    []
  );

  const daysUntilOpen = useMemo(() => {
    const target = new Date(`${targetOpenDate}T00:00:00`).getTime();
    if (Number.isNaN(target)) return null;
    const now = Date.now();
    return Math.ceil((target - now) / 86400000);
  }, [targetOpenDate]);

  const toggleDoc = (docKey: string) => {
    setCheckedDocs((prev) => ({ ...prev, [docKey]: !prev[docKey] }));
  };

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-6 space-y-6 animate-view-enter">
      {/* Top Command Header */}
      <div className="pb-5 border-b border-neutral-200 flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-[#2563EB] mb-1">
            <span>D-180 → D-Day 치과 개원 실행 워크벤치</span>
            <span aria-hidden="true">·</span>
            <span className="text-[#475569]">8단계 공정 · 5대 트랙 병렬 관리</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-bold text-[#0F172A] tracking-tight">
            치과 개원 마스터 로드맵
          </h1>
          <p className="text-xs sm:text-sm text-[#64748B] mt-1">
            자금·입지부터 인허가·장비·인력 채용까지 목표 개원일 역산 일정에 맞춰 실무 과업을 점검하세요.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="surface-card px-3.5 py-2 flex items-center gap-2.5 text-xs">
            <Calendar className="w-3.5 h-3.5 text-[#2563EB] shrink-0" />
            <label htmlFor="target-open-date" className="text-[#64748B] whitespace-nowrap">
              목표 개원일
            </label>
            <input
              id="target-open-date"
              type="date"
              value={targetOpenDate}
              onChange={(e) => setTargetOpenDate(e.target.value)}
              className="font-bold text-[#0F172A] bg-transparent focus:outline-none tabular-nums cursor-pointer"
            />
          </div>

          <div className="p-1 bg-white border border-neutral-200 rounded-xl flex items-center gap-1">
            <button
              type="button"
              onClick={() => setViewMode('board')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                viewMode === 'board'
                  ? 'bg-[#0F172A] text-white'
                  : 'text-[#64748B] hover:text-[#0F172A]'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              단계별 체크리스트
            </button>
            <button
              type="button"
              onClick={() => setViewMode('timeline')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                viewMode === 'timeline'
                  ? 'bg-[#0F172A] text-white'
                  : 'text-[#64748B] hover:text-[#0F172A]'
              }`}
            >
              <GanttChart className="w-3.5 h-3.5" />
              전체 일정·예산·인력
            </button>
          </div>
        </div>
      </div>

      {/* Calm Single-Row Progress Summary Bar */}
      <div className="surface-card px-5 py-3.5 flex flex-wrap items-center justify-between gap-4 text-xs tabular-nums">
        <div className="flex items-center gap-3 min-w-[200px] flex-1">
          <span className="font-semibold text-[#64748B] whitespace-nowrap">개원 준비율</span>
          <div className="flex-1 max-w-[220px] h-2 bg-neutral-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-[#2563EB] rounded-full transition-[width] duration-500 ease-out"
              style={{ width: `${overallPct}%` }}
            />
          </div>
          <strong className="text-sm font-extrabold text-[#2563EB] whitespace-nowrap">
            {overallPct}% ({completedTotalCount}/{allTaskIds.length})
          </strong>
        </div>

        <div className="flex flex-wrap items-center gap-5 text-[#475569]">
          <span>
            목표 오픈{' '}
            <strong className="text-[#0F172A] font-bold">
              {daysUntilOpen === null
                ? '미정'
                : daysUntilOpen >= 0
                ? `D-${daysUntilOpen}`
                : `D+${Math.abs(daysUntilOpen)}`}
            </strong>
          </span>
          <span>
            표준 예상 자금{' '}
            <strong className="text-[#0F172A] font-bold">
              {(totalCapExManwon / 10000).toFixed(2)}억
            </strong>{' '}
            <span className="text-[#94A3B8]">(5체어 기준)</span>
          </span>
        </div>
      </div>

      {/* Horizontal Architectural 8-Stage Stepper */}
      <section aria-label="개원 8단계 진행 보드" className="surface-card overflow-hidden">
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 divide-y sm:divide-y-0 sm:divide-x divide-neutral-200/80">
          {ROADMAP_STAGES.map((stage, idx) => {
            const isActive = idx === activeStageIdx;
            const doneCount = stage.tasks.filter((t) => completedTaskIds.includes(t.id)).length;
            const isDone = doneCount === stage.tasks.length;
            const stageDate = computeTargetDateLabel(targetOpenDate, stage.dDayOffset);
            const pct = Math.round((doneCount / stage.tasks.length) * 100);

            return (
              <button
                key={stage.id}
                type="button"
                onClick={() => setActiveStageIdx(idx)}
                className={`relative px-3.5 py-3.5 text-left transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-[#0F172A] text-white'
                    : isDone
                    ? 'bg-[#F8FAFC] hover:bg-neutral-100/80 text-[#0F172A]'
                    : 'bg-white hover:bg-[#F8FAFC] text-[#0F172A]'
                }`}
              >
                <div className="flex items-center justify-between text-[11px] tabular-nums">
                  <span
                    className={`font-bold ${
                      isActive ? 'text-[#60A5FA]' : isDone ? 'text-[#16A34A]' : 'text-[#2563EB]'
                    }`}
                  >
                    {stage.dDay}
                  </span>
                  <span
                    className={`font-semibold ${
                      isActive ? 'text-neutral-300' : isDone ? 'text-[#16A34A]' : 'text-[#94A3B8]'
                    }`}
                  >
                    {doneCount}/{stage.tasks.length}
                  </span>
                </div>
                <p className="mt-1 text-xs font-bold truncate">
                  {stage.stepNumber}. {stage.shortLabel}
                </p>
                <p
                  className={`mt-0.5 text-[11px] tabular-nums ${
                    isActive ? 'text-neutral-400' : 'text-[#64748B]'
                  }`}
                >
                  {stageDate}
                </p>
                <div
                  className={`mt-2 h-1 w-full rounded-full overflow-hidden ${
                    isActive ? 'bg-white/15' : 'bg-neutral-100'
                  }`}
                >
                  <div
                    className={`h-full rounded-full transition-[width] duration-300 ${
                      isDone ? 'bg-[#16A34A]' : isActive ? 'bg-[#60A5FA]' : 'bg-[#2563EB]'
                    }`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Multi-Track D-180 Gantt & Capital Timeline View */}
      {viewMode === 'timeline' && (
        <section className="surface-card overflow-hidden animate-view-enter">
          <div className="px-5 py-4 bg-[#FAFBFC] border-b border-neutral-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-bold text-[#0F172A]">
                D-180 → D-Day 병렬 트랙 공정표 & 단계별 자금 집행 스케줄
              </h2>
              <p className="text-xs text-[#64748B] mt-0.5">
                각 트랙 바 또는 단계 열을 클릭하면 아래 상세 실행 보드가 즉시 해당 단계로 전환됩니다.
              </p>
            </div>
            <span className="text-xs font-semibold text-[#2563EB] tabular-nums">
              목표 오픈 {targetOpenDate} 기준
            </span>
          </div>

          <div className="overflow-x-auto">
            <div className="min-w-[820px] p-5 space-y-3">
              {/* Timeline Header Columns */}
              <div className="grid grid-cols-12 gap-2 text-[11px] font-bold text-[#64748B] pb-2 border-b border-neutral-200">
                <div className="col-span-4">실무 트랙 (Workstream)</div>
                <div className="col-span-8 grid grid-cols-8 gap-1 text-center tabular-nums">
                  {ROADMAP_STAGES.map((st, idx) => (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => setActiveStageIdx(idx)}
                      className={`py-1 rounded-md transition-colors cursor-pointer ${
                        idx === activeStageIdx
                          ? 'bg-[#2563EB] text-white'
                          : 'hover:bg-neutral-100 text-[#0F172A]'
                      }`}
                    >
                      <div>{st.dDay}</div>
                      <div className="text-[10px] font-medium opacity-80">{st.shortLabel}</div>
                    </button>
                  ))}
                </div>
              </div>

              {/* 5 Parallel Workstream Bars */}
              {WORKSTREAMS.map((stream) => {
                const startCol = stream.spanStartIdx + 1;
                const spanCols = stream.spanEndIdx - stream.spanStartIdx + 1;
                const streamTasks = ROADMAP_STAGES.flatMap((s) => s.tasks).filter(
                  (t) => t.track === stream.name
                );
                const streamDone = streamTasks.filter((t) =>
                  completedTaskIds.includes(t.id)
                ).length;

                return (
                  <div
                    key={stream.name}
                    className="grid grid-cols-12 gap-2 items-center py-2 border-b border-neutral-100 last:border-b-0"
                  >
                    <div className="col-span-4 pr-3">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-[#0F172A]">{stream.name}</span>
                        <span className="text-[11px] font-semibold text-[#64748B] tabular-nums">
                          {streamDone}/{streamTasks.length} 완료
                        </span>
                      </div>
                      <p className="text-[11px] text-[#64748B] truncate mt-0.5">{stream.desc}</p>
                    </div>
                    <div className="col-span-8 grid grid-cols-8 gap-1 items-center">
                      {Array.from({ length: 8 }, (_, colIdx) => {
                        const inRange =
                          colIdx >= stream.spanStartIdx && colIdx <= stream.spanEndIdx;
                        const isStart = colIdx === stream.spanStartIdx;
                        const isEnd = colIdx === stream.spanEndIdx;
                        const isActiveCol = colIdx === activeStageIdx;

                        if (!inRange) {
                          return (
                            <div
                              key={colIdx}
                              className={`h-7 rounded ${
                                isActiveCol ? 'bg-[#EFF6FF]/60' : 'bg-[#F8FAFC]'
                              }`}
                            />
                          );
                        }

                        return (
                          <button
                            key={colIdx}
                            type="button"
                            onClick={() => setActiveStageIdx(colIdx)}
                            title={`${stream.name} · ${ROADMAP_STAGES[colIdx].dDay} ${ROADMAP_STAGES[colIdx].shortLabel}`}
                            className={`h-7 text-[10px] font-semibold text-white flex items-center justify-center transition-opacity hover:opacity-90 cursor-pointer ${
                              isStart ? 'rounded-l-md' : ''
                            } ${isEnd ? 'rounded-r-md' : ''} ${
                              isActiveCol ? 'ring-2 ring-offset-1 ring-[#2563EB]' : ''
                            }`}
                            style={{ backgroundColor: stream.color }}
                          >
                            {isStart && spanCols >= 2 ? ROADMAP_STAGES[startCol - 1].dDay : ''}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}

              {/* Capital Allocation Strip Across Phases */}
              <div className="pt-3 border-t border-neutral-200 grid grid-cols-12 gap-2 items-center">
                <div className="col-span-4">
                  <span className="text-xs font-bold text-[#0F172A] flex items-center gap-1.5">
                    <Wallet className="w-3.5 h-3.5 text-[#2563EB]" />
                    단계별 자금 집행 비중
                  </span>
                  <p className="text-[11px] text-[#64748B] mt-0.5 tabular-nums">
                    총 {(totalCapExManwon / 10000).toFixed(2)}억 기준 (만원 단위)
                  </p>
                </div>
                <div className="col-span-8 grid grid-cols-8 gap-1 text-center text-[11px] tabular-nums">
                  {ROADMAP_STAGES.map((st, idx) => (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => setActiveStageIdx(idx)}
                      className={`py-2 px-1 rounded-lg border transition-colors cursor-pointer ${
                        idx === activeStageIdx
                          ? 'bg-[#EFF6FF] border-[#2563EB] text-[#1D4ED8] font-bold'
                          : 'bg-[#FAFBFC] border-neutral-200 text-[#0F172A] hover:border-neutral-300'
                      }`}
                    >
                      {st.budgetCapExManwon > 0
                        ? st.budgetCapExManwon >= 10000
                          ? `${(st.budgetCapExManwon / 10000).toFixed(2)}억`
                          : `${st.budgetCapExManwon.toLocaleString()}만`
                        : '0원'}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Focused Single-Column Stage Checklist */}
      {viewMode === 'board' && (
        <div
          key={activeStage.id}
          className="surface-card p-5 sm:p-7 space-y-6 animate-view-enter"
        >
          <div className="pb-4 border-b border-neutral-100 flex flex-col sm:flex-row sm:items-start justify-between gap-4">
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-[#2563EB] tabular-nums">
                <span>{activeStage.stepNumber}단계</span>
                <span aria-hidden="true">·</span>
                <span>{activeStage.dDay}</span>
                {activeStageDate && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="text-[#475569]">목표 마감 {activeStageDate}</span>
                  </>
                )}
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1 text-[#64748B]">
                  <Clock className="w-3 h-3" />
                  {activeStage.duration}
                </span>
              </div>
              <h2 className="mt-1.5 text-lg sm:text-xl font-bold text-[#0F172A]">
                {activeStage.title}
              </h2>
              <p className="mt-1.5 text-[13.5px] text-[#475569] leading-relaxed">
                {activeStage.summary}
              </p>
            </div>
            <div className="shrink-0 px-3.5 py-2.5 bg-[#F8FAFC] border border-neutral-200/80 rounded-xl text-xs">
              <span className="text-[#64748B] block">예상 자금 기준</span>
              <strong className="text-[#0F172A] mt-0.5 block">{activeStage.estimatedBudgetNote}</strong>
            </div>
          </div>

          {/* Interactive Step Tasks */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold text-[#0F172A]">단계별 핵심 실행 체크리스트</h3>
              <span className="text-xs text-[#64748B] tabular-nums">
                {activeStage.tasks.filter((t) => completedTaskIds.includes(t.id)).length} /{' '}
                {activeStage.tasks.length} 완료
              </span>
            </div>
            <div className="border border-neutral-200 rounded-xl divide-y divide-neutral-100 overflow-hidden">
              {activeStage.tasks.map((task) => {
                const isDone = completedTaskIds.includes(task.id);
                return (
                  <button
                    key={task.id}
                    type="button"
                    onClick={() => onToggleTask(task.id)}
                    className={`w-full p-4 text-left flex items-start gap-3 transition-colors cursor-pointer ${
                      isDone ? 'bg-[#F8FAFC]' : 'bg-white hover:bg-[#F8FAFC]'
                    }`}
                  >
                    {isDone ? (
                      <CheckSquare className="w-5 h-5 text-[#2563EB] shrink-0 mt-0.5" />
                    ) : (
                      <Square className="w-5 h-5 text-[#94A3B8] shrink-0 mt-0.5" />
                    )}
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2 text-[11px] mb-0.5">
                        <span
                          className={`font-bold ${
                            task.priority === '필수' ? 'text-[#2563EB]' : 'text-[#64748B]'
                          }`}
                        >
                          {task.priority}
                        </span>
                        <span aria-hidden="true" className="text-[#CBD5E1]">·</span>
                        <span className="font-medium text-[#64748B]">{task.track}</span>
                      </div>
                      <p
                        className={`text-sm font-bold transition-colors ${
                          isDone ? 'line-through text-[#94A3B8]' : 'text-[#0F172A]'
                        }`}
                      >
                        {task.title}
                      </p>
                      <p className="mt-1 text-xs text-[#475569] leading-relaxed">{task.detail}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Interactive Required Docs Checklist & Authorities */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-4 bg-[#F8FAFC] border border-neutral-200/70 rounded-xl space-y-2.5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5 text-xs font-bold text-[#0F172A]">
                  <FileText className="w-3.5 h-3.5 text-[#2563EB]" />
                  <span>필수 구비 서류 (클릭해 확인)</span>
                </div>
              </div>
              <div className="space-y-1.5">
                {activeStage.requiredDocs.map((doc) => {
                  const key = `${activeStage.id}-${doc}`;
                  const checked = Boolean(checkedDocs[key]);
                  return (
                    <button
                      key={doc}
                      type="button"
                      onClick={() => toggleDoc(key)}
                      className="w-full flex items-center gap-2 text-left text-xs py-1 px-1.5 rounded-md hover:bg-white transition-colors cursor-pointer"
                    >
                      <span
                        className={`w-4 h-4 rounded flex items-center justify-center shrink-0 border ${
                          checked
                            ? 'bg-[#16A34A] border-[#16A34A] text-white'
                            : 'bg-white border-neutral-300'
                        }`}
                      >
                        {checked && <Check className="w-3 h-3" />}
                      </span>
                      <span className={checked ? 'line-through text-[#94A3B8]' : 'text-[#334155]'}>
                        {doc}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="p-4 bg-[#F8FAFC] border border-neutral-200/70 rounded-xl space-y-2.5">
              <div className="flex items-center gap-1.5 text-xs font-bold text-[#0F172A]">
                <Building2 className="w-3.5 h-3.5 text-[#2563EB]" />
                <span>주요 인허가·협의 기관</span>
              </div>
              <ul className="space-y-2 text-xs text-[#475569]">
                {activeStage.authorities.map((auth) => (
                  <li key={auth} className="flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#64748B] shrink-0" />
                    <span>{auth}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Risk Mitigation Callout */}
          <div className="p-4 bg-[#FFFBEB] border border-[#FDE68A] rounded-xl flex items-start gap-2.5 text-xs">
            <AlertTriangle className="w-4 h-4 text-[#D97706] shrink-0 mt-0.5" />
            <div>
              <span className="font-bold text-[#92400E] block">선배 개원의 실수 방지 포인트</span>
              <p className="mt-0.5 text-[#78350F] leading-relaxed">{activeStage.criticalWarning}</p>
            </div>
          </div>

          {/* Footer Action & Prev/Next */}
          <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => onNavigateTab(activeStage.targetTab)}
              className="group inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#2563EB] bg-[#EFF6FF] hover:bg-[#DBEAFE] rounded-lg transition-colors cursor-pointer"
            >
              <span>{activeStage.targetTabLabel}</span>
              <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setActiveStageIdx((p) => Math.max(0, p - 1))}
                disabled={activeStageIdx === 0}
                className="inline-flex items-center gap-1 px-3.5 py-2 text-xs font-semibold border border-neutral-200 rounded-lg hover:bg-neutral-50 disabled:opacity-40 transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
                이전 단계
              </button>
              <button
                type="button"
                onClick={() => setActiveStageIdx((p) => Math.min(ROADMAP_STAGES.length - 1, p + 1))}
                disabled={activeStageIdx === ROADMAP_STAGES.length - 1}
                className="inline-flex items-center gap-1 px-4 py-2 text-xs font-semibold text-white bg-[#0F172A] hover:bg-[#2563EB] rounded-lg disabled:opacity-40 transition-colors active:scale-[0.98] cursor-pointer"
              >
                <span>다음 단계로 이동</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Secondary Tab: Staffing Formula & 4-Week OJT Curriculum */}
      {viewMode === 'timeline' && (
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-1 animate-view-enter">
        <div className="lg:col-span-5 surface-card p-5 space-y-4">
          <h2 className="text-sm font-bold text-[#0F172A]">체어 수 기준 적정 스태프 세팅 공식</h2>
          <div>
            <label htmlFor="roadmap-chairs" className="flex justify-between text-xs font-semibold text-[#0F172A] mb-1.5">
              <span>가동 유니트체어 수</span>
              <span className="font-bold text-[#2563EB] tabular-nums">{chairBasis}대</span>
            </label>
            <input
              id="roadmap-chairs"
              type="range"
              min={2}
              max={10}
              value={chairBasis}
              onChange={(e) => setChairBasis(Number(e.target.value))}
              className="w-full accent-[#2563EB] cursor-pointer"
            />
          </div>

          <div className="divide-y divide-neutral-100 text-xs tabular-nums">
            <div className="py-2.5 flex justify-between">
              <span className="text-[#64748B]">총괄/상담 실장</span>
              <span className="font-bold text-[#0F172A]">
                {chairBasis <= 3 ? '0명 (원장 직상담 권장)' : chairBasis <= 6 ? '1명' : '1~2명'}
              </span>
            </div>
            <div className="py-2.5 flex justify-between">
              <span className="text-[#64748B]">치과위생사 (진료·예방·임시치아)</span>
              <span className="font-bold text-[#0F172A]">{Math.max(2, Math.ceil(chairBasis * 0.65))}명</span>
            </div>
            <div className="py-2.5 flex justify-between">
              <span className="text-[#64748B]">간호조무사·데스크 코디네이터</span>
              <span className="font-bold text-[#0F172A]">{chairBasis <= 4 ? '1명' : '2명'}</span>
            </div>
            <div className="py-2.5 flex justify-between">
              <span className="text-[#64748B]">권장 초기 총 인원</span>
              <span className="font-bold text-[#2563EB]">
                {(chairBasis <= 3 ? 0 : chairBasis <= 6 ? 1 : 2) +
                  Math.max(2, Math.ceil(chairBasis * 0.65)) +
                  (chairBasis <= 4 ? 1 : 2)}
                명 (월 매출 6천만원 도달 시 충원)
              </span>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 surface-card p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-[#2563EB]" />
              <h2 className="text-sm font-bold text-[#0F172A]">직군별 오픈 전 4주 교육 & 면접 표준안</h2>
            </div>
            <div className="flex gap-1 p-1 bg-[#F4F5F7] rounded-lg">
              {(['위생사', '상담실장', '간호조무사'] as const).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setSelectedRoleGuide(r)}
                  className={`px-3 py-1 text-xs font-semibold rounded-md transition-all cursor-pointer ${
                    selectedRoleGuide === r
                      ? 'bg-white text-[#0F172A] shadow-xs'
                      : 'text-[#64748B] hover:text-[#0F172A]'
                  }`}
                >
                  {r}
                </button>
              ))}
            </div>
          </div>

          <div key={selectedRoleGuide} className="space-y-2.5 text-xs text-[#475569] leading-relaxed animate-view-enter">
            {selectedRoleGuide === '위생사' && (
              <>
                <p>
                  <strong className="text-[#0F172A]">면접 핵심 검증:</strong> 러버댐·임시치아(Temp)·인상채득 숙련도, 구강스캐너 사용 경험, 덴트웹 보험청구(치주/발치 가산) 이해도.
                </p>
                <p>
                  <strong className="text-[#0F172A]">1~2주차 OJT:</strong> 원내 기구 세팅 표준화(엔도/발치/임플란트 트레이), 멸균기 B-Class 사이클 및 핸드피스 오일링 프로토콜 실습.
                </p>
                <p>
                  <strong className="text-[#0F172A]">3~4주차 모의진료:</strong> 지인 초청 스케일링·파노라마 촬영 동선 리허설, 구강카메라 환자 설명 스크립트 통일.
                </p>
              </>
            )}
            {selectedRoleGuide === '상담실장' && (
              <>
                <p>
                  <strong className="text-[#0F172A]">면접 핵심 검증:</strong> 과잉진료 없이 환자 신뢰를 얻는 화법, 미수금·할부·분납 관리 기준, 컴플레인 1차 방어 경험.
                </p>
                <p>
                  <strong className="text-[#0F172A]">1~2주차 OJT:</strong> 원장님 진료 철학 및 비급여 수가표(지르코니아/골이식/상악동 등) 표준 상담지 제작.
                </p>
                <p>
                  <strong className="text-[#0F172A]">3~4주차 리허설:</strong> 신환 초진 상담 동의율 트래킹 시트 세팅 및 리콜(6개월 정기검진) CRM 자동화 구축.
                </p>
              </>
            )}
            {selectedRoleGuide === '간호조무사' && (
              <>
                <p>
                  <strong className="text-[#0F172A]">면접 핵심 검증:</strong> 전화 예약 응대 톤, 수납·카드단말기·현금영수증 처리 정확도, 석션 및 기구 세척 성실성.
                </p>
                <p>
                  <strong className="text-[#0F172A]">1~2주차 OJT:</strong> 초진 환자 문진표 접수, 보험 자격조회, 진료실 체어 베드 세팅 및 소모품 재고 발주표 작성.
                </p>
                <p>
                  <strong className="text-[#0F172A]">3~4주차 리허설:</strong> 피크타임 데스크 대기 환자 안내 멘트, 의료폐기물 전용용기 분리배출 및 일일 마감 정산표 연습.
                </p>
              </>
            )}
          </div>
        </div>
      </section>
      )}

      <BannerAd banner={PAGE_BANNERS.roadmap} onNavigateTab={onNavigateTab} />
    </div>
  );
};
