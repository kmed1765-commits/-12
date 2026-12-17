export type MainTab =
  | 'community'
  | 'roadmap'
  | 'location'
  | 'partners'
  | 'market'
  | 'calculators'
  | 'pointshop';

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
}

export interface RoadmapStage {
  id: string;
  stepNumber: number;
  dDay: string;
  shortLabel: string;
  title: string;
  duration: string;
  summary: string;
  requiredDocs: string[];
  authorities: string[];
  criticalWarning: string;
  estimatedBudgetNote: string;
  targetTab: MainTab;
  targetTabLabel: string;
  tasks: RoadmapTask[];
}

export type CareerTrack = '개원의' | '페이닥터' | '전공의' | '개원준비의';

export interface DentistProfile {
  isVerified: boolean;
  licenseNumber: string;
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
  authorYears: number;
  authorRegion: string;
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

export interface MarketMessage {
  id: string;
  sender: 'me' | 'seller';
  senderLabel: string;
  text: string;
  time: string;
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
  sellerYears: number;
  description: string;
  createdAt: string;
  likes: number;
  isBookmarked?: boolean;
  isSold?: boolean;
  imageUrl?: string;
  messages: MarketMessage[];
}

export interface PointHistoryItem {
  id: string;
  type: 'earn' | 'spend';
  title: string;
  amount: number;
  createdAt: string;
}

export interface GifticonItem {
  id: string;
  category: '카페·식음료' | '쇼핑·생활' | '치과 광고·패스';
  brand: string;
  title: string;
  description: string;
  pointCost: number;
  retailValue: string;
  stockNote: string;
}

export interface RedeemedCoupon {
  id: string;
  itemTitle: string;
  brand: string;
  pointCost: number;
  couponCode: string;
  redeemedAt: string;
  expiresAt: string;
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
