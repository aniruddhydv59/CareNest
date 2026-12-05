import { apiFetch, type ApiResponse } from './client';

export interface PlanItem {
  _id?: string;
  id?: string;
  slug: string;
  code?: string;
  name: string;
  nameHi?: string;
  category: string;
  categoryLabel?: string;
  providerLabel?: string;
  sumInsuredInr?: number;
  sumInsuredRange?: string;
  entryAgeMin?: number;
  entryAgeMax?: number;
  waitingPeriodMonths?: number;
  waitingPeriodGeneralMonths?: number;
  waitingPeriodPreExistingMonths?: number;
  roomRentRule?: string;
  roomRentLimitEn?: string;
  preHospitalizationDays?: number;
  postHospitalizationDays?: number;
  dayCareCovered?: boolean;
  maternityCovered?: boolean;
  annualCheckupIncluded?: boolean;
  copayPercent?: number;
  dayCareProceduresCount?: number;
  indicativeAnnualPremiumInr?: number;
  indicativeAnnualPremiumStartingInr?: number;
  summary?: string;
  eligibilitySummary?: string;
  keyHighlights?: string[];
  exclusions?: string[];
  underwritingNotes?: string[];
  isDemoData?: boolean;
}

export interface SchemeItem {
  _id?: string;
  id?: string;
  slug: string;
  code?: string;
  name: string;
  nameHi?: string;
  category: string;
  categoryLabel?: string;
  coverageScope?: string;
  coverageAmount?: number;
  indicativeBenefitCapInr?: number;
  beneficiaryType?: string;
  targetBeneficiaries?: string;
  regionScope?: string;
  assistanceType?: string;
  ownerApprovedAt?: string | null;
  approvalStatus: 'owner_approved' | 'draft';
  summary?: string;
  eligibilityCriteria?: string[];
  requiredDocuments?: string[];
  importantDisclosures?: string[];
  featuresEn?: string[];
  featuresHi?: string[];
  officialPortalUrl?: string;
}

export interface HospitalVerifiedDetailsItem {
  recordKind: 'real_verified' | 'demo_fixture';
  isDemoRecord: boolean;
  verificationEvidenceRef?: string;
  verificationSummary: string;
  verificationSummaryHi: string;
  insurerNetworkClaimed: false;
  cashlessClaimed: false;
  lastVerifiedAt?: string | Date;
}

export interface HospitalItem {
  _id?: string;
  id?: string;
  slug?: string;
  name: string;
  address: string;
  state: string;
  district: string;
  pinCode: string;
  phone?: string;
  latitude?: number;
  longitude?: number;
  coordinates?: {
    latitude: number;
    longitude: number;
  };
  verificationStatus: 'verified' | 'pending' | 'rejected';
  recordKind?: 'real_verified' | 'demo_fixture';
  verificationEvidenceRef?: string;
  lastVerifiedAt?: string;
  verifiedDetails?: HospitalVerifiedDetailsItem;
}

export interface HospitalLocationDistrictApiItem {
  district: string;
  pinCodes: string[];
}

export interface HospitalLocationApiEntry {
  state: string;
  districts: HospitalLocationDistrictApiItem[];
}

const CATALOG_CACHE_TTL_MS = 2 * 60 * 1000;
const responseCache = new Map<string, { data: ApiResponse<unknown>; expiresAt: number }>();
const inFlightRequests = new Map<string, Promise<ApiResponse<unknown>>>();

async function cachedCatalogGet<T>(endpoint: string): Promise<ApiResponse<T>> {
  const cached = responseCache.get(endpoint);
  if (cached && Date.now() < cached.expiresAt) {
    return cached.data as ApiResponse<T>;
  }

  const inFlight = inFlightRequests.get(endpoint);
  if (inFlight) {
    return inFlight as Promise<ApiResponse<T>>;
  }

  const promise = apiFetch<T>(endpoint)
    .then((res) => {
      if (res.success) {
        responseCache.set(endpoint, {
          data: res as ApiResponse<unknown>,
          expiresAt: Date.now() + CATALOG_CACHE_TTL_MS,
        });
      }
      return res;
    })
    .finally(() => {
      inFlightRequests.delete(endpoint);
    });

  inFlightRequests.set(endpoint, promise as Promise<ApiResponse<unknown>>);
  return promise;
}

export const catalogApi = {
  async getPlans(category?: string) {
    const query = category ? `?category=${encodeURIComponent(category)}` : '';
    return cachedCatalogGet<PlanItem[]>(`/catalog/plans${query}`);
  },

  async getPlanBySlug(slug: string) {
    return cachedCatalogGet<PlanItem>(`/catalog/plans/${encodeURIComponent(slug)}`);
  },

  async getSchemes(category?: string) {
    const query = category ? `?category=${encodeURIComponent(category)}` : '';
    return cachedCatalogGet<SchemeItem[]>(`/catalog/schemes${query}`);
  },

  async getSchemeBySlug(slug: string) {
    return cachedCatalogGet<SchemeItem>(`/catalog/schemes/${encodeURIComponent(slug)}`);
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
    return cachedCatalogGet<{ records: HospitalItem[]; total: number; page: number; totalPages: number }>(
      `/hospitals${query}`,
    );
  },

  async getHospitalById(id: string) {
    return cachedCatalogGet<HospitalItem>(`/hospitals/${encodeURIComponent(id)}`);
  },

  async getHospitalLocations() {
    return cachedCatalogGet<HospitalLocationApiEntry[]>('/hospitals/locations');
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
