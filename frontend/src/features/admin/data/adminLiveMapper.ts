import type { ApplicationItem } from '@/services/api';
import type {
  AdminApplicationStatus,
  AdminAssignmentScope,
  AdminDemoApplication,
  BilingualLabel,
} from './adminDashboardModel';
import {
  EMPTY_WORKFLOW_OVERLAY,
  type AdminApplicationWorkflowOverlay,
  type AdminDocumentReviewStatus,
} from './adminWorkflowUtils';

/**
 * Maps a backend `/admin/applications` record into the Admin UI `AdminDemoApplication` shape.
 */
export function mapApiApplicationToDemo(item: ApplicationItem): AdminDemoApplication {
  const submittedAt = item.submittedAt || new Date().toISOString();
  const lastHistoryAt =
    item.statusHistory && item.statusHistory.length > 0
      ? item.statusHistory[item.statusHistory.length - 1]?.changedAt
      : undefined;

  return {
    id: item._id || item.referenceId,
    referenceId: item.referenceId,
    applicantAlias: item.citizenName || 'Applicant',
    state: item.state,
    district: item.district,
    schemeId: item.schemeId,
    schemeNameEn: item.schemeName,
    schemeNameHi: item.schemeName,
    status: item.status,
    submittedAt,
    lastUpdatedAt: lastHistoryAt || submittedAt,
    applicantAgeGroup: '25-45',
    familyMemberCount: 1,
    submissionChannelEn: 'Swasth Bharat Yojna Web Portal',
    submissionChannelHi: 'केयरनेस्ट वेब पोर्टल',
    submittedSummaryEn: `Application submitted under ${item.schemeName}`,
    submittedSummaryHi: `${item.schemeName} के तहत आवेदन प्रस्तुत किया गया`,
    isDemoRecord: true as const,
    documents: (item.documentReviews || []).map((doc, idx) => ({
      id: doc.documentId || `doc-${idx}`,
      categoryEn: doc.category || 'Identity Document',
      categoryHi: doc.category || 'पहचान दस्तावेज़',
      fileName: doc.documentName || 'document.pdf',
      mimeType: 'application/pdf',
      uploadedAt: submittedAt,
      statusLabelEn: doc.status,
      statusLabelHi: doc.status,
      isDemoRecord: true as const,
    })),
  };
}

/**
 * Hydrates initial Phase 5.4 workflow overlay state (document reviews, additional document requests,
 * and status history) from a persisted MongoDB application item.
 */
export function buildLiveWorkflowOverlay(
  item: ApplicationItem,
): AdminApplicationWorkflowOverlay {
  const applicationId = item._id || item.referenceId;
  const documentStatusByDocId: Record<string, AdminDocumentReviewStatus> = {};

  for (const doc of item.documentReviews || []) {
    if (doc.status === 'accepted') {
      documentStatusByDocId[doc.documentId] = 'accepted_demo';
    } else if (doc.status === 'correction_required') {
      documentStatusByDocId[doc.documentId] = 'correction_required_demo';
    } else {
      documentStatusByDocId[doc.documentId] = 'pending_review';
    }
  }

  const additionalDocRequests = (item.additionalDocRequests || []).map((req, idx) => ({
    id: req.requestId || `req-${idx}`,
    applicationId,
    documentName: req.documentName,
    instruction: req.instruction,
    actorLabel: 'District Officer',
    timestamp: item.submittedAt || new Date().toISOString(),
    status: 'requested_demo' as const,
    isDemoRecord: true as const,
  }));

  const statusHistory = (item.statusHistory || [])
    .filter((entry) => Boolean(entry.toStatus))
    .map((entry, idx) => ({
      id: `hist-${idx}`,
      applicationId,
      fromStatus: (entry.fromStatus || 'submitted') as AdminApplicationStatus,
      toStatus: entry.toStatus as AdminApplicationStatus,
      reason: entry.reason || 'Status updated',
      actorLabel: entry.changedBy || 'District Officer',
      timestamp: entry.changedAt || item.submittedAt || new Date().toISOString(),
      isDemoRecord: true as const,
    }))
    .reverse();

  return {
    ...EMPTY_WORKFLOW_OVERLAY,
    currentStatus: item.status,
    documentStatusByDocId,
    documentHistory: [],
    additionalDocRequests,
    statusHistory,
  };
}

/**
 * Derives an effective `AdminAssignmentScope` for live backend-enforced records
 * so Admin multi-district scopes and Super Admin `*` oversight pass client filtering cleanly.
 */
export function buildEffectiveLiveScope(
  liveApps: readonly AdminDemoApplication[],
  adminProfile?: {
    readonly adminCode?: string;
    readonly assignedState?: string;
    readonly assignedDistrict?: string;
    readonly assignedSchemeIds?: readonly string[];
  } | null,
  fallbackScope?: AdminAssignmentScope | null,
): AdminAssignmentScope | null {
  if (liveApps.length === 0) {
    return fallbackScope ?? null;
  }

  const schemeLabels: Record<string, BilingualLabel> = {
    ...(fallbackScope?.assignedSchemeLabels ?? {}),
  };
  const districtSet = new Set<string>();
  const schemeSet = new Set<string>();

  for (const app of liveApps) {
    if (app.district) districtSet.add(app.district);
    if (app.schemeId) {
      schemeSet.add(app.schemeId);
      if (!schemeLabels[app.schemeId]) {
        schemeLabels[app.schemeId] = {
          en: app.schemeNameEn,
          hi: app.schemeNameHi,
        };
      }
    }
  }

  const stateLabel = liveApps[0]?.state || adminProfile?.assignedState || fallbackScope?.assignedState || 'India';

  return {
    adminId: adminProfile?.adminCode || fallbackScope?.adminId || 'ADMIN',
    assignedState: stateLabel,
    assignedDistrict: Array.from(districtSet).join(', ') || '*',
    assignedSchemeIds: Array.from(schemeSet),
    assignedSchemeLabels: schemeLabels,
  };
}
