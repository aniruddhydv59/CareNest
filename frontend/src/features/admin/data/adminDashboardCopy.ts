import type { SupportedLanguage } from '@/context';
import type { AdminActivityEventType } from './adminDashboardModel';
import type { AdminDashboardStatusBucketKey } from './adminDashboardMetrics';

export interface AdminDashboardLocaleCopy {
  readonly pageTitle: string;
  readonly eyebrow: string;
  readonly heading: string;
  readonly subtitle: string;
  readonly demoDisclosureTitle: string;
  readonly demoDisclosureBody: string;
  readonly scopeLabel: string;
  readonly readOnlyScopeBadge: string;
  readonly assignedDistrictLabel: string;
  readonly assignedSchemesLabel: string;
  readonly overviewSectionTitle: string;
  readonly overviewSectionDescription: string;
  readonly metrics: {
    readonly totalAssigned: string;
    readonly pending: string;
    readonly underReview: string;
    readonly additionalDocumentsRequired: string;
    readonly approved: string;
    readonly rejected: string;
  };
  readonly statusSummarySectionTitle: string;
  readonly statusSummarySectionDescription: string;
  readonly statusChartAriaLabel: string;
  readonly statusBreakdownHeading: string;
  readonly statusLabels: Record<AdminDashboardStatusBucketKey, string>;
  readonly countUnit: (count: number) => string;
  readonly additionalDocsSectionTitle: string;
  readonly additionalDocsSectionDescription: string;
  readonly additionalDocsReadOnlyNote: string;
  readonly additionalDocsEmpty: string;
  readonly additionalDocsBadge: string;
  readonly columns: {
    readonly referenceId: string;
    readonly scheme: string;
    readonly lastUpdated: string;
    readonly status: string;
  };
  readonly workloadSectionTitle: string;
  readonly workloadSectionDescription: string;
  readonly workloadLabels: {
    readonly assigned: string;
    readonly awaitingReview: string;
    readonly requiringFollowUp: string;
    readonly completedDecisions: string;
  };
  readonly recentActivitySectionTitle: string;
  readonly recentActivitySectionDescription: string;
  readonly recentActivityEmpty: string;
  readonly activityEventLabels: Record<AdminActivityEventType, string>;
  readonly emptyDatasetTitle: string;
  readonly emptyDatasetDescription: string;
  readonly invalidScopeTitle: string;
  readonly invalidScopeDescription: string;
}

export const ADMIN_DASHBOARD_COPY: Record<SupportedLanguage, AdminDashboardLocaleCopy> = {
  en: {
    pageTitle: 'Admin Dashboard',
    eyebrow: 'Admin Portal · District + Scheme Operational Overview',
    heading: 'Admin Dashboard',
    subtitle:
      'Summary of fictional applications scoped strictly to your read-only District and Scheme assignment.',
    demoDisclosureTitle: 'Frontend Data Only No Official Approvals',
    demoDisclosureBody:
      'All counts, charts, and activity items below are derived from fictional frontend records. approvals do NOT represent official scheme approval, insurance coverage, policy issuance, or cashless eligibility.',
    scopeLabel: 'Read-Only Assignment Scope',
    readOnlyScopeBadge: 'Read-Only Scope',
    assignedDistrictLabel: 'Assigned District',
    assignedSchemesLabel: 'Assigned Schemes',
    overviewSectionTitle: 'Assigned Applications Overview',
    overviewSectionDescription:
      'Reconciled counts derived directly from applications inside your assigned District + Scheme scope.',
    metrics: {
      totalAssigned: 'Total Assigned',
      pending: 'Pending',
      underReview: 'Under Review',
      additionalDocumentsRequired: 'Additional Docs Required',
      approved: 'Approved',
      rejected: 'Rejected',
    },
    statusSummarySectionTitle: 'Application Status Summary',
    statusSummarySectionDescription:
      'Visual distribution and accessible summary matching the exact scoped application records.',
    statusChartAriaLabel: 'Bar chart of assigned applications by status',
    statusBreakdownHeading: 'Accessible Status Breakdown',
    statusLabels: {
      pending: 'Pending',
      under_review: 'Under Review',
      additional_documents_required: 'Additional Docs Required',
      approved: 'Approved',
      rejected: 'Rejected',
    },
    countUnit: (count) => `${count} application${count === 1 ? '' : 's'}`,
    additionalDocsSectionTitle: 'Additional Documents Required',
    additionalDocsSectionDescription:
      'Read-only summary of scoped applications awaiting supporting documentation.',
    additionalDocsReadOnlyNote:
      'Read-only summary in Phase 5.2 — document review and follow-up actions belong to Phase 5.4.',
    additionalDocsEmpty: 'No scoped applications currently require additional documents.',
    additionalDocsBadge: 'Additional Docs Required',
    columns: {
      referenceId: 'Application Reference ID',
      scheme: 'Scheme',
      lastUpdated: 'Last Updated',
      status: 'Status',
    },
    workloadSectionTitle: 'Workload Summary',
    workloadSectionDescription:
      'Operational queue indicators derived strictly from your assigned records.',
    workloadLabels: {
      assigned: 'Applications Assigned',
      awaitingReview: 'Awaiting Review',
      requiringFollowUp: 'Requiring Follow-Up',
      completedDecisions: 'Completed Decisions',
    },
    recentActivitySectionTitle: 'Recent Application Activity',
    recentActivitySectionDescription:
      'Chronological log of fictional events within your assigned District + Scheme scope.',
    recentActivityEmpty: 'No recent activity recorded for your assigned scope.',
    activityEventLabels: {
      application_submitted: 'Application Submitted',
      review_started: 'Review Started',
      additional_documents_requested: 'Additional Docs Requested',
      demo_status_updated: 'Status Updated',
    },
    emptyDatasetTitle: 'No Applications Assigned in This Scope',
    emptyDatasetDescription:
      'There are currently no applications matching your assigned District and Scheme scope.',
    invalidScopeTitle: 'Invalid or Missing Assignment Scope',
    invalidScopeDescription:
      'A valid District and Scheme assignment scope is required to display scoped operational data.',
  },
  hi: {
    pageTitle: 'एडमिन डैशबोर्ड',
    eyebrow: 'एडमिन पोर्टल · जिला + योजना संचालन अवलोकन',
    heading: 'एडमिन डैशबोर्ड',
    subtitle:
      'आपके केवल-पढ़ने योग्य जिला और योजना असाइनमेंट दायरे के भीतर काल्पनिक प्रदर्शन आवेदनों का सारांश।',
    demoDisclosureTitle: 'केवल फ्रंटएंड प्रदर्शन डेटा — कोई आधिकारिक स्वीकृति नहीं',
    demoDisclosureBody:
      'नीचे दी गई सभी संख्याएँ, चार्ट और गतिविधियाँ काल्पनिक फ्रंटएंड प्रदर्शन रिकॉर्ड से ली गई हैं। स्वीकृति का अर्थ आधिकारिक योजना स्वीकृति, बीमा कवरेज, पॉलिसी जारी होना या कैशलेस पात्रता नहीं है।',
    scopeLabel: 'केवल-पढ़ने योग्य असाइनमेंट दायरा',
    readOnlyScopeBadge: 'केवल-पढ़ने योग्य दायरा',
    assignedDistrictLabel: 'निर्धारित जिला',
    assignedSchemesLabel: 'निर्धारित योजनाएँ',
    overviewSectionTitle: 'सौंपे गए आवेदनों का अवलोकन',
    overviewSectionDescription:
      'आपके निर्धारित जिला + योजना दायरे के भीतर आवेदनों से सीधे गणना की गई सटीक संख्याएँ।',
    metrics: {
      totalAssigned: 'कुल सौंपे गए',
      pending: 'लंबित',
      underReview: 'समीक्षाधीन',
      additionalDocumentsRequired: 'अतिरिक्त दस्तावेज़ आवश्यक',
      approved: 'स्वीकृत',
      rejected: 'अस्वीकृत',
    },
    statusSummarySectionTitle: 'आवेदन स्थिति सारांश',
    statusSummarySectionDescription:
      'निर्धारित दायरे के आवेदन रिकॉर्ड से मेल खाता दृश्य वितरण और सुगम पाठ्य सारांश।',
    statusChartAriaLabel: 'स्थिति के अनुसार सौंपे गए प्रदर्शन आवेदनों का बार चार्ट',
    statusBreakdownHeading: 'सुगम स्थिति विवरण',
    statusLabels: {
      pending: 'लंबित',
      under_review: 'समीक्षाधीन',
      additional_documents_required: 'अतिरिक्त दस्तावेज़ आवश्यक',
      approved: 'स्वीकृत',
      rejected: 'अस्वीकृत',
    },
    countUnit: (count) => `${count} आवेदन`,
    additionalDocsSectionTitle: 'अतिरिक्त दस्तावेज़ आवश्यक',
    additionalDocsSectionDescription:
      'सहायक दस्तावेज़ों की प्रतीक्षा कर रहे दायरे के भीतर आवेदनों का केवल-पढ़ने योग्य सारांश।',
    additionalDocsReadOnlyNote:
      'फेज़ 5.2 में केवल-पढ़ने योग्य सारांश — दस्तावेज़ समीक्षा और कार्रवाई फेज़ 5.4 में उपलब्ध होगी।',
    additionalDocsEmpty: 'वर्तमान में दायरे के किसी आवेदन को अतिरिक्त दस्तावेज़ की आवश्यकता नहीं है।',
    additionalDocsBadge: 'अतिरिक्त दस्तावेज़ आवश्यक',
    columns: {
      referenceId: 'आवेदन संदर्भ आईडी',
      scheme: 'योजना',
      lastUpdated: 'अंतिम अपडेट',
      status: 'स्थिति',
    },
    workloadSectionTitle: 'कार्यभार सारांश',
    workloadSectionDescription:
      'आपके सौंपे गए रिकॉर्ड से सीधे गणना किए गए संचालन कतार संकेतक।',
    workloadLabels: {
      assigned: 'सौंपे गए आवेदन',
      awaitingReview: 'समीक्षा की प्रतीक्षा में',
      requiringFollowUp: 'फ़ॉलो-अप आवश्यक',
      completedDecisions: 'पूर्ण निर्णय',
    },
    recentActivitySectionTitle: 'हाल की आवेदन गतिविधि',
    recentActivitySectionDescription:
      'आपके निर्धारित जिला + योजना दायरे के भीतर काल्पनिक प्रदर्शन घटनाओं का कालानुक्रमिक विवरण।',
    recentActivityEmpty: 'आपके निर्धारित दायरे के लिए कोई हाल की प्रदर्शन गतिविधि दर्ज नहीं है।',
    activityEventLabels: {
      application_submitted: 'आवेदन जमा',
      review_started: 'समीक्षा प्रारंभ',
      additional_documents_requested: 'अतिरिक्त दस्तावेज़ अनुरोध',
      demo_status_updated: 'स्थिति अपडेट',
    },
    emptyDatasetTitle: 'इस दायरे में कोई आवेदन सौंपा नहीं गया',
    emptyDatasetDescription:
      'वर्तमान में आपके निर्धारित जिला और योजना दायरे से मेल खाने वाला कोई प्रदर्शन आवेदन नहीं है।',
    invalidScopeTitle: 'अमान्य या अनुपस्थित असाइनमेंट दायरा',
    invalidScopeDescription:
      'सीमित संचालन डेटा प्रदर्शित करने के लिए एक मान्य जिला और योजना असाइनमेंट दायरा आवश्यक है।',
  },
};
