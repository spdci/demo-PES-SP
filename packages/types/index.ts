export type Jobseeker = {
  id: string; // e.g., "JS-2025-0412"
  fullName: string;
  nationalId: string;
  age: number;
  employmentStatus: 'unemployed' | 'employed';
  monthsUnemployed: number;
  householdIncome: 'low' | 'medium' | 'high';
  applicationsSent: number;
  interviewsAttended: number;
  consentRecorded?: boolean;
  referred?: boolean;
  referralId?: string;
  createdAt: string;
};

export type Referral = {
  referralId: string;
  sourceId: string;
  fullName: string;
  nationalId: string;
  program: string;
  receivedAt: string;
  status: 'received' | 'acknowledged' | 'assigned' | 'activated';
  caseManager?: string;
  feedbackShared?: boolean;
};

type CaseFeedback = {
  referralId: string;
  caseManager: string;
  status: string;
  acknowledgedAt: string;
};

// Eligibility Verification Case
export type Case = {
  id: string;
  createdAt: string;

  // --- Beneficiary Personal Info ---
  fullName: string;
  nationalId: string;
  address: string;
  phone: string;
  email: string;
  dob: string;

  // --- Household Info ---
  dependents: string;
  householdId: string;

  // --- Spouse Info ---
  spouseName: string;
  spouseId: string;
  spouseDateOfDeath: string;

  // --- Employment Info (at registration) ---
  isCurrentlyWorking: boolean;

  // --- Eligibility & Status Metadata ---
  verified: boolean;
  eligible: boolean;
  consentRecorded: boolean;
  referred: boolean;

  // optional feedback (back from ESS)
  feedback?: CaseFeedback;
};

export type BeneficiaryReferral = Jobseeker & {
  referralId: string;
  receivedAt: string;
  status: 'Pending Eligibility' | 'Enrolled' | 'Exited - Employed';
};

export type LogEntry = {
  id: string;
  timestamp: string;
  source: string;
  action: string;
  details?: string;
  user?: string;
  context?: string;
};
