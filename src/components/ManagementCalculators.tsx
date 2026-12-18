import React, { useMemo, useState } from 'react';
import {
  Plus,
  Trash2,
  AlertCircle,
  CheckCircle2,
  ArrowRight,
  Compass,
} from 'lucide-react';
import { MainTab } from '../types';
import { PAGE_BANNERS } from '../data/mockData';
import { BannerAd } from './BannerAd';
import {
  calculateDentalInteriorCost,
  calculateDentalTax,
  calculateLaborSeveranceAndLeave,
  calculatePayroll,
  CbctTier,
  ChairTier,
  InteriorGrade,
} from '../utils/calculators';

interface ManagementCalculatorsProps {
  onNavigateTab: (tab: MainTab) => void;
}

type CalcSubTab = 'interior' | 'payroll' | 'labor' | 'tax';

interface ClinicStaffRow {
  id: string;
  role: string;
  mode: 'gross' | 'net';
  amountWon: number;
  overtimeHours: number;
  incentiveWon: number;
}

const SUB_TABS: Array<{ id: CalcSubTab; label: string }> = [
  { id: 'interior', label: '인테리어·개원비용' },
  { id: 'payroll', label: '직원급여 (세전·네트역산)' },
  { id: 'labor', label: '노무·퇴직금·연차' },
  { id: 'tax', label: '세무·종소세 절세' },
];

const CLINIC_PRESETS: Array<{
  label: string;
  pyeong: number;
  chairs: number;
  rooms: number;
  grade: InteriorGrade;
  chairTier: ChairTier;
  cbctTier: CbctTier;
  depositManwon: number;
  monthlyRentManwon: number;
  loanAmountManwon: number;
}> = [
  {
    label: '35평 3체어 · 실속형',
    pyeong: 35,
    chairs: 3,
    rooms: 2,
    grade: '실속형',
    chairTier: '국산 보급형',
    cbctTier: '표준 파노라마·CT',
    depositManwon: 5000,
    monthlyRentManwon: 400,
    loanAmountManwon: 20000,
  },
  {
    label: '48평 5체어 · 스탠다드',
    pyeong: 48,
    chairs: 5,
    rooms: 4,
    grade: '스탠다드',
    chairTier: '국산 프리미엄',
    cbctTier: '표준 파노라마·CT',
    depositManwon: 8000,
    monthlyRentManwon: 650,
    loanAmountManwon: 30000,
  },
  {
    label: '65평 8체어 · 프리미엄',
    pyeong: 65,
    chairs: 8,
    rooms: 6,
    grade: '프리미엄',
    chairTier: '수입 하이엔드',
    cbctTier: '저선량 프리미엄 CT',
    depositManwon: 15000,
    monthlyRentManwon: 1100,
    loanAmountManwon: 50000,
  },
];

export const ManagementCalculators: React.FC<ManagementCalculatorsProps> = ({
  onNavigateTab,
}) => {
  const [subTab, setSubTab] = useState<CalcSubTab>('interior');

  // --- Interior Calculator State ---
  const [intPyeong, setIntPyeong] = useState(48);
  const [intChairs, setIntChairs] = useState(5);
  const [intRooms, setIntRooms] = useState(4);
  const [intGrade, setIntGrade] = useState<InteriorGrade>('스탠다드');
  const [intDemo, setIntDemo] = useState(true);
  const [intLead, setIntLead] = useState(true);
  const [intHvac, setIntHvac] = useState(true);
  const [intSignage, setIntSignage] = useState(true);
  const [chairTier, setChairTier] = useState<ChairTier>('국산 프리미엄');
  const [cbctTier, setCbctTier] = useState<CbctTier>('표준 파노라마·CT');
  const [includeScanner, setIncludeScanner] = useState(true);
  const [depositManwon, setDepositManwon] = useState(8000);
  const [monthlyRentManwon, setMonthlyRentManwon] = useState(650);
  const [loanAmountManwon, setLoanAmountManwon] = useState(30000);
  const [loanRatePct, setLoanRatePct] = useState(4.7);
  const [loanYears, setLoanYears] = useState(5);

  const interiorResult = useMemo(
    () =>
      calculateDentalInteriorCost({
        pyeong: intPyeong,
        chairs: intChairs,
        roomsCount: intRooms,
        grade: intGrade,
        includeDemolition: intDemo,
        includeLeadShielding: intLead,
        includeHvac: intHvac,
        includeSignage: intSignage,
        chairTier,
        cbctTier,
        includeScanner,
        depositManwon,
        monthlyRentManwon,
        loanAmountManwon,
        loanAnnualRatePct: loanRatePct,
        loanYears,
      }),
    [
      intPyeong,
      intChairs,
      intRooms,
      intGrade,
      intDemo,
      intLead,
      intHvac,
      intSignage,
      chairTier,
      cbctTier,
      includeScanner,
      depositManwon,
      monthlyRentManwon,
      loanAmountManwon,
      loanRatePct,
      loanYears,
    ]
  );

  // --- Payroll Calculator State ---
  const [payMode, setPayMode] = useState<'gross' | 'net'>('net');
  const [payAmountWon, setPayAmountWon] = useState(3_000_000);
  const [mealNonTaxWon, setMealNonTaxWon] = useState(200_000);
  const [carNonTaxWon, setCarNonTaxWon] = useState(0);
  const [overtimeHours, setOvertimeHours] = useState(8);
  const [incentiveWon, setIncentiveWon] = useState(200_000);
  const [dependents, setDependents] = useState(1);
  const [isFiveOrMore, setIsFiveOrMore] = useState(true);
  const [clinicMonthlyRevManwon, setClinicMonthlyRevManwon] = useState(8500);
  const [staffRoster, setStaffRoster] = useState<ClinicStaffRow[]>([
    { id: 'st-1', role: '총괄 실장 (7년차)', mode: 'net', amountWon: 3_600_000, overtimeHours: 4, incentiveWon: 400_000 },
    { id: 'st-2', role: '치과위생사 A (4년차)', mode: 'net', amountWon: 3_000_000, overtimeHours: 8, incentiveWon: 200_000 },
    { id: 'st-3', role: '치과위생사 B (2년차)', mode: 'gross', amountWon: 3_100_000, overtimeHours: 6, incentiveWon: 100_000 },
    { id: 'st-4', role: '데스크 코디/조무사', mode: 'gross', amountWon: 2_650_000, overtimeHours: 4, incentiveWon: 0 },
  ]);
  const [newStaffRole, setNewStaffRole] = useState('치과위생사 (신규)');

  const payrollResult = useMemo(
    () =>
      calculatePayroll({
        mode: payMode,
        amountWon: payAmountWon,
        nonTaxableMealWon: mealNonTaxWon,
        nonTaxableCarWon: carNonTaxWon,
        overtimeHoursMonthly: overtimeHours,
        incentiveWon,
        dependentsCount: dependents,
        isFiveOrMoreStaff: isFiveOrMore,
      }),
    [payMode, payAmountWon, mealNonTaxWon, carNonTaxWon, overtimeHours, incentiveWon, dependents, isFiveOrMore]
  );

  const rosterSummary = useMemo(() => {
    const computed = staffRoster.map((row) => ({
      ...row,
      calc: calculatePayroll({
        mode: row.mode,
        amountWon: row.amountWon,
        nonTaxableMealWon: 200_000,
        nonTaxableCarWon: 0,
        overtimeHoursMonthly: row.overtimeHours,
        incentiveWon: row.incentiveWon,
        dependentsCount: 1,
        isFiveOrMoreStaff: staffRoster.length >= 5 || isFiveOrMore,
      }),
    }));
    const totalEmployerCost = computed.reduce((s, r) => s + r.calc.totalEmployerCostWon, 0);
    const totalGross = computed.reduce((s, r) => s + r.calc.totalGrossWon, 0);
    const laborRatioPct =
      clinicMonthlyRevManwon > 0
        ? Number(((totalEmployerCost / (clinicMonthlyRevManwon * 10000)) * 100).toFixed(1))
        : 0;
    return { computed, totalEmployerCost, totalGross, laborRatioPct };
  }, [staffRoster, clinicMonthlyRevManwon, isFiveOrMore]);

  // --- Labor Calculator State ---
  const [labStartDate, setLabStartDate] = useState('2024-03-01');
  const [labEndDate, setLabEndDate] = useState('2026-12-16');
  const [labMonthlyGross, setLabMonthlyGross] = useState(3_450_000);
  const [labAnnualBonus, setLabAnnualBonus] = useState(1_800_000);
  const [labWeeklyHours, setLabWeeklyHours] = useState(40);
  const [labUsedLeave, setLabUsedLeave] = useState(6);
  const [labFiveOrMore, setLabFiveOrMore] = useState(true);
  const [laborRiskChecks, setLaborRiskChecks] = useState<Record<string, boolean>>({
    contract: true,
    payslip: true,
    breaktime: false,
    annualNotice: false,
    overtimeLog: true,
  });

  const laborResult = useMemo(
    () =>
      calculateLaborSeveranceAndLeave({
        startDate: labStartDate,
        endDate: labEndDate,
        monthlyGrossWon: labMonthlyGross,
        annualBonusWon: labAnnualBonus,
        weeklyHours: labWeeklyHours,
        usedLeaveDays: labUsedLeave,
        isFiveOrMoreStaff: labFiveOrMore,
      }),
    [labStartDate, labEndDate, labMonthlyGross, labAnnualBonus, labWeeklyHours, labUsedLeave, labFiveOrMore]
  );

  // --- Tax Simulator State ---
  const [taxInsuredRev, setTaxInsuredRev] = useState(36_000);
  const [taxNonInsuredRev, setTaxNonInsuredRev] = useState(54_000);
  const [taxCosmeticRev, setTaxCosmeticRev] = useState(4_400);
  const [taxPayroll, setTaxPayroll] = useState(25_500);
  const [taxRent, setTaxRent] = useState(7_800);
  const [taxLabMaterial, setTaxLabMaterial] = useState(18_500);
  const [taxDepOther, setTaxDepOther] = useState(8_200);
  const [taxDependents, setTaxDependents] = useState(2);
  const [taxYellowUmbrella, setTaxYellowUmbrella] = useState(400);
  const [taxPension, setTaxPension] = useState(900);

  const taxResult = useMemo(
    () =>
      calculateDentalTax({
        annualInsuredRevManwon: taxInsuredRev,
        annualNonInsuredExemptManwon: taxNonInsuredRev,
        annualCosmeticTaxableManwon: taxCosmeticRev,
        annualPayrollManwon: taxPayroll,
        annualRentManwon: taxRent,
        annualLabAndMaterialManwon: taxLabMaterial,
        annualDepreciationAndOtherManwon: taxDepOther,
        dependentsCount: taxDependents,
        yellowUmbrellaAnnualManwon: taxYellowUmbrella,
        pensionSavingsAnnualManwon: taxPension,
      }),
    [
      taxInsuredRev,
      taxNonInsuredRev,
      taxCosmeticRev,
      taxPayroll,
      taxRent,
      taxLabMaterial,
      taxDepOther,
      taxDependents,
      taxYellowUmbrella,
      taxPension,
    ]
  );

  const applyPreset = (p: (typeof CLINIC_PRESETS)[number]) => {
    setIntPyeong(p.pyeong);
    setIntChairs(p.chairs);
    setIntRooms(p.rooms);
    setIntGrade(p.grade);
    setChairTier(p.chairTier);
    setCbctTier(p.cbctTier);
    setDepositManwon(p.depositManwon);
    setMonthlyRentManwon(p.monthlyRentManwon);
    setLoanAmountManwon(p.loanAmountManwon);
  };

  // Breakdown proportions for interactive bars
  const interiorOtherTotal =
    depositManwon + interiorResult.initialConsumablesManwon + interiorResult.workingCapital3MoManwon;
  const grandTotalSafe = Math.max(1, interiorResult.grandTotalOpeningManwon);
  const pctInterior = Math.round((interiorResult.interiorTotalManwon / grandTotalSafe) * 100);
  const pctEquip = Math.round((interiorResult.equipmentTotalManwon / grandTotalSafe) * 100);
  const pctOther = Math.max(0, 100 - pctInterior - pctEquip);

  const payEmployerSafe = Math.max(1, payrollResult.totalEmployerCostWon);
  const payNetPct = Math.round((payrollResult.netPayWon / payEmployerSafe) * 100);
  const payDedPct = Math.round((payrollResult.totalDeductionsWon / payEmployerSafe) * 100);
  const payBossPct = Math.max(0, 100 - payNetPct - payDedPct);

  const laborCheckedCount = Object.values(laborRiskChecks).filter(Boolean).length;

  const taxSupplySafe = Math.max(1, taxResult.grossSupplyRevenueManwon);
  const taxExpensePct = Math.min(100, Math.round((taxResult.totalExpensesManwon / taxSupplySafe) * 100));
  const taxTaxPct = Math.min(100 - taxExpensePct, Math.round((taxResult.totalTaxBurdenManwon / taxSupplySafe) * 100));
  const taxNetPct = Math.max(0, 100 - taxExpensePct - taxTaxPct);

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-6 space-y-6 animate-view-enter">
      {/* Header */}
      <div className="pb-4 border-b border-neutral-200 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-[#111827] tracking-tight">
            병원계산기 · 개원 · 급여 · 노무 · 세무
          </h1>
          <p className="text-xs sm:text-sm text-[#6B7280] mt-1">
            치과 개원 인테리어 원가, 직원 네트제 역산, 퇴직금·연차, 병의원 종합소득세 실전 계산
          </p>
        </div>
        <button
          type="button"
          onClick={() => onNavigateTab('roadmap')}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#2563EB] bg-white hover:bg-[#EFF6FF] border border-[#2563EB]/25 rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          <Compass className="w-3.5 h-3.5" />
          <span>개원 마스터 로드맵 보기</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Clean Underline Sub-Navigation */}
      <div className="flex items-center gap-1 overflow-x-auto border-b border-neutral-200">
        {SUB_TABS.map((tab) => {
          const active = subTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSubTab(tab.id)}
              className={`relative px-4 py-2.5 text-[13px] font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                active ? 'text-[#2563EB]' : 'text-[#6B7280] hover:text-[#111827]'
              }`}
            >
              {tab.label}
              {active && (
                <span className="absolute bottom-0 left-2 right-2 h-[2.5px] bg-[#2563EB] rounded-full" />
              )}
            </button>
          );
        })}
      </div>

      {/* TAB 1: 인테리어 & 개원 초기투자 계산기 */}
      {subTab === 'interior' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Controls (5 cols) */}
          <div className="lg:col-span-5 surface-card p-5 space-y-4">
            <div>
              <h2 className="text-sm font-bold text-[#111827]">치과 공간·장비·대출 파라미터</h2>
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {CLINIC_PRESETS.map((preset) => {
                  const selected =
                    intPyeong === preset.pyeong &&
                    intChairs === preset.chairs &&
                    intGrade === preset.grade;
                  return (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() => applyPreset(preset)}
                      className={`px-2.5 py-1 text-[11px] font-semibold rounded-md border transition-colors cursor-pointer ${
                        selected
                          ? 'bg-[#2563EB] text-white border-[#2563EB]'
                          : 'bg-[#F9FAFB] text-[#4B5563] border-neutral-200 hover:border-neutral-300'
                      }`}
                    >
                      {preset.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label htmlFor="int-pyeong" className="block text-xs font-semibold text-[#111827] mb-1">
                  전용 평수
                </label>
                <input
                  id="int-pyeong"
                  type="number"
                  min={15}
                  max={200}
                  value={intPyeong}
                  onChange={(e) => setIntPyeong(Number(e.target.value))}
                  className="w-full px-2.5 py-1.5 text-sm bg-[#F9FAFB] border border-neutral-200 rounded-lg tabular-nums focus:outline-none focus:border-[#2563EB]"
                />
              </div>
              <div>
                <label htmlFor="int-chairs" className="block text-xs font-semibold text-[#111827] mb-1">
                  체어 대수
                </label>
                <input
                  id="int-chairs"
                  type="number"
                  min={1}
                  max={20}
                  value={intChairs}
                  onChange={(e) => setIntChairs(Number(e.target.value))}
                  className="w-full px-2.5 py-1.5 text-sm bg-[#F9FAFB] border border-neutral-200 rounded-lg tabular-nums focus:outline-none focus:border-[#2563EB]"
                />
              </div>
              <div>
                <label htmlFor="int-rooms" className="block text-xs font-semibold text-[#111827] mb-1">
                  별실 개수
                </label>
                <input
                  id="int-rooms"
                  type="number"
                  min={1}
                  max={12}
                  value={intRooms}
                  onChange={(e) => setIntRooms(Number(e.target.value))}
                  className="w-full px-2.5 py-1.5 text-sm bg-[#F9FAFB] border border-neutral-200 rounded-lg tabular-nums focus:outline-none focus:border-[#2563EB]"
                />
              </div>
            </div>

            <div>
              <span className="block text-xs font-semibold text-[#111827] mb-1.5">인테리어 마감 등급</span>
              <div className="grid grid-cols-3 gap-1.5 p-1 bg-[#F4F5F7] rounded-lg">
                {(['실속형', '스탠다드', '프리미엄'] as InteriorGrade[]).map((g) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => setIntGrade(g)}
                    className={`py-1.5 text-xs font-semibold rounded-md transition-all cursor-pointer ${
                      intGrade === g ? 'bg-white text-[#111827] shadow-sm' : 'text-[#6B7280]'
                    }`}
                  >
                    {g}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs">
              {[
                { label: '기존 철거·바닥 레벨링', checked: intDemo, set: setIntDemo },
                { label: '방사선실 납차폐 공사', checked: intLead, set: setIntLead },
                { label: '시스템 냉난방·전열교환', checked: intHvac, set: setIntHvac },
                { label: '외부 채널간판·사인물', checked: intSignage, set: setIntSignage },
              ].map((opt) => (
                <label
                  key={opt.label}
                  className="flex items-center gap-2 p-2.5 bg-[#F9FAFB] border border-neutral-200/80 rounded-lg hover:border-neutral-300 transition-colors cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={opt.checked}
                    onChange={(e) => opt.set(e.target.checked)}
                    className="accent-[#2563EB]"
                  />
                  <span>{opt.label}</span>
                </label>
              ))}
            </div>

            <div className="pt-3 border-t border-neutral-100 space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="chair-tier" className="block text-xs font-semibold text-[#111827] mb-1">
                    유니트체어 등급
                  </label>
                  <select
                    id="chair-tier"
                    value={chairTier}
                    onChange={(e) => setChairTier(e.target.value as ChairTier)}
                    className="w-full px-2.5 py-1.5 text-xs bg-[#F9FAFB] border border-neutral-200 rounded-lg"
                  >
                    <option value="국산 보급형">국산 보급형 (1,600만/대)</option>
                    <option value="국산 프리미엄">국산 프리미엄 (2,300만/대)</option>
                    <option value="수입 하이엔드">수입 하이엔드 (4,200만/대)</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="cbct-tier" className="block text-xs font-semibold text-[#111827] mb-1">
                    CT·파노라마
                  </label>
                  <select
                    id="cbct-tier"
                    value={cbctTier}
                    onChange={(e) => setCbctTier(e.target.value as CbctTier)}
                    className="w-full px-2.5 py-1.5 text-xs bg-[#F9FAFB] border border-neutral-200 rounded-lg"
                  >
                    <option value="없음 (기존/리퍼)">없음 / 리퍼</option>
                    <option value="표준 파노라마·CT">표준형 (3,800만)</option>
                    <option value="저선량 프리미엄 CT">저선량 프리미엄 (5,800만)</option>
                  </select>
                </div>
              </div>

              <label className="flex items-center gap-2 text-xs font-medium text-[#111827] cursor-pointer">
                <input
                  type="checkbox"
                  checked={includeScanner}
                  onChange={(e) => setIncludeScanner(e.target.checked)}
                  className="accent-[#2563EB]"
                />
                무선 구강스캐너 패키지 포함 (+2,400만원)
              </label>
            </div>

            <div className="pt-3 border-t border-neutral-100 grid grid-cols-2 gap-3 text-xs">
              <div>
                <label htmlFor="int-dep" className="block font-semibold text-[#111827] mb-1">
                  임대 보증금 (만원)
                </label>
                <input
                  id="int-dep"
                  type="number"
                  step={500}
                  value={depositManwon}
                  onChange={(e) => setDepositManwon(Number(e.target.value))}
                  className="w-full px-2.5 py-1.5 bg-[#F9FAFB] border border-neutral-200 rounded-lg tabular-nums"
                />
              </div>
              <div>
                <label htmlFor="int-rent" className="block font-semibold text-[#111827] mb-1">
                  월 임대료 (만원)
                </label>
                <input
                  id="int-rent"
                  type="number"
                  step={50}
                  value={monthlyRentManwon}
                  onChange={(e) => setMonthlyRentManwon(Number(e.target.value))}
                  className="w-full px-2.5 py-1.5 bg-[#F9FAFB] border border-neutral-200 rounded-lg tabular-nums"
                />
              </div>
              <div>
                <label htmlFor="int-loan" className="block font-semibold text-[#111827] mb-1">
                  닥터론 대출금 (만원)
                </label>
                <input
                  id="int-loan"
                  type="number"
                  step={1000}
                  value={loanAmountManwon}
                  onChange={(e) => setLoanAmountManwon(Number(e.target.value))}
                  className="w-full px-2.5 py-1.5 bg-[#F9FAFB] border border-neutral-200 rounded-lg tabular-nums"
                />
              </div>
              <div>
                <label htmlFor="int-rate" className="block font-semibold text-[#111827] mb-1">
                  대출 연이자 (%) / {loanYears}년
                </label>
                <div className="flex gap-1.5">
                  <input
                    id="int-rate"
                    type="number"
                    step={0.1}
                    value={loanRatePct}
                    onChange={(e) => setLoanRatePct(Number(e.target.value))}
                    className="w-1/2 px-2 py-1.5 bg-[#F9FAFB] border border-neutral-200 rounded-lg tabular-nums"
                  />
                  <input
                    type="number"
                    min={1}
                    max={10}
                    aria-label="대출 상환 연수"
                    value={loanYears}
                    onChange={(e) => setLoanYears(Number(e.target.value))}
                    className="w-1/2 px-2 py-1.5 bg-[#F9FAFB] border border-neutral-200 rounded-lg tabular-nums"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Results (7 cols) */}
          <div className="lg:col-span-7 space-y-4">
            <div className="surface-card grid grid-cols-2 sm:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-neutral-200">
              <div className="p-4">
                <span className="text-xs text-[#6B7280]">인테리어 합계</span>
                <p className="mt-1 text-lg font-extrabold text-[#111827] tabular-nums">
                  {(interiorResult.interiorTotalManwon / 10000).toFixed(2)}억
                </p>
                <span className="text-xs text-[#9CA3AF] tabular-nums">
                  평당 {interiorResult.perPyeongManwon}만원
                </span>
              </div>
              <div className="p-4">
                <span className="text-xs text-[#6B7280]">총 개원 투자금</span>
                <p className="mt-1 text-lg font-extrabold text-[#2563EB] tabular-nums">
                  {(interiorResult.grandTotalOpeningManwon / 10000).toFixed(2)}억
                </p>
                <span className="text-xs text-[#9CA3AF]">3개월 운전자금 포함</span>
              </div>
              <div className="p-4">
                <span className="text-xs text-[#6B7280]">필요 자기자본</span>
                <p className="mt-1 text-lg font-extrabold text-[#111827] tabular-nums">
                  {(interiorResult.selfCapitalNeededManwon / 10000).toFixed(2)}억
                </p>
                <span className="text-xs text-[#9CA3AF]">대출 차감 후 현금</span>
              </div>
              <div className="p-4">
                <span className="text-xs text-[#6B7280]">월 원리금 상환</span>
                <p className="mt-1 text-lg font-extrabold text-[#111827] tabular-nums">
                  {interiorResult.monthlyLoanPaymentManwon.toLocaleString()}만
                </p>
                <span className="text-xs text-[#9CA3AF] tabular-nums">
                  월 감가 {interiorResult.monthlyDepreciationManwon}만
                </span>
              </div>
            </div>

            {/* Live Capital Proportion Bar */}
            <div className="surface-card p-5 space-y-2.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-[#111827]">총 개원 투자금 구성 비중</span>
                <span className="text-[#6B7280] tabular-nums">
                  자기자본 {Math.round((interiorResult.selfCapitalNeededManwon / grandTotalSafe) * 100)}% · 대출{' '}
                  {Math.max(0, 100 - Math.round((interiorResult.selfCapitalNeededManwon / grandTotalSafe) * 100))}%
                </span>
              </div>
              <div className="h-3 w-full rounded-full overflow-hidden flex bg-[#F3F4F6]">
                <div
                  className="bg-[#111827] transition-all duration-500 ease-out"
                  style={{ width: `${pctInterior}%` }}
                />
                <div
                  className="bg-[#2563EB] transition-all duration-500 ease-out"
                  style={{ width: `${pctEquip}%` }}
                />
                <div
                  className="bg-[#94A3B8] transition-all duration-500 ease-out"
                  style={{ width: `${pctOther}%` }}
                />
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#4B5563] tabular-nums">
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-[#111827]" />
                  인테리어·설비 {pctInterior}%
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-[#2563EB]" />
                  체어·CT·의료장비 {pctEquip}%
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-[#94A3B8]" />
                  보증금·초도재고·운전자금 {pctOther}%
                </span>
              </div>
            </div>

            <div className="surface-card overflow-hidden">
              <div className="px-5 py-3 bg-[#F9FAFB] border-b border-neutral-200 flex items-center justify-between">
                <h3 className="text-xs font-bold text-[#111827]">인테리어·설비·개원 자금 상세 산출 내역</h3>
                <span className="text-xs text-[#6B7280] tabular-nums">단위: 만원</span>
              </div>
              <div className="divide-y divide-neutral-100 text-xs">
                {interiorResult.interiorItems.map((item) => (
                  <div key={item.label} className="px-5 py-3 flex items-center justify-between gap-4">
                    <div>
                      <p className="font-semibold text-[#111827]">{item.label}</p>
                      <p className="text-[#6B7280]">{item.note}</p>
                    </div>
                    <span className="font-bold text-[#111827] tabular-nums shrink-0">
                      {item.amountManwon.toLocaleString()}만원
                    </span>
                  </div>
                ))}
                <div className="px-5 py-3 flex items-center justify-between bg-[#F9FAFB]/70">
                  <span className="font-semibold text-[#111827]">치과 의료장비 일괄 (체어·CT·스캐너·기계실)</span>
                  <span className="font-bold text-[#111827] tabular-nums">
                    {interiorResult.equipmentTotalManwon.toLocaleString()}만원
                  </span>
                </div>
                <div className="px-5 py-3 flex items-center justify-between">
                  <span className="font-semibold text-[#111827]">보증금 + 초도재료비 + 3개월 운전자금</span>
                  <span className="font-bold text-[#111827] tabular-nums">
                    {interiorOtherTotal.toLocaleString()}만원
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: 직원 급여 & 네트제 역산 + 전체 병원 인건비 */}
      {subTab === 'payroll' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-5 surface-card p-5 space-y-4">
              <h2 className="text-sm font-bold text-[#111827]">1인 급여 명세 · 네트제 역산기</h2>

              <div className="grid grid-cols-2 gap-1 p-1 bg-[#F4F5F7] rounded-lg">
                <button
                  type="button"
                  onClick={() => setPayMode('net')}
                  className={`py-1.5 text-xs font-semibold rounded-md transition-all cursor-pointer ${
                    payMode === 'net' ? 'bg-white text-[#2563EB] shadow-sm' : 'text-[#6B7280]'
                  }`}
                >
                  실수령(네트) 기준 역산
                </button>
                <button
                  type="button"
                  onClick={() => setPayMode('gross')}
                  className={`py-1.5 text-xs font-semibold rounded-md transition-all cursor-pointer ${
                    payMode === 'gross' ? 'bg-white text-[#111827] shadow-sm' : 'text-[#6B7280]'
                  }`}
                >
                  세전 계약급여 기준
                </button>
              </div>

              <div>
                <label htmlFor="pay-amount" className="block text-xs font-semibold text-[#111827] mb-1">
                  {payMode === 'net' ? '목표 월 실수령액 (원)' : '계약 세전 기본급 (원)'}
                </label>
                <input
                  id="pay-amount"
                  type="number"
                  step={50000}
                  value={payAmountWon}
                  onChange={(e) => setPayAmountWon(Number(e.target.value))}
                  className="w-full px-3 py-2 text-sm bg-[#F9FAFB] border border-neutral-200 rounded-lg tabular-nums focus:outline-none focus:border-[#2563EB]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div>
                  <label htmlFor="pay-meal" className="block font-semibold text-[#111827] mb-1">
                    비과세 식대 (최대 20만)
                  </label>
                  <input
                    id="pay-meal"
                    type="number"
                    step={50000}
                    max={200000}
                    value={mealNonTaxWon}
                    onChange={(e) => setMealNonTaxWon(Number(e.target.value))}
                    className="w-full px-2.5 py-1.5 bg-[#F9FAFB] border border-neutral-200 rounded-lg tabular-nums"
                  />
                </div>
                <div>
                  <label htmlFor="pay-car" className="block font-semibold text-[#111827] mb-1">
                    자가운전보조금 (비과세)
                  </label>
                  <input
                    id="pay-car"
                    type="number"
                    step={50000}
                    max={200000}
                    value={carNonTaxWon}
                    onChange={(e) => setCarNonTaxWon(Number(e.target.value))}
                    className="w-full px-2.5 py-1.5 bg-[#F9FAFB] border border-neutral-200 rounded-lg tabular-nums"
                  />
                </div>
                <div>
                  <label htmlFor="pay-ot" className="block font-semibold text-[#111827] mb-1">
                    월 야간·토요 연장 (시간)
                  </label>
                  <input
                    id="pay-ot"
                    type="number"
                    min={0}
                    max={60}
                    value={overtimeHours}
                    onChange={(e) => setOvertimeHours(Number(e.target.value))}
                    className="w-full px-2.5 py-1.5 bg-[#F9FAFB] border border-neutral-200 rounded-lg tabular-nums"
                  />
                </div>
                <div>
                  <label htmlFor="pay-inc" className="block font-semibold text-[#111827] mb-1">
                    월 인센티브·수당 (원)
                  </label>
                  <input
                    id="pay-inc"
                    type="number"
                    step={50000}
                    value={incentiveWon}
                    onChange={(e) => setIncentiveWon(Number(e.target.value))}
                    className="w-full px-2.5 py-1.5 bg-[#F9FAFB] border border-neutral-200 rounded-lg tabular-nums"
                  />
                </div>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-neutral-100 text-xs">
                <label className="inline-flex items-center gap-2 cursor-pointer font-semibold text-[#111827]">
                  <input
                    type="checkbox"
                    checked={isFiveOrMore}
                    onChange={(e) => setIsFiveOrMore(e.target.checked)}
                    className="accent-[#2563EB]"
                  />
                  상시 5인 이상 사업장 (연장 1.5배)
                </label>
                <div className="flex items-center gap-1.5">
                  <label htmlFor="pay-dep" className="text-[#6B7280]">부양가족</label>
                  <input
                    id="pay-dep"
                    type="number"
                    min={1}
                    max={8}
                    value={dependents}
                    onChange={(e) => setDependents(Number(e.target.value))}
                    className="w-12 px-2 py-1 bg-[#F9FAFB] border border-neutral-200 rounded-lg tabular-nums"
                  />
                </div>
              </div>
            </div>

            <div className="lg:col-span-7 space-y-4">
              <div className="surface-card grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-neutral-200">
                <div className="p-4">
                  <span className="text-xs text-[#6B7280]">근로계약서 세전 총급여</span>
                  <p className="mt-1 text-xl font-extrabold text-[#111827] tabular-nums">
                    {payrollResult.totalGrossWon.toLocaleString()}원
                  </p>
                  <span className="text-xs text-[#9CA3AF] tabular-nums">
                    기본 {payrollResult.baseGrossWon.toLocaleString()}원
                  </span>
                </div>
                <div className="p-4">
                  <span className="text-xs text-[#6B7280]">직원 실수령액 (세후)</span>
                  <p className="mt-1 text-xl font-extrabold text-[#16A34A] tabular-nums">
                    {payrollResult.netPayWon.toLocaleString()}원
                  </p>
                  <span className="text-xs text-[#9CA3AF] tabular-nums">
                    공제합계 -{payrollResult.totalDeductionsWon.toLocaleString()}원
                  </span>
                </div>
                <div className="p-4">
                  <span className="text-xs text-[#6B7280]">원장 실제 총 부담액</span>
                  <p className="mt-1 text-xl font-extrabold text-[#2563EB] tabular-nums">
                    {payrollResult.totalEmployerCostWon.toLocaleString()}원
                  </p>
                  <span className="text-xs text-[#9CA3AF]">사업주 4대보험+퇴직적립</span>
                </div>
              </div>

              {/* Employer Cost Breakdown Bar */}
              <div className="surface-card p-5 space-y-2.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-[#111827]">원장 총 부담액 구조</span>
                  <span className="text-[#6B7280] tabular-nums">
                    실수령 {payNetPct}% · 근로자공제 {payDedPct}% · 사업주추가 {payBossPct}%
                  </span>
                </div>
                <div className="h-3 w-full rounded-full overflow-hidden flex bg-[#F3F4F6]">
                  <div className="bg-[#16A34A] transition-all duration-500 ease-out" style={{ width: `${payNetPct}%` }} />
                  <div className="bg-[#94A3B8] transition-all duration-500 ease-out" style={{ width: `${payDedPct}%` }} />
                  <div className="bg-[#2563EB] transition-all duration-500 ease-out" style={{ width: `${payBossPct}%` }} />
                </div>
              </div>

              <div className="surface-card overflow-hidden">
                <div className="px-5 py-3 bg-[#F9FAFB] border-b border-neutral-200 text-xs font-bold text-[#111827]">
                  4대보험 · 근로소득세 · 사업주 부담 상세 내역 (2025/2026 요율)
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 divide-y sm:divide-y-0 sm:divide-x divide-neutral-200 text-xs tabular-nums">
                  <div className="p-4 space-y-2">
                    <p className="font-bold text-[#111827] pb-1 border-b border-neutral-100">근로자 공제 항목</p>
                    <div className="flex justify-between">
                      <span className="text-[#6B7280]">국민연금 (4.5%)</span>
                      <span>{payrollResult.nationalPensionWon.toLocaleString()}원</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#6B7280]">건강보험 (3.545%)</span>
                      <span>{payrollResult.healthInsuranceWon.toLocaleString()}원</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#6B7280]">장기요양보험 (건강의 12.95%)</span>
                      <span>{payrollResult.longTermCareWon.toLocaleString()}원</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#6B7280]">고용보험 (0.9%)</span>
                      <span>{payrollResult.employmentInsuranceWon.toLocaleString()}원</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#6B7280]">근로소득세 + 지방소득세(10%)</span>
                      <span>
                        {(payrollResult.incomeTaxWon + payrollResult.localIncomeTaxWon).toLocaleString()}원
                      </span>
                    </div>
                  </div>

                  <div className="p-4 space-y-2">
                    <p className="font-bold text-[#111827] pb-1 border-b border-neutral-100">병원(원장) 추가 지출</p>
                    <div className="flex justify-between">
                      <span className="text-[#6B7280]">비과세 급여 (소득세·4대보험 절감)</span>
                      <span>{payrollResult.nonTaxableTotalWon.toLocaleString()}원</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#6B7280]">연장·야간 가산수당 ({overtimeHours}h)</span>
                      <span>{payrollResult.overtimePayWon.toLocaleString()}원</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#6B7280]">사업주 부담 4대보험·산재</span>
                      <span>{payrollResult.employerInsuranceWon.toLocaleString()}원</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#6B7280]">월 퇴직금 적립 (총급여 1/12)</span>
                      <span>{payrollResult.monthlySeveranceReserveWon.toLocaleString()}원</span>
                    </div>
                    <div className="flex justify-between pt-2 border-t border-neutral-100 font-bold text-[#2563EB]">
                      <span>원장 1인당 실부담 총액</span>
                      <span>{payrollResult.totalEmployerCostWon.toLocaleString()}원</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Clinic Total Payroll Simulator */}
          <section className="surface-card overflow-hidden">
            <div className="p-4 sm:px-5 bg-[#F9FAFB] border-b border-neutral-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-bold text-[#111827]">우리 치과 전체 스태프 월 인건비 & 매출대비 인건비율 진단</h3>
                <p className="text-xs text-[#6B7280]">권장 치과 인건비 비율: 매출 대비 22% ~ 27% 이하</p>
              </div>
              <div className="flex items-center gap-2 text-xs">
                <label htmlFor="clinic-rev" className="text-[#6B7280]">월 목표매출 (만원):</label>
                <input
                  id="clinic-rev"
                  type="number"
                  step={500}
                  value={clinicMonthlyRevManwon}
                  onChange={(e) => setClinicMonthlyRevManwon(Number(e.target.value))}
                  className="w-24 px-2.5 py-1 bg-white border border-neutral-200 rounded-lg tabular-nums"
                />
              </div>
            </div>

            {/* Labor Ratio Benchmark Bar */}
            <div className="px-5 py-3 border-b border-neutral-100 bg-white space-y-1.5">
              <div className="flex items-center justify-between text-xs tabular-nums">
                <span className="text-[#6B7280]">인건비 비중 게이지 (적정 22~27%)</span>
                <strong
                  className={
                    rosterSummary.laborRatioPct > 28 ? 'text-[#DC2626]' : 'text-[#16A34A]'
                  }
                >
                  현재 {rosterSummary.laborRatioPct}%
                </strong>
              </div>
              <div className="relative h-2.5 w-full bg-[#F3F4F6] rounded-full overflow-hidden">
                <div
                  className="absolute top-0 bottom-0 bg-[#16A34A]/15 border-x border-[#16A34A]/40"
                  style={{ left: '55%', width: '12.5%' }}
                />
                <div
                  className={`h-full rounded-full transition-all duration-500 ease-out ${
                    rosterSummary.laborRatioPct > 28 ? 'bg-[#DC2626]' : 'bg-[#2563EB]'
                  }`}
                  style={{ width: `${Math.min(100, (rosterSummary.laborRatioPct / 40) * 100)}%` }}
                />
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead>
                  <tr className="border-b border-neutral-200 text-[#6B7280]">
                    <th className="py-2.5 px-4">직책/연차</th>
                    <th className="py-2.5 px-4">계약방식</th>
                    <th className="py-2.5 px-4 text-right">세전 총급여</th>
                    <th className="py-2.5 px-4 text-right">실수령액</th>
                    <th className="py-2.5 px-4 text-right">원장 실부담액</th>
                    <th className="py-2.5 px-4 text-right">삭제</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100 tabular-nums">
                  {rosterSummary.computed.map((row) => (
                    <tr key={row.id} className="hover:bg-[#F9FAFB] transition-colors">
                      <td className="py-2.5 px-4 font-semibold text-[#111827]">{row.role}</td>
                      <td className="py-2.5 px-4 text-[#6B7280]">
                        {row.mode === 'net' ? '네트제' : '세전제'} ({(row.amountWon / 10000).toLocaleString()}만)
                      </td>
                      <td className="py-2.5 px-4 text-right">{row.calc.totalGrossWon.toLocaleString()}원</td>
                      <td className="py-2.5 px-4 text-right text-[#16A34A] font-medium">{row.calc.netPayWon.toLocaleString()}원</td>
                      <td className="py-2.5 px-4 text-right font-bold text-[#111827]">
                        {row.calc.totalEmployerCostWon.toLocaleString()}원
                      </td>
                      <td className="py-2.5 px-4 text-right">
                        <button
                          type="button"
                          onClick={() => setStaffRoster(staffRoster.filter((s) => s.id !== row.id))}
                          aria-label={`${row.role} 삭제`}
                          className="p-1 text-[#9CA3AF] hover:text-[#DC2626] transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="p-4 border-t border-neutral-200 bg-[#F9FAFB] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={newStaffRole}
                  onChange={(e) => setNewStaffRole(e.target.value)}
                  aria-label="추가할 직원 직책"
                  className="px-2.5 py-1.5 text-xs bg-white border border-neutral-200 rounded-lg"
                />
                <button
                  type="button"
                  onClick={() =>
                    setStaffRoster([
                      ...staffRoster,
                      {
                        id: `st-${Date.now()}`,
                        role: newStaffRole.trim() || '치과위생사',
                        mode: payMode,
                        amountWon: payAmountWon,
                        overtimeHours,
                        incentiveWon,
                      },
                    ])
                  }
                  className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-white bg-[#111827] hover:bg-[#1F2937] rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Plus className="w-3.5 h-3.5" />
                  위 급여조건 직원 추가
                </button>
              </div>

              <div className="flex items-center gap-4 text-xs tabular-nums">
                <span>
                  월 총 실부담:{' '}
                  <strong className="text-sm font-bold text-[#111827]">
                    {Math.round(rosterSummary.totalEmployerCost / 10000).toLocaleString()}만원
                  </strong>
                </span>
                <span>
                  매출대비 인건비율:{' '}
                  <strong
                    className={`text-sm font-bold ${
                      rosterSummary.laborRatioPct > 28 ? 'text-[#DC2626]' : 'text-[#16A34A]'
                    }`}
                  >
                    {rosterSummary.laborRatioPct}%
                  </strong>
                </span>
              </div>
            </div>
          </section>
        </div>
      )}

      {/* TAB 3: 노무·퇴직금·연차 계산기 */}
      {subTab === 'labor' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-5 surface-card p-5 space-y-4">
            <h2 className="text-sm font-bold text-[#111827]">퇴직금·미사용 연차수당 산정</h2>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div>
                <label htmlFor="lab-start" className="block font-semibold text-[#111827] mb-1">
                  입사일
                </label>
                <input
                  id="lab-start"
                  type="date"
                  value={labStartDate}
                  onChange={(e) => setLabStartDate(e.target.value)}
                  className="w-full px-2.5 py-1.5 bg-[#F9FAFB] border border-neutral-200 rounded-lg"
                />
              </div>
              <div>
                <label htmlFor="lab-end" className="block font-semibold text-[#111827] mb-1">
                  퇴사(산정)일
                </label>
                <input
                  id="lab-end"
                  type="date"
                  value={labEndDate}
                  onChange={(e) => setLabEndDate(e.target.value)}
                  className="w-full px-2.5 py-1.5 bg-[#F9FAFB] border border-neutral-200 rounded-lg"
                />
              </div>
              <div>
                <label htmlFor="lab-gross" className="block font-semibold text-[#111827] mb-1">
                  월 평균 세전급여 (원)
                </label>
                <input
                  id="lab-gross"
                  type="number"
                  step={50000}
                  value={labMonthlyGross}
                  onChange={(e) => setLabMonthlyGross(Number(e.target.value))}
                  className="w-full px-2.5 py-1.5 bg-[#F9FAFB] border border-neutral-200 rounded-lg tabular-nums"
                />
              </div>
              <div>
                <label htmlFor="lab-bonus" className="block font-semibold text-[#111827] mb-1">
                  연간 정기상여금 (원)
                </label>
                <input
                  id="lab-bonus"
                  type="number"
                  step={100000}
                  value={labAnnualBonus}
                  onChange={(e) => setLabAnnualBonus(Number(e.target.value))}
                  className="w-full px-2.5 py-1.5 bg-[#F9FAFB] border border-neutral-200 rounded-lg tabular-nums"
                />
              </div>
              <div>
                <label htmlFor="lab-hours" className="block font-semibold text-[#111827] mb-1">
                  주 소정근로시간
                </label>
                <input
                  id="lab-hours"
                  type="number"
                  min={10}
                  max={52}
                  value={labWeeklyHours}
                  onChange={(e) => setLabWeeklyHours(Number(e.target.value))}
                  className="w-full px-2.5 py-1.5 bg-[#F9FAFB] border border-neutral-200 rounded-lg tabular-nums"
                />
              </div>
              <div>
                <label htmlFor="lab-used" className="block font-semibold text-[#111827] mb-1">
                  기사용 연차 일수
                </label>
                <input
                  id="lab-used"
                  type="number"
                  min={0}
                  max={25}
                  value={labUsedLeave}
                  onChange={(e) => setLabUsedLeave(Number(e.target.value))}
                  className="w-full px-2.5 py-1.5 bg-[#F9FAFB] border border-neutral-200 rounded-lg tabular-nums"
                />
              </div>
            </div>

            <label className="flex items-center gap-2 text-xs font-semibold text-[#111827] cursor-pointer">
              <input
                type="checkbox"
                checked={labFiveOrMore}
                onChange={(e) => setLabFiveOrMore(e.target.checked)}
                className="accent-[#2563EB]"
              />
              상시근로자 5인 이상 치과 (법정 연차휴가 의무 적용)
            </label>
          </div>

          <div className="lg:col-span-7 space-y-4">
            <div className="surface-card grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-neutral-200">
              <div className="p-4">
                <span className="text-xs text-[#6B7280]">총 퇴직정산금 (퇴직+연차)</span>
                <p className="mt-1 text-xl font-extrabold text-[#2563EB] tabular-nums">
                  {laborResult.totalExitSettlementWon.toLocaleString()}원
                </p>
                <span className="text-xs text-[#9CA3AF] tabular-nums">
                  근속 {laborResult.daysWorked.toLocaleString()}일 ({laborResult.yearsWorked}년)
                </span>
              </div>
              <div className="p-4">
                <span className="text-xs text-[#6B7280]">법정 퇴직금</span>
                <p className="mt-1 text-xl font-extrabold text-[#111827] tabular-nums">
                  {laborResult.estimatedSeveranceWon.toLocaleString()}원
                </p>
                <span className="text-xs text-[#9CA3AF] tabular-nums">
                  적용 1일임금 {laborResult.appliedDailyWageWon.toLocaleString()}원
                </span>
              </div>
              <div className="p-4">
                <span className="text-xs text-[#6B7280]">미사용 연차수당 ({laborResult.unusedLeaveDays}일)</span>
                <p className="mt-1 text-xl font-extrabold text-[#111827] tabular-nums">
                  {laborResult.unusedLeavePayoutWon.toLocaleString()}원
                </p>
                <span className="text-xs text-[#9CA3AF] tabular-nums">
                  발생연차 {laborResult.statutoryAnnualLeaveDays}일 중 미사용
                </span>
              </div>
            </div>

            <div className="surface-card p-5 space-y-3">
              <h3 className="text-xs font-bold text-[#111827]">근로기준법 판정 요약</h3>
              <ul className="space-y-2 text-xs text-[#4B5563]">
                {laborResult.legalNotes.map((note, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 text-[#2563EB] shrink-0 mt-0.5" />
                    <span>{note}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Dental Labor Risk Self-Diagnosis */}
            <div className="surface-card p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold text-[#111827]">노동부 근로감독 대비 치과 노무 자가진단</h3>
                <span className="text-xs font-bold text-[#16A34A] tabular-nums">
                  {laborCheckedCount}/5 준수
                </span>
              </div>
              <div className="h-1.5 w-full bg-[#F3F4F6] rounded-full overflow-hidden">
                <div
                  className="h-full bg-[#16A34A] rounded-full transition-all duration-300"
                  style={{ width: `${(laborCheckedCount / 5) * 100}%` }}
                />
              </div>
              <div className="space-y-1.5 text-xs pt-1">
                {[
                  { key: 'contract', text: '전 직원 세전 기준 표준근로계약서 작성 및 1부 교부 완료' },
                  { key: 'payslip', text: '매월 임금명세서(기본급·식대·연장수당·공제내역) 서면/모바일 교부' },
                  { key: 'breaktime', text: '8시간 근무 시 1시간 점심 휴게시간 명확히 보장 (진료대기 금지)' },
                  { key: 'annualNotice', text: '연차휴가 사용촉진 서면통지(퇴직 6개월 전/2개월 전) 시행' },
                  { key: 'overtimeLog', text: '야간·토요 연장근무 사전승인제 및 출퇴근 기록 보관' },
                ].map((item) => (
                  <label
                    key={item.key}
                    className="flex items-center gap-2.5 p-2 rounded-lg hover:bg-[#F9FAFB] transition-colors cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={Boolean(laborRiskChecks[item.key])}
                      onChange={(e) =>
                        setLaborRiskChecks({ ...laborRiskChecks, [item.key]: e.target.checked })
                      }
                      className="accent-[#2563EB]"
                    />
                    <span className="text-[#111827]">{item.text}</span>
                  </label>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: 세무·종합소득세·절세 시뮬레이터 */}
      {subTab === 'tax' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-5 surface-card p-5 space-y-4">
            <h2 className="text-sm font-bold text-[#111827]">연간 치과 매출·경비·공제 입력 (단위: 만원)</h2>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div>
                <label htmlFor="tax-ins" className="block font-semibold text-[#111827] mb-1">
                  공단·보험진료 수입 (면세)
                </label>
                <input
                  id="tax-ins"
                  type="number"
                  step={1000}
                  value={taxInsuredRev}
                  onChange={(e) => setTaxInsuredRev(Number(e.target.value))}
                  className="w-full px-2.5 py-1.5 bg-[#F9FAFB] border border-neutral-200 rounded-lg tabular-nums"
                />
              </div>
              <div>
                <label htmlFor="tax-nonins" className="block font-semibold text-[#111827] mb-1">
                  일반 비급여 수입 (면세)
                </label>
                <input
                  id="tax-nonins"
                  type="number"
                  step={1000}
                  value={taxNonInsuredRev}
                  onChange={(e) => setTaxNonInsuredRev(Number(e.target.value))}
                  className="w-full px-2.5 py-1.5 bg-[#F9FAFB] border border-neutral-200 rounded-lg tabular-nums"
                />
              </div>
              <div className="col-span-2">
                <label htmlFor="tax-cosmetic" className="block font-semibold text-[#111827] mb-1">
                  미용·라미네이트·미백 과세매출 (부가세 10% 포함 총액)
                </label>
                <input
                  id="tax-cosmetic"
                  type="number"
                  step={500}
                  value={taxCosmeticRev}
                  onChange={(e) => setTaxCosmeticRev(Number(e.target.value))}
                  className="w-full px-2.5 py-1.5 bg-[#F9FAFB] border border-neutral-200 rounded-lg tabular-nums"
                />
              </div>
            </div>

            <div className="pt-3 border-t border-neutral-100 grid grid-cols-2 gap-3 text-xs">
              <div>
                <label htmlFor="tax-payroll" className="block font-semibold text-[#111827] mb-1">
                  연간 인건비 총액
                </label>
                <input
                  id="tax-payroll"
                  type="number"
                  step={500}
                  value={taxPayroll}
                  onChange={(e) => setTaxPayroll(Number(e.target.value))}
                  className="w-full px-2.5 py-1.5 bg-[#F9FAFB] border border-neutral-200 rounded-lg tabular-nums"
                />
              </div>
              <div>
                <label htmlFor="tax-rent" className="block font-semibold text-[#111827] mb-1">
                  연간 임차료·관리비
                </label>
                <input
                  id="tax-rent"
                  type="number"
                  step={200}
                  value={taxRent}
                  onChange={(e) => setTaxRent(Number(e.target.value))}
                  className="w-full px-2.5 py-1.5 bg-[#F9FAFB] border border-neutral-200 rounded-lg tabular-nums"
                />
              </div>
              <div>
                <label htmlFor="tax-lab" className="block font-semibold text-[#111827] mb-1">
                  기공료·치과재료비
                </label>
                <input
                  id="tax-lab"
                  type="number"
                  step={500}
                  value={taxLabMaterial}
                  onChange={(e) => setTaxLabMaterial(Number(e.target.value))}
                  className="w-full px-2.5 py-1.5 bg-[#F9FAFB] border border-neutral-200 rounded-lg tabular-nums"
                />
              </div>
              <div>
                <label htmlFor="tax-dep" className="block font-semibold text-[#111827] mb-1">
                  감가상각·이자·기타경비
                </label>
                <input
                  id="tax-dep"
                  type="number"
                  step={500}
                  value={taxDepOther}
                  onChange={(e) => setTaxDepOther(Number(e.target.value))}
                  className="w-full px-2.5 py-1.5 bg-[#F9FAFB] border border-neutral-200 rounded-lg tabular-nums"
                />
              </div>
            </div>

            <div className="pt-3 border-t border-neutral-100 grid grid-cols-3 gap-2 text-xs">
              <div>
                <label htmlFor="tax-deps" className="block font-semibold text-[#111827] mb-1">
                  부양가족(명)
                </label>
                <input
                  id="tax-deps"
                  type="number"
                  min={1}
                  max={8}
                  value={taxDependents}
                  onChange={(e) => setTaxDependents(Number(e.target.value))}
                  className="w-full px-2 py-1.5 bg-[#F9FAFB] border border-neutral-200 rounded-lg tabular-nums"
                />
              </div>
              <div>
                <label htmlFor="tax-yellow" className="block font-semibold text-[#111827] mb-1">
                  노란우산(만)
                </label>
                <input
                  id="tax-yellow"
                  type="number"
                  min={0}
                  max={600}
                  step={50}
                  value={taxYellowUmbrella}
                  onChange={(e) => setTaxYellowUmbrella(Number(e.target.value))}
                  className="w-full px-2 py-1.5 bg-[#F9FAFB] border border-neutral-200 rounded-lg tabular-nums"
                />
              </div>
              <div>
                <label htmlFor="tax-irp" className="block font-semibold text-[#111827] mb-1">
                  연금·IRP(만)
                </label>
                <input
                  id="tax-irp"
                  type="number"
                  min={0}
                  max={900}
                  step={100}
                  value={taxPension}
                  onChange={(e) => setTaxPension(Number(e.target.value))}
                  className="w-full px-2 py-1.5 bg-[#F9FAFB] border border-neutral-200 rounded-lg tabular-nums"
                />
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 space-y-4">
            <div className="surface-card grid grid-cols-2 sm:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-neutral-200">
              <div className="p-4">
                <span className="text-xs text-[#6B7280]">세전 사업소득</span>
                <p className="mt-1 text-lg font-extrabold text-[#111827] tabular-nums">
                  {(taxResult.businessIncomeManwon / 10000).toFixed(2)}억
                </p>
                <span className="text-xs text-[#9CA3AF] tabular-nums">
                  과표 {taxResult.taxableBaseManwon.toLocaleString()}만
                </span>
              </div>
              <div className="p-4">
                <span className="text-xs text-[#6B7280]">총 예상 세금</span>
                <p className="mt-1 text-lg font-extrabold text-[#2563EB] tabular-nums">
                  {taxResult.totalTaxBurdenManwon.toLocaleString()}만
                </p>
                <span className="text-xs text-[#9CA3AF] tabular-nums">
                  세율 {taxResult.taxBracketRatePct}% · 실효 {taxResult.effectiveTaxRatePct}%
                </span>
              </div>
              <div className="p-4">
                <span className="text-xs text-[#6B7280]">세후 순소득</span>
                <p className="mt-1 text-lg font-extrabold text-[#16A34A] tabular-nums">
                  {(taxResult.afterTaxNetIncomeManwon / 10000).toFixed(2)}억
                </p>
                <span className="text-xs text-[#9CA3AF] tabular-nums">
                  월평균 {Math.round(taxResult.afterTaxNetIncomeManwon / 12).toLocaleString()}만
                </span>
              </div>
              <div className="p-4">
                <span className="text-xs text-[#6B7280]">월 세금 적립액</span>
                <p className="mt-1 text-lg font-extrabold text-[#111827] tabular-nums">
                  {taxResult.recommendedMonthlyTaxReserveManwon.toLocaleString()}만
                </p>
                <span className="text-xs text-[#9CA3AF] tabular-nums">
                  부가세 {taxResult.vatPayableManwon.toLocaleString()}만 별도
                </span>
              </div>
            </div>

            {/* Annual Cashflow & Tax Composition Bar */}
            <div className="surface-card p-5 space-y-2.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-[#111827]">연간 매출 배분 (경비 · 세금 · 세후 순소득)</span>
                <span className="text-[#16A34A] font-semibold tabular-nums">
                  절세 공제 {taxResult.taxCreditsManwon.toLocaleString()}만원 적용
                </span>
              </div>
              <div className="h-3 w-full rounded-full overflow-hidden flex bg-[#F3F4F6]">
                <div className="bg-[#94A3B8] transition-all duration-500 ease-out" style={{ width: `${taxExpensePct}%` }} />
                <div className="bg-[#2563EB] transition-all duration-500 ease-out" style={{ width: `${taxTaxPct}%` }} />
                <div className="bg-[#16A34A] transition-all duration-500 ease-out" style={{ width: `${taxNetPct}%` }} />
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#4B5563] tabular-nums">
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-[#94A3B8]" />
                  필요경비 {taxExpensePct}%
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-[#2563EB]" />
                  예상 세금 {taxTaxPct}%
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-[#16A34A]" />
                  원장 세후 순소득 {taxNetPct}%
                </span>
              </div>
            </div>

            <div className="surface-card p-5 space-y-3">
              <div className="flex items-center justify-between border-b border-neutral-100 pb-3">
                <h3 className="text-xs font-bold text-[#111827]">치과 세무 신고 구분 및 절세 전략</h3>
                <span
                  className={`text-xs font-bold ${
                    taxResult.isSincereFilingRequired ? 'text-[#2563EB]' : 'text-[#16A34A]'
                  }`}
                >
                  {taxResult.isSincereFilingRequired
                    ? '성실신고확인대상 (수입 5억 이상 · 6월말 신고)'
                    : '일반 종합소득세 신고대상 (5월말 신고)'}
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs tabular-nums">
                <div>
                  <span className="text-[#9CA3AF] block">총 공급가액</span>
                  <span className="font-bold text-[#111827]">
                    {taxResult.grossSupplyRevenueManwon.toLocaleString()}만원
                  </span>
                </div>
                <div>
                  <span className="text-[#9CA3AF] block">필요경비 합계</span>
                  <span className="font-bold text-[#111827]">
                    {taxResult.totalExpensesManwon.toLocaleString()}만원
                  </span>
                </div>
                <div>
                  <span className="text-[#9CA3AF] block">적용 세액공제</span>
                  <span className="font-bold text-[#16A34A]">
                    -{taxResult.taxCreditsManwon.toLocaleString()}만원
                  </span>
                </div>
                <div>
                  <span className="text-[#9CA3AF] block">국세+지방소득세</span>
                  <span className="font-bold text-[#2563EB]">
                    {taxResult.finalIncomeTaxManwon.toLocaleString()} + {taxResult.localIncomeTaxManwon.toLocaleString()}만
                  </span>
                </div>
              </div>

              <div className="p-3.5 bg-[#F9FAFB] border border-neutral-200/80 rounded-xl flex items-start gap-2.5 text-xs text-[#111827]">
                <CheckCircle2 className="w-4 h-4 text-[#16A34A] shrink-0 mt-0.5" />
                <p className="leading-relaxed">{taxResult.taxSavingTip}</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Partner Banner placed cleanly below calculator workspace */}
      <BannerAd banner={PAGE_BANNERS.calculators} onNavigateTab={onNavigateTab} />
    </div>
  );
};
