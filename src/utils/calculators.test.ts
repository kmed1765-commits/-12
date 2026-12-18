import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateDentalInteriorCost,
  calculatePayroll,
  calculateLaborSeveranceAndLeave,
  calculateDentalTax,
  analyzeLocationDistrict,
  calculateClinicOperationsHealth,
  calculateInsuranceAdvisoryDiagnostic,
} from './calculators';
import { LocationDistrict } from '../types';

test('dental interior calculator computes itemized costs and loan PMT', () => {
  const res = calculateDentalInteriorCost({
    pyeong: 50,
    chairs: 5,
    roomsCount: 4,
    grade: '스탠다드',
    includeDemolition: true,
    includeLeadShielding: true,
    includeHvac: true,
    includeSignage: true,
    chairTier: '국산 프리미엄',
    cbctTier: '표준 파노라마·CT',
    includeScanner: true,
    depositManwon: 10000,
    monthlyRentManwon: 750,
    loanAmountManwon: 30000,
    loanAnnualRatePct: 4.8,
    loanYears: 5,
  });

  assert.ok(res.interiorTotalManwon > 15000);
  assert.equal(res.perPyeongManwon, Math.round(res.interiorTotalManwon / 50));
  assert.equal(res.equipmentTotalManwon, 5 * 2300 + 3800 + 2400 + 1850);
  assert.ok(res.monthlyLoanPaymentManwon > 500 && res.monthlyLoanPaymentManwon < 650);
  assert.equal(
    res.selfCapitalNeededManwon,
    Math.max(0, res.grandTotalOpeningManwon - 30000)
  );
});

test('payroll net-to-gross reverse solver converges accurately to target net pay', () => {
  const targetNet = 3_200_000;
  const res = calculatePayroll({
    mode: 'net',
    amountWon: targetNet,
    nonTaxableMealWon: 200_000,
    nonTaxableCarWon: 0,
    overtimeHoursMonthly: 0,
    incentiveWon: 0,
    dependentsCount: 1,
    isFiveOrMoreStaff: true,
  });

  assert.ok(Math.abs(res.netPayWon - targetNet) <= 100, `Expected ~${targetNet}, got ${res.netPayWon}`);
  assert.ok(res.totalGrossWon > targetNet);
  assert.ok(res.totalEmployerCostWon > res.totalGrossWon);
  assert.equal(res.nonTaxableTotalWon, 200_000);
});

test('labor severance calculator enforces 1-year rule and 5-employee leave rule', () => {
  const underOneYear = calculateLaborSeveranceAndLeave({
    startDate: '2026-01-01',
    endDate: '2026-09-01',
    monthlyGrossWon: 3_500_000,
    annualBonusWon: 0,
    weeklyHours: 40,
    usedLeaveDays: 2,
    isFiveOrMoreStaff: true,
  });
  assert.equal(underOneYear.isSeveranceEligible, false);
  assert.equal(underOneYear.estimatedSeveranceWon, 0);
  assert.ok(underOneYear.statutoryAnnualLeaveDays >= 7);

  const twoYears = calculateLaborSeveranceAndLeave({
    startDate: '2024-01-01',
    endDate: '2026-01-01',
    monthlyGrossWon: 3_600_000,
    annualBonusWon: 2_400_000,
    weeklyHours: 40,
    usedLeaveDays: 5,
    isFiveOrMoreStaff: true,
  });
  assert.equal(twoYears.isSeveranceEligible, true);
  assert.ok(twoYears.estimatedSeveranceWon > 7_000_000);
  assert.equal(twoYears.statutoryAnnualLeaveDays, 15);
  assert.equal(twoYears.unusedLeaveDays, 10);
});

test('dental tax simulator separates VAT cosmetic revenue and flags sincere filing >= 500M KRW', () => {
  const tax = calculateDentalTax({
    annualInsuredRevManwon: 35_000,
    annualNonInsuredExemptManwon: 55_000,
    annualCosmeticTaxableManwon: 5_500, // supply 5,000 + VAT 500
    annualPayrollManwon: 26_000,
    annualRentManwon: 8_400,
    annualLabAndMaterialManwon: 19_000,
    annualDepreciationAndOtherManwon: 8_600,
    dependentsCount: 2,
    yellowUmbrellaAnnualManwon: 300,
    pensionSavingsAnnualManwon: 900,
  });

  assert.equal(tax.vatPayableManwon, 500);
  assert.equal(tax.grossSupplyRevenueManwon, 95_000);
  assert.equal(tax.isSincereFilingRequired, true);
  assert.ok(tax.businessIncomeManwon > 30_000);
  assert.ok(tax.totalTaxBurdenManwon > 5_000);
  assert.equal(tax.afterTaxNetIncomeManwon, tax.businessIncomeManwon - tax.totalTaxBurdenManwon);
});

test('location district analyzer computes saturation grade, 300m radius, and 36-month BEP cashflowCurve', () => {
  const sampleDistrict: LocationDistrict = {
    id: 'test',
    name: '송파 잠실새내',
    city: '서울',
    station: '잠실새내역',
    lat: 37.5117,
    lng: 127.0861,
    reportPricePoints: 500,
    radius500mClinics: 11,
    radius1kmClinics: 27,
    specialtyBreakdown: { general: 6, implant: 3, ortho: 1, pediatric: 1 },
    households500m: 14500,
    dailyFootTraffic: 48000,
    avgHouseholdIncomeManwon: 890,
    ageMix: { young2030: 34, family4050: 44, senior60plus: 22 },
    hourlyDemand: [
      { slot: '09~12시', ratio: 25 },
      { slot: '12~14시', ratio: 20 },
      { slot: '14~18시', ratio: 30 },
      { slot: '18~21시', ratio: 15 },
      { slot: '토요일', ratio: 10 },
    ],
    revenueMix: { insured: 35, implantProsthetic: 48, orthoAesthetic: 17 },
    avgRentPerPyeongManwon: 15,
    avgDepositMultiplier: 14,
    avgRevenuePerChairManwon: 2350,
    recommendedConcept: '가족 중심 임플란트·소아협진',
    riskWarning: '역세권 보증금 부담 유의',
    growthTrend: '상승',
    clinicPins: [],
    landmarks: [],
    properties: [],
  };

  const result = analyzeLocationDistrict(sampleDistrict, {
    pyeong: 50,
    chairs: 5,
    radiusMeters: 500,
  });

  assert.equal(result.competitorCount, 11);
  assert.equal(result.estimatedMonthlyRentManwon, 750);
  assert.ok(result.populationPerClinic > 3000);
  assert.ok(result.bepMonths >= 6 && result.bepMonths < 60);
  assert.equal(result.cashflowCurve.length, 36);
  assert.ok(result.cashflowCurve[35].cumulativeNet > result.cashflowCurve[0].cumulativeNet);

  const result300 = analyzeLocationDistrict(sampleDistrict, {
    pyeong: 50,
    chairs: 5,
    radiusMeters: 300,
  });
  assert.ok(result300.competitorCount < result.competitorCount);
});

test('clinic operations health diagnostic evaluates chair revenue, cost ratios, and margin grade', () => {
  const healthy = calculateClinicOperationsHealth({
    chairs: 5,
    monthlyRevenueManwon: 11000,
    monthlyLaborCostManwon: 2600,
    monthlyLabCostManwon: 950,
    monthlyMaterialCostManwon: 1050,
    monthlyRentAndFixedManwon: 1400,
  });

  assert.equal(healthy.revenuePerChairManwon, 2200);
  assert.equal(healthy.estimatedOperatingProfitManwon, 5000);
  assert.equal(healthy.healthStatus, '우수');
  assert.ok(healthy.operatingMarginPct > 40);

  const strained = calculateClinicOperationsHealth({
    chairs: 5,
    monthlyRevenueManwon: 6000,
    monthlyLaborCostManwon: 2200,
    monthlyLabCostManwon: 800,
    monthlyMaterialCostManwon: 850,
    monthlyRentAndFixedManwon: 1300,
  });

  assert.equal(strained.healthStatus, '수익개선 필요');
  assert.ok(strained.findings.length >= 3);
});

test('insurance advisory diagnostic separates recoverable revenue and audit defense savings', () => {
  const highRisk = calculateInsuranceAdvisoryDiagnostic({
    monthlyInsuredRevenueManwon: 3200,
    monthlyImplantCount: 25,
    monthlyEndoCases: 40,
    hasDedicatedBillingStaff: false,
    checksPeriodontalCharting: false,
    checksRadiographReadings: false,
  });

  assert.equal(highRisk.riskLevel, '집중관리');
  assert.ok(highRisk.estimatedRecoverableMonthlyManwon > 300);
  assert.ok(highRisk.auditDefenseSavingsMonthlyManwon > 150);
  assert.equal(
    highRisk.annualNetBenefitManwon,
    (highRisk.estimatedRecoverableMonthlyManwon + highRisk.auditDefenseSavingsMonthlyManwon) * 12
  );
  assert.equal(highRisk.actionNotes.length, 3);

  const stable = calculateInsuranceAdvisoryDiagnostic({
    monthlyInsuredRevenueManwon: 3200,
    monthlyImplantCount: 25,
    monthlyEndoCases: 40,
    hasDedicatedBillingStaff: true,
    checksPeriodontalCharting: true,
    checksRadiographReadings: true,
  });

  assert.equal(stable.riskLevel, '안정');
  assert.ok(stable.estimatedRecoverableMonthlyManwon < highRisk.estimatedRecoverableMonthlyManwon);
});
