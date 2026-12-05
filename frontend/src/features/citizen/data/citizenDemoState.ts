import { useOutletContext } from 'react-router';
import { maskIndianMobile } from '@/features/authentication';
import type {
  CitizenDocument,
  CitizenDocumentCreateInput,
  CitizenDocumentUpdateInput,
} from './citizenDocuments';
import type {
  CitizenVerificationState,
  PaymentOutcomeMode,
} from './citizenVerification';

export type FamilyMemberRelationship = 'spouse' | 'child' | 'parent' | 'sibling';
export type CitizenGender = 'female' | 'male' | 'other' | 'prefer_not_to_say' | '';

export interface CitizenDemoProfile {
  readonly fullName: string;
  readonly mobileNumber: string;
  readonly maskedMobile: string;
  readonly email: string;
  readonly dateOfBirth: string;
  readonly gender: CitizenGender;
  readonly stateCode: string;
  readonly stateLabel: string;
  readonly districtCode: string;
  readonly districtLabel: string;
  readonly fullAddress: string;
  readonly isFallbackSession: boolean;
}

export interface CitizenFamilyMember {
  readonly id: string;
  readonly fullName: string;
  readonly relationship: FamilyMemberRelationship;
  readonly dateOfBirth: string;
  readonly gender: Exclude<CitizenGender, ''>;
  readonly mobileNumber: string;
  readonly email: string;
}

export type CitizenFamilyMemberInput = Omit<CitizenFamilyMember, 'id'>;

export interface CitizenDemoStoreContext {
  readonly profile: CitizenDemoProfile;
  readonly updateProfile: (
    nextProfile: CitizenDemoProfile,
  ) => Promise<{ success: boolean; error?: string }>;
  readonly familyMembers: readonly CitizenFamilyMember[];
  readonly addFamilyMember: (
    input: CitizenFamilyMemberInput,
  ) => Promise<{ success: boolean; member?: CitizenFamilyMember; error?: string }>;
  readonly updateFamilyMember: (
    id: string,
    input: CitizenFamilyMemberInput,
  ) => Promise<{ success: boolean; error?: string }>;
  readonly removeFamilyMember: (id: string) => void;
  readonly getFamilyMemberById: (id: string) => CitizenFamilyMember | undefined;
  readonly documents: readonly CitizenDocument[];
  readonly isDocumentsLoading: boolean;
  readonly addDocument: (input: CitizenDocumentCreateInput) => CitizenDocument;
  readonly updateDocument: (id: string, input: CitizenDocumentUpdateInput) => boolean;
  readonly removeDocument: (id: string) => void;
  readonly getDocumentById: (id: string) => CitizenDocument | undefined;
  readonly verification: CitizenVerificationState;
  readonly applyPaymentOutcome: (mode: PaymentOutcomeMode) => void;
  readonly resolvePendingPayment: (resolution: 'success' | 'failed') => void;
  readonly requestLogoutModal: () => void;
  readonly simulateSessionExpiry: () => void;
}

export const FALLBACK_CITIZEN_PROFILE: CitizenDemoProfile = {
  fullName: 'Citizen',
  // No placeholder/random mobile number: a real number only appears once an
  // OTP-verified profile has been loaded from the server for a logged-in citizen.
  mobileNumber: '',
  maskedMobile: '',
  email: '',
  dateOfBirth: '',
  gender: '',
  stateCode: '',
  stateLabel: '',
  districtCode: '',
  districtLabel: '',
  fullAddress: '',
  isFallbackSession: true,
};

function readString(obj: Record<string, unknown>, key: string): string {
  const value = obj[key];
  return typeof value === 'string' ? value.trim() : '';
}

function readGender(raw: string): CitizenGender {
  if (raw === 'female' || raw === 'male' || raw === 'other' || raw === 'prefer_not_to_say') {
    return raw;
  }
  return '';
}

/**
 * Safely extracts in-memory citizen registration demo data from router location.state.
 * Never reads or writes localStorage for sensitive citizen details.
 */
export function readCitizenProfileFromState(rawState: unknown): CitizenDemoProfile | null {
  if (!rawState || typeof rawState !== 'object') {
    return null;
  }
  const candidate = rawState as Record<string, unknown>;
  const fullName = readString(candidate, 'fullName');
  if (!fullName) {
    return null;
  }

  const rawMobile = readString(candidate, 'mobileNumber');
  const maskedMobile =
    readString(candidate, 'maskedMobile') ||
    (rawMobile ? maskIndianMobile(rawMobile) : FALLBACK_CITIZEN_PROFILE.maskedMobile);

  return {
    fullName,
    mobileNumber: rawMobile || FALLBACK_CITIZEN_PROFILE.mobileNumber, // '' when no real number; never a random placeholder
    maskedMobile,
    email: readString(candidate, 'email'),
    dateOfBirth: readString(candidate, 'dateOfBirth'),
    gender: readGender(readString(candidate, 'gender')),
    stateCode: readString(candidate, 'stateCode'),
    stateLabel: readString(candidate, 'stateLabel'),
    districtCode: readString(candidate, 'districtCode'),
    districtLabel: readString(candidate, 'districtLabel'),
    fullAddress: readString(candidate, 'fullAddress'),
    isFallbackSession: false,
  };
}

/**
 * Calculates honest profile completion from actual populated demo profile fields.
 */
export function calculateProfileCompletion(profile: CitizenDemoProfile): {
  readonly filledCount: number;
  readonly totalCount: number;
  readonly percentage: number;
} {
  const checks = [
    !profile.isFallbackSession && profile.fullName.trim().length > 0,
    !profile.isFallbackSession && profile.mobileNumber.trim().length === 10,
    profile.email.trim().length > 0,
    profile.dateOfBirth.trim().length > 0,
    profile.gender.trim().length > 0,
    profile.stateCode.trim().length > 0 || profile.stateLabel.trim().length > 0,
    profile.districtCode.trim().length > 0 || profile.districtLabel.trim().length > 0,
    profile.fullAddress.trim().length > 0,
  ];
  const filledCount = checks.filter(Boolean).length;
  const totalCount = checks.length;
  const percentage = Math.round((filledCount / totalCount) * 100);
  return { filledCount, totalCount, percentage };
}

/**
 * Reads the full in-memory Citizen Portal demo store provided by CitizenLayout via Outlet context.
 */
export function useCitizenDemoStore(): CitizenDemoStoreContext {
  return useOutletContext<CitizenDemoStoreContext>();
}

/**
 * Backward-compatible selector returning the active citizen demo profile.
 */
export function useCitizenDemoProfile(): CitizenDemoProfile {
  return useCitizenDemoStore().profile;
}
