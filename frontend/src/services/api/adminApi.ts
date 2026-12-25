import { apiFetch, apiFetchBlob, type Pagination } from "./client";

export interface AdminDashboardData {
  metrics: {
    totalApplications: number;
    submitted: number;
    underReview: number;
    additionalDocsRequired: number;
    approved: number;
    rejected: number;
  };
  recentApplications: ApplicationItem[];
}

export interface StatusHistoryEntry {
  fromStatus?: string;
  toStatus?: string;
  changedAt?: string;
  changedBy?: string;
  reason?: string;
}

export interface ApplicationItem {
  _id: string;
  referenceId: string;
  citizenUserId: string;
  citizenName: string;
  citizenMobile: string;
  state: string;
  district: string;
  schemeId: string;
  schemeName: string;
  status:
    | "submitted"
    | "under_review"
    | "additional_documents_required"
    | "documents_resubmitted"
    | "approved"
    | "rejected";
  documentReviews: {
    documentId: string;
    documentName: string;
    category: string;
    status: "pending_review" | "accepted" | "correction_required";
    reason?: string;
  }[];
  additionalDocRequests: {
    requestId: string;
    documentName: string;
    instruction: string;
    status: "requested" | "fulfilled";
  }[];
  statusHistory: StatusHistoryEntry[];
  submittedAt: string;
}

export const adminApi = {
  async getDashboard() {
    return apiFetch<AdminDashboardData>("/admin/dashboard");
  },

  async getProfile() {
    return apiFetch<{
      id: string;
      adminCode?: string;
      email?: string;
      contactDisplay?: string;
      displayName: string;
      role: string;
      status: string;
      lastLoginAt?: string | null;
      assignedDistricts: string[];
      assignedSchemes: string[];
    }>("/admin/profile");
  },

  async getApplications(
    params: {
      search?: string;
      status?: string;
      schemeId?: string;
      dateFrom?: string;
      dateTo?: string;
      sortBy?: string;
      sortDir?: "asc" | "desc";
      page?: number;
      pageSize?: number;
    } = {},
  ) {
    const sp = new URLSearchParams();
    if (params.search) sp.set("search", params.search);
    if (params.status) sp.set("status", params.status);
    if (params.schemeId) sp.set("schemeId", params.schemeId);
    if (params.dateFrom) sp.set("dateFrom", params.dateFrom);
    if (params.dateTo) sp.set("dateTo", params.dateTo);
    if (params.sortBy) sp.set("sortBy", params.sortBy);
    if (params.sortDir) sp.set("sortDir", params.sortDir);
    if (params.page) sp.set("page", String(params.page));
    if (params.pageSize) sp.set("pageSize", String(params.pageSize));

    const query = sp.toString() ? `?${sp.toString()}` : "";
    return apiFetch<{
      items: ApplicationItem[];
      pagination: Pagination;
    }>(`/admin/applications${query}`);
  },

  async getApplicationById(id: string) {
    return apiFetch<ApplicationItem>(
      `/admin/applications/${encodeURIComponent(id)}`,
    );
  },

  async reviewDocument(
    appId: string,
    docId: string,
    decision: "accepted" | "correction_required",
    reason?: string,
  ) {
    return apiFetch(
      `/admin/applications/${encodeURIComponent(appId)}/documents/${encodeURIComponent(docId)}/review`,
      {
        method: "POST",
        body: JSON.stringify({ decision, reason }),
      },
    );
  },

  async requestAdditionalDoc(
    appId: string,
    documentName: string,
    instruction: string,
  ) {
    return apiFetch(
      `/admin/applications/${encodeURIComponent(appId)}/additional-document-requests`,
      {
        method: "POST",
        body: JSON.stringify({ documentName, instruction }),
      },
    );
  },

  async transitionStatus(appId: string, toStatus: string, reason?: string) {
    return apiFetch(`/admin/applications/${encodeURIComponent(appId)}/status`, {
      method: "PATCH",
      body: JSON.stringify({ toStatus, reason }),
    });
  },

  async downloadApplicationDocument(
    appId: string,
    docId: string,
    fallbackFileName = "document",
  ): Promise<{ success: boolean; error?: string }> {
    try {
      const blob = await apiFetchBlob(
        `/admin/applications/${encodeURIComponent(appId)}/documents/${encodeURIComponent(docId)}/stream`,
      );

      if (!blob) {
        return { success: false, error: "Unable to download document." };
      }

      const objectUrl = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = objectUrl;
      anchor.download = fallbackFileName;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
      return { success: true };
    } catch (err) {
      return {
        success: false,
        error: err instanceof Error ? err.message : "Network error downloading document",
      };
    }
  },

  async getPaymentSettings() {
    return apiFetch<{
      dailyPaymentUserLimit: number;
      paymentsEnabled: boolean;
      dailyPaidUsersCount: number;
    }>("/admin/payment-settings");
  },

  async updatePaymentSettings(payload: {
    dailyPaymentUserLimit?: number;
    paymentsEnabled?: boolean;
  }) {
    return apiFetch<{
      dailyPaymentUserLimit: number;
      paymentsEnabled: boolean;
      dailyPaidUsersCount: number;
    }>("/admin/payment-settings", {
      method: "PATCH",
      body: JSON.stringify(payload),
    });
  },
};
