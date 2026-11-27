import type { SupportedLanguage } from '@/context';
import type { AdminApplicationStatus } from './adminDashboardModel';
import type { AdminApplicationSortField } from './adminApplicationsUtils';

export interface AdminApplicationsLocaleCopy {
  readonly listPageTitle: string;
  readonly listEyebrow: string;
  readonly listHeading: string;
  readonly listSubtitle: string;
  readonly demoDisclosureTitle: string;
  readonly demoDisclosureBody: string;
  readonly scopeSummaryPrefix: string;
  readonly readOnlyScopeBadge: string;
  readonly searchLabel: string;
  readonly searchPlaceholder: string;
  readonly clearSearchLabel: string;
  readonly statusFilterLabel: string;
  readonly allStatusesOption: string;
  readonly schemeFilterLabel: string;
  readonly allAssignedSchemesOption: string;
  readonly submittedFromLabel: string;
  readonly submittedToLabel: string;
  readonly invalidDateRangeTitle: string;
  readonly invalidDateRangeBody: string;
  readonly sortByLabel: string;
  readonly sortDirectionLabel: string;
  readonly sortAscending: string;
  readonly sortDescending: string;
  readonly sortOptions: Record<AdminApplicationSortField, string>;
  readonly clearAllFilters: string;
  readonly activeFiltersLabel: string;
  readonly resultsSummary: (start: number, end: number, total: number, scopedTotal: number) => string;
  readonly zeroResultsSummary: (scopedTotal: number) => string;
  readonly emptyMatchesTitle: string;
  readonly emptyMatchesDescription: string;
  readonly emptyScopeDatasetTitle: string;
  readonly emptyScopeDatasetDescription: string;
  readonly invalidScopeTitle: string;
  readonly invalidScopeDescription: string;
  readonly columns: {
    readonly referenceId: string;
    readonly citizenName: string;
    readonly scheme: string;
    readonly district: string;
    readonly submittedAt: string;
    readonly status: string;
    readonly lastUpdatedAt: string;
    readonly action: string;
  };
  readonly viewDetailsButton: string;
  readonly statusLabels: Record<AdminApplicationStatus, string>;
  readonly detailPageTitle: string;
  readonly detailBackToList: string;
  readonly detailNotFoundTitle: string;
  readonly detailNotFoundDescription: string;
  readonly detailEyebrow: string;
  readonly detailDemoBadge: string;
  readonly detailReadOnlyWorkflowNotice: string;
  readonly infoSectionTitle: string;
  readonly infoSectionDescription: string;
  readonly fields: {
    readonly referenceId: string;
    readonly citizenName: string;
    readonly ageGroup: string;
    readonly familyMembers: string;
    readonly scheme: string;
    readonly location: string;
    readonly submittedAt: string;
    readonly lastUpdatedAt: string;
    readonly submissionChannel: string;
    readonly submittedSummary: string;
  };
  readonly unavailableValue: string;
  readonly documentsSectionTitle: string;
  readonly documentsSectionDescription: string;
  readonly documentsReadOnlyBanner: string;
  readonly documentsEmpty: string;
  readonly documentColumns: {
    readonly category: string;
    readonly fileName: string;
    readonly fileType: string;
    readonly uploadedAt: string;
    readonly demoStatus: string;
  };
  readonly timelineSectionTitle: string;
  readonly timelineSectionDescription: string;
  readonly timelineDemoNote: string;
  readonly timelineEmpty: string;
  readonly notesSectionTitle: string;
  readonly notesSectionDescription: string;
  readonly notesInternalOnlyBadge: string;
  readonly notesNonPersistenceNotice: string;
  readonly notesEmpty: string;
  readonly noteInputLabel: string;
  readonly noteInputPlaceholder: string;
  readonly noteInputHint: string;
  readonly noteSubmitButton: string;
  readonly noteErrorEmpty: string;
  readonly noteErrorTooLong: string;
  readonly noteAddedConfirmation: string;
}

export const ADMIN_APPLICATIONS_COPY: Record<SupportedLanguage, AdminApplicationsLocaleCopy> = {
  en: {
    listPageTitle: 'Assigned Applications',
    listEyebrow: 'Admin Portal · Assigned District + Scheme Queue',
    listHeading: 'Assigned Applications',
    listSubtitle:
      'Inspect fictional demonstration applications strictly within your assigned District and Scheme scope.',
    demoDisclosureTitle: 'Frontend Demonstration Queue — Read-Only Application Management',
    demoDisclosureBody:
      'All records below are fictional frontend demo entries. Phase 5.3 supports read-only inspection and local internal demo notes only — document review actions and status transitions belong to Phase 5.4.',
    scopeSummaryPrefix: 'Read-Only Assignment Scope',
    readOnlyScopeBadge: 'Read-Only Scope',
    searchLabel: 'Search by Reference ID or Citizen Name (Demo)',
    searchPlaceholder: 'e.g. CN-APP-2026-1004 or Demo Applicant D',
    clearSearchLabel: 'Clear search',
    statusFilterLabel: 'Application Status',
    allStatusesOption: 'All statuses',
    schemeFilterLabel: 'Assigned Scheme',
    allAssignedSchemesOption: 'All assigned schemes',
    submittedFromLabel: 'Submitted From',
    submittedToLabel: 'Submitted To',
    invalidDateRangeTitle: 'Invalid Submission Date Range',
    invalidDateRangeBody:
      'The "Submitted From" date cannot be later than the "Submitted To" date. Adjust or clear the date filters to view matching applications.',
    sortByLabel: 'Sort By',
    sortDirectionLabel: 'Order',
    sortAscending: 'Ascending',
    sortDescending: 'Descending',
    sortOptions: {
      lastUpdatedAt: 'Last Updated Date',
      submittedAt: 'Submission Date',
      referenceId: 'Application Reference ID',
      applicantAlias: 'Citizen Name (Demo)',
    },
    clearAllFilters: 'Clear All Filters',
    activeFiltersLabel: 'Active Filters',
    resultsSummary: (start, end, total, scopedTotal) =>
      `Showing ${start}–${end} of ${total} matching applications (${scopedTotal} total in your assigned scope)`,
    zeroResultsSummary: (scopedTotal) =>
      `Showing 0 matching applications (${scopedTotal} total in your assigned scope)`,
    emptyMatchesTitle: 'No Matching Assigned Applications',
    emptyMatchesDescription:
      'No applications within your assigned District + Scheme scope match your current search or filter criteria.',
    emptyScopeDatasetTitle: 'No Applications Assigned in This Scope',
    emptyScopeDatasetDescription:
      'There are currently no demonstration applications assigned to your District and Scheme scope.',
    invalidScopeTitle: 'Invalid or Missing Assignment Scope',
    invalidScopeDescription:
      'A valid District and Scheme assignment scope is required to display assigned applications.',
    columns: {
      referenceId: 'Reference ID',
      citizenName: 'Citizen Name (Demo)',
      scheme: 'Scheme',
      district: 'District',
      submittedAt: 'Submitted',
      status: 'Demo Status',
      lastUpdatedAt: 'Last Updated',
      action: 'Action',
    },
    viewDetailsButton: 'View Details',
    statusLabels: {
      submitted: 'Submitted (Demo)',
      documents_resubmitted: 'Documents Resubmitted (Demo)',
      under_review: 'Under Review (Demo)',
      additional_documents_required: 'Additional Docs Required (Demo)',
      approved: 'Approved (Demo)',
      rejected: 'Rejected (Demo)',
    },
    detailPageTitle: 'Application Details',
    detailBackToList: 'Back to Assigned Applications',
    detailNotFoundTitle: 'Application Unavailable',
    detailNotFoundDescription:
      'This application record could not be found or is not available in your assigned operational workspace.',
    detailEyebrow: 'Admin Portal · Read-Only Application Record',
    detailDemoBadge: 'Frontend Demo Record',
    detailReadOnlyWorkflowNotice:
      'Phase 5.3 is read-only apart from local internal demo notes. Document verification decisions, correction requests, and status changes are reserved for Phase 5.4.',
    infoSectionTitle: 'Application & Demo Profile Summary',
    infoSectionDescription:
      'Available metadata from the scoped frontend demonstration record. Unavailable fields are stated explicitly.',
    fields: {
      referenceId: 'Application Reference ID',
      citizenName: 'Citizen Name (Demo)',
      ageGroup: 'Age Group (Demo)',
      familyMembers: 'Family Members Listed',
      scheme: 'Assigned Scheme',
      location: 'District & State',
      submittedAt: 'Submission Date',
      lastUpdatedAt: 'Last Updated Date',
      submissionChannel: 'Submission Channel',
      submittedSummary: 'Submitted Information Summary',
    },
    unavailableValue: 'Not available in demo record',
    documentsSectionTitle: 'Submitted Documents (Read-Only Metadata)',
    documentsSectionDescription:
      'Metadata preview only. No document acceptance, rejection, upload, or follow-up actions are enabled in Phase 5.3.',
    documentsReadOnlyBanner:
      'Read-only metadata view — document review and verification controls belong to Phase 5.4.',
    documentsEmpty: 'No document metadata is recorded for this demonstration application.',
    documentColumns: {
      category: 'Document Category',
      fileName: 'File Name',
      fileType: 'Format',
      uploadedAt: 'Uploaded',
      demoStatus: 'Demo Status',
    },
    timelineSectionTitle: 'Application Timeline',
    timelineSectionDescription:
      'Chronological log of fictional demonstration events for this application (newest first).',
    timelineDemoNote:
      'Simulated frontend events only — do not represent official government or insurer decisions.',
    timelineEmpty: 'No demonstration activity events are recorded for this application yet.',
    notesSectionTitle: 'Internal Administrative Demo Notes',
    notesSectionDescription:
      'Internal demo notes for administrative workspace reference only. Never visible to citizens.',
    notesInternalOnlyBadge: 'Internal Demo Only · Not Citizen-Visible',
    notesNonPersistenceNotice:
      'Stored in local in-memory React state only for this view — no backend persistence and zero PII written to browser storage.',
    notesEmpty: 'No internal demo notes recorded for this application yet.',
    noteInputLabel: 'Add Internal Demo Note',
    noteInputPlaceholder: 'Enter an internal administrative observation (demo only)...',
    noteInputHint: 'Up to 500 characters. Local frontend demo only; not sent to citizens.',
    noteSubmitButton: 'Add Demo Note',
    noteErrorEmpty: 'Please enter a non-empty internal note before saving.',
    noteErrorTooLong: 'Internal note cannot exceed 500 characters.',
    noteAddedConfirmation: 'Local demo note added to in-memory session view.',
  },
  hi: {
    listPageTitle: 'सौंपे गए आवेदन',
    listEyebrow: 'एडमिन पोर्टल · निर्धारित जिला + योजना कतार',
    listHeading: 'सौंपे गए आवेदन',
    listSubtitle:
      'अपने निर्धारित जिला और योजना दायरे के भीतर काल्पनिक प्रदर्शन आवेदनों का निरीक्षण करें।',
    demoDisclosureTitle: 'फ्रंटएंड प्रदर्शन कतार — केवल-पढ़ने योग्य आवेदन प्रबंधन',
    demoDisclosureBody:
      'नीचे दिए गए सभी रिकॉर्ड काल्पनिक फ्रंटएंड डेमो प्रविष्टियाँ हैं। फेज़ 5.3 केवल-पढ़ने योग्य निरीक्षण और स्थानीय आंतरिक डेमो नोट्स का समर्थन करता है — दस्तावेज़ समीक्षा और स्थिति परिवर्तन फेज़ 5.4 में हैं।',
    scopeSummaryPrefix: 'केवल-पढ़ने योग्य असाइनमेंट दायरा',
    readOnlyScopeBadge: 'केवल-पढ़ने योग्य दायरा',
    searchLabel: 'संदर्भ आईडी या नागरिक नाम (डेमो) से खोजें',
    searchPlaceholder: 'उदा. CN-APP-2026-1004 या Demo Applicant D',
    clearSearchLabel: 'खोज साफ़ करें',
    statusFilterLabel: 'आवेदन स्थिति',
    allStatusesOption: 'सभी स्थितियाँ',
    schemeFilterLabel: 'निर्धारित योजना',
    allAssignedSchemesOption: 'सभी निर्धारित योजनाएँ',
    submittedFromLabel: 'जमा करने की तिथि (से)',
    submittedToLabel: 'जमा करने की तिथि (तक)',
    invalidDateRangeTitle: 'अमान्य तिथि सीमा',
    invalidDateRangeBody:
      '"से" तिथि "तक" तिथि से बाद की नहीं हो सकती। मेल खाने वाले आवेदन देखने के लिए तिथि फ़िल्टर सुधारें या साफ़ करें।',
    sortByLabel: 'क्रमबद्ध करें',
    sortDirectionLabel: 'क्रम',
    sortAscending: 'आरोही',
    sortDescending: 'अवरोही',
    sortOptions: {
      lastUpdatedAt: 'अंतिम अपडेट तिथि',
      submittedAt: 'जमा करने की तिथि',
      referenceId: 'आवेदन संदर्भ आईडी',
      applicantAlias: 'नागरिक नाम (डेमो)',
    },
    clearAllFilters: 'सभी फ़िल्टर साफ़ करें',
    activeFiltersLabel: 'सक्रिय फ़िल्टर',
    resultsSummary: (start, end, total, scopedTotal) =>
      `${total} मेल खाने वाले आवेदनों में से ${start}–${end} दिखाए जा रहे हैं (आपके दायरे में कुल ${scopedTotal})`,
    zeroResultsSummary: (scopedTotal) =>
      `0 मेल खाने वाले आवेदन (आपके दायरे में कुल ${scopedTotal})`,
    emptyMatchesTitle: 'कोई मेल खाने वाला आवेदन नहीं मिला',
    emptyMatchesDescription:
      'आपके निर्धारित जिला + योजना दायरे में वर्तमान खोज या फ़िल्टर से कोई आवेदन मेल नहीं खाता।',
    emptyScopeDatasetTitle: 'इस दायरे में कोई आवेदन सौंपा नहीं गया',
    emptyScopeDatasetDescription:
      'वर्तमान में आपके निर्धारित जिला और योजना दायरे में कोई प्रदर्शन आवेदन नहीं है।',
    invalidScopeTitle: 'अमान्य या अनुपस्थित असाइनमेंट दायरा',
    invalidScopeDescription:
      'सौंपे गए आवेदन प्रदर्शित करने के लिए मान्य जिला और योजना असाइनमेंट दायरा आवश्यक है।',
    columns: {
      referenceId: 'संदर्भ आईडी',
      citizenName: 'नागरिक नाम (डेमो)',
      scheme: 'योजना',
      district: 'जिला',
      submittedAt: 'जमा तिथि',
      status: 'डेमो स्थिति',
      lastUpdatedAt: 'अंतिम अपडेट',
      action: 'कार्रवाई',
    },
    viewDetailsButton: 'विवरण देखें',
    statusLabels: {
      submitted: 'जमा किया गया (डेमो)',
      documents_resubmitted: 'दस्तावेज़ पुनः जमा (डेमो)',
      under_review: 'समीक्षाधीन (डेमो)',
      additional_documents_required: 'अतिरिक्त दस्तावेज़ आवश्यक (डेमो)',
      approved: 'स्वीकृत (डेमो)',
      rejected: 'अस्वीकृत (डेमो)',
    },
    detailPageTitle: 'आवेदन विवरण',
    detailBackToList: 'सौंपे गए आवेदनों पर वापस जाएँ',
    detailNotFoundTitle: 'आवेदन उपलब्ध नहीं है',
    detailNotFoundDescription:
      'यह आवेदन रिकॉर्ड नहीं मिला या आपके निर्धारित कार्यक्षेत्र में उपलब्ध नहीं है।',
    detailEyebrow: 'एडमिन पोर्टल · केवल-पढ़ने योग्य आवेदन रिकॉर्ड',
    detailDemoBadge: 'फ्रंटएंड डेमो रिकॉर्ड',
    detailReadOnlyWorkflowNotice:
      'स्थानीय आंतरिक डेमो नोट्स के अलावा फेज़ 5.3 केवल-पढ़ने योग्य है। दस्तावेज़ सत्यापन निर्णय, सुधार अनुरोध और स्थिति परिवर्तन फेज़ 5.4 के लिए आरक्षित हैं।',
    infoSectionTitle: 'आवेदन और डेमो प्रोफ़ाइल सारांश',
    infoSectionDescription:
      'दायरे के भीतर फ्रंटएंड प्रदर्शन रिकॉर्ड से उपलब्ध विवरण। अनुपलब्ध फ़ील्ड स्पष्ट रूप से दर्शाए गए हैं।',
    fields: {
      referenceId: 'आवेदन संदर्भ आईडी',
      citizenName: 'नागरिक नाम (डेमो)',
      ageGroup: 'आयु वर्ग (डेमो)',
      familyMembers: 'दर्ज परिवार के सदस्य',
      scheme: 'निर्धारित योजना',
      location: 'जिला और राज्य',
      submittedAt: 'जमा करने की तिथि',
      lastUpdatedAt: 'अंतिम अपडेट तिथि',
      submissionChannel: 'आवेदन माध्यम',
      submittedSummary: 'जमा की गई जानकारी का सारांश',
    },
    unavailableValue: 'डेमो रिकॉर्ड में उपलब्ध नहीं',
    documentsSectionTitle: 'जमा दस्तावेज़ (केवल-पढ़ने योग्य मेटाडेटा)',
    documentsSectionDescription:
      'केवल मेटाडेटा प्रीव्यू। फेज़ 5.3 में दस्तावेज़ स्वीकृति, अस्वीकृति, अपलोड या फ़ॉलो-अप कार्रवाई सक्षम नहीं है।',
    documentsReadOnlyBanner:
      'केवल-पढ़ने योग्य मेटाडेटा दृश्य — दस्तावेज़ समीक्षा नियंत्रण फेज़ 5.4 में उपलब्ध होंगे।',
    documentsEmpty: 'इस प्रदर्शन आवेदन के लिए कोई दस्तावेज़ मेटाडेटा दर्ज नहीं है।',
    documentColumns: {
      category: 'दस्तावेज़ श्रेणी',
      fileName: 'फ़ाइल नाम',
      fileType: 'प्रारूप',
      uploadedAt: 'अपलोड तिथि',
      demoStatus: 'डेमो स्थिति',
    },
    timelineSectionTitle: 'आवेदन समयरेखा',
    timelineSectionDescription:
      'इस आवेदन के लिए काल्पनिक प्रदर्शन घटनाओं का कालानुक्रमिक विवरण (नवीनतम पहले)।',
    timelineDemoNote:
      'केवल सिम्युलेटेड फ्रंटएंड घटनाएँ — आधिकारिक सरकारी या बीमाकर्ता निर्णय नहीं।',
    timelineEmpty: 'इस आवेदन के लिए अभी तक कोई प्रदर्शन गतिविधि दर्ज नहीं है।',
    notesSectionTitle: 'आंतरिक प्रशासनिक डेमो नोट्स',
    notesSectionDescription:
      'केवल प्रशासनिक कार्यक्षेत्र संदर्भ के लिए आंतरिक डेमो नोट्स। नागरिकों को कभी दिखाई नहीं देते।',
    notesInternalOnlyBadge: 'केवल आंतरिक डेमो · नागरिकों को अदृश्य',
    notesNonPersistenceNotice:
      'केवल स्थानीय इन-मेमोरी React स्थिति में संग्रहीत — कोई बैकएंड सेव नहीं और ब्राउज़र स्टोरेज में कोई व्यक्तिगत डेटा नहीं।',
    notesEmpty: 'इस आवेदन के लिए अभी तक कोई आंतरिक डेमो नोट दर्ज नहीं है।',
    noteInputLabel: 'आंतरिक डेमो नोट जोड़ें',
    noteInputPlaceholder: 'आंतरिक प्रशासनिक टिप्पणी दर्ज करें (केवल डेमो)...',
    noteInputHint: 'अधिकतम 500 वर्ण। केवल स्थानीय फ्रंटएंड डेमो; नागरिकों को नहीं भेजा जाता।',
    noteSubmitButton: 'डेमो नोट जोड़ें',
    noteErrorEmpty: 'कृपया सहेजने से पहले एक मान्य आंतरिक नोट दर्ज करें।',
    noteErrorTooLong: 'आंतरिक नोट 500 वर्णों से अधिक नहीं हो सकता।',
    noteAddedConfirmation: 'स्थानीय डेमो नोट इन-मेमोरी दृश्य में जोड़ा गया।',
  },
};
