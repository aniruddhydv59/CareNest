import { apiFetch } from './client';

export interface CitizenApplicationReceiptData {
  receiptNumber: string;
  referenceId: string;
  schemeId: string;
  schemeSlug: string;
  schemeName: string;
  categoryLabel: string;
  coverageCapInr: number;
  summary: string;
  beneficiaryName: string;
  citizenMobile: string;
  state: string;
  district: string;
  status: string;
  submittedAt: string;
  approvedAt?: string;
  attachedDocuments: Array<{
    documentId: string;
    documentName: string;
    category: string;
    status: string;
  }>;
}

export interface CitizenInsuranceCardData {
  insuranceCardId: string;
  planName: string;
  coverageAmountInr: number;
  validityYears: number;
  renewalNote: string;
  issuedAt: string;
  validUntil: string;
  receiptNumber: string | null;
  verificationStatus: string;
  coveredMembersCount: number;
  totalMembersCount: number;
  holder: {
    fullName: string;
    mobileNumber: string;
    gender: string;
    dateOfBirth: string | null;
    state: string;
    district: string;
  };
  familyMembers: Array<{
    id: string;
    fullName: string;
    relationship: string;
    gender: string;
    dateOfBirth: string | null;
  }>;
}

export interface CitizenProfileData {
  userId?: string;
  fullName: string;
  mobileNumber?: string;
  email?: string;
  dateOfBirth?: string;
  gender?: string;
  stateCode?: string;
  stateLabel?: string;
  districtCode?: string;
  districtLabel?: string;
  fullAddress?: string;
  nomineeName?: string | null;
  nomineeRelationship?: string | null;
  nomineeContact?: string | null;
  nomineeUpdatedAt?: string | null;
  lastLoginAt?: string | null;
  readiness?: {
    isReady: boolean;
    completedCount: number;
    totalRequired: number;
    missingFields: string[];
  };
}

export interface FamilyMemberItem {
  id?: string;
  _id?: string;
  fullName: string;
  relationship: 'spouse' | 'child' | 'parent' | 'sibling';
  dateOfBirth: string;
  gender: string;
  mobileNumber?: string;
  email?: string;
}

export interface DocumentItem {
  id?: string;
  _id?: string;
  documentId?: string;
  name?: string;
  documentName?: string;
  fileName?: string;
  category: string;
  mimeType: string;
  fileSizeBytes: number;
  uploadedAt?: string;
  createdAt?: string;
  associatedPersonType?: 'self' | 'family_member';
  associatedPersonId?: string | null;
  description?: string;
}

export const citizenApi = {
  async getProfile() {
    return apiFetch<{ profile: CitizenProfileData; readiness: CitizenProfileData['readiness'] }>(
      '/citizen/profile',
    );
  },

  async updateProfile(data: Partial<CitizenProfileData>) {
    return apiFetch<{ profile: CitizenProfileData; readiness: CitizenProfileData['readiness'] }>(
      '/citizen/profile',
      {
        method: 'PUT',
        body: JSON.stringify(data),
      },
    );
  },

  async getFamilyMembers() {
    return apiFetch<FamilyMemberItem[]>('/citizen/family');
  },

  async getFamilyMember(id: string) {
    return apiFetch<FamilyMemberItem>(`/citizen/family/${encodeURIComponent(id)}`);
  },

  async addFamilyMember(data: Omit<FamilyMemberItem, 'id' | '_id'>) {
    return apiFetch<FamilyMemberItem>('/citizen/family', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  async updateFamilyMember(id: string, data: Partial<FamilyMemberItem>) {
    return apiFetch<FamilyMemberItem>(`/citizen/family/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  },

  async deleteFamilyMember(id: string) {
    return apiFetch(`/citizen/family/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
  },

  async getDocuments() {
    return apiFetch<DocumentItem[]>('/citizen/documents');
  },

  async getDocument(id: string) {
    return apiFetch<DocumentItem>(`/citizen/documents/${encodeURIComponent(id)}`);
  },

  async uploadDocument(formData: FormData) {
    return apiFetch<DocumentItem>('/citizen/documents', {
      method: 'POST',
      body: formData,
    });
  },

  async deleteDocument(id: string) {
    return apiFetch(`/citizen/documents/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
  },

  async getVerificationStatus() {
    return apiFetch<{
      status: string;
      paymentStatus: string;
      paidAt?: string;
      deadlineAt?: string;
      remainingDays?: number;
      receiptReference?: string;
      attemptCount?: number;
      manualUtrNumber?: string | null;
      utrSubmittedAt?: string | null;
      paymentMethod?: 'razorpay_checkout' | 'upi_qr' | null;
      rejectionReason?: string | null;
      familyMembersCount?: number;
      totalMembersCount?: number;
      perMemberFeeInr?: number;
      totalFeeInr?: number;
      fixedFeeInr: number;
      paidAmountInr?: number;
      verifiedMembersCount?: number;
      remainingMembersCount?: number;
      remainingFeeInr?: number;
      dailyPaymentLimit?: number;
      dailyPaidUsersCount?: number;
      paymentLimitReached?: boolean;
      paymentBlockedMessage?: string | null;
      activeOrder?: {
        orderId: string;
        gatewayOrderId: string;
        gatewayKeyId?: string;
        amountInr: number;
        currency: string;
      };
    }>('/citizen/verification');
  },

  async createPaymentOrder(idempotencyKey?: string) {
    return apiFetch<{
      orderId: string;
      gatewayOrderId: string;
      gatewayKeyId?: string;
      amountInr: number;
      perMemberFeeInr?: number;
      familyMembersCount?: number;
      totalMembersCount?: number;
      currency: string;
      status: string;
    }>('/citizen/verification/payment-orders', {
      method: 'POST',
      body: JSON.stringify({
        idempotencyKey:
          idempotencyKey ||
          `idem_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      }),
    });
  },

  async confirmPayment(input: {
    gatewayOrderId: string;
    gatewayPaymentId: string;
    signature: string;
  }) {
    return apiFetch<{
      status: string;
      paymentStatus: string;
      paidAt?: string;
      deadlineAt?: string;
      remainingDays?: number;
      receiptReference?: string;
    }>('/citizen/verification/confirm', {
      method: 'POST',
      body: JSON.stringify(input),
    });
  },

  async submitManualUtr(utrNumber: string) {
    return apiFetch<{
      status: string;
      paymentStatus: string;
      manualUtrNumber?: string | null;
      utrSubmittedAt?: string | null;
      paymentMethod?: 'razorpay_checkout' | 'upi_qr' | null;
    }>('/citizen/verification/submit-utr', {
      method: 'POST',
      body: JSON.stringify({ utrNumber }),
    });
  },

  async getReceipt() {
    return apiFetch<{
      receiptNumber: string;
      insuranceCardId?: string;
      insuranceIssuedAt?: string;
      insuranceValidUntil?: string;
      transactionDate: string;
      amountInr: number;
      perMemberFeeInr?: number;
      familyMembersCount?: number;
      totalMembersCount?: number;
      currency: string;
      feePurpose: string;
      verificationDeadlineAt: string;
      payerDetails: { fullName: string; mobileNumber?: string; state?: string; district?: string };
      disclosures: string[];
    }>('/citizen/verification/receipt');
  },

  async getInsuranceCard() {
    return apiFetch<CitizenInsuranceCardData>('/citizen/verification/insurance-card');
  },

  async getPreferredHospitals() {
    return apiFetch<
      {
        id: string;
        name: string;
        address: string;
        state: string;
        district: string;
        pinCode: string;
        phone?: string;
      }[]
    >('/citizen/hospitals/preferred');
  },

  async addPreferredHospital(hospitalId: string) {
    return apiFetch(`/citizen/hospitals/preferred/${encodeURIComponent(hospitalId)}`, {
      method: 'POST',
    });
  },

  async removePreferredHospital(hospitalId: string) {
    return apiFetch(`/citizen/hospitals/preferred/${encodeURIComponent(hospitalId)}`, {
      method: 'DELETE',
    });
  },

  async getApplications() {
    return apiFetch<
      {
        _id?: string;
        referenceId: string;
        schemeId: string;
        schemeName: string;
        citizenName: string;
        state: string;
        district: string;
        status: 'submitted' | 'under_review' | 'additional_documents_required' | 'documents_resubmitted' | 'approved' | 'rejected';
        submittedAt?: string;
        createdAt?: string;
        documentReviews?: { documentId: string; documentName: string; status: string; reason?: string }[];
        additionalDocRequests?: { requestId: string; documentName: string; instruction: string; status?: string }[];
        statusHistory?: { fromStatus?: string | null; toStatus: string; reason?: string | null; timestamp?: string }[];
      }[]
    >('/citizen/applications');
  },

  async resubmitApplication(
    referenceOrId: string,
    data: { documentId: string; documentName: string; category?: string; note?: string },
  ) {
    return apiFetch(`/citizen/applications/${encodeURIComponent(referenceOrId)}/resubmit`, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  async getApplicationReceipt(referenceId: string) {
    return apiFetch<CitizenApplicationReceiptData>(
      `/citizen/applications/${encodeURIComponent(referenceId)}/receipt`,
    );
  },

  async submitApplication(data: {
    schemeId: string;
    schemeName: string;
    beneficiaryName?: string;
    state?: string;
    district?: string;
    documents?: { documentId: string; documentName: string; category?: string }[];
  }) {
    return apiFetch<{ _id: string; referenceId: string }>('/citizen/applications', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  async getConsents() {
    return apiFetch<
      Array<{
        consentType: 'terms_of_service' | 'privacy_policy' | 'marketing';
        granted: boolean;
        policyVersion: string;
        grantedAt: string;
        withdrawnAt?: string | null;
      }>
    >('/citizen/consents');
  },

  async updateConsent(
    consentType: 'terms_of_service' | 'privacy_policy' | 'marketing',
    granted: boolean,
  ) {
    return apiFetch<{
      consentType: 'terms_of_service' | 'privacy_policy' | 'marketing';
      granted: boolean;
      policyVersion: string;
      grantedAt: string;
      withdrawnAt?: string | null;
    }>('/citizen/consents', {
      method: 'PATCH',
      body: JSON.stringify({ consentType, granted }),
    });
  },

  async exportData() {
    return apiFetch<Record<string, unknown>>('/citizen/data-export');
  },

  async updateNominee(data: {
    nomineeName: string;
    nomineeRelationship: string;
    nomineeContact: string;
  }) {
    return apiFetch<{
      nomineeName: string | null;
      nomineeRelationship: string | null;
      nomineeContact: string | null;
      nomineeUpdatedAt: string | null;
    }>('/citizen/nominee', {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  },

  async getGrievances() {
    return apiFetch<
      Array<{
        ticketNumber: string;
        category: string;
        subject: string;
        status: string;
        publishedSlaDays: number;
        slaDeadlineAt: string;
        createdAt: string;
      }>
    >('/citizen/grievances');
  },

  async createGrievance(data: { category: string; subject: string; description: string }) {
    return apiFetch<{
      ticketNumber: string;
      category: string;
      subject: string;
      status: string;
      publishedSlaDays: number;
      slaDeadlineAt: string;
      createdAt: string;
    }>('/citizen/grievances', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  async deleteAccount() {
    return apiFetch<{ success: boolean; message: string }>('/citizen/account', {
      method: 'DELETE',
    });
  },
};
