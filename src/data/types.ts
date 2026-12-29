export type Language = 'en' | 'bn';

export type TabKey = 'home' | 'discover' | 'care' | 'community' | 'profile';

export type CareSubTab = 'professionals' | 'educators' | 'camps' | 'bookings';

export type DiscoverSubTab = 'schools' | 'videos' | 'resources' | 'events';

export type ModalRoute =
  | { type: 'none' }
  | { type: 'schools'; initialQuery?: string }
  | { type: 'videos' }
  | { type: 'quickActions' }
  | { type: 'composer'; editPostId?: string; prefillText?: string; voiceMode?: boolean }
  | { type: 'bookingWizard'; professionalId: string; rescheduleBookingId?: string }
  | { type: 'hireWizard'; educatorId: string }
  | { type: 'videoPlayer'; videoId: string }
  | { type: 'schoolDetail'; schoolId: string }
  | { type: 'domainTip'; domainId: string }
  | { type: 'resourceDetail'; resourceId: string };

export type PrivacyLevel = 'public' | 'pro_only' | 'anonymous';

export type PostStatus = 'posted' | 'under_review' | 'answered';

export type BookingStatus = 'confirmed' | 'pending' | 'completed' | 'cancelled';

export type PaymentMethod = 'bKash' | 'Nagad' | 'Card';

export type VideoStage = 'pregnancy' | '0-4' | '4-10' | 'teen';

export type ConditionTag =
  | 'Autism'
  | 'Down syndrome'
  | 'Speech delay'
  | 'ADHD'
  | 'Physical disability'
  | 'Sensory support';

export interface ChildProfile {
  id: string;
  name: string;
  ageLabel: string;
  dobLabel: string;
  focusAreas: string[];
  city: string;
  avatarInitials: string;
  avatarBg: string;
}

export interface ParentProfile {
  name: string;
  email: string;
  phone: string;
  city: string;
  relation: string;
}

export interface NotificationPrefs {
  appointments: boolean;
  communityReplies: boolean;
  healthCamps: boolean;
  weeklyTips: boolean;
}

export interface PrivacyPrefs {
  defaultPostPrivacy: PrivacyLevel;
  hidePhoneFromProviders: boolean;
  allowCommunityMessages: boolean;
}

export interface DevelopmentDomain {
  id: string;
  labelEn: string;
  labelBn: string;
  shortLabelEn: string;
  shortLabelBn: string;
  score: number; // Wellness check-in indicator (0-10), NOT a medical diagnosis
  color: string;
  softColor: string;
  icon: 'shield' | 'nutrition' | 'heart' | 'brain' | 'speech' | 'routine' | 'social';
  statusEn: string;
  statusBn: string;
  tipEn: string;
  tipBn: string;
  recommendedActionEn: string;
  recommendedActionBn: string;
  category: 'core' | 'therapy' | 'daily';
}

export interface Reply {
  id: string;
  authorName: string;
  authorRole: 'parent' | 'professional';
  specialty?: string;
  verified?: boolean;
  text: string;
  createdAt: string;
}

export interface PostMedia {
  id: string;
  uri: string;
  type: 'image' | 'video';
  durationSec?: number;
}

export interface CommunityPost {
  id: string;
  authorName: string;
  authorBadge: 'Special-needs parent' | 'Neurotypical parent' | 'Verified professional' | 'You';
  isOwn?: boolean;
  isPro?: boolean;
  privacy: PrivacyLevel;
  status: PostStatus;
  tag: string;
  title: string;
  body: string;
  hasVoiceNote?: boolean;
  voiceDurationSec?: number;
  media?: PostMedia[];
  likes: number;
  likedByMe?: boolean;
  saved?: boolean;
  createdAt: string;
  schoolRefId?: string;
  replies: Reply[];
}

export interface Professional {
  id: string;
  name: string;
  roleEn: string;
  roleBn: string;
  specialty: string;
  hospital: string;
  city: string;
  licenseId: string;
  verified: boolean;
  rating: number;
  reviewCount: number;
  feeBdt: number;
  onlineAvailable: boolean;
  offlineAvailable: boolean;
  nextSlot: string;
  slots: string[];
  languages: string[];
  avatarInitials: string;
  accentColor: string;
  bioEn: string;
  bioBn: string;
}

export interface Educator {
  id: string;
  name: string;
  titleEn: string;
  titleBn: string;
  city: string;
  area: string;
  verified: boolean;
  backgroundChecked: boolean;
  rating: number;
  reviewCount: number;
  hourlyBdt: number;
  monthlyBdt: number;
  experienceYears: number;
  conditions: ConditionTag[];
  languages: string[];
  avatarInitials: string;
  accentColor: string;
  availability: string;
}

export interface BookingRecord {
  id: string;
  kind: 'consultation' | 'hire' | 'camp';
  providerId: string;
  providerName: string;
  subtitle: string;
  mode: 'Online' | 'In-person' | 'Hourly' | 'Monthly' | 'Health Camp';
  slotLabel: string;
  amountBdt: number;
  paymentMethod: PaymentMethod | 'Camp Subsidized';
  status: BookingStatus;
  createdAt: string;
}

export interface VideoResource {
  id: string;
  titleEn: string;
  titleBn: string;
  speaker: string;
  speakerVerified: boolean;
  stage: VideoStage;
  duration: string;
  isPremium: boolean;
  views: string;
  progress: number; // 0..1
  accentColor: string;
  softColor: string;
  summaryEn: string;
  summaryBn: string;
  takeawaysEn: string[];
  takeawaysBn: string[];
  saved?: boolean;
}

export interface DevelopmentGuide {
  id: string;
  titleEn: string;
  titleBn: string;
  category: string;
  readTime: string;
  stage: VideoStage;
  summaryEn: string;
  summaryBn: string;
  checklistEn: string[];
  checklistBn: string[];
  accentColor: string;
  softColor: string;
  saved?: boolean;
}

export interface SchoolClinic {
  id: string;
  name: string;
  type: 'School' | 'Therapy Clinic' | 'Hospital Unit';
  city: string;
  area: string;
  address: string;
  phone: string;
  conditions: ConditionTag[];
  ageRange: string;
  verified: boolean;
  rating: number;
  reviewCount: number;
  mapX: number;
  mapY: number;
  lat: number;
  lng: number;
  affiliatedProId?: string;
  hours: string;
  descriptionEn: string;
  descriptionBn: string;
}

export interface SavedSchoolSearch {
  id: string;
  label: string;
  area: string;
  tags: ConditionTag[];
  createdAt: string;
}

export interface HealthCamp {
  id: string;
  titleEn: string;
  titleBn: string;
  venue: string;
  city: string;
  dateLabel: string;
  timeLabel: string;
  partner: string;
  feeBdt: number;
  seatsLeft: number;
  services: string[];
  accentColor: string;
}

export interface PlannedEvent {
  id: string;
  titleEn: string;
  titleBn: string;
  dateLabel: string;
  timeLabel: string;
  location: string;
  city: string;
  spots: string;
  category: string;
  descriptionEn: string;
  descriptionBn: string;
  accentColor: string;
  rsvped?: boolean;
}
