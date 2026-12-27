import { apiFetch, type Pagination } from './client';

export interface SuperAdminAdminItem {
  _id?: string;
  adminCode?: string;
  displayName?: string;
  email?: string;
  status?: 'active' | 'inactive';
  createdAt?: string;
  assignedDistricts?: string[] | string;
  assignedSchemes?: string[] | string;
}

export type SuperAdminAdminDetail = SuperAdminAdminItem;

export interface SuperAdminAuditLogItem {
  _id?: string;
  action?: string;
  eventTypeEn?: string;
  eventTypeHi?: string;
  category?: string;
  actorLabel?: string;
  actorUserId?: string;
  actorRole?: string;
  affectedEntity?: string;
  targetId?: string;
  affectedEntityId?: string;
  createdAt?: string;
  timestamp?: string;
  status?: string;
  descriptionEn?: string;
  descriptionHi?: string;
  detailsEn?: string;
  detailsHi?: string;
  details?: Record<string, unknown>;
}

export interface SuperAdminSettings {
  platformDisplayName?: string;
  platformTagline?: string;
  defaultLanguage?: 'en' | 'hi';
  supportedLanguages?: string[];
  sessionTimeoutMinutesInfo?: number;
  supportContactEmail?: string;
  supportContactPhone?: string;
  supportEmail?: string;
  supportPhone?: string;
}

export interface SuperAdminProfile {
  _id?: string;
  userId?: string;
  id?: string;
  superAdminCode?: string;
  displayName?: string;
  contactDisplay?: string;
  email?: string;
  role?: string;
  status?: string;
  lastLoginAt?: string | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface PlatformMetrics {
  totalCitizens?: number;
  totalAdmins?: number;
  activeAdmins?: number;
  inactiveAdmins?: number;
  totalApplications?: number;
  totalAuditLogs?: number;
  statusCounts?: {
    submitted: number;
    underReview: number;
    additionalDocsRequired: number;
    approved: number;
    rejected: number;
  };
}

export interface SuperAdminDashboardData {
  platformMetrics: PlatformMetrics;
  recentActivity: SuperAdminAuditLogItem[];
}

export interface SuperAdminUtrPaymentItem {
  citizenUserId: string;
  displayName: string;
  mobileNumber: string;
  manualUtrNumber: string;
  utrSubmittedAt?: string;
  paymentStatus: 'not_started' | 'payment_pending' | 'payment_failed' | 'payment_successful';
  receiptReference?: string | null;
  rejectionReason?: string | null;
}

export const superAdminApi = {
  async getDashboard() {
    return apiFetch<SuperAdminDashboardData>('/super-admin/dashboard');
  },

  async getAdmins(
    params: {
      search?: string;
      status?: string;
      district?: string;
      page?: number;
      pageSize?: number;
    } = {},
  ) {
    const sp = new URLSearchParams();
    if (params.search) sp.set('search', params.search);
    if (params.status) sp.set('status', params.status);
    if (params.district) sp.set('district', params.district);
    if (params.page) sp.set('page', String(params.page));
    if (params.pageSize) sp.set('pageSize', String(params.pageSize));

    const query = sp.toString() ? `?${sp.toString()}` : '';
    return apiFetch<{ items: SuperAdminAdminItem[]; pagination: Pagination }>(
      `/super-admin/admins${query}`,
    );
  },

  async getAdminById(id: string) {
    return apiFetch<SuperAdminAdminDetail>(`/super-admin/admins/${encodeURIComponent(id)}`);
  },

  async createAdmin(payload: {
    displayName: string;
    email: string;
    adminCode: string;
    password: string;
    contactDisplay?: string;
  }) {
    return apiFetch<SuperAdminAdminItem>('/super-admin/admins', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  async updateAdminStatus(id: string, status: 'active' | 'inactive') {
    return apiFetch(`/super-admin/admins/${encodeURIComponent(id)}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
  },

  async assignAdmin(adminId: string, districtCodes: string[], schemeIds: string[], confirmOverlap?: boolean) {
    return apiFetch(`/super-admin/assignments/${encodeURIComponent(adminId)}`, {
      method: 'PUT',
      body: JSON.stringify({ districtCodes, schemeIds, confirmOverlap }),
    });
  },

  async getAuditLogs(params: {
    search?: string;
    category?: string;
    actorRole?: string;
    status?: string;
    dateFrom?: string;
    dateTo?: string;
    sortDir?: 'asc' | 'desc';
    page?: number;
    pageSize?: number;
  } = {}) {
    const sp = new URLSearchParams();
    if (params.search) sp.set('search', params.search);
    if (params.category) sp.set('category', params.category);
    if (params.actorRole) sp.set('actorRole', params.actorRole);
    if (params.status) sp.set('status', params.status);
    if (params.dateFrom) sp.set('dateFrom', params.dateFrom);
    if (params.dateTo) sp.set('dateTo', params.dateTo);
    if (params.sortDir) sp.set('sortDir', params.sortDir);
    if (params.page) sp.set('page', String(params.page));
    if (params.pageSize) sp.set('pageSize', String(params.pageSize));

    const query = sp.toString() ? `?${sp.toString()}` : '';
    return apiFetch<{ items: SuperAdminAuditLogItem[]; pagination: Pagination }>(
      `/super-admin/audit-logs${query}`,
    );
  },

  async getSettings() {
    return apiFetch<SuperAdminSettings>('/super-admin/settings');
  },

  async updateSettings(settings: object) {
    return apiFetch('/super-admin/settings', {
      method: 'PATCH',
      body: JSON.stringify(settings),
    });
  },

  async getProfile() {
    return apiFetch<SuperAdminProfile>('/super-admin/profile');
  },

  async updateProfile(data: { displayName?: string; contactDisplay?: string }) {
    return apiFetch<SuperAdminProfile>('/super-admin/profile', {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
  },

  async getUtrPayments() {
    return apiFetch<{ items: SuperAdminUtrPaymentItem[] }>('/super-admin/utr-payments');
  },

  async verifyUtrPayment(
    citizenUserId: string,
    decision: 'approved' | 'rejected',
    reason?: string,
  ) {
    return apiFetch('/super-admin/utr-payments/' + encodeURIComponent(citizenUserId) + '/verify', {
      method: 'PATCH',
      body: JSON.stringify({ decision, ...(reason ? { reason } : {}) }),
    });
  },

  async getSchemes() {
    return apiFetch<{
      items: Array<{
        schemeId: string;
        slug: string;
        schemeName: string;
        category: string;
        categoryLabel: string;
        indicativeBenefitCapInr: number;
        summary: string;
      }>;
    }>('/super-admin/schemes');
  },

  async createScheme(payload: {
    code: string;
    name: string;
    category: 'preventive_care' | 'maternal_child' | 'senior_support' | 'chronic_care' | 'rural_access';
    summary?: string;
    indicativeBenefitCapInr?: number;
  }) {
    return apiFetch<{
      schemeId: string;
      slug: string;
      schemeName: string;
      category: string;
      categoryLabel: string;
      indicativeBenefitCapInr: number;
      summary: string;
    }>('/super-admin/schemes', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },
};
