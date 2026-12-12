export type UserRole = "JOB_SEEKER" | "EMPLOYER" | "ADMIN";

export type VerificationStatus =
  | "PENDING"
  | "UNDER_REVIEW"
  | "VERIFIED"
  | "REJECTED";

export type JobType = "FULL_TIME" | "PART_TIME" | "LOCUM" | "CONTRACT";

export type JobStatus =
  | "DRAFT"
  | "PENDING_APPROVAL"
  | "APPROVED"
  | "REJECTED"
  | "PUBLISHED"
  | "CLOSED"
  | "ARCHIVED";

export type ApplicationStatus =
  | "APPLIED"
  | "UNDER_REVIEW"
  | "SHORTLISTED"
  | "INTERVIEW"
  | "REJECTED"
  | "HIRED";

export interface AuthUser {
  id: string;
  email: string;
  fullName: string;
  phone?: string;
  role: UserRole;
  avatarUrl?: string | null;
  isEmailVerified?: boolean;
  isBlocked?: boolean;
}

export interface SubscriptionPlan {
  id: string;
  slug: string;
  name: string;
  targetRole: "JOB_SEEKER" | "EMPLOYER";
  price: number;
  durationDays: number;
  durationLabel: string;
  applicationLimit: number | null;
  jobPostLimit: number | null;
  features: string[];
  canChat: boolean;
  canPostNews: boolean;
  canTalentSearch: boolean;
  canFeaturedProfile?: boolean;
  canFeaturedJobs?: boolean;
  isPopular: boolean;
  isActive: boolean;
}

export interface UserSubscription {
  id: string;
  status: "PENDING" | "ACTIVE" | "EXPIRING" | "EXPIRED" | "CANCELLED";
  startDate: string;
  endDate: string;
  applicationsUsed: number;
  jobPostsUsed: number;
  plan: SubscriptionPlan;
}

export interface PaymentTransaction {
  id: string;
  amount: number;
  currency: string;
  paymentMethod: "UPI" | "CARD" | "NET_BANKING" | "WALLET";
  paymentReference: string;
  gatewayOrderId: string;
  checkoutUrl?: string | null;
  status: "INITIATED" | "PENDING" | "SUCCESS" | "FAILED";
  receiptNumber?: string | null;
  failureReason?: string | null;
  paidAt?: string | null;
  createdAt: string;
  plan: { id?: string; name: string };
}

export interface WorkExperience {
  id: string;
  title: string;
  organisation: string;
  location: string;
  startDate: string;
  endDate: string | null;
  isCurrent: boolean;
  description: string;
}

export interface Education {
  id: string;
  degree: string;
  institution: string;
  fieldOfStudy: string;
  startYear: string;
  endYear: string | null;
}

export interface CredentialDocument {
  id: string;
  docType:
    | "LICENCE"
    | "MEDICAL_COUNCIL_REG"
    | "EDUCATIONAL_CERT"
    | "EXPERIENCE_CERT"
    | "RESUME"
    | "ORG_REGISTRATION"
    | "ORG_ACCREDITATION"
    | "OTHER";
  title: string;
  issuer: string;
  documentNumber: string;
  issueDate?: string | null;
  expiryDate?: string | null;
  fileUrl: string;
  fileName: string;
  verificationStatus: VerificationStatus;
  rejectionReason?: string | null;
  createdAt: string;
}

export interface JobSeekerProfile {
  id: string;
  userId: string;
  professionalCategory: string;
  professionalTitle: string;
  specialty: string;
  qualification: string;
  yearsOfExperience: number;
  currentOrganisation: string;
  location: string;
  contactEmail: string;
  contactPhone: string;
  summary: string;
  skills: string[];
  availability: string;
  preferredJobType: string;
  resumeUrl?: string | null;
  resumeFileName?: string | null;
  medicalCouncilReg?: string | null;
  verificationStatus: VerificationStatus;
  isPublic: boolean;
  showContactInfo: boolean;
  isFeatured: boolean;
  averageRating: number;
  reviewCount: number;
  experiences: WorkExperience[];
  educations: Education[];
}

export interface EmployerProfile {
  id: string;
  userId: string;
  organisationName: string;
  organisationType: string;
  contactPerson: string;
  logoUrl?: string | null;
  description: string;
  address: string;
  city: string;
  state: string;
  phone: string;
  email: string;
  website: string;
  registrationNumber: string;
  verificationStatus: VerificationStatus;
  rejectionReason?: string | null;
}

export interface JobListing {
  id: string;
  title: string;
  specialty: string;
  jobType: JobType;
  shift?: string;
  experienceRequired: string;
  qualification: string;
  location: string;
  salaryMin: number | null;
  salaryMax: number | null;
  description: string;
  requirements: string;
  applicationDeadline: string | null;
  status: JobStatus;
  rejectionReason?: string | null;
  isFeatured: boolean;
  isSaved?: boolean;
  hasApplied?: boolean;
  createdAt: string;
  employer: {
    id: string;
    userId?: string;
    organisationName: string;
    organisationType: string;
    description?: string;
    city?: string;
    state?: string;
    logoUrl?: string | null;
    verificationStatus: VerificationStatus;
  };
  _count?: { applications: number };
}

export interface JobApplicationItem {
  id: string;
  status: ApplicationStatus;
  coverNote: string;
  resumeUrl?: string | null;
  resumeFileName?: string | null;
  licenceUrl?: string | null;
  interviewDate?: string | null;
  interviewNotes?: string | null;
  appliedAt: string;
  job: {
    id: string;
    title: string;
    specialty: string;
    jobType: JobType;
    location: string;
    employer: { organisationName: string };
  };
  jobSeeker?: {
    id: string;
    professionalTitle: string;
    qualification: string;
    yearsOfExperience: number;
    verificationStatus: VerificationStatus;
    resumeUrl?: string | null;
    user: {
      id: string;
      fullName: string;
      email: string;
      phone?: string | null;
    };
  };
}

export interface ProfessionalCard {
  id: string;
  userId: string;
  fullName: string;
  avatarUrl?: string | null;
  professionalTitle: string;
  professionalCategory: string;
  specialty: string;
  qualification: string;
  yearsOfExperience: number;
  location: string;
  availability: string;
  verificationStatus: VerificationStatus;
  averageRating: number;
  reviewCount: number;
  isShortlisted?: boolean;
  connectionStatus?: string | null;
}

export interface NewsArticle {
  id: string;
  title: string;
  slug: string;
  summary: string;
  content: string;
  imageUrl?: string | null;
  category: "POLICY" | "RESEARCH" | "HOSPITAL_NEWS" | "CAREER_TIPS";
  status: string;
  isPinned: boolean;
  viewsCount: number;
  isBookmarked?: boolean;
  publishedAt?: string | null;
  createdAt: string;
  author: {
    id?: string;
    fullName: string;
    employerProfile?: { organisationName: string } | null;
    jobSeekerProfile?: { professionalTitle: string } | null;
  };
}

export interface PortalEvent {
  id: string;
  title: string;
  category: "HEALTH_FAIR" | "JOB_FAIR" | "SHORT_COURSE" | "WEBINAR";
  description: string;
  venue: string;
  isOnline: boolean;
  meetingLink?: string | null;
  imageUrl?: string | null;
  eventDate: string;
  isFeatured: boolean;
  status: string;
  registrationsCount: number;
  myRegistration: { id: string; status: string } | null;
  organiser: {
    fullName: string;
    employerProfile?: { organisationName: string } | null;
  };
}

export interface PortalNotification {
  id: string;
  type: string;
  title: string;
  message: string;
  linkUrl: string | null;
  isRead: boolean;
  createdAt: string;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  totalPages: number;
}

