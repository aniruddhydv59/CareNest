import { MEMBER_VERIFICATION_FEE_INR, VERIFICATION_DEADLINE_DAYS } from '@/constants';

export const APP_CONFIG = {
  appName: 'Swasth Bharat Yojna',
  tagline: 'Independent Healthcare & Insurance Assistance Platform',
  phase: 'Phase 3.7 — Account Settings, Logout & Session UI',
  isFrontendOnlySimulation: true,
  memberVerificationFeeInr: MEMBER_VERIFICATION_FEE_INR,
  verificationDeadlineDays: VERIFICATION_DEADLINE_DAYS,
} as const;
