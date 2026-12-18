import React, { useMemo, useState } from 'react';
import {
  Activity,
  ArrowRight,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  RotateCcw,
  ShieldCheck,
  TrendingUp,
} from 'lucide-react';
import { MainTab, OpsCycleType } from '../types';
import {
  CLINIC_OPS_PLAYBOOKS,
  CLINIC_OPS_ROUTINES,
  PAGE_BANNERS,
} from '../data/mockData';
import { calculateClinicOperationsHealth } from '../utils/calculators';
import { BannerAd } from './BannerAd';

interface ClinicOperationsProps {
  completedOpsTaskIds: string[];
  onToggleOpsTask: (taskId: string) => void;
  onNavigateTab: (tab: MainTab) => void;
}

const CYCLES: Array<'전체' | OpsCycleType> = ['전체', '매월 필수', '분기·반기', '연 1회 법정'];

const BENCHMARK_PRESETS = [
  {
    label: '4체어 단독 초기형',
    chairs: 4,
    rev: 7200,
    labor: 1850,
    lab: 680,
    material: 760,
    fixed: 1050,
  },
  {
    label: '5체어 성장기 표준',
    chairs: 5,
    rev: 10500,
    labor: 2650,
    lab: 950,
    material: 1020,
    fixed: 1350,
  },
  {
    label: '7체어 협진 확장형',
    chairs: 7,
    rev: 16200,
    labor: 4300,
    lab: 1480,
    material: 1620,
    fixed: 2050,
  },
];

export const ClinicOperations: React.FC<ClinicOperationsProps> = ({
  completedOpsTaskIds,
  onToggleOpsTask,
  onNavigateTab,
}) => {
  // Interactive P&L Simulator State
  const [chairs, setChairs] = useState(5);
  const [monthlyRevenueManwon, setMonthlyRevenueManwon] = useState(10500);
  const [monthlyLaborCostManwon, setMonthlyLaborCostManwon] = useState(2650);
  const [monthlyLabCostManwon, setMonthlyLabCostManwon] = useState(950);
  const [monthlyMaterialCostManwon, setMonthlyMaterialCostManwon] = useState(1020);
  const [monthlyRentAndFixedManwon, setMonthlyRentAndFixedManwon] = useState(1350);

  // Interactive Checklist State
  const [cycleFilter, setCycleFilter] = useState<'전체' | OpsCycleType>('전체');
  const [expandedRoutineId, setExpandedRoutineId] = useState<string | null>('ops-m1');

  // Interactive Playbook State
  const [activePlaybookId, setActivePlaybookId] = useState(CLINIC_OPS_PLAYBOOKS[0].id);
  const [checkedPlaybookSteps, setCheckedPlaybookSteps] = useState<Record<string, boolean>>({});

  const health = useMemo(
    () =>
      calculateClinicOperationsHealth({
        chairs,
        monthlyRevenueManwon,
        monthlyLaborCostManwon,
        monthlyLabCostManwon,
        monthlyMaterialCostManwon,
        monthlyRentAndFixedManwon,
      }),
    [
      chairs,
      monthlyRevenueManwon,
      monthlyLaborCostManwon,
      monthlyLabCostManwon,
      monthlyMaterialCostManwon,
      monthlyRentAndFixedManwon,
    ]
  );

  const visibleRoutines = useMemo(() => {
    if (cycleFilter === '전체') return CLINIC_OPS_ROUTINES;
    return CLINIC_OPS_ROUTINES.filter((r) => r.cycle === cycleFilter);
  }, [cycleFilter]);

  const completedCount = useMemo(
    () => CLINIC_OPS_ROUTINES.filter((r) => completedOpsTaskIds.includes(r.id)).length,
    [completedOpsTaskIds]
  );
  const completionPct = Math.round((completedCount / CLINIC_OPS_ROUTINES.length) * 100);

  const activePlaybook = useMemo(
    () => CLINIC_OPS_PLAYBOOKS.find((p) => p.id === activePlaybookId) ?? CLINIC_OPS_PLAYBOOKS[0],
    [activePlaybookId]
  );

  const applyPreset = (preset: (typeof BENCHMARK_PRESETS)[number]) => {
    setChairs(preset.chairs);
    setMonthlyRevenueManwon(preset.rev);
    setMonthlyLaborCostManwon(preset.labor);
    setMonthlyLabCostManwon(preset.lab);
    setMonthlyMaterialCostManwon(preset.material);
    setMonthlyRentAndFixedManwon(preset.fixed);
  };

  const togglePlaybookStep = (key: string) => {
    setCheckedPlaybookSteps((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const positiveMarginWidth = Math.max(0, Math.min(100, health.operatingMarginPct));

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-6 space-y-6 animate-view-enter">
      {/* Header */}
      <div className="pb-4 border-b border-neutral-200 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-[#2563EB] mb-1">
            <Activity className="w-4 h-4" />
            <span>개원 후 지속 성장 워크스페이스</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-bold text-[#0B0F17] tracking-tight">
            병원운영 인텔리전스
          </h1>
          <p className="text-xs sm:text-sm text-[#64748B] mt-1">
            월간 손익·체어 효율 진단부터 매월 반복되는 세무·감염관리·구환 리콜 루틴까지 운영 중인 치과의 핵심 지표를 관리하세요.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => onNavigateTab('calculators')}
            className="px-3.5 py-2 text-xs font-semibold text-[#334155] bg-white border border-neutral-200 hover:bg-neutral-50 rounded-lg transition-all active:scale-[0.98] cursor-pointer"
          >
            병원계산기 (세무·급여)
          </button>
          <button
            type="button"
            onClick={() => onNavigateTab('billing')}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#0F172A] hover:bg-[#2563EB] rounded-lg transition-all active:scale-[0.98] cursor-pointer"
          >
            <span>보험·심사 어드바이저리</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Section 1: Interactive Monthly P&L & Chair Efficiency Diagnostic */}
      <section className="surface-card p-5 sm:p-6 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pb-4 border-b border-neutral-100">
          <div>
            <h2 className="text-base sm:text-lg font-bold text-[#0B0F17]">
              이번 달 경영 지표 · 체어 효율 진단기
            </h2>
            <p className="text-xs text-[#64748B] mt-0.5">
              슬라이더를 움직여 우리 치과의 인건비율·기공료·재료비 비중과 체어당 월 매출을 표준 벤치마크와 즉시 비교하세요.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {BENCHMARK_PRESETS.map((preset) => (
              <button
                key={preset.label}
                type="button"
                onClick={() => applyPreset(preset)}
                className="px-3 py-1.5 text-[11.5px] font-semibold text-[#334155] bg-[#F8FAFC] hover:bg-[#EFF6FF] hover:text-[#1D4ED8] border border-neutral-200 hover:border-[#BFDBFE] rounded-lg transition-all active:scale-[0.98] cursor-pointer"
              >
                {preset.label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => applyPreset(BENCHMARK_PRESETS[1])}
              aria-label="기본값 초기화"
              className="p-1.5 text-[#64748B] hover:text-[#0B0F17] border border-neutral-200 rounded-lg hover:bg-neutral-50 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Interactive Sliders (6 cols) */}
          <div className="lg:col-span-6 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-3.5 bg-[#F8FAFC] border border-neutral-200/80 rounded-xl space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <label htmlFor="ops-chairs" className="font-semibold text-[#0B0F17]">
                    가동 체어 수
                  </label>
                  <span className="font-extrabold text-[#2563EB] tabular-nums">{chairs}대</span>
                </div>
                <input
                  id="ops-chairs"
                  type="range"
                  min={2}
                  max={12}
                  step={1}
                  value={chairs}
                  onChange={(e) => setChairs(Number(e.target.value))}
                  className="w-full"
                />
              </div>

              <div className="p-3.5 bg-[#F8FAFC] border border-neutral-200/80 rounded-xl space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <label htmlFor="ops-rev" className="font-semibold text-[#0B0F17]">
                    월 총매출
                  </label>
                  <span className="font-extrabold text-[#0B0F17] tabular-nums">
                    {monthlyRevenueManwon.toLocaleString()}만원
                  </span>
                </div>
                <input
                  id="ops-rev"
                  type="range"
                  min={3000}
                  max={25000}
                  step={200}
                  value={monthlyRevenueManwon}
                  onChange={(e) => setMonthlyRevenueManwon(Number(e.target.value))}
                  className="w-full"
                />
              </div>
            </div>

            <div className="space-y-3 p-4 border border-neutral-200/80 rounded-xl bg-white">
              {[
                {
                  id: 'ops-labor',
                  label: '월 인건비 (원장 제외 스태프·4대보험)',
                  value: monthlyLaborCostManwon,
                  setter: setMonthlyLaborCostManwon,
                  min: 600,
                  max: 8000,
                  ratio: health.laborCostRatioPct,
                  benchmark: '권장 24~28%',
                },
                {
                  id: 'ops-lab',
                  label: '월 치과기공료',
                  value: monthlyLabCostManwon,
                  setter: setMonthlyLabCostManwon,
                  min: 200,
                  max: 3500,
                  ratio: health.labCostRatioPct,
                  benchmark: '권장 8~10%',
                },
                {
                  id: 'ops-mat',
                  label: '월 치과재료·임플란트 매입',
                  value: monthlyMaterialCostManwon,
                  setter: setMonthlyMaterialCostManwon,
                  min: 200,
                  max: 3500,
                  ratio: health.materialCostRatioPct,
                  benchmark: '권장 9~11%',
                },
                {
                  id: 'ops-fixed',
                  label: '월 임차료·관리비·리스·마케팅',
                  value: monthlyRentAndFixedManwon,
                  setter: setMonthlyRentAndFixedManwon,
                  min: 400,
                  max: 4500,
                  ratio: health.rentAndFixedRatioPct,
                  benchmark: '권장 12~16%',
                },
              ].map((row) => (
                <div key={row.id} className="space-y-1.5">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <label htmlFor={row.id} className="font-semibold text-[#334155]">
                      {row.label}
                    </label>
                    <div className="flex items-center gap-2 tabular-nums">
                      <span className="text-[11px] text-[#64748B]">{row.benchmark}</span>
                      <span className="font-bold text-[#0B0F17]">
                        {row.value.toLocaleString()}만 ({row.ratio}%)
                      </span>
                    </div>
                  </div>
                  <input
                    id={row.id}
                    type="range"
                    min={row.min}
                    max={row.max}
                    step={50}
                    value={row.value}
                    onChange={(e) => row.setter(Number(e.target.value))}
                    className="w-full"
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Live Diagnostic Output (6 cols) */}
          <div className="lg:col-span-6 space-y-4">
            <div className="grid grid-cols-3 gap-3">
              <div className="p-4 rounded-xl bg-[#0F172A] text-white space-y-1">
                <span className="text-[11px] text-neutral-300 block">추정 월 영업이익</span>
                <p className="text-lg sm:text-xl font-extrabold tabular-nums">
                  {health.estimatedOperatingProfitManwon.toLocaleString()}만
                </p>
                <span className="text-[11px] font-semibold text-[#93C5FD] tabular-nums block">
                  이익률 {health.operatingMarginPct}%
                </span>
              </div>

              <div className="p-4 rounded-xl bg-[#F8FAFC] border border-neutral-200 space-y-1">
                <span className="text-[11px] text-[#64748B] block">체어당 월 매출</span>
                <p className="text-lg sm:text-xl font-extrabold text-[#0B0F17] tabular-nums">
                  {health.revenuePerChairManwon.toLocaleString()}만
                </p>
                <span className="text-[11px] text-[#64748B] block">표준 1,800~2,300만</span>
              </div>

              <div className="p-4 rounded-xl bg-[#F8FAFC] border border-neutral-200 space-y-1">
                <span className="text-[11px] text-[#64748B] block">수익 구조 진단</span>
                <p
                  className={`text-base sm:text-lg font-extrabold ${
                    health.healthStatus === '우수'
                      ? 'text-[#15803D]'
                      : health.healthStatus === '적정'
                      ? 'text-[#2563EB]'
                      : 'text-[#DC2626]'
                  }`}
                >
                  {health.healthStatus}
                </p>
                <span className="text-[11px] text-[#64748B] tabular-nums block">
                  비용률 {(100 - health.operatingMarginPct).toFixed(1)}%
                </span>
              </div>
            </div>

            {/* Interactive Live Stacked Expense Bar */}
            <div className="p-4 bg-[#F8FAFC] border border-neutral-200/80 rounded-xl space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-[#0B0F17]">매출 대비 실시간 비용·이익 구성비</span>
                <span className="text-[#64748B] tabular-nums">
                  총지출 {health.totalExpenseManwon.toLocaleString()}만원
                </span>
              </div>
              <div className="h-3.5 w-full rounded-full overflow-hidden flex bg-neutral-200">
                <div
                  className="bg-[#0F172A] transition-all duration-300"
                  style={{ width: `${Math.min(100, health.laborCostRatioPct)}%` }}
                  title={`인건비 ${health.laborCostRatioPct}%`}
                />
                <div
                  className="bg-[#475569] transition-all duration-300"
                  style={{ width: `${Math.min(100, health.labCostRatioPct)}%` }}
                  title={`기공료 ${health.labCostRatioPct}%`}
                />
                <div
                  className="bg-[#94A3B8] transition-all duration-300"
                  style={{ width: `${Math.min(100, health.materialCostRatioPct)}%` }}
                  title={`재료비 ${health.materialCostRatioPct}%`}
                />
                <div
                  className="bg-[#CBD5E1] transition-all duration-300"
                  style={{ width: `${Math.min(100, health.rentAndFixedRatioPct)}%` }}
                  title={`고정비 ${health.rentAndFixedRatioPct}%`}
                />
                <div
                  className="bg-[#2563EB] transition-all duration-300"
                  style={{ width: `${positiveMarginWidth}%` }}
                  title={`영업이익 ${health.operatingMarginPct}%`}
                />
              </div>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-[#475569] tabular-nums">
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-xs bg-[#0F172A]" />
                  인건비 {health.laborCostRatioPct}%
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-xs bg-[#475569]" />
                  기공 {health.labCostRatioPct}%
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-xs bg-[#94A3B8]" />
                  재료 {health.materialCostRatioPct}%
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-xs bg-[#CBD5E1]" />
                  고정비 {health.rentAndFixedRatioPct}%
                </span>
                <span className="inline-flex items-center gap-1.5 font-semibold text-[#2563EB]">
                  <span className="w-2.5 h-2.5 rounded-xs bg-[#2563EB]" />
                  영업이익 {health.operatingMarginPct}%
                </span>
              </div>
            </div>

            {/* Actionable Benchmark Findings */}
            <div className="p-4 border border-neutral-200 rounded-xl bg-white space-y-2">
              <div className="flex items-center gap-1.5 text-xs font-bold text-[#0B0F17]">
                <TrendingUp className="w-4 h-4 text-[#2563EB]" />
                <span>맞춤 경영 브리핑</span>
              </div>
              <ul className="space-y-1.5">
                {health.findings.map((finding, idx) => (
                  <li key={idx} className="text-xs text-[#334155] leading-relaxed flex items-start gap-2">
                    <span className="text-[#2563EB] font-bold mt-0.5">•</span>
                    <span>{finding}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Section 2: Recurring Operations & Statutory Compliance Checklist */}
      <section className="surface-card p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-base sm:text-lg font-bold text-[#0B0F17] flex items-center gap-2">
              <ShieldCheck className="w-4.5 h-4.5 text-[#2563EB]" />
              월간·분기·연간 원내 운영 & 법정의무 루틴 체크리스트
            </h2>
            <p className="text-xs text-[#64748B] mt-0.5">
              세무·감염·방사선·리콜 마감 일정을 클릭해 이번 주기 완료 여부를 체크하세요.
            </p>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <div className="text-right tabular-nums">
              <span className="text-xs font-bold text-[#2563EB]">
                {completedCount} / {CLINIC_OPS_ROUTINES.length} 완료 ({completionPct}%)
              </span>
              <div className="w-32 h-1.5 bg-neutral-200 rounded-full overflow-hidden mt-1">
                <div
                  className="h-full bg-[#2563EB] rounded-full transition-all duration-300"
                  style={{ width: `${completionPct}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Interactive Cycle Filter Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {CYCLES.map((c) => {
            const active = cycleFilter === c;
            return (
              <button
                key={c}
                type="button"
                onClick={() => setCycleFilter(c)}
                className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg border transition-all whitespace-nowrap shrink-0 cursor-pointer active:scale-[0.98] ${
                  active
                    ? 'bg-[#0F172A] text-white border-[#0F172A]'
                    : 'bg-white text-[#64748B] border-neutral-200 hover:border-neutral-300 hover:text-[#0B0F17]'
                }`}
              >
                {c}
              </button>
            );
          })}
        </div>

        <div className="divide-y divide-neutral-100 border border-neutral-200 rounded-xl overflow-hidden bg-white">
          {visibleRoutines.map((item) => {
            const isDone = completedOpsTaskIds.includes(item.id);
            const isExpanded = expandedRoutineId === item.id;
            return (
              <div
                key={item.id}
                className={`transition-colors ${isDone ? 'bg-[#F8FAFC]' : 'bg-white hover:bg-[#FAFBFC]'}`}
              >
                <div className="p-4 flex items-start justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => onToggleOpsTask(item.id)}
                    aria-pressed={isDone}
                    className="flex items-start gap-3 text-left flex-1 cursor-pointer group"
                  >
                    <span
                      className={`mt-0.5 w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-all ${
                        isDone
                          ? 'bg-[#2563EB] border-[#2563EB] text-white scale-100'
                          : 'bg-white border-neutral-300 group-hover:border-[#2563EB]'
                      }`}
                    >
                      {isDone && <Check className="w-3.5 h-3.5 stroke-[2.5]" />}
                    </span>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] font-semibold">
                        <span className="text-[#2563EB]">{item.cycle}</span>
                        <span className="text-[#94A3B8]">·</span>
                        <span className="text-[#475569]">{item.category}</span>
                        <span className="text-[#94A3B8]">·</span>
                        <span className="text-[#0B0F17]">{item.dueRule}</span>
                      </div>
                      <p
                        className={`text-sm font-bold mt-0.5 transition-colors ${
                          isDone ? 'line-through text-[#94A3B8]' : 'text-[#0B0F17]'
                        }`}
                      >
                        {item.title}
                      </p>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setExpandedRoutineId(isExpanded ? null : item.id)}
                    aria-expanded={isExpanded}
                    className="p-1.5 text-[#64748B] hover:text-[#0B0F17] rounded-lg hover:bg-neutral-100 transition-colors cursor-pointer shrink-0"
                  >
                    {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                  </button>
                </div>

                {isExpanded && (
                  <div className="px-4 pb-4 pl-12 text-xs text-[#475569] space-y-1 animate-view-enter">
                    <p className="leading-relaxed">{item.detail}</p>
                    <p className="text-[11px] font-semibold text-[#64748B]">
                      관할·점검 주체: {item.authority}
                    </p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Section 3: Interactive Playbooks for Open Clinics */}
      <section className="surface-card p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-base sm:text-lg font-bold text-[#0B0F17] flex items-center gap-2">
              <BookOpen className="w-4.5 h-4.5 text-[#2563EB]" />
              운영 중 치과 실전 성장 플레이북
            </h2>
            <p className="text-xs text-[#64748B] mt-0.5">
              구환 리콜, 비과잉 상담 동의율, 스태프 근속, 기공·재료 원가 통제 프로토콜을 팀 미팅에 바로 적용하세요.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto border-b border-neutral-200 pb-px">
          {CLINIC_OPS_PLAYBOOKS.map((pb) => {
            const active = pb.id === activePlaybook.id;
            return (
              <button
                key={pb.id}
                type="button"
                onClick={() => setActivePlaybookId(pb.id)}
                className={`relative px-3.5 py-2.5 text-xs sm:text-[13px] font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  active ? 'text-[#2563EB]' : 'text-[#64748B] hover:text-[#0B0F17]'
                }`}
              >
                {pb.tabLabel}
                <span
                  aria-hidden="true"
                  className={`absolute inset-x-0 bottom-0 h-[2px] bg-[#2563EB] transition-transform duration-200 ${
                    active ? 'scale-x-100' : 'scale-x-0'
                  }`}
                />
              </button>
            );
          })}
        </div>

        <div key={activePlaybook.id} className="grid grid-cols-1 lg:grid-cols-12 gap-5 animate-view-enter">
          <div className="lg:col-span-5 space-y-3">
            <span className="text-xs font-bold text-[#2563EB]">{activePlaybook.targetMetric}</span>
            <h3 className="text-base font-bold text-[#0B0F17] leading-snug">
              {activePlaybook.title}
            </h3>
            <p className="text-xs sm:text-[13px] text-[#475569] leading-relaxed">
              {activePlaybook.summary}
            </p>
            <div className="p-3.5 rounded-xl bg-[#EFF6FF] border border-[#BFDBFE] text-xs text-[#1E3A8A] leading-relaxed">
              <strong>현장 적용 팁:</strong> {activePlaybook.actionTip}
            </div>
          </div>

          <div className="lg:col-span-7 space-y-2">
            {activePlaybook.checklist.map((step, idx) => {
              const key = `${activePlaybook.id}-${idx}`;
              const checked = Boolean(checkedPlaybookSteps[key]);
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => togglePlaybookStep(key)}
                  className={`w-full p-3.5 rounded-xl border text-left flex items-start gap-3 transition-all cursor-pointer active:scale-[0.995] ${
                    checked
                      ? 'bg-[#F8FAFC] border-[#BFDBFE]'
                      : 'bg-white border-neutral-200 hover:border-neutral-300'
                  }`}
                >
                  <CheckCircle2
                    className={`w-4 h-4 shrink-0 mt-0.5 transition-colors ${
                      checked ? 'text-[#2563EB]' : 'text-[#CBD5E1]'
                    }`}
                  />
                  <span
                    className={`text-xs sm:text-[13px] leading-relaxed ${
                      checked ? 'line-through text-[#94A3B8]' : 'text-[#0B0F17] font-medium'
                    }`}
                  >
                    {step}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      <BannerAd banner={PAGE_BANNERS.operations} onNavigateTab={onNavigateTab} />
    </div>
  );
};
