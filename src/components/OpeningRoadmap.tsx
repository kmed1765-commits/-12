import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  Building2,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Compass,
  FileText,
  Navigation,
  Pause,
  Play,
  Square,
  CheckSquare,
} from 'lucide-react';
import { MainTab } from '../types';
import { PAGE_BANNERS, ROADMAP_STAGES } from '../data/mockData';
import { BannerAd } from './BannerAd';

interface OpeningRoadmapProps {
  completedTaskIds: string[];
  onToggleTask: (taskId: string) => void;
  onNavigateTab: (tab: MainTab) => void;
}

interface WaypointCoord {
  x: number;
  y: number;
  t: number; // fraction [0..1] along SVG path
}

// Smooth winding navigation route across 8 milestones (viewBox 0 0 1000 280)
const ROUTE_PATH_D =
  'M 70 112 C 130 112, 140 182, 192 182 C 245 182, 260 104, 314 104 C 368 104, 382 182, 436 182 C 490 182, 505 104, 558 104 C 612 104, 626 182, 680 182 C 734 182, 748 104, 802 104 C 855 104, 875 142, 926 142';

const WAYPOINTS: WaypointCoord[] = [
  { x: 70, y: 112, t: 0.0 },
  { x: 192, y: 182, t: 0.145 },
  { x: 314, y: 104, t: 0.292 },
  { x: 436, y: 182, t: 0.438 },
  { x: 558, y: 104, t: 0.585 },
  { x: 680, y: 182, t: 0.732 },
  { x: 802, y: 104, t: 0.878 },
  { x: 926, y: 142, t: 1.0 },
];

export const OpeningRoadmap: React.FC<OpeningRoadmapProps> = ({
  completedTaskIds,
  onToggleTask,
  onNavigateTab,
}) => {
  const [activeStageIdx, setActiveStageIdx] = useState<number>(0);
  const [isAutoTour, setIsAutoTour] = useState<boolean>(false);

  // Path animation refs & state
  const pathRef = useRef<SVGPathElement | null>(null);
  const [pathTotalLen, setPathTotalLen] = useState<number>(1120);
  const [charT, setCharT] = useState<number>(WAYPOINTS[0].t);
  const [charPos, setCharPos] = useState<{ x: number; y: number }>({
    x: WAYPOINTS[0].x,
    y: WAYPOINTS[0].y,
  });
  const [isMoving, setIsMoving] = useState<boolean>(false);
  const animFromRef = useRef<number>(WAYPOINTS[0].t);

  // Staffing guide state
  const [chairBasis, setChairBasis] = useState<number>(5);
  const [selectedRoleGuide, setSelectedRoleGuide] = useState<'위생사' | '상담실장' | '간호조무사'>('위생사');

  // Measure SVG path length on mount
  useEffect(() => {
    if (!pathRef.current) return;
    const len = pathRef.current.getTotalLength();
    if (len > 0) setPathTotalLen(len);
  }, []);

  // Animate character smoothly along the curved SVG route whenever activeStageIdx changes
  useEffect(() => {
    const targetT = WAYPOINTS[activeStageIdx]?.t ?? 0;
    const startT = animFromRef.current;

    if (Math.abs(targetT - startT) < 0.002) {
      setCharT(targetT);
      if (pathRef.current) {
        const pt = pathRef.current.getPointAtLength(targetT * pathRef.current.getTotalLength());
        setCharPos({ x: pt.x, y: pt.y });
      } else {
        setCharPos({ x: WAYPOINTS[activeStageIdx].x, y: WAYPOINTS[activeStageIdx].y });
      }
      setIsMoving(false);
      return;
    }

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      animFromRef.current = targetT;
      setCharT(targetT);
      if (pathRef.current) {
        const pt = pathRef.current.getPointAtLength(targetT * pathRef.current.getTotalLength());
        setCharPos({ x: pt.x, y: pt.y });
      } else {
        setCharPos({ x: WAYPOINTS[activeStageIdx].x, y: WAYPOINTS[activeStageIdx].y });
      }
      setIsMoving(false);
      return;
    }

    setIsMoving(true);
    const duration = 680;
    const startTime = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const raw = Math.min(1, elapsed / duration);
      // Cubic ease-out
      const eased = 1 - Math.pow(1 - raw, 3);
      const currT = startT + (targetT - startT) * eased;
      animFromRef.current = currT;
      setCharT(currT);

      if (pathRef.current) {
        const total = pathRef.current.getTotalLength();
        const pt = pathRef.current.getPointAtLength(currT * total);
        setCharPos({ x: pt.x, y: pt.y });
      }

      if (raw < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        setIsMoving(false);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [activeStageIdx]);

  // Auto-tour mode steps sequentially every 2.8 seconds
  useEffect(() => {
    if (!isAutoTour) return;
    const timer = window.setInterval(() => {
      setActiveStageIdx((prev) => {
        if (prev >= ROADMAP_STAGES.length - 1) {
          setIsAutoTour(false);
          return prev;
        }
        return prev + 1;
      });
    }, 2800);
    return () => window.clearInterval(timer);
  }, [isAutoTour]);

  const activeStage = ROADMAP_STAGES[activeStageIdx] ?? ROADMAP_STAGES[0];

  const allTaskIds = useMemo(
    () => ROADMAP_STAGES.flatMap((s) => s.tasks.map((t) => t.id)),
    []
  );

  const completedTotalCount = useMemo(
    () => allTaskIds.filter((id) => completedTaskIds.includes(id)).length,
    [allTaskIds, completedTaskIds]
  );

  const overallPct = Math.round((completedTotalCount / allTaskIds.length) * 100);

  const handleSelectStage = (idx: number) => {
    setIsAutoTour(false);
    setActiveStageIdx(idx);
  };

  const handleNextStage = () => {
    setIsAutoTour(false);
    setActiveStageIdx((prev) => Math.min(ROADMAP_STAGES.length - 1, prev + 1));
  };

  const handlePrevStage = () => {
    setIsAutoTour(false);
    setActiveStageIdx((prev) => Math.max(0, prev - 1));
  };

  const progressStrokeOffset = pathTotalLen * (1 - charT);

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-6 space-y-6">
      <BannerAd banner={PAGE_BANNERS.roadmap} onNavigateTab={onNavigateTab} />

      {/* Header */}
      <div className="pb-4 border-b border-neutral-200 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-[#1D4ED8] mb-1">
            <Compass className="w-3.5 h-3.5" />
            <span>D-180 → D-Day 치과 개원 네비게이션</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-bold text-[#18181B] tracking-tight">
            치과 개원 마스터 로드맵
          </h1>
          <p className="text-xs sm:text-sm text-[#64748B] mt-1">
            자금·입지·임대차·인허가·직원교육까지 순서대로 따라오면 개원까지 누락 없이 완주할 수 있습니다.
          </p>
        </div>

        <div className="flex items-center gap-4 text-xs tabular-nums">
          <div className="text-right">
            <span className="text-[#64748B] block">전체 개원 준비율</span>
            <strong className="font-mono text-base text-[#1D4ED8]">
              {overallPct}% ({completedTotalCount}/{allTaskIds.length})
            </strong>
          </div>
        </div>
      </div>

      {/* Interactive GPS Route & Character Animation Stage */}
      <section
        aria-label="치과 개원 네비게이션 경로"
        className="border border-neutral-200 rounded-lg bg-white overflow-hidden"
      >
        {/* Top GPS Navigation HUD */}
        <div className="px-4 sm:px-6 py-3.5 bg-[#18181B] text-white flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-8 h-8 rounded-md bg-[#1D4ED8] flex items-center justify-center shrink-0">
              <Navigation className="w-4 h-4 text-white" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 text-[11px] text-neutral-300 font-mono">
                <span className="text-[#93C5FD] font-bold">
                  STAGE 0{activeStage.stepNumber} / {activeStage.dDay}
                </span>
                <span aria-hidden="true">·</span>
                <span>목적지: D-Day 그랜드 오픈</span>
              </div>
              <p className="text-sm font-bold truncate">{activeStage.title}</p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                if (activeStageIdx >= ROADMAP_STAGES.length - 1) setActiveStageIdx(0);
                setIsAutoTour((v) => !v);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md bg-white/10 hover:bg-white/20 text-white cursor-pointer whitespace-nowrap"
            >
              {isAutoTour ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              {isAutoTour ? '주행 일시정지' : '전체 경로 주행'}
            </button>

            <button
              type="button"
              onClick={handlePrevStage}
              disabled={activeStageIdx === 0}
              aria-label="이전 단계"
              className="p-1.5 rounded-md bg-white/10 hover:bg-white/20 disabled:opacity-35 cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={handleNextStage}
              disabled={activeStageIdx === ROADMAP_STAGES.length - 1}
              className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold rounded-md bg-[#1D4ED8] hover:bg-[#1E40AF] text-white disabled:opacity-40 cursor-pointer whitespace-nowrap"
            >
              <span>다음 단계 이동</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Interactive Animated SVG Route Map */}
        <div className="bg-[#F8FAFC] border-b border-neutral-200 px-3 sm:px-6 pt-4 pb-2 overflow-x-auto">
          <svg
            viewBox="0 0 1000 265"
            className="w-full min-w-[760px] h-[230px] sm:h-[260px]"
            role="img"
            aria-label="D-180부터 D-Day까지 개원 네비게이션 경로와 치과의사 캐릭터 위치"
          >
            <defs>
              <pattern id="roadmap-dots" width="24" height="24" patternUnits="userSpaceOnUse">
                <circle cx="2" cy="2" r="1" fill="#CBD5E1" opacity="0.6" />
              </pattern>
            </defs>

            {/* Subtle Map Grid Dots */}
            <rect width="1000" height="265" fill="url(#roadmap-dots)" pointerEvents="none" />

            {/* Start / Destination Banners */}
            <text x="70" y="34" textAnchor="middle" fontSize="11" fontWeight="700" fill="#64748B" pointerEvents="none">
              START · 개원 결심
            </text>
            <text x="926" y="34" textAnchor="middle" fontSize="11" fontWeight="700" fill="#1D4ED8" pointerEvents="none">
              GOAL · 치과 오픈
            </text>

            {/* Road Outer Asphalt Bed */}
            <path
              ref={pathRef}
              d={ROUTE_PATH_D}
              fill="none"
              stroke="#E2E8F0"
              strokeWidth="18"
              strokeLinecap="round"
              pointerEvents="none"
            />

            {/* Upcoming Road Dashed Line */}
            <path
              d={ROUTE_PATH_D}
              fill="none"
              stroke="#94A3B8"
              strokeWidth="2"
              strokeDasharray="6 6"
              strokeLinecap="round"
              pointerEvents="none"
            />

            {/* Completed Active Route (Blue GPS Line) */}
            <path
              d={ROUTE_PATH_D}
              fill="none"
              stroke="#1D4ED8"
              strokeWidth="7"
              strokeLinecap="round"
              strokeDasharray={pathTotalLen}
              strokeDashoffset={progressStrokeOffset}
              pointerEvents="none"
            />

            {/* Animated GPS Flow Overlay on Completed Path */}
            <path
              d={ROUTE_PATH_D}
              fill="none"
              stroke="#93C5FD"
              strokeWidth="2"
              strokeLinecap="round"
              strokeDasharray="8 8"
              pointerEvents="none"
              className="animate-dash-flow"
              style={{
                opacity: charT > 0.02 ? 0.9 : 0,
                clipPath: `inset(0 ${Math.max(0, 100 - charT * 100 - 4)}% 0 0)`,
              }}
            />

            {/* 8 Waypoint Stations */}
            {ROADMAP_STAGES.map((stage, idx) => {
              const wp = WAYPOINTS[idx];
              const isActive = idx === activeStageIdx;
              const isPast = idx < activeStageIdx;
              const stageDoneCount = stage.tasks.filter((t) =>
                completedTaskIds.includes(t.id)
              ).length;
              const allTasksDone = stageDoneCount === stage.tasks.length;
              const labelAbove = wp.y > 140;

              return (
                <g
                  key={stage.id}
                  onClick={() => handleSelectStage(idx)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      handleSelectStage(idx);
                    }
                  }}
                  role="button"
                  tabIndex={0}
                  aria-label={`${stage.dDay} ${stage.shortLabel} 단계로 이동`}
                  className="cursor-pointer focus:outline-none"
                >
                  {/* Solid transparent hit target spanning node + label */}
                  <rect
                    x={wp.x - 46}
                    y={labelAbove ? wp.y - 20 : wp.y - 46}
                    width="92"
                    height="76"
                    rx="8"
                    fill="transparent"
                  />

                  {/* Active Sonar Pulse */}
                  {isActive && (
                    <circle
                      cx={wp.x}
                      cy={wp.y}
                      r="18"
                      fill="#1D4ED8"
                      className="animate-gps-pulse"
                    />
                  )}

                  {/* Station Node */}
                  <circle
                    cx={wp.x}
                    cy={wp.y}
                    r={isActive ? 13 : 11}
                    fill={allTasksDone || isActive ? '#1D4ED8' : isPast ? '#18181B' : '#FFFFFF'}
                    stroke={isActive ? '#FFFFFF' : isPast ? '#18181B' : '#94A3B8'}
                    strokeWidth={isActive ? 3 : 2}
                  />

                  <text
                    x={wp.x}
                    y={wp.y + 4}
                    textAnchor="middle"
                    fontSize="10.5"
                    fontWeight="700"
                    fill={allTasksDone || isActive || isPast ? '#FFFFFF' : '#475569'}
                  >
                    {allTasksDone ? '✓' : stage.stepNumber}
                  </text>

                  {/* D-Day & Stage Label */}
                  <text
                    x={wp.x}
                    y={labelAbove ? wp.y + 34 : wp.y - 30}
                    textAnchor="middle"
                    fontSize="11"
                    fontWeight="800"
                    fill={isActive ? '#1D4ED8' : '#18181B'}
                  >
                    {stage.dDay}
                  </text>
                  <text
                    x={wp.x}
                    y={labelAbove ? wp.y + 49 : wp.y - 16}
                    textAnchor="middle"
                    fontSize="11"
                    fontWeight={isActive ? '700' : '500'}
                    fill={isActive ? '#18181B' : '#64748B'}
                  >
                    {stage.shortLabel}
                  </text>
                </g>
              );
            })}

            {/* Animated Dentist Character Travelling Along Route */}
            <g
              transform={`translate(${charPos.x}, ${charPos.y})`}
              style={{ pointerEvents: 'none' }}
            >
              {/* Shadow on route */}
              <ellipse cx="0" cy="-14" rx="13" ry="4" fill="#0F172A" opacity="0.16" />

              <g className={isMoving ? 'animate-gentle-bob' : ''}>
                {/* Position Callout Pin above character */}
                <g transform="translate(0, -76)">
                  <rect
                    x="-34"
                    y="-12"
                    width="68"
                    height="20"
                    rx="4"
                    fill="#18181B"
                  />
                  <polygon points="-4,8 4,8 0,13" fill="#18181B" />
                  <text
                    x="0"
                    y="1.5"
                    textAnchor="middle"
                    fontSize="9.5"
                    fontWeight="700"
                    fill="#FFFFFF"
                  >
                    {activeStage.dDay} 진행
                  </text>
                </g>

                {/* Dentist Character Vector Avatar */}
                <g transform="translate(0, -40)">
                  {/* Medical Gown / Coat Body */}
                  <path
                    d="M -13 24 C -13 10, -8 6, 0 6 C 8 6, 13 10, 13 24 Z"
                    fill="#FFFFFF"
                    stroke="#18181B"
                    strokeWidth="2"
                  />
                  {/* Blue Scrubs V-neck */}
                  <polygon points="-5,7 5,7 0,17" fill="#1D4ED8" />
                  {/* Stethoscope / Mirror detail */}
                  <circle cx="8" cy="18" r="2.2" fill="#94A3B8" stroke="#18181B" strokeWidth="1" />

                  {/* Head */}
                  <circle cx="0" cy="-4" r="10.5" fill="#FDE68A" stroke="#18181B" strokeWidth="2" />
                  {/* Hair */}
                  <path
                    d="M -10.5 -5 C -10 -14, 10 -14, 10.5 -5 C 6 -9, -6 -9, -10.5 -5 Z"
                    fill="#18181B"
                  />
                  {/* Dental Loupes / Headlamp Band */}
                  <rect x="-11" y="-11" width="22" height="3" rx="1.5" fill="#1D4ED8" />
                  <circle cx="0" cy="-9.5" r="2.8" fill="#FFFFFF" stroke="#1D4ED8" strokeWidth="1.5" />
                  {/* Eyes & Smile */}
                  <circle cx="-3.5" cy="-3.5" r="1.1" fill="#18181B" />
                  <circle cx="3.5" cy="-3.5" r="1.1" fill="#18181B" />
                  <path d="M -3 0.5 Q 0 3 3 0.5" fill="none" stroke="#18181B" strokeWidth="1.3" strokeLinecap="round" />
                </g>
              </g>
            </g>
          </svg>
        </div>

        {/* Accessible Quick Waypoint Step Strip */}
        <div className="px-4 py-2.5 bg-white grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-1.5">
          {ROADMAP_STAGES.map((s, idx) => {
            const active = idx === activeStageIdx;
            const doneCount = s.tasks.filter((t) => completedTaskIds.includes(t.id)).length;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => handleSelectStage(idx)}
                className={`px-2 py-1.5 text-[11px] font-semibold rounded-md transition-colors whitespace-nowrap truncate cursor-pointer tabular-nums ${
                  active
                    ? 'bg-[#1D4ED8] text-white'
                    : 'bg-[#F8F9FA] text-[#4B5563] hover:text-[#18181B]'
                }`}
              >
                {s.dDay} {s.shortLabel} ({doneCount}/{s.tasks.length})
              </button>
            );
          })}
        </div>
      </section>

      {/* Turn-by-Turn Actionable Navigation Card + Stage Index */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Main Action Card (8 cols) */}
        <div className="lg:col-span-8 border border-neutral-200 rounded-lg bg-white p-5 sm:p-6 space-y-6">
          <div className="pb-4 border-b border-neutral-200 flex flex-col sm:flex-row sm:items-start justify-between gap-3">
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-[#1D4ED8]">
                <span>STAGE 0{activeStage.stepNumber}</span>
                <span aria-hidden="true">·</span>
                <span>{activeStage.dDay}</span>
                <span aria-hidden="true">·</span>
                <span className="text-[#64748B]">예상 소요 {activeStage.duration}</span>
              </div>
              <h2 className="mt-1 text-lg sm:text-xl font-bold text-[#18181B]">
                {activeStage.title}
              </h2>
              <p className="mt-1.5 text-sm text-[#4B5563] leading-relaxed">
                {activeStage.summary}
              </p>
            </div>
            <div className="shrink-0 px-3 py-2 bg-[#F8F9FA] border border-neutral-200 rounded-md text-xs">
              <span className="text-[#64748B] block">예상 자금 기준</span>
              <strong className="text-[#18181B]">{activeStage.estimatedBudgetNote}</strong>
            </div>
          </div>

          {/* Interactive Step Tasks */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold text-[#18181B]">이 단계에서 반드시 완료할 실행 항목</h3>
            <div className="border border-neutral-200 rounded-md divide-y divide-neutral-200">
              {activeStage.tasks.map((task) => {
                const isDone = completedTaskIds.includes(task.id);
                return (
                  <button
                    key={task.id}
                    type="button"
                    onClick={() => onToggleTask(task.id)}
                    className="w-full p-4 text-left flex items-start gap-3 hover:bg-[#F8F9FA]/80 transition-colors cursor-pointer"
                  >
                    {isDone ? (
                      <CheckSquare className="w-5 h-5 text-[#1D4ED8] shrink-0 mt-0.5" />
                    ) : (
                      <Square className="w-5 h-5 text-[#94A3B8] shrink-0 mt-0.5" />
                    )}
                    <div className="flex-1 min-w-0">
                      <p
                        className={`text-sm font-bold ${
                          isDone ? 'line-through text-[#94A3B8]' : 'text-[#18181B]'
                        }`}
                      >
                        {task.title}
                      </p>
                      <p className="mt-1 text-xs text-[#4B5563] leading-relaxed">{task.detail}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Required Docs & Authorities */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-4 bg-[#F8F9FA] border border-neutral-200 rounded-md space-y-2">
              <div className="flex items-center gap-1.5 text-xs font-bold text-[#18181B]">
                <FileText className="w-3.5 h-3.5 text-[#1D4ED8]" />
                <span>필수 준비 서류</span>
              </div>
              <ul className="space-y-1 text-xs text-[#4B5563]">
                {activeStage.requiredDocs.map((doc) => (
                  <li key={doc} className="flex items-center gap-1.5">
                    <CheckCircle2 className="w-3 h-3 text-[#1D4ED8] shrink-0" />
                    <span>{doc}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="p-4 bg-[#F8F9FA] border border-neutral-200 rounded-md space-y-2">
              <div className="flex items-center gap-1.5 text-xs font-bold text-[#18181B]">
                <Building2 className="w-3.5 h-3.5 text-[#1D4ED8]" />
                <span>주요 신고·협의 기관</span>
              </div>
              <ul className="space-y-1 text-xs text-[#4B5563]">
                {activeStage.authorities.map((auth) => (
                  <li key={auth} className="flex items-center gap-1.5">
                    <span className="text-[#94A3B8]">·</span>
                    <span>{auth}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Critical Mistake Prevention Callout */}
          <div className="p-4 bg-[#FFFBEB] border border-[#FDE68A] rounded-md flex items-start gap-2.5 text-xs">
            <AlertTriangle className="w-4 h-4 text-[#D97706] shrink-0 mt-0.5" />
            <div>
              <span className="font-bold text-[#92400E] block">선배 원장 실수 방지 포인트</span>
              <p className="mt-0.5 text-[#78350F] leading-relaxed">{activeStage.criticalWarning}</p>
            </div>
          </div>

          {/* Footer Controls: Link to exact tool + Next Stage */}
          <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => onNavigateTab(activeStage.targetTab)}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold text-[#1D4ED8] bg-[#1D4ED8]/8 hover:bg-[#1D4ED8]/15 border border-[#1D4ED8]/25 rounded-md cursor-pointer"
            >
              <span>{activeStage.targetTabLabel}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handlePrevStage}
                disabled={activeStageIdx === 0}
                className="px-3.5 py-2 text-xs font-semibold border border-neutral-200 rounded-md disabled:opacity-40 cursor-pointer"
              >
                이전 단계
              </button>
              <button
                type="button"
                onClick={handleNextStage}
                disabled={activeStageIdx === ROADMAP_STAGES.length - 1}
                className="inline-flex items-center gap-1 px-4 py-2 text-xs font-semibold text-white bg-[#18181B] hover:bg-[#27272A] rounded-md disabled:opacity-40 cursor-pointer"
              >
                <span>다음 단계로 이동</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* Right: Complete 8-Stage Journey Tracker (4 cols) */}
        <aside className="lg:col-span-4 border border-neutral-200 rounded-lg bg-white overflow-hidden">
          <div className="px-5 py-3.5 bg-[#F8F9FA] border-b border-neutral-200 flex items-center justify-between">
            <h3 className="text-xs font-bold text-[#18181B]">전체 8단계 개원 코스</h3>
            <span className="text-xs font-mono text-[#64748B] tabular-nums">D-180 → D-Day</span>
          </div>
          <div className="divide-y divide-neutral-100">
            {ROADMAP_STAGES.map((s, idx) => {
              const active = idx === activeStageIdx;
              const doneCnt = s.tasks.filter((t) => completedTaskIds.includes(t.id)).length;
              const complete = doneCnt === s.tasks.length;
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => handleSelectStage(idx)}
                  className={`w-full px-4 py-3 text-left flex items-center justify-between gap-3 transition-colors cursor-pointer ${
                    active ? 'bg-[#1D4ED8]/6' : 'hover:bg-[#F8F9FA]'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 text-[11px] font-mono">
                      <span className={active ? 'font-bold text-[#1D4ED8]' : 'text-[#64748B]'}>
                        {s.dDay}
                      </span>
                      <span className="text-neutral-300">·</span>
                      <span className="text-[#64748B]">{s.duration}</span>
                    </div>
                    <p className={`text-xs font-bold truncate mt-0.5 ${active ? 'text-[#1D4ED8]' : 'text-[#18181B]'}`}>
                      {s.stepNumber}. {s.shortLabel}
                    </p>
                  </div>
                  <span
                    className={`font-mono text-xs font-semibold tabular-nums shrink-0 ${
                      complete ? 'text-[#16A34A]' : active ? 'text-[#1D4ED8]' : 'text-[#64748B]'
                    }`}
                  >
                    {doneCnt}/{s.tasks.length}
                  </span>
                </button>
              );
            })}
          </div>
        </aside>
      </div>

      {/* Bottom Section: Staffing Formula & 4-Week OJT Curriculum */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-2">
        <div className="lg:col-span-5 p-5 border border-neutral-200 rounded-lg bg-white space-y-4">
          <h2 className="text-sm font-bold text-[#18181B]">체어 수 기준 적정 스태프 세팅 공식</h2>
          <div>
            <label htmlFor="roadmap-chairs" className="flex justify-between text-xs font-semibold text-[#18181B] mb-1.5">
              <span>가동 유니트체어 수</span>
              <span className="font-mono text-[#1D4ED8] tabular-nums">{chairBasis}대</span>
            </label>
            <input
              id="roadmap-chairs"
              type="range"
              min={2}
              max={10}
              value={chairBasis}
              onChange={(e) => setChairBasis(Number(e.target.value))}
              className="w-full accent-[#1D4ED8]"
            />
          </div>

          <div className="divide-y divide-neutral-100 text-xs tabular-nums">
            <div className="py-2.5 flex justify-between">
              <span className="text-[#64748B]">총괄/상담 실장</span>
              <span className="font-bold text-[#18181B]">
                {chairBasis <= 3 ? '0명 (원장 직상담 권장)' : chairBasis <= 6 ? '1명' : '1~2명'}
              </span>
            </div>
            <div className="py-2.5 flex justify-between">
              <span className="text-[#64748B]">치과위생사 (진료·예방·임시치아)</span>
              <span className="font-bold text-[#18181B]">{Math.max(2, Math.ceil(chairBasis * 0.65))}명</span>
            </div>
            <div className="py-2.5 flex justify-between">
              <span className="text-[#64748B]">간호조무사·데스크 코디네이터</span>
              <span className="font-bold text-[#18181B]">{chairBasis <= 4 ? '1명' : '2명'}</span>
            </div>
            <div className="py-2.5 flex justify-between">
              <span className="text-[#64748B]">권장 초기 총 인원</span>
              <span className="font-bold text-[#1D4ED8]">
                {(chairBasis <= 3 ? 0 : chairBasis <= 6 ? 1 : 2) +
                  Math.max(2, Math.ceil(chairBasis * 0.65)) +
                  (chairBasis <= 4 ? 1 : 2)}
                명 (월 매출 6천만원 도달 시 충원)
              </span>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 p-5 border border-neutral-200 rounded-lg bg-white space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-[#1D4ED8]" />
              <h2 className="text-sm font-bold text-[#18181B]">직군별 오픈 전 4주 교육 & 면접 표준안</h2>
            </div>
            <div className="flex gap-1">
              {(['위생사', '상담실장', '간호조무사'] as const).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setSelectedRoleGuide(r)}
                  className={`px-2.5 py-1 text-xs font-semibold rounded cursor-pointer ${
                    selectedRoleGuide === r ? 'bg-[#18181B] text-white' : 'bg-[#F8F9FA] text-[#64748B]'
                  }`}
                >
                  {r}
                </button>
              ))}
            </div>
          </div>

          {selectedRoleGuide === '위생사' && (
            <div className="space-y-2.5 text-xs text-[#4B5563] leading-relaxed">
              <p>
                <strong className="text-[#18181B]">면접 핵심 검증:</strong> 러버댐·임시치아(Temp)·인상채득 숙련도, 구강스캐너 사용 경험, 덴트웹 보험청구(치주/발치 가산) 이해도.
              </p>
              <p>
                <strong className="text-[#18181B]">1~2주차 OJT:</strong> 원내 기구 세팅 표준화(엔도/발치/임플란트 트레이), 멸균기 B-Class 사이클 및 핸드피스 오일링 프로토콜 실습.
              </p>
              <p>
                <strong className="text-[#18181B]">3~4주차 모의진료:</strong> 지인 초청 스케일링·파노라마 촬영 동선 리허설, 구강카메라 환자 설명 스크립트 통일.
              </p>
            </div>
          )}
          {selectedRoleGuide === '상담실장' && (
            <div className="space-y-2.5 text-xs text-[#4B5563] leading-relaxed">
              <p>
                <strong className="text-[#18181B]">면접 핵심 검증:</strong> 과잉진료 없이 환자 신뢰를 얻는 화법, 미수금·할부·분납 관리 기준, 컴플레인 1차 방어 경험.
              </p>
              <p>
                <strong className="text-[#18181B]">1~2주차 OJT:</strong> 원장님 진료 철학 및 비급여 수가표(지르코니아/골이식/상악동 등) 표준 상담지 제작.
              </p>
              <p>
                <strong className="text-[#18181B]">3~4주차 리허설:</strong> 신환 초진 상담 동의율 트래킹 시트 세팅 및 리콜(6개월 정기검진) CRM 자동화 구축.
              </p>
            </div>
          )}
          {selectedRoleGuide === '간호조무사' && (
            <div className="space-y-2.5 text-xs text-[#4B5563] leading-relaxed">
              <p>
                <strong className="text-[#18181B]">면접 핵심 검증:</strong> 전화 예약 응대 톤, 수납·카드단말기·현금영수증 처리 정확도, 석션 및 기구 세척 성실성.
              </p>
              <p>
                <strong className="text-[#18181B]">1~2주차 OJT:</strong> 초진 환자 문진표 접수, 보험 자격조회, 진료실 체어 베드 세팅 및 소모품 재고 발주표 작성.
              </p>
              <p>
                <strong className="text-[#18181B]">3~4주차 리허설:</strong> 피크타임 데스크 대기 환자 안내 멘트, 의료폐기물 전용용기 분리배출 및 일일 마감 정산표 연습.
              </p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
