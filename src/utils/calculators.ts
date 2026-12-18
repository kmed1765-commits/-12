import { LocationDistrict } from '../types';

// 1. 치과 인테리어 & 개원 초기투자 계산기
export type InteriorGrade = '실속형' | '스탠다드' | '프리미엄';
export type ChairTier = '국산 보급형' | '국산 프리미엄' | '수입 하이엔드';
export type CbctTier = '없음 (기존/리퍼)' | '표준 파노라마·CT' | '저선량 프리미엄 CT';

export interface InteriorCalcInput {
  pyeong: number;
  chairs: number;
  roomsCount: number; // 상담실, 멸균실, 예진실 등 별실 개수
  grade: InteriorGrade;
  includeDemolition: boolean;
  includeLeadShielding: boolean;
  includeHvac: boolean;
  includeSignage: boolean;
  chairTier: ChairTier;
  cbctTier: CbctTier;
  includeScanner: boolean;
  depositManwon: number;
  monthlyRentManwon: number;
  loanAmountManwon: number;
  loanAnnualRatePct: number;
  loanYears: number;
}

export interface InteriorCalcResult {
  interiorItems: Array<{ label: string; amountManwon: number; note: string }>;
  interiorTotalManwon: number;
  perPyeongManwon: number;
  equipmentTotalManwon: number;
  initialConsumablesManwon: number;
  workingCapital3MoManwon: number;
  grandTotalOpeningManwon: number;
  selfCapitalNeededManwon: number;
  monthlyLoanPaymentManwon: number;
  monthlyDepreciationManwon: number;
}

export function calculateDentalInteriorCost(input: InteriorCalcInput): InteriorCalcResult {
  const pyeong = Math.max(15, input.pyeong);
  const chairs = Math.max(1, input.chairs);

  const gradeBasePerPyeong: Record<InteriorGrade, number> = {
    실속형: 220,
    스탠다드: 285,
    프리미엄: 365,
  };

  const baseCarpentryAndFinish = pyeong * gradeBasePerPyeong[input.grade];
  const dentalPiping = chairs * 220; // 체어별 급배수·에어·석션·진공 배관
  const demolition = input.includeDemolition ? pyeong * 18 : 0;
  const leadShielding = input.includeLeadShielding ? 450 : 0; // X-ray/CT실 2mmPb 납판 차폐
  const electricUpgrade = pyeong * 12 + chairs * 45; // 삼상 전기 증설 및 의료용 접지
  const hvac = input.includeHvac ? Math.max(1, Math.ceil(pyeong / 12)) * 320 : 0;
  const customFurniture = Math.max(1, input.roomsCount) * 280; // 인포데스크·멸균실·상담실 수납장
  const signage = input.includeSignage ? 550 : 0;

  const interiorItems = [
    {
      label: `기본 건축·목공·도장·바닥 (${input.grade})`,
      amountManwon: Math.round(baseCarpentryAndFinish),
      note: `${pyeong}평 × ${gradeBasePerPyeong[input.grade]}만원`,
    },
    {
      label: '치과 특화 설비 (컴프레서·석션·급배수 배관)',
      amountManwon: Math.round(dentalPiping),
      note: `체어 ${chairs}대 기준 바닥 타공·매립 배관`,
    },
    {
      label: '전기 증설·의료용 접지·조명 라인',
      amountManwon: Math.round(electricUpgrade),
      note: '삼상 승압 및 진료실 5,000K 무영 조도 설계',
    },
    {
      label: '인포·멸균실·상담실 맞춤 빌트인 가구',
      amountManwon: Math.round(customFurniture),
      note: `별실/유틸리티 ${input.roomsCount}개소 기준`,
    },
  ];

  if (demolition > 0) {
    interiorItems.push({
      label: '기존 시설 철거 및 바닥 방수·레벨링',
      amountManwon: Math.round(demolition),
      note: `${pyeong}평 × 18만원`,
    });
  }
  if (leadShielding > 0) {
    interiorItems.push({
      label: '방사선실 납차폐 (CT·파노라마 방어공사)',
      amountManwon: leadShielding,
      note: '납판 2.0mmPb 4면 및 납유리 포함',
    });
  }
  if (hvac > 0) {
    interiorItems.push({
      label: '천장형 시스템 냉난방·전열교환기',
      amountManwon: hvac,
      note: `${Math.max(1, Math.ceil(pyeong / 12))}대 설치 기준`,
    });
  }
  if (signage > 0) {
    interiorItems.push({
      label: '외부 채널 간판·유리 썬팅·원내 사인물',
      amountManwon: signage,
      note: '로고 디자인 및 LED 시공 포함',
    });
  }

  const interiorTotalManwon = interiorItems.reduce((sum, item) => sum + item.amountManwon, 0);
  const perPyeongManwon = Math.round(interiorTotalManwon / pyeong);

  const chairPriceMap: Record<ChairTier, number> = {
    '국산 보급형': 1600,
    '국산 프리미엄': 2300,
    '수입 하이엔드': 4200,
  };
  const cbctPriceMap: Record<CbctTier, number> = {
    '없음 (기존/리퍼)': 0,
    '표준 파노라마·CT': 3800,
    '저선량 프리미엄 CT': 5800,
  };

  const chairsCost = chairs * chairPriceMap[input.chairTier];
  const cbctCost = cbctPriceMap[input.cbctTier];
  const scannerCost = input.includeScanner ? 2400 : 0;
  const utilityRoomCost = 1850; // 오토클레이브 멸균기, 핸드피스 오일링기, 진공모터·컴프레서
  const equipmentTotalManwon = chairsCost + cbctCost + scannerCost + utilityRoomCost;

  const initialConsumablesManwon = 1200 + chairs * 150;
  const estMonthlyStaffCost = Math.max(1, chairs) * 330; // 체어당 평균 인건비 추정
  const workingCapital3MoManwon = (input.monthlyRentManwon + estMonthlyStaffCost + 350) * 3;

  const grandTotalOpeningManwon =
    input.depositManwon +
    interiorTotalManwon +
    equipmentTotalManwon +
    initialConsumablesManwon +
    workingCapital3MoManwon;

  const selfCapitalNeededManwon = Math.max(0, grandTotalOpeningManwon - input.loanAmountManwon);

  // 원리금 균등상환 (PMT)
  const monthlyRate = input.loanAnnualRatePct / 100 / 12;
  const totalMonths = Math.max(1, input.loanYears * 12);
  let monthlyLoanPaymentManwon = 0;
  if (input.loanAmountManwon > 0) {
    if (monthlyRate === 0) {
      monthlyLoanPaymentManwon = Math.round(input.loanAmountManwon / totalMonths);
    } else {
      const factor = Math.pow(1 + monthlyRate, totalMonths);
      monthlyLoanPaymentManwon = Math.round(
        (input.loanAmountManwon * monthlyRate * factor) / (factor - 1)
      );
    }
  }

  // 세무상 감가상각비 (인테리어 5년/60개월, 의료장비 5년/60개월 정액법)
  const monthlyDepreciationManwon = Math.round((interiorTotalManwon + equipmentTotalManwon) / 60);

  return {
    interiorItems,
    interiorTotalManwon,
    perPyeongManwon,
    equipmentTotalManwon,
    initialConsumablesManwon,
    workingCapital3MoManwon,
    grandTotalOpeningManwon,
    selfCapitalNeededManwon,
    monthlyLoanPaymentManwon,
    monthlyDepreciationManwon,
  };
}

// 2. 치과 직원 급여 & 네트제 역산 + 원장 실부담 계산기
export interface PayrollInput {
  mode: 'gross' | 'net';
  amountWon: number; // 입력 급여 (세전 또는 실수령 목표액)
  nonTaxableMealWon: number; // 식대 비과세 (최대 200,000원)
  nonTaxableCarWon: number; // 자가운전보조금 (최대 200,000원)
  overtimeHoursMonthly: number; // 월 연장/야간/토요 가산시간 (1.5배 적용)
  incentiveWon: number; // 월 인센티브
  dependentsCount: number; // 본인 포함 부양가족 수 (1 이상)
  isFiveOrMoreStaff: boolean; // 5인 이상 사업장 여부 (가산수당 1.5배)
}

export interface PayrollResult {
  baseGrossWon: number;
  overtimePayWon: number;
  incentiveWon: number;
  totalGrossWon: number;
  nonTaxableTotalWon: number;
  taxableIncomeWon: number;
  nationalPensionWon: number;
  healthInsuranceWon: number;
  longTermCareWon: number;
  employmentInsuranceWon: number;
  incomeTaxWon: number;
  localIncomeTaxWon: number;
  totalDeductionsWon: number;
  netPayWon: number;
  employerInsuranceWon: number;
  monthlySeveranceReserveWon: number;
  totalEmployerCostWon: number;
}

function estimateMonthlyIncomeTax(taxableWon: number, dependentsCount: number): number {
  if (taxableWon <= 1_060_000) return 0;

  // 2025/2026 간이세액표 근사 (연환산 근로소득공제 및 기본공제 반영)
  const annualTaxable = taxableWon * 12;
  let earnedIncomeDeduction = 0;
  if (annualTaxable <= 5_000_000) {
    earnedIncomeDeduction = annualTaxable * 0.7;
  } else if (annualTaxable <= 15_000_000) {
    earnedIncomeDeduction = 3_500_000 + (annualTaxable - 5_000_000) * 0.4;
  } else if (annualTaxable <= 45_000_000) {
    earnedIncomeDeduction = 7_500_000 + (annualTaxable - 15_000_000) * 0.15;
  } else if (annualTaxable <= 100_000_000) {
    earnedIncomeDeduction = 12_000_000 + (annualTaxable - 45_000_000) * 0.05;
  } else {
    earnedIncomeDeduction = 14_750_000 + (annualTaxable - 100_000_000) * 0.02;
  }

  const deps = Math.max(1, dependentsCount);
  const personalDeduction = deps * 1_500_000;
  const standardSocialDeduction = annualTaxable * 0.089 + 2_000_000;
  const taxBase = Math.max(0, annualTaxable - earnedIncomeDeduction - personalDeduction - standardSocialDeduction);

  let annualTax = 0;
  if (taxBase <= 14_000_000) {
    annualTax = taxBase * 0.06;
  } else if (taxBase <= 50_000_000) {
    annualTax = taxBase * 0.15 - 1_260_000;
  } else if (taxBase <= 88_000_000) {
    annualTax = taxBase * 0.24 - 5_760_000;
  } else if (taxBase <= 150_000_000) {
    annualTax = taxBase * 0.35 - 15_440_000;
  } else {
    annualTax = taxBase * 0.38 - 19_940_000;
  }

  // 근로소득 세액공제
  const taxCredit =
    annualTax <= 1_300_000
      ? annualTax * 0.55
      : 715_000 + (annualTax - 1_300_000) * 0.3;
  const cappedCredit = Math.min(taxCredit, 740_000);
  const finalAnnualTax = Math.max(0, annualTax - cappedCredit);
  return Math.floor(finalAnnualTax / 12 / 10) * 10;
}

export function calculatePayrollFromGross(input: Omit<PayrollInput, 'mode'>): PayrollResult {
  const baseGrossWon = Math.max(0, Math.round(input.amountWon));
  const hourlyWage = baseGrossWon / 209;
  const overtimeMultiplier = input.isFiveOrMoreStaff ? 1.5 : 1.0;
  const overtimePayWon = Math.round(hourlyWage * overtimeMultiplier * Math.max(0, input.overtimeHoursMonthly));
  const incentiveWon = Math.max(0, Math.round(input.incentiveWon));

  const totalGrossWon = baseGrossWon + overtimePayWon + incentiveWon;
  const mealNonTax = Math.min(200_000, Math.max(0, input.nonTaxableMealWon));
  const carNonTax = Math.min(200_000, Math.max(0, input.nonTaxableCarWon));
  const nonTaxableTotalWon = Math.min(totalGrossWon, mealNonTax + carNonTax);
  const taxableIncomeWon = Math.max(0, totalGrossWon - nonTaxableTotalWon);

  // 4대보험 요율 (2025/2026 기준)
  const pensionBase = Math.min(6_170_000, Math.max(390_000, taxableIncomeWon));
  const nationalPensionWon = taxableIncomeWon > 0 ? Math.floor((pensionBase * 0.045) / 10) * 10 : 0;
  const healthInsuranceWon = Math.floor((taxableIncomeWon * 0.03545) / 10) * 10;
  const longTermCareWon = Math.floor((healthInsuranceWon * 0.1295) / 10) * 10;
  const employmentInsuranceWon = Math.floor((taxableIncomeWon * 0.009) / 10) * 10;

  const incomeTaxWon = estimateMonthlyIncomeTax(taxableIncomeWon, input.dependentsCount);
  const localIncomeTaxWon = Math.floor((incomeTaxWon * 0.1) / 10) * 10;

  const totalDeductionsWon =
    nationalPensionWon +
    healthInsuranceWon +
    longTermCareWon +
    employmentInsuranceWon +
    incomeTaxWon +
    localIncomeTaxWon;

  const netPayWon = Math.max(0, totalGrossWon - totalDeductionsWon);

  // 사업주 부담 4대보험 (연금 4.5% + 건강 3.545% + 장기요양 + 고용 1.15% + 산재 약 0.65%)
  const employerEmployment = Math.floor((taxableIncomeWon * 0.0115) / 10) * 10;
  const employerIndustrialAccident = Math.floor((taxableIncomeWon * 0.0065) / 10) * 10;
  const employerInsuranceWon =
    nationalPensionWon +
    healthInsuranceWon +
    longTermCareWon +
    employerEmployment +
    employerIndustrialAccident;

  const monthlySeveranceReserveWon = Math.round(totalGrossWon / 12);
  const totalEmployerCostWon = totalGrossWon + employerInsuranceWon + monthlySeveranceReserveWon;

  return {
    baseGrossWon,
    overtimePayWon,
    incentiveWon,
    totalGrossWon,
    nonTaxableTotalWon,
    taxableIncomeWon,
    nationalPensionWon,
    healthInsuranceWon,
    longTermCareWon,
    employmentInsuranceWon,
    incomeTaxWon,
    localIncomeTaxWon,
    totalDeductionsWon,
    netPayWon,
    employerInsuranceWon,
    monthlySeveranceReserveWon,
    totalEmployerCostWon,
  };
}

export function calculatePayrollFromNet(input: Omit<PayrollInput, 'mode'>): PayrollResult {
  const targetNet = Math.max(0, Math.round(input.amountWon));
  if (targetNet === 0) {
    return calculatePayrollFromGross({ ...input, amountWon: 0 });
  }

  let low = Math.max(0, targetNet - input.incentiveWon);
  let high = targetNet * 1.6 + 2_000_000;

  for (let i = 0; i < 45; i++) {
    const mid = Math.round((low + high) / 2);
    const res = calculatePayrollFromGross({ ...input, amountWon: mid });
    if (res.netPayWon < targetNet) {
      low = mid;
    } else {
      high = mid;
    }
  }

  return calculatePayrollFromGross({ ...input, amountWon: Math.round((low + high) / 2) });
}

export function calculatePayroll(input: PayrollInput): PayrollResult {
  return input.mode === 'net' ? calculatePayrollFromNet(input) : calculatePayrollFromGross(input);
}

// 3. 노무·퇴직금·연차수당 계산기
export interface LaborCalcInput {
  startDate: string; // YYYY-MM-DD
  endDate: string; // YYYY-MM-DD
  monthlyGrossWon: number; // 기본급+고정수당 월 급여
  annualBonusWon: number; // 연간 상여금
  weeklyHours: number; // 주 소정근로시간
  usedLeaveDays: number; // 기사용 연차 일수
  isFiveOrMoreStaff: boolean;
}

export interface LaborCalcResult {
  daysWorked: number;
  yearsWorked: number;
  isSeveranceEligible: boolean;
  dailyAverageWageWon: number;
  dailyOrdinaryWageWon: number;
  appliedDailyWageWon: number;
  estimatedSeveranceWon: number;
  statutoryAnnualLeaveDays: number;
  unusedLeaveDays: number;
  unusedLeavePayoutWon: number;
  totalExitSettlementWon: number;
  legalNotes: string[];
}

export function calculateLaborSeveranceAndLeave(input: LaborCalcInput): LaborCalcResult {
  const start = new Date(`${input.startDate}T00:00:00Z`);
  const end = new Date(`${input.endDate}T00:00:00Z`);
  const rawDiffDays = Math.floor((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1;
  const daysWorked = Number.isFinite(rawDiffDays) ? Math.max(1, rawDiffDays) : 1;
  const yearsWorked = Number((daysWorked / 365).toFixed(2));

  const isSeveranceEligible = daysWorked >= 365 && input.weeklyHours >= 15;

  // 최근 3개월 급여(평균 91일 기준) + 상여금 3/12
  const threeMonthWages = input.monthlyGrossWon * 3 + (input.annualBonusWon * 3) / 12;
  const dailyAverageWageWon = Math.round(threeMonthWages / 91);

  // 통상임금 (주 40시간 기준 월 209시간 비례)
  const monthlyHours = Math.max(40, (input.weeklyHours / 40) * 209);
  const hourlyOrdinary = input.monthlyGrossWon / monthlyHours;
  const dailyOrdinaryWageWon = Math.round(hourlyOrdinary * (input.weeklyHours / 5));

  // 근로기준법: 평균임금이 통상임금보다 적으면 통상임금을 평균임금으로 적용
  const appliedDailyWageWon = Math.max(dailyAverageWageWon, dailyOrdinaryWageWon);

  const estimatedSeveranceWon = isSeveranceEligible
    ? Math.round(appliedDailyWageWon * 30 * (daysWorked / 365))
    : 0;

  // 연차휴가 산정 (5인 이상 사업장 기준)
  let statutoryAnnualLeaveDays = 0;
  if (input.isFiveOrMoreStaff && input.weeklyHours >= 15) {
    if (daysWorked < 365) {
      const completedMonths = Math.min(11, Math.floor(daysWorked / 30.4));
      statutoryAnnualLeaveDays = completedMonths;
    } else {
      const fullYears = Math.floor(daysWorked / 365);
      const extraDays = fullYears >= 3 ? Math.floor((fullYears - 1) / 2) : 0;
      statutoryAnnualLeaveDays = Math.min(25, 15 + extraDays);
    }
  }

  const unusedLeaveDays = Math.max(0, statutoryAnnualLeaveDays - Math.max(0, input.usedLeaveDays));
  const unusedLeavePayoutWon = Math.round(unusedLeaveDays * dailyOrdinaryWageWon);
  const totalExitSettlementWon = estimatedSeveranceWon + unusedLeavePayoutWon;

  const legalNotes: string[] = [];
  if (!isSeveranceEligible) {
    legalNotes.push(
      daysWorked < 365
        ? '계속근로기간 1년(365일) 미만으로 법정 퇴직금 지급 의무 대상이 아닙니다.'
        : '주 15시간 미만 초단시간 근로자는 법정 퇴직금 및 연차 의무 대상에서 제외됩니다.'
    );
  } else {
    legalNotes.push('퇴직일로부터 14일 이내 퇴직금 및 미사용 연차수당을 전액 지급해야 합니다.');
  }

  if (!input.isFiveOrMoreStaff) {
    legalNotes.push('상시근로자 5인 미만 치과는 법정 연차휴가 및 연장·야간 50% 가산수당 의무가 면제됩니다(단, 퇴직금은 의무).');
  } else {
    legalNotes.push('5인 이상 사업장으로 연차촉진제도를 서면으로 적법하게 시행하지 않으면 미사용 연차수당이 발생합니다.');
  }

  if (dailyOrdinaryWageWon > dailyAverageWageWon) {
    legalNotes.push('통상임금이 평균임금보다 높아 근로기준법 제2조에 따라 통상임금 기준으로 퇴직금이 상향 산정되었습니다.');
  }

  return {
    daysWorked,
    yearsWorked,
    isSeveranceEligible,
    dailyAverageWageWon,
    dailyOrdinaryWageWon,
    appliedDailyWageWon,
    estimatedSeveranceWon,
    statutoryAnnualLeaveDays,
    unusedLeaveDays,
    unusedLeavePayoutWon,
    totalExitSettlementWon,
    legalNotes,
  };
}

// 4. 치과 세무·종합소득세·절세 시뮬레이터
export interface DentalTaxInput {
  annualInsuredRevManwon: number; // 공단·보험진료 수입 (면세)
  annualNonInsuredExemptManwon: number; // 일반 비급여 임플란트/보철/교정 (면세)
  annualCosmeticTaxableManwon: number; // 미용목적 치과진료 라미네이트/미백 등 (부가세 과세 - 공급대가)
  annualPayrollManwon: number; // 연간 인건비 + 4대보험 사업주부담분
  annualRentManwon: number; // 연간 임차료 + 관리비
  annualLabAndMaterialManwon: number; // 기공료 + 치과재료비
  annualDepreciationAndOtherManwon: number; // 감가상각 + 이자 + 광고/접대비
  dependentsCount: number; // 부양가족 수 (본인 포함)
  yellowUmbrellaAnnualManwon: number; // 노란우산공제 연 납입액 (최대 500만)
  pensionSavingsAnnualManwon: number; // 연금저축 + IRP 연 납입액 (최대 900만)
}

export interface DentalTaxResult {
  grossSupplyRevenueManwon: number;
  vatPayableManwon: number;
  totalExpensesManwon: number;
  businessIncomeManwon: number;
  taxableBaseManwon: number;
  isSincereFilingRequired: boolean; // 병의원 수입 5억 이상 성실신고확인대상
  taxBracketRatePct: number;
  calculatedIncomeTaxManwon: number;
  taxCreditsManwon: number;
  finalIncomeTaxManwon: number;
  localIncomeTaxManwon: number;
  totalTaxBurdenManwon: number;
  effectiveTaxRatePct: number;
  afterTaxNetIncomeManwon: number;
  recommendedMonthlyTaxReserveManwon: number;
  taxSavingTip: string;
}

export function calculateDentalTax(input: DentalTaxInput): DentalTaxResult {
  const cosmeticSupplyManwon = Math.round(input.annualCosmeticTaxableManwon / 1.1);
  const vatPayableManwon = Math.max(0, input.annualCosmeticTaxableManwon - cosmeticSupplyManwon);

  const grossSupplyRevenueManwon =
    input.annualInsuredRevManwon + input.annualNonInsuredExemptManwon + cosmeticSupplyManwon;

  const totalExpensesManwon =
    input.annualPayrollManwon +
    input.annualRentManwon +
    input.annualLabAndMaterialManwon +
    input.annualDepreciationAndOtherManwon;

  const businessIncomeManwon = Math.max(0, grossSupplyRevenueManwon - totalExpensesManwon);
  const isSincereFilingRequired = grossSupplyRevenueManwon >= 50_000; // 5억원 이상

  // 소득공제
  const personalDeduction = Math.max(1, input.dependentsCount) * 150;
  // 노란우산공제 한도: 사업소득 4천만 이하 500만, 1억 이하 400만, 1억 초과 200만
  const yellowCap =
    businessIncomeManwon <= 4_000 ? 500 : businessIncomeManwon <= 10_000 ? 400 : 200;
  const yellowDeduction = Math.min(yellowCap, Math.max(0, input.yellowUmbrellaAnnualManwon));

  const taxableBaseManwon = Math.max(0, businessIncomeManwon - personalDeduction - yellowDeduction);

  // 종합소득세 누진세율표 (만원 단위)
  let taxBracketRatePct = 6;
  let progressiveDeduction = 0;
  if (taxableBaseManwon <= 1_400) {
    taxBracketRatePct = 6;
    progressiveDeduction = 0;
  } else if (taxableBaseManwon <= 5_000) {
    taxBracketRatePct = 15;
    progressiveDeduction = 126;
  } else if (taxableBaseManwon <= 8_800) {
    taxBracketRatePct = 24;
    progressiveDeduction = 576;
  } else if (taxableBaseManwon <= 15_000) {
    taxBracketRatePct = 35;
    progressiveDeduction = 1_544;
  } else if (taxableBaseManwon <= 30_000) {
    taxBracketRatePct = 38;
    progressiveDeduction = 1_994;
  } else if (taxableBaseManwon <= 50_000) {
    taxBracketRatePct = 40;
    progressiveDeduction = 2_594;
  } else if (taxableBaseManwon <= 100_000) {
    taxBracketRatePct = 42;
    progressiveDeduction = 3_594;
  } else {
    taxBracketRatePct = 45;
    progressiveDeduction = 6_594;
  }

  const calculatedIncomeTaxManwon = Math.max(
    0,
    Math.round((taxableBaseManwon * taxBracketRatePct) / 100 - progressiveDeduction)
  );

  // 세액공제: 연금저축/IRP 900만 한도 (종합소득 4,500만 초과 시 12% 지방세 별도 -> 국세 12%)
  const pensionEligible = Math.min(900, Math.max(0, input.pensionSavingsAnnualManwon));
  const pensionCreditRate = businessIncomeManwon <= 4_500 ? 0.15 : 0.12;
  const pensionCredit = Math.round(pensionEligible * pensionCreditRate);
  const sincereCredit = isSincereFilingRequired ? 120 : 0; // 성실신고확인비용 세액공제 최대 120만원
  const taxCreditsManwon = pensionCredit + sincereCredit + 7; // 표준/전자신고 세액공제 포함

  const finalIncomeTaxManwon = Math.max(0, calculatedIncomeTaxManwon - taxCreditsManwon);
  const localIncomeTaxManwon = Math.round(finalIncomeTaxManwon * 0.1);
  const totalTaxBurdenManwon = finalIncomeTaxManwon + localIncomeTaxManwon;

  const effectiveTaxRatePct =
    businessIncomeManwon > 0
      ? Number(((totalTaxBurdenManwon / businessIncomeManwon) * 100).toFixed(1))
      : 0;

  const afterTaxNetIncomeManwon = Math.max(0, businessIncomeManwon - totalTaxBurdenManwon);
  const recommendedMonthlyTaxReserveManwon = Math.round(totalTaxBurdenManwon / 12);

  let taxSavingTip = '면세·과세 매출 안분 계산 및 적격증빙(세금계산서·사업용카드) 100% 수취가 기본입니다.';
  if (isSincereFilingRequired && input.pensionSavingsAnnualManwon < 900) {
    taxSavingTip =
      '성실신고확인대상(연매출 5억 이상) 구간입니다. IRP+연금저축 연 900만원 한도 납입 시 약 118만원의 즉시 세액공제가 가능합니다.';
  } else if (taxBracketRatePct >= 38) {
    taxSavingTip = `한계세율 ${taxBracketRatePct}% 구간입니다. 장비 리스보다 감가상각 자산 취득, 직원 고용증대 세액공제 및 가족 배당/공동개원 검토가 유리합니다.`;
  }

  return {
    grossSupplyRevenueManwon,
    vatPayableManwon,
    totalExpensesManwon,
    businessIncomeManwon,
    taxableBaseManwon,
    isSincereFilingRequired,
    taxBracketRatePct,
    calculatedIncomeTaxManwon,
    taxCreditsManwon,
    finalIncomeTaxManwon,
    localIncomeTaxManwon,
    totalTaxBurdenManwon,
    effectiveTaxRatePct,
    afterTaxNetIncomeManwon,
    recommendedMonthlyTaxReserveManwon,
    taxSavingTip,
  };
}

// 5. 입지분석 시뮬레이터
export interface LocationSimParams {
  pyeong: number;
  chairs: number;
  radiusMeters: 300 | 500 | 1000;
  customRentPerPyeongManwon?: number;
}

export interface LocationAnalysisResult {
  competitorCount: number;
  populationPerClinic: number;
  saturationGrade: '블루오션' | '적정 경쟁' | '고밀도 경합';
  score: number;
  estimatedMonthlyRentManwon: number;
  estimatedDepositManwon: number;
  estimatedCapExManwon: number;
  projectedDailyNewPatients: number;
  projectedMonthlyRevenueManwon: number;
  projectedMonthlyProfitManwon: number;
  bepMonths: number;
  rentToRevenuePct: number;
  cashflowCurve: Array<{
    month: number;
    monthlyRevenue: number;
    monthlyProfit: number;
    cumulativeNet: number;
  }>;
}

export function analyzeLocationDistrict(
  district: LocationDistrict,
  params: LocationSimParams
): LocationAnalysisResult {
  const pyeong = Math.max(20, params.pyeong);
  const chairs = Math.max(2, params.chairs);
  const rentPerPyeong = params.customRentPerPyeongManwon ?? district.avgRentPerPyeongManwon;

  const competitorCount =
    params.radiusMeters === 300
      ? Math.max(2, Math.round(district.radius500mClinics * 0.45))
      : params.radiusMeters === 500
      ? district.radius500mClinics
      : district.radius1kmClinics;

  const effectivePopulation =
    params.radiusMeters === 300
      ? district.households500m * 1.15 + district.dailyFootTraffic * 0.16
      : params.radiusMeters === 500
      ? district.households500m * 2.35 + district.dailyFootTraffic * 0.28
      : district.households500m * 2.35 * 2.6 + district.dailyFootTraffic * 0.45;

  const populationPerClinic = Math.round(effectivePopulation / Math.max(1, competitorCount + 1));

  let saturationGrade: LocationAnalysisResult['saturationGrade'] = '적정 경쟁';
  if (populationPerClinic >= 3600) saturationGrade = '블루오션';
  else if (populationPerClinic < 2200) saturationGrade = '고밀도 경합';

  const estimatedMonthlyRentManwon = Math.round(pyeong * rentPerPyeong);
  const estimatedDepositManwon = estimatedMonthlyRentManwon * district.avgDepositMultiplier;

  const competitionPenalty = populationPerClinic < 2000 ? 0.86 : populationPerClinic > 3500 ? 1.12 : 1.0;
  const projectedMonthlyRevenueManwon = Math.round(
    chairs * district.avgRevenuePerChairManwon * competitionPenalty
  );

  const projectedDailyNewPatients = Number(
    Math.max(1.8, Math.min(9.5, (populationPerClinic / 1000) * 1.45 + chairs * 0.22)).toFixed(1)
  );

  const staffCost = chairs * 340 + 420;
  const materialAndLab = Math.round(projectedMonthlyRevenueManwon * 0.28);
  const fixedMisc = 480;
  const projectedMonthlyProfitManwon = Math.round(
    projectedMonthlyRevenueManwon - (estimatedMonthlyRentManwon + staffCost + materialAndLab + fixedMisc)
  );

  const estimatedCapExManwon = pyeong * 285 + chairs * 2300 + 5500;

  // 36개월 개원 초기 매출 램프업(1개월차 38% -> 6개월차 88% -> 9개월차 100%) 반영 누적 현금흐름
  const cashflowCurve: LocationAnalysisResult['cashflowCurve'] = [];
  let cumulative = -estimatedCapExManwon;
  let actualBepMonth = 36;
  let bepReached = false;

  for (let m = 1; m <= 36; m++) {
    const ramp = m >= 9 ? 1.0 : 0.35 + ((m - 1) / 8) * 0.65;
    const mRev = Math.round(projectedMonthlyRevenueManwon * ramp);
    const mCost = estimatedMonthlyRentManwon + staffCost + Math.round(mRev * 0.28) + fixedMisc;
    const mProfit = mRev - mCost;
    cumulative += mProfit;
    if (!bepReached && cumulative >= 0) {
      actualBepMonth = m;
      bepReached = true;
    }
    cashflowCurve.push({
      month: m,
      monthlyRevenue: mRev,
      monthlyProfit: mProfit,
      cumulativeNet: cumulative,
    });
  }

  const bepMonths = bepReached
    ? actualBepMonth
    : projectedMonthlyProfitManwon > 0
    ? Math.max(actualBepMonth, Math.round(estimatedCapExManwon / projectedMonthlyProfitManwon) + 4)
    : 99;

  const rentToRevenuePct =
    projectedMonthlyRevenueManwon > 0
      ? Number(((estimatedMonthlyRentManwon / projectedMonthlyRevenueManwon) * 100).toFixed(1))
      : 0;

  const popScore = Math.min(45, (populationPerClinic / 4500) * 45);
  const rentEfficiencyScore = Math.max(5, 30 - Math.max(0, rentToRevenuePct - 5) * 2.2);
  const trendBonus = district.growthTrend === '상승' ? 20 : district.growthTrend === '안정' ? 14 : 8;
  const score = Math.min(96, Math.max(38, Math.round(popScore + rentEfficiencyScore + trendBonus)));

  return {
    competitorCount,
    populationPerClinic,
    saturationGrade,
    score,
    estimatedMonthlyRentManwon,
    estimatedDepositManwon,
    estimatedCapExManwon,
    projectedDailyNewPatients,
    projectedMonthlyRevenueManwon,
    projectedMonthlyProfitManwon,
    bepMonths,
    rentToRevenuePct,
    cashflowCurve,
  };
}

// 6. 운영 중 치과 월간 경영·체어 효율 진단기
export interface ClinicOperationsHealthInput {
  chairs: number;
  monthlyRevenueManwon: number;
  monthlyLaborCostManwon: number;
  monthlyLabCostManwon: number;
  monthlyMaterialCostManwon: number;
  monthlyRentAndFixedManwon: number;
}

export interface ClinicOperationsHealthResult {
  revenuePerChairManwon: number;
  laborCostRatioPct: number;
  labCostRatioPct: number;
  materialCostRatioPct: number;
  rentAndFixedRatioPct: number;
  totalExpenseManwon: number;
  estimatedOperatingProfitManwon: number;
  operatingMarginPct: number;
  healthStatus: '우수' | '적정' | '수익개선 필요';
  findings: string[];
}

export function calculateClinicOperationsHealth(
  input: ClinicOperationsHealthInput
): ClinicOperationsHealthResult {
  const chairs = Math.max(1, input.chairs);
  const rev = Math.max(0, input.monthlyRevenueManwon);
  const totalExpenseManwon =
    Math.max(0, input.monthlyLaborCostManwon) +
    Math.max(0, input.monthlyLabCostManwon) +
    Math.max(0, input.monthlyMaterialCostManwon) +
    Math.max(0, input.monthlyRentAndFixedManwon);

  const estimatedOperatingProfitManwon = rev - totalExpenseManwon;
  const revenuePerChairManwon = Math.round(rev / chairs);

  const pct = (part: number) => (rev > 0 ? Number(((part / rev) * 100).toFixed(1)) : 0);

  const laborCostRatioPct = pct(input.monthlyLaborCostManwon);
  const labCostRatioPct = pct(input.monthlyLabCostManwon);
  const materialCostRatioPct = pct(input.monthlyMaterialCostManwon);
  const rentAndFixedRatioPct = pct(input.monthlyRentAndFixedManwon);
  const operatingMarginPct = pct(estimatedOperatingProfitManwon);

  let healthStatus: ClinicOperationsHealthResult['healthStatus'] = '적정';
  if (operatingMarginPct >= 28 && laborCostRatioPct <= 27) {
    healthStatus = '우수';
  } else if (operatingMarginPct < 18 || laborCostRatioPct > 32 || revenuePerChairManwon < 1400) {
    healthStatus = '수익개선 필요';
  }

  const findings: string[] = [];
  if (revenuePerChairManwon < 1600) {
    findings.push(
      `체어당 월 매출(${revenuePerChairManwon.toLocaleString()}만원)이 표준 치과 평균(1,800~2,300만원) 대비 낮습니다. 구환 리콜 및 스케일링 전환율을 점검하세요.`
    );
  } else {
    findings.push(
      `체어당 월 매출(${revenuePerChairManwon.toLocaleString()}만원)이 안정적인 가동 구간입니다.`
    );
  }

  if (laborCostRatioPct > 28) {
    findings.push(
      `인건비율(${laborCostRatioPct}%)이 권장 상한(26~28%)을 초과했습니다. 진료일별 체어 가동 스케줄과 파트·전임 배치를 재조정해 보세요.`
    );
  }
  if (labCostRatioPct > 11) {
    findings.push(
      `기공료 비중(${labCostRatioPct}%)이 다소 높습니다. 구강스캐너 활용 및 다빈도 크라운·지르코니아 기공소 단가 재협상을 권장합니다.`
    );
  }
  if (materialCostRatioPct > 12) {
    findings.push(
      `재료비 비중(${materialCostRatioPct}%)이 높습니다. 임플란트·소모품 월간 발주 상한제와 유효기간 재고 실사를 적용해 보세요.`
    );
  }
  if (findings.length === 1) {
    findings.push(
      `인건비(${laborCostRatioPct}%)·기공료(${labCostRatioPct}%)·재료비(${materialCostRatioPct}%) 구조가 균형 잡혀 있으며 영업이익률 ${operatingMarginPct}%를 유지하고 있습니다.`
    );
  }

  return {
    revenuePerChairManwon,
    laborCostRatioPct,
    labCostRatioPct,
    materialCostRatioPct,
    rentAndFixedRatioPct,
    totalExpenseManwon,
    estimatedOperatingProfitManwon,
    operatingMarginPct,
    healthStatus,
    findings,
  };
}

// 7. 요양급여 보험·심사 어드바이저리 누락 수가·리스크 진단기
export interface InsuranceAdvisoryDiagnosticInput {
  monthlyInsuredRevenueManwon: number;
  monthlyImplantCount: number;
  monthlyEndoCases: number;
  hasDedicatedBillingStaff: boolean;
  checksPeriodontalCharting: boolean;
  checksRadiographReadings: boolean;
}

export interface InsuranceAdvisoryDiagnosticResult {
  estimatedRecoverableMonthlyManwon: number;
  auditDefenseSavingsMonthlyManwon: number;
  annualNetBenefitManwon: number;
  riskLevel: '안정' | '주의' | '집중관리';
  actionNotes: string[];
}

export function calculateInsuranceAdvisoryDiagnostic(
  input: InsuranceAdvisoryDiagnosticInput
): InsuranceAdvisoryDiagnosticResult {
  const insuredRev = Math.max(0, input.monthlyInsuredRevenueManwon);
  const implants = Math.max(0, input.monthlyImplantCount);
  const endo = Math.max(0, input.monthlyEndoCases);

  // 전담 청구인력 부재 및 차팅 누락 여부에 따른 월간 누락 수가 보전 추정액(만원)
  let baseRecoveryRate = input.hasDedicatedBillingStaff ? 0.032 : 0.068;
  if (!input.checksPeriodontalCharting) baseRecoveryRate += 0.015;
  if (!input.checksRadiographReadings) baseRecoveryRate += 0.012;

  const endoAdditive = Math.round(endo * 1.15);
  const estimatedRecoverableMonthlyManwon = Math.round(insuredRev * baseRecoveryRate + endoAdditive);

  // 삭감·현지조사 리스크 방어 환산액(만원)
  const auditExposureBase = Math.round(insuredRev * (input.hasDedicatedBillingStaff ? 0.018 : 0.038));
  const implantChartRisk = Math.round(implants * (input.checksRadiographReadings ? 1.8 : 4.2));
  const auditDefenseSavingsMonthlyManwon = auditExposureBase + implantChartRisk;

  const annualNetBenefitManwon =
    (estimatedRecoverableMonthlyManwon + auditDefenseSavingsMonthlyManwon) * 12;

  let missingFlags = 0;
  if (!input.hasDedicatedBillingStaff) missingFlags += 1;
  if (!input.checksPeriodontalCharting) missingFlags += 1;
  if (!input.checksRadiographReadings) missingFlags += 1;

  const riskLevel: InsuranceAdvisoryDiagnosticResult['riskLevel'] =
    missingFlags >= 2 ? '집중관리' : missingFlags === 1 ? '주의' : '안정';

  const actionNotes: string[] = [];
  if (!input.checksPeriodontalCharting) {
    actionNotes.push(
      '치주낭 깊이(PD)·출혈·동요도 기록 보완 시 치근활택술/치주소파술 삭감 및 재내원 누락이 크게 줄어듭니다.'
    );
  }
  if (!input.checksRadiographReadings) {
    actionNotes.push(
      '파노라마·치근단·CBCT 판독소견서 자동 템플릿 적용으로 다빈도 영상료 환수를 선제 차단할 수 있습니다.'
    );
  }
  if (!input.hasDedicatedBillingStaff) {
    actionNotes.push(
      '전담 심사인력 없이 체어 스태프가 겸직하는 구조에서는 근관 확대·충전, 마취 가산, 급여 임플란트 단계별 누락이 빈번합니다.'
    );
  }
  if (actionNotes.length === 0) {
    actionNotes.push(
      '기본 차팅 관리가 양호합니다. 월 1회 이상 산정특례·동시시행 가산(80%/50%)과 지표연동자율개선제 추이 점검이 효과적입니다.'
    );
  }

  return {
    estimatedRecoverableMonthlyManwon,
    auditDefenseSavingsMonthlyManwon,
    annualNetBenefitManwon,
    riskLevel,
    actionNotes,
  };
}
