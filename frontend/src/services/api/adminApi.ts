import { API_BASE_URL, TOKEN_KEYS, apiFetch, type Pagination } from "./client";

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
      displayName: string;
      role: string;
      status: string;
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
      const token =
        typeof window !== "undefined"
          ? window.sessionStorage.getItem(TOKEN_KEYS.ACCESS) ||
            window.localStorage.getItem(TOKEN_KEYS.ACCESS)
          : null;
      const res = await fetch(
        `${API_BASE_URL}/admin/applications/${encodeURIComponent(appId)}/documents/${encodeURIComponent(docId)}/stream`,
        {
          method: "GET",
          credentials: "include",
          headers: token ? { Authorization: `Bearer ${token}` } : undefined,
        },
      );

      if (!res.ok) {
        let message = `Unable to download document (${res.status})`;
        try {
          const errJson = (await res.json()) as { message?: string };
          if (errJson?.message) message = errJson.message;
        } catch {
          // ignore non-JSON error body
        }
        return { success: false, error: message };
      }

      const blob = await res.blob();
      const disposition = res.headers.get("Content-Disposition") || "";
      const match = disposition.match(/filename="?([^"]+)"?/i);
      const fileName = match?.[1] || fallbackFileName;

      const objectUrl = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = objectUrl;
      anchor.download = fileName;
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
};
