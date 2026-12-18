export type MainTab =
  | 'community'
  | 'recruiting'
  | 'roadmap'
  | 'location'
  | 'partners'
  | 'operations'
  | 'billing'
  | 'market'
  | 'calculators'
  | 'pointshop'
  | 'mypage';

export type DoctorQualification = '전문의' | '일반치과의사';

export interface HeroSlide {
  id: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  ctaLabel: string;
  targetTab: MainTab;
  imageUrl: string;
  sponsorTag?: string;
}

export interface RoadmapTask {
  id: string;
  title: string;
  detail: string;
  priority: '필수' | '권장';
  track: '자금·입지' | '설계·시공' | '장비·재료' | '인력·OJT' | '인허가·세무';
}

export interface RoadmapStage {
  id: string;
  stepNumber: number;
  dDay: string;
  dDayOffset: number;
  shortLabel: string;
  title: string;
  duration: string;
  summary: string;
  requiredDocs: string[];
  authorities: string[];
  criticalWarning: string;
  estimatedBudgetNote: string;
  budgetCapExManwon: number;
  targetTab: MainTab;
  targetTabLabel: string;
  tasks: RoadmapTask[];
}

export type CareerTrack = '개원의' | '페이닥터' | '전공의' | '개원준비의';

export interface DentistProfile {
  isVerified: boolean;
  licenseNumber: string;
  qualification: DoctorQualification;
  specialistBoard?: string;
  careerTrack: CareerTrack;
  yearsOfExperience: number;
  specialty: string;
  region: string;
  points: number;
  receivedLikes: number;
  postCount: number;
  commentCount: number;
}

export type CommunityCategory =
  | '전체'
  | '인기 베스트'
  | '개원·경영'
  | '페이·조건'
  | '진료·케이스'
  | '직원·노무'
  | '장비·재료'
  | '연차별 라운지';

export interface PollOption {
  id: string;
  label: string;
  votes: number;
}

export interface PostPoll {
  question: string;
  options: PollOption[];
  votedOptionId?: string;
}

export interface CommunityComment {
  id: string;
  authorTrack: CareerTrack;
  authorQualification?: DoctorQualification;
  authorSpecialistBoard?: string;
  authorYears: number;
  authorRegion: string;
  isPostAuthor?: boolean;
  content: string;
  createdAt: string;
  likes: number;
  isLiked?: boolean;
}

export interface CommunityPost {
  id: string;
  category: Exclude<CommunityCategory, '전체' | '인기 베스트'>;
  title: string;
  content: string;
  authorTrack: CareerTrack;
  authorQualification?: DoctorQualification;
  authorSpecialistBoard?: string;
  authorYears: number;
  authorRegion: string;
  isMine?: boolean;
  createdAt: string;
  views: number;
  likes: number;
  isLiked?: boolean;
  isBookmarked?: boolean;
  isHot?: boolean;
  poll?: PostPoll;
  comments: CommunityComment[];
}

export type PartnerCategory =
  | '전체'
  | '인테리어·설계'
  | '입지·부동산'
  | '의료장비·CT'
  | '세무·노무'
  | '마케팅·간판';

export interface OpeningPartner {
  id: string;
  name: string;
  category: Exclude<PartnerCategory, '전체'>;
  tagline: string;
  description: string;
  priceRange: string;
  leadTime: string;
  warranty: string;
  completedClinics: number;
  rating: number;
  reviewCount: number;
  regions: string[];
  highlights: string[];
  imageUrl?: string;
  recentReview: {
    authorMeta: string;
    comment: string;
  };
}

export interface PartnerInquiry {
  id: string;
  partnerId: string;
  partnerName: string;
  category: string;
  targetRegion: string;
  targetPyeong: number;
  budgetRange: string;
  note: string;
  createdAt: string;
  status: '접수완료' | '담당자 배정';
}

export interface CompetitorClinicPin {
  id: string;
  x: number;
  y: number;
  lat: number;
  lng: number;
  type: 'general' | 'implant' | 'ortho' | 'pediatric';
  label: string;
  distanceMeters: number;
  estYear: number;
  chairsEstimate: number;
  nightClinic: boolean;
  reviewCount: number;
}

export interface DistrictPropertyListing {
  id: string;
  buildingName: string;
  floor: string;
  pyeong: number;
  depositManwon: number;
  rentManwon: number;
  premiumManwon: number;
  parkingCount: number;
  plumbingReady: boolean;
  power3Phase: boolean;
  x: number;
  y: number;
  lat: number;
  lng: number;
  note: string;
}

export interface LocationDistrict {
  id: string;
  name: string;
  city: string;
  station: string;
  lat: number;
  lng: number;
  reportPricePoints: number;
  radius500mClinics: number;
  radius1kmClinics: number;
  specialtyBreakdown: {
    general: number;
    implant: number;
    ortho: number;
    pediatric: number;
  };
  households500m: number;
  dailyFootTraffic: number;
  avgHouseholdIncomeManwon: number;
  ageMix: {
    young2030: number;
    family4050: number;
    senior60plus: number;
  };
  hourlyDemand: Array<{
    slot: string;
    ratio: number;
  }>;
  revenueMix: {
    insured: number;
    implantProsthetic: number;
    orthoAesthetic: number;
  };
  avgRentPerPyeongManwon: number;
  avgDepositMultiplier: number;
  avgRevenuePerChairManwon: number;
  recommendedConcept: string;
  riskWarning: string;
  growthTrend: '상승' | '안정' | '경쟁심화';
  clinicPins: CompetitorClinicPin[];
  landmarks: Array<{
    x: number;
    y: number;
    lat: number;
    lng: number;
    label: string;
    kind: 'subway' | 'apt' | 'office';
  }>;
  properties: DistrictPropertyListing[];
}

export type MarketCategory =
  | '전체'
  | '유니트체어·CT'
  | '스캐너·CAD/CAM'
  | '핸드피스·소장비'
  | '임플란트·교정키트'
  | '소모품·기타';

export type ItemCondition = 'S급 (미개봉/전시)' | 'A급 (1년 미만)' | 'B급 (사용감 양호)';

export interface MarketEscrowRequest {
  id: string;
  itemId: string;
  itemTitle: string;
  priceManwon: number;
  inspectionType: '방문 실물 시연·검수 중개' | '공식 엔지니어 동행 이전설치' | '에스크로 안심 택배';
  preferredRegion: string;
  note: string;
  createdAt: string;
  status: '검수 매니저 배정중' | '판매자 일정 조율중';
}

export interface MarketItem {
  id: string;
  category: Exclude<MarketCategory, '전체'>;
  title: string;
  manufacturer: string;
  modelYear: number;
  priceManwon: number;
  originalPriceManwon: number;
  condition: ItemCondition;
  region: string;
  shippingType: string;
  sellerTrack: CareerTrack;
  sellerQualification?: DoctorQualification;
  sellerSpecialistBoard?: string;
  sellerYears: number;
  description: string;
  createdAt: string;
  likes: number;
  isBookmarked?: boolean;
  isSold?: boolean;
  imageUrl?: string;
}

export interface PointHistoryItem {
  id: string;
  type: 'earn' | 'spend';
  title: string;
  amount: number;
  createdAt: string;
}

export type AdPackageCategory =
  | '전체'
  | '플레이스·블로그'
  | '퍼포먼스·DB'
  | '브랜딩·영상'
  | '신규개원 올인원'
  | '치식창고 독점';

export interface AdAgencyPackage {
  id: string;
  category: Exclude<AdPackageCategory, '전체'>;
  badge: string;
  title: string;
  subtitle: string;
  durationLabel: string;
  priceManwon: number;
  originalPriceManwon: number;
  maxPointDiscountManwon: number;
  deliverables: string[];
  targetAudience: string;
  expectedOutcome: string;
}

export interface AdCampaignOrder {
  id: string;
  packageId: string;
  packageTitle: string;
  clinicName: string;
  region: string;
  mainSubject: string;
  monthlyBudgetManwon: number;
  usedPoints: number;
  pointDiscountManwon: number;
  finalFeeManwon: number;
  goalNote: string;
  createdAt: string;
  status: '전담 AE 배정' | '의료법 심의중' | '캠페인 세팅중';
}

export type PayDoctorPosition = '일반·통합진료' | '임플란트·외과' | '치아교정' | '소아·예방';
export type PayStructureType = '세후 네트 고정' | '최소보장(MG)+인센티브' | '세전 고정+비율제';
export type WorkDaysType = '주 4일' | '주 5일' | '주 3일·파트';

export type PreferredDoctorQualification = '전문의' | '일반치과의사' | '전문의·일반의 무관';

export interface PayDoctorJob {
  id: string;
  clinicAlias: string;
  region: string;
  stationNote: string;
  clinicScale: string;
  position: PayDoctorPosition;
  preferredQualification?: PreferredDoctorQualification;
  workDays: WorkDaysType;
  saturdayRule: string;
  nightClinic: boolean;
  payStructure: PayStructureType;
  payDisplay: string;
  incentiveNote: string;
  labFeeDeduction: '공제 없음 (병원 전액 부담)' | '기공료 50% 공제' | '비급여 재료·기공료 30% 공제';
  dailyPatientLoad: string;
  dedicatedHygienist: string;
  counselingAutonomy: string;
  equipmentList: string[];
  perks: string[];
  posterTrack: CareerTrack;
  posterQualification?: DoctorQualification;
  posterSpecialistBoard?: string;
  posterYears: number;
  description: string;
  createdAt: string;
  isSaved?: boolean;
  isMine?: boolean;
}

export interface JobApplication {
  id: string;
  jobId: string;
  clinicAlias: string;
  region: string;
  position: PayDoctorPosition;
  availableFrom: string;
  proceduresSummary: string;
  desiredPayNote: string;
  createdAt: string;
  status: '안심 서류 전달완료' | '면접 일정 조율중';
}

export interface OpeningChecklistItem {
  id: string;
  phase: 'D-180 ~ D-120 (입지·자금)' | 'D-120 ~ D-60 (설계·인허가)' | 'D-60 ~ D-30 (장비·채용)' | 'D-30 ~ D-Day (교육·오픈)';
  title: string;
  detail: string;
  criticalDoc: string;
  done: boolean;
}

export interface PageBannerAd {
  id: string;
  sponsor: string;
  headline: string;
  subcopy: string;
  ctaLabel: string;
  targetTab: MainTab;
  imageUrl?: string;
  accentHex: string;
}

export type OpsCycleType = '매월 필수' | '분기·반기' | '연 1회 법정';

export interface ClinicOpsRoutineItem {
  id: string;
  cycle: OpsCycleType;
  category: '세무·노무' | '감염·방사선' | '환자·리콜' | '원가·재고';
  title: string;
  dueRule: string;
  detail: string;
  authority: string;
}

export interface ClinicOpsPlaybook {
  id: string;
  tabLabel: string;
  title: string;
  summary: string;
  targetMetric: string;
  checklist: string[];
  actionTip: string;
}

export interface BillingRedFlagItem {
  id: string;
  category: '치주·잇몸' | '근관·보존' | '발치·외과' | '임플란트·틀니' | '영상·방사선';
  codeHint: string;
  title: string;
  riskType: '누락 다빈도' | '삭감 주의';
  lossOrRiskExample: string;
  chartingGuideline: string;
}

export interface BillingAdvisoryPlan {
  id: string;
  tier: string;
  badge: string;
  monthlyFeeManwon: number;
  targetScale: string;
  summary: string;
  includedScopes: string[];
  slaNote: string;
}

export interface BillingAdvisoryOrder {
  id: string;
  planId: string;
  planTier: string;
  clinicName: string;
  chairCount: number;
  emrSoftware: string;
  preferredStartMonth: string;
  monthlyFeeManwon: number;
  focusNote: string;
  createdAt: string;
  status: '전담 심사역 배정' | '초기 차트 진단중' | '월간 파트너링 진행중';
}

