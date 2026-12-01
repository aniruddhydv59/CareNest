import { apiFetch } from './client';

export interface PlanItem {
  id?: string;
  slug: string;
  name: string;
  nameHi?: string;
  category: string;
  sumInsuredRange: string;
  entryAgeMin: number;
  entryAgeMax: number;
  waitingPeriodGeneralMonths: number;
  waitingPeriodPreExistingMonths: number;
  roomRentLimitEn: string;
  maternityCovered: boolean;
  dayCareProceduresCount: number;
  indicativeAnnualPremiumStartingInr: number;
}

export interface SchemeItem {
  id?: string;
  slug: string;
  name: string;
  nameHi?: string;
  category: string;
  coverageAmount: number;
  beneficiaryType: string;
  approvalStatus: 'owner_approved' | 'draft';
  featuresEn: string[];
  featuresHi: string[];
  officialPortalUrl?: string;
}

export interface HospitalItem {
  _id?: string;
  slug: string;
  name: string;
  address: string;
  state: string;
  district: string;
  pinCode: string;
  phone?: string;
  verificationStatus: 'verified' | 'unverified';
  recordKind: 'real_verified' | 'demo_fixture';
  verificationEvidenceRef?: string;
}

export const catalogApi = {
  async getPlans(category?: string) {
    const query = category ? `?category=${encodeURIComponent(category)}` : '';
    return apiFetch<PlanItem[]>(`/catalog/plans${query}`);
  },

  async getPlanBySlug(slug: string) {
    return apiFetch<PlanItem>(`/catalog/plans/${encodeURIComponent(slug)}`);
  },

  async getSchemes(category?: string) {
    const query = category ? `?category=${encodeURIComponent(category)}` : '';
    return apiFetch<SchemeItem[]>(`/catalog/schemes${query}`);
  },

  async getSchemeBySlug(slug: string) {
    return apiFetch<SchemeItem>(`/catalog/schemes/${encodeURIComponent(slug)}`);
  },

  async getHospitals(params: {
    state?: string;
    district?: string;
    pinCode?: string;
    q?: string;
    page?: number;
    limit?: number;
  } = {}) {
    const sp = new URLSearchParams();
    if (params.state) sp.set('state', params.state);
    if (params.district) sp.set('district', params.district);
    if (params.pinCode) sp.set('pinCode', params.pinCode);
    if (params.q) {
      sp.set('q', params.q);
      sp.set('search', params.q);
    }
    if (params.page) sp.set('page', String(params.page));
    if (params.limit) sp.set('limit', String(params.limit));

    const query = sp.toString() ? `?${sp.toString()}` : '';
    return apiFetch<{ records: HospitalItem[]; total: number; page: number; totalPages: number }>(
      `/hospitals${query}`,
    );
  },

  async getHospitalById(id: string) {
    return apiFetch<HospitalItem>(`/hospitals/${encodeURIComponent(id)}`);
  },

  async getHospitalLocations() {
    return apiFetch<Record<string, { label: string; districts: Record<string, { label: string; pinCodes: string[] }> }>>(
      '/hospitals/locations',
    );
  },

  async submitContact(data: {
    name?: string;
    fullName?: string;
    email?: string;
    mobile?: string;
    mobileNumber?: string;
    subject?: string;
    topic?: 'plans' | 'schemes' | 'verification' | 'security_compliance' | 'general';
    message: string;
    language?: 'en' | 'hi';
  }) {
    const payload = {
      fullName: data.fullName || data.name || '',
      email: data.email || 'citizen@example.com',
      mobileNumber: data.mobileNumber || data.mobile || undefined,
      topic: (data.topic || data.subject || 'general') as
        | 'plans'
        | 'schemes'
        | 'verification'
        | 'security_compliance'
        | 'general',
      message: data.message,
      language: data.language || 'en',
    };
    return apiFetch('/contact', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },
};
