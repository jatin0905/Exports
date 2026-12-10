export type CourseId =
  | 'manual-handling'
  | 'first-aid-bls'
  | 'infection-control'
  | 'safeguarding'
  | 'medication-administration';

export type DeliveryFormat = 'Practical Centre' | 'Online Live' | 'Blended';

export type UkCentre =
  | 'London (Stratford)'
  | 'Birmingham (Edgbaston)'
  | 'Manchester (Deansgate)'
  | 'Leeds (City Centre)'
  | 'Online Virtual Classroom';

export type UkRegion =
  | 'London'
  | 'Midlands'
  | 'North West'
  | 'North East'
  | 'South East'
  | 'South West'
  | 'Scotland'
  | 'Wales'
  | 'Northern Ireland';

export type BookingStatus = 'confirmed' | 'completed' | 'cancelled';
export type CertDeliveryMethod = 'Practical & Online' | 'Online Assessed' | 'Practical Centre';
export type CertStatus = 'active' | 'renewed' | 'revoked';
export type StaffCountBand = '1-10' | '11-50' | '51-200' | '200+';
export type AppSection = 'overview' | 'booking' | 'modules' | 'certifications';

export interface VideoScene {
  timestampSec: number;
  heading: string;
  caption: string;
  clinicalCheck: string;
}

export interface QuizQuestion {
  id: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  rationale: string;
}

export interface VideoModuleDefinition {
  id: string;
  courseId: CourseId;
  order: number;
  title: string;
  instructor: string;
  instructorCredentials: string;
  durationSeconds: number;
  summary: string;
  learningPoints: string[];
  scenes: VideoScene[];
  quiz: QuizQuestion[];
}

export interface CourseDefinition {
  id: CourseId;
  code: string;
  title: string;
  shortTitle: string;
  category: 'Practical & Blended' | 'Online & Practical';
  accreditation: string;
  frameworkRef: string;
  cpdHours: number;
  validityMonths: number;
  feeGbp: number;
  onlineFeeGbp: number;
  formats: DeliveryFormat[];
  imageUrl: string;
  imageAlt: string;
  summary: string;
  outcomes: string[];
  upcomingDates: string[];
  modules: VideoModuleDefinition[];
}

export interface UserProfile {
  uid: string;
  fullName: string;
  roleTitle: string;
  nmcPinOrStaffId?: string;
  organisation?: string;
  ukRegion: UkRegion;
}

export interface CourseBooking {
  id: string;
  userId: string;
  courseId: CourseId;
  courseTitle: string;
  deliveryFormat: DeliveryFormat;
  ukCentre: UkCentre;
  sessionDate: string;
  delegateName: string;
  delegateEmail: string;
  organisation: string;
  delegateCount: number;
  totalFeeGbp: number;
  bookingRef: string;
  status: BookingStatus;
  notes?: string;
}

export interface ModuleProgress {
  id: string;
  userId: string;
  courseId: CourseId;
  moduleId: string;
  watchedSeconds: number;
  durationSeconds: number;
  quizPassed: boolean;
  quizScore: number;
  completed: boolean;
}

export interface CertificationRecord {
  id: string;
  userId: string;
  courseId: CourseId;
  courseTitle: string;
  holderName: string;
  certificateNumber: string;
  accreditationBody: string;
  deliveryMethod: CertDeliveryMethod;
  cpdHours: number;
  issuedDate: string;
  expiryDate: string;
  status: CertStatus;
}

export interface CorporateEnquiry {
  id: string;
  userId: string;
  contactName: string;
  organisationName: string;
  workEmail: string;
  staffCountBand: StaffCountBand;
  coursesInterested: string[];
  message: string;
  status: 'submitted' | 'reviewed';
}
