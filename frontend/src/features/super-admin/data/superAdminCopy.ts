import type { SupportedLanguage } from '@/context';
import type {
  AdminDirectorySortField,
  SuperAdminAppMetricBucketKey,
} from './superAdminUtils';
import type { DemoAdminAccountStatus } from './superAdminModel';

export interface SuperAdminLocaleCopy {
  readonly dashboardPageTitle: string;
  readonly dashboardEyebrow: string;
  readonly dashboardHeading: string;
  readonly dashboardSubtitle: string;
  readonly demoDisclosureTitle: string;
  readonly demoDisclosureBody: string;
  readonly adminOverviewHeading: string;
  readonly adminOverviewDescription: string;
  readonly appOverviewHeading: string;
  readonly appOverviewDescription: string;
  readonly metrics: {
    readonly totalAdmins: string;
    readonly activeAdmins: string;
    readonly inactiveAdmins: string;
    readonly totalApplications: string;
    readonly awaitingReview: string;
    readonly additionalDocsRequired: string;
    readonly approvedDemo: string;
    readonly rejectedDemo: string;
  };
  readonly chartSectionTitle: string;
  readonly chartSectionDescription: string;
  readonly chartAriaLabel: string;
  readonly chartBreakdownHeading: string;
  readonly appBucketLabels: Record<SuperAdminAppMetricBucketKey, string>;
  readonly countUnit: (count: number) => string;
  readonly recentActivityTitle: string;
  readonly recentActivityDescription: string;
  readonly recentActivityEmpty: string;
  readonly manageAdminsLink: string;
  readonly emptyDashboardTitle: string;
  readonly emptyDashboardDescription: string;
  readonly directoryPageTitle: string;
  readonly directoryEyebrow: string;
  readonly directoryHeading: string;
  readonly directorySubtitle: string;
  readonly directoryDemoNoticeTitle: string;
  readonly directoryDemoNoticeBody: string;
  readonly searchLabel: string;
  readonly searchPlaceholder: string;
  readonly clearSearchLabel: string;
  readonly statusFilterLabel: string;
  readonly allStatusesOption: string;
  readonly sortByLabel: string;
  readonly sortOrderLabel: string;
  readonly sortAsc: string;
  readonly sortDesc: string;
  readonly sortOptions: Record<AdminDirectorySortField, string>;
  readonly clearAllFilters: string;
  readonly resultsSummary: (start: number, end: number, filtered: number, total: number) => string;
  readonly zeroResultsSummary: (total: number) => string;
  readonly emptyMatchesTitle: string;
  readonly emptyMatchesDescription: string;
  readonly emptyDirectoryTitle: string;
  readonly emptyDirectoryDescription: string;
  readonly statusLabels: Record<DemoAdminAccountStatus, string>;
  readonly columns: {
    readonly adminCode: string;
    readonly displayName: string;
    readonly demoEmail: string;
    readonly status: string;
    readonly assignmentSummary: string;
    readonly createdAt: string;
    readonly lastActivityAt: string;
    readonly action: string;
  };
  readonly viewDetailsButton: string;
  readonly detailPageTitle: string;
  readonly detailBackToList: string;
  readonly detailNotFoundTitle: string;
  readonly detailNotFoundDescription: string;
  readonly detailEyebrow: string;
  readonly detailDemoBadge: string;
  readonly detailProfileHeading: string;
  readonly detailProfileDescription: string;
  readonly detailAssignmentHeading: string;
  readonly detailAssignmentDescription: string;
  readonly detailAssignmentReadOnlyNote: string;
  readonly detailStatusMgmtHeading: string;
  readonly detailStatusMgmtDescription: string;
  readonly detailStatusInMemoryNote: string;
  readonly activateAdminButton: string;
  readonly deactivateAdminButton: string;
  readonly statusModalTitle: string;
  readonly statusModalBody: (displayName: string, nextStatusLabel: string) => string;
  readonly statusModalConfirm: string;
  readonly statusModalCancel: string;
  readonly statusUpdatedFeedback: (displayName: string, nextStatusLabel: string) => string;
  readonly fields: {
    readonly adminCode: string;
    readonly displayName: string;
    readonly demoEmail: string;
    readonly demoContact: string;
    readonly status: string;
    readonly createdAt: string;
    readonly lastActivityAt: string;
    readonly assignedLocation: string;
    readonly assignedSchemes: string;
  };
  readonly unavailableValue: string;
}

export const SUPER_ADMIN_COPY: Record<SupportedLanguage, SuperAdminLocaleCopy> = {
  en: {
    dashboardPageTitle: 'Super Admin Dashboard',
    dashboardEyebrow: 'Super Admin Portal · Platform-Wide Governance Overview',
    dashboardHeading: 'Super Admin Dashboard',
    dashboardSubtitle:
      'Platform-wide operational summary derived strictly from CareNest frontend demonstration datasets.',
    demoDisclosureTitle: 'Frontend Demonstration Metrics Only — Not Real Platform Statistics',
    demoDisclosureBody:
      'All Admin counts, application metrics, charts, and activity items below are derived from fictional frontend demonstration records. Simulated approvals do NOT represent official scheme approval or insurance coverage.',
    adminOverviewHeading: 'Admin Directory Summary (Demo)',
    adminOverviewDescription:
      'Reconciled counts derived from the fictional Super Admin directory dataset (reflects temporary in-memory status changes).',
    appOverviewHeading: 'Platform-Wide Applications Summary (Demo)',
    appOverviewDescription:
      'Aggregated across all districts and schemes in the frontend demonstration dataset.',
    metrics: {
      totalAdmins: 'Total Admins (Demo)',
      activeAdmins: 'Active Admins (Demo)',
      inactiveAdmins: 'Inactive Admins (Demo)',
      totalApplications: 'Total Applications (Demo)',
      awaitingReview: 'Awaiting Review',
      additionalDocsRequired: 'Additional Docs Required',
      approvedDemo: 'Approved (Demo)',
      rejectedDemo: 'Rejected (Demo)',
    },
    chartSectionTitle: 'Platform Application Status Distribution',
    chartSectionDescription:
      'Visual distribution and accessible breakdown matching the exact platform-wide demo dataset.',
    chartAriaLabel: 'Bar chart of platform-wide demonstration applications by status group',
    chartBreakdownHeading: 'Accessible Status Breakdown',
    appBucketLabels: {
      awaiting_review: 'Awaiting Review',
      additional_documents_required: 'Additional Docs Required',
      approved: 'Approved (Demo)',
      rejected: 'Rejected (Demo)',
    },
    countUnit: (count) => `${count} application${count === 1 ? '' : 's'}`,
    recentActivityTitle: 'Recent Platform Activity (Demo)',
    recentActivityDescription:
      'Chronological log of fictional platform-wide demonstration events.',
    recentActivityEmpty: 'No platform-wide demonstration activity events are available.',
    manageAdminsLink: 'Open Admin Management Directory',
    emptyDashboardTitle: 'No Demonstration Data Available',
    emptyDashboardDescription:
      'There are currently no demonstration Admins or applications loaded in this workspace.',
    directoryPageTitle: 'Admin Management',
    directoryEyebrow: 'Super Admin Portal · Fictional Admin Directory',
    directoryHeading: 'Admin Management',
    directorySubtitle:
      'Search, filter, sort, and inspect fictional demonstration Admin profiles across the platform.',
    directoryDemoNoticeTitle: 'Temporary Frontend Demonstration Directory',
    directoryDemoNoticeBody:
      'All Admin profiles below are fictional demo records. Phase 5.5 supports viewing details and toggling temporary in-memory Active/Inactive demo status only — assignment changes belong to Phase 5.6.',
    searchLabel: 'Search by Admin ID or Display Name',
    searchPlaceholder: 'e.g. ADM-DL-01 or Pune Desk',
    clearSearchLabel: 'Clear search',
    statusFilterLabel: 'Admin Status',
    allStatusesOption: 'All statuses',
    sortByLabel: 'Sort By',
    sortOrderLabel: 'Order',
    sortAsc: 'Ascending',
    sortDesc: 'Descending',
    sortOptions: {
      displayName: 'Display Name',
      createdAt: 'Created Date',
      status: 'Status',
    },
    clearAllFilters: 'Clear All Filters',
    resultsSummary: (start, end, filtered, total) =>
      `Showing ${start}–${end} of ${filtered} matching demo Admins (${total} total)`,
    zeroResultsSummary: (total) => `Showing 0 matching demo Admins (${total} total)`,
    emptyMatchesTitle: 'No Matching Demo Admins',
    emptyMatchesDescription:
      'No fictional Admin profiles match your current search or status filter.',
    emptyDirectoryTitle: 'No Demo Admins Available',
    emptyDirectoryDescription: 'There are currently no demonstration Admin records in this workspace.',
    statusLabels: {
      active: 'Active (Demo)',
      inactive: 'Inactive (Demo)',
    },
    columns: {
      adminCode: 'Admin ID',
      displayName: 'Display Name (Demo)',
      demoEmail: 'Demo Email',
      status: 'Demo Status',
      assignmentSummary: 'District & Schemes',
      createdAt: 'Created',
      lastActivityAt: 'Last Activity',
      action: 'Action',
    },
    viewDetailsButton: 'View Details',
    detailPageTitle: 'Admin Details',
    detailBackToList: 'Back to Admin Management',
    detailNotFoundTitle: 'Admin Profile Unavailable',
    detailNotFoundDescription:
      'The requested demonstration Admin profile could not be found in this workspace.',
    detailEyebrow: 'Super Admin Portal · Fictional Admin Profile',
    detailDemoBadge: 'Fictional Demo Record',
    detailProfileHeading: 'Admin Profile Summary (Demo)',
    detailProfileDescription:
      'Fictional operational profile metadata. Unavailable fields are stated explicitly.',
    detailAssignmentHeading: 'Assigned District & Schemes (Read-Only)',
    detailAssignmentDescription:
      'Current demonstration operational scope assigned to this Admin.',
    detailAssignmentReadOnlyNote:
      'Assignment scope is read-only in Phase 5.5 — District + Scheme assignment management belongs to Phase 5.6.',
    detailStatusMgmtHeading: 'Temporary Demo Status Control',
    detailStatusMgmtDescription:
      'Simulate toggling this Admin between Active (Demo) and Inactive (Demo). Does not delete accounts or change roles/permissions.',
    detailStatusInMemoryNote:
      'Stored in local in-memory React state only for this Super Admin session (zero browser storage) and reflected across Dashboard, Directory, and Details.',
    activateAdminButton: 'Set Active (Demo)',
    deactivateAdminButton: 'Set Inactive (Demo)',
    statusModalTitle: 'Confirm Demo Admin Status Change',
    statusModalBody: (displayName, nextStatusLabel) =>
      `Change temporary demo status for "${displayName}" to "${nextStatusLabel}"? This is a frontend-only simulation and does not affect real accounts or permissions.`,
    statusModalConfirm: 'Confirm Demo Change',
    statusModalCancel: 'Cancel',
    statusUpdatedFeedback: (displayName, nextStatusLabel) =>
      `"${displayName}" demo status updated to "${nextStatusLabel}" in local in-memory state.`,
    fields: {
      adminCode: 'Admin ID',
      displayName: 'Display Name (Demo)',
      demoEmail: 'Demo Email',
      demoContact: 'Demo Contact Number',
      status: 'Current Demo Status',
      createdAt: 'Created Date',
      lastActivityAt: 'Last Recorded Activity',
      assignedLocation: 'Assigned District & State',
      assignedSchemes: 'Assigned Schemes',
    },
    unavailableValue: 'Not available in demo record',
  },
  hi: {
    dashboardPageTitle: 'सुपर एडमिन डैशबोर्ड',
    dashboardEyebrow: 'सुपर एडमिन पोर्टल · प्लेटफ़ॉर्म-स्तरीय गवर्नेंस अवलोकन',
    dashboardHeading: 'सुपर एडमिन डैशबोर्ड',
    dashboardSubtitle:
      'CareNest फ्रंटएंड प्रदर्शन डेटासेट से सीधे गणना किया गया प्लेटफ़ॉर्म-व्यापी संचालन सारांश।',
    demoDisclosureTitle: 'केवल फ्रंटएंड प्रदर्शन आँकड़े — वास्तविक प्लेटफ़ॉर्म आँकड़े नहीं',
    demoDisclosureBody:
      'नीचे दी गई सभी एडमिन संख्याएँ, आवेदन मेट्रिक्स, चार्ट और गतिविधियाँ काल्पनिक फ्रंटएंड प्रदर्शन रिकॉर्ड से ली गई हैं। सिम्युलेटेड स्वीकृति आधिकारिक योजना स्वीकृति या बीमा कवरेज नहीं दर्शाती।',
    adminOverviewHeading: 'एडमिन निर्देशिका सारांश (डेमो)',
    adminOverviewDescription:
      'काल्पनिक सुपर एडमिन निर्देशिका डेटासेट से गणना की गई सटीक संख्याएँ (अस्थायी इन-मेमोरी स्थिति परिवर्तन सहित)।',
    appOverviewHeading: 'प्लेटफ़ॉर्म-व्यापी आवेदन सारांश (डेमो)',
    appOverviewDescription:
      'फ्रंटएंड प्रदर्शन डेटासेट में सभी जिलों और योजनाओं का कुल सारांश।',
    metrics: {
      totalAdmins: 'कुल एडमिन (डेमो)',
      activeAdmins: 'सक्रिय एडमिन (डेमो)',
      inactiveAdmins: 'निष्क्रिय एडमिन (डेमो)',
      totalApplications: 'कुल आवेदन (डेमो)',
      awaitingReview: 'समीक्षा की प्रतीक्षा में',
      additionalDocsRequired: 'अतिरिक्त दस्तावेज़ आवश्यक',
      approvedDemo: 'स्वीकृत (डेमो)',
      rejectedDemo: 'अस्वीकृत (डेमो)',
    },
    chartSectionTitle: 'प्लेटफ़ॉर्म आवेदन स्थिति वितरण',
    chartSectionDescription:
      'प्लेटफ़ॉर्म-व्यापी डेमो डेटासेट से मेल खाता दृश्य वितरण और सुगम पाठ्य विवरण।',
    chartAriaLabel: 'स्थिति समूह के अनुसार प्लेटफ़ॉर्म-व्यापी प्रदर्शन आवेदनों का बार चार्ट',
    chartBreakdownHeading: 'सुगम स्थिति विवरण',
    appBucketLabels: {
      awaiting_review: 'समीक्षा की प्रतीक्षा में',
      additional_documents_required: 'अतिरिक्त दस्तावेज़ आवश्यक',
      approved: 'स्वीकृत (डेमो)',
      rejected: 'अस्वीकृत (डेमो)',
    },
    countUnit: (count) => `${count} आवेदन`,
    recentActivityTitle: 'हाल की प्लेटफ़ॉर्म गतिविधि (डेमो)',
    recentActivityDescription:
      'प्लेटफ़ॉर्म-व्यापी काल्पनिक प्रदर्शन घटनाओं का कालानुक्रमिक विवरण।',
    recentActivityEmpty: 'कोई प्लेटफ़ॉर्म-व्यापी प्रदर्शन गतिविधि उपलब्ध नहीं है।',
    manageAdminsLink: 'एडमिन प्रबंधन निर्देशिका खोलें',
    emptyDashboardTitle: 'कोई प्रदर्शन डेटा उपलब्ध नहीं',
    emptyDashboardDescription:
      'वर्तमान में इस कार्यक्षेत्र में कोई प्रदर्शन एडमिन या आवेदन लोड नहीं है।',
    directoryPageTitle: 'एडमिन प्रबंधन',
    directoryEyebrow: 'सुपर एडमिन पोर्टल · काल्पनिक एडमिन निर्देशिका',
    directoryHeading: 'एडमिन प्रबंधन',
    directorySubtitle:
      'प्लेटफ़ॉर्म पर काल्पनिक प्रदर्शन एडमिन प्रोफ़ाइल खोजें, फ़िल्टर करें, क्रमबद्ध करें और देखें।',
    directoryDemoNoticeTitle: 'अस्थायी फ्रंटएंड प्रदर्शन निर्देशिका',
    directoryDemoNoticeBody:
      'नीचे दिए गए सभी एडमिन प्रोफ़ाइल काल्पनिक डेमो रिकॉर्ड हैं। फेज़ 5.5 केवल विवरण देखने और अस्थायी इन-मेमोरी सक्रिय/निष्क्रिय डेमो स्थिति बदलने का समर्थन करता है — असाइनमेंट प्रबंधन फेज़ 5.6 में है।',
    searchLabel: 'एडमिन आईडी या नाम से खोजें',
    searchPlaceholder: 'उदा. ADM-DL-01 या Pune Desk',
    clearSearchLabel: 'खोज साफ़ करें',
    statusFilterLabel: 'एडमिन स्थिति',
    allStatusesOption: 'सभी स्थितियाँ',
    sortByLabel: 'क्रमबद्ध करें',
    sortOrderLabel: 'क्रम',
    sortAsc: 'आरोही',
    sortDesc: 'अवरोही',
    sortOptions: {
      displayName: 'प्रदर्शन नाम',
      createdAt: 'निर्माण तिथि',
      status: 'स्थिति',
    },
    clearAllFilters: 'सभी फ़िल्टर साफ़ करें',
    resultsSummary: (start, end, filtered, total) =>
      `${filtered} मेल खाने वाले डेमो एडमिन में से ${start}–${end} दिखाए जा रहे हैं (कुल ${total})`,
    zeroResultsSummary: (total) => `0 मेल खाने वाले डेमो एडमिन (कुल ${total})`,
    emptyMatchesTitle: 'कोई मेल खाने वाला डेमो एडमिन नहीं मिला',
    emptyMatchesDescription:
      'आपकी वर्तमान खोज या स्थिति फ़िल्टर से कोई काल्पनिक एडमिन प्रोफ़ाइल मेल नहीं खाती।',
    emptyDirectoryTitle: 'कोई डेमो एडमिन उपलब्ध नहीं',
    emptyDirectoryDescription: 'वर्तमान में इस कार्यक्षेत्र में कोई प्रदर्शन एडमिन रिकॉर्ड नहीं है।',
    statusLabels: {
      active: 'सक्रिय (डेमो)',
      inactive: 'निष्क्रिय (डेमो)',
    },
    columns: {
      adminCode: 'एडमिन आईडी',
      displayName: 'प्रदर्शन नाम (डेमो)',
      demoEmail: 'डेमो ईमेल',
      status: 'डेमो स्थिति',
      assignmentSummary: 'जिला और योजनाएँ',
      createdAt: 'निर्माण तिथि',
      lastActivityAt: 'अंतिम गतिविधि',
      action: 'कार्रवाई',
    },
    viewDetailsButton: 'विवरण देखें',
    detailPageTitle: 'एडमिन विवरण',
    detailBackToList: 'एडमिन प्रबंधन पर वापस जाएँ',
    detailNotFoundTitle: 'एडमिन प्रोफ़ाइल उपलब्ध नहीं',
    detailNotFoundDescription: 'अनुरोधित प्रदर्शन एडमिन प्रोफ़ाइल इस कार्यक्षेत्र में नहीं मिली।',
    detailEyebrow: 'सुपर एडमिन पोर्टल · काल्पनिक एडमिन प्रोफ़ाइल',
    detailDemoBadge: 'काल्पनिक डेमो रिकॉर्ड',
    detailProfileHeading: 'एडमिन प्रोफ़ाइल सारांश (डेमो)',
    detailProfileDescription:
      'काल्पनिक संचालन प्रोफ़ाइल विवरण। अनुपलब्ध फ़ील्ड स्पष्ट रूप से दर्शाए गए हैं।',
    detailAssignmentHeading: 'निर्धारित जिला और योजनाएँ (केवल-पढ़ने योग्य)',
    detailAssignmentDescription: 'इस एडमिन को सौंपा गया वर्तमान प्रदर्शन संचालन दायरा।',
    detailAssignmentReadOnlyNote:
      'फेज़ 5.5 में असाइनमेंट दायरा केवल-पढ़ने योग्य है — जिला + योजना असाइनमेंट प्रबंधन फेज़ 5.6 में है।',
    detailStatusMgmtHeading: 'अस्थायी डेमो स्थिति नियंत्रण',
    detailStatusMgmtDescription:
      'इस एडमिन को सक्रिय (डेमो) और निष्क्रिय (डेमो) के बीच बदलने का सिमुलेशन करें। यह खाते हटाता या अनुमतियाँ बदलता नहीं है।',
    detailStatusInMemoryNote:
      'केवल इस सुपर एडमिन सत्र के लिए स्थानीय इन-मेमोरी React स्थिति में संग्रहीत (कोई ब्राउज़र स्टोरेज नहीं) और डैशबोर्ड, निर्देशिका व विवरण में एकसमान दिखता है।',
    activateAdminButton: 'सक्रिय करें (डेमो)',
    deactivateAdminButton: 'निष्क्रिय करें (डेमो)',
    statusModalTitle: 'डेमो एडमिन स्थिति परिवर्तन की पुष्टि करें',
    statusModalBody: (displayName, nextStatusLabel) =>
      `क्या "${displayName}" की अस्थायी डेमो स्थिति "${nextStatusLabel}" में बदलें? यह केवल फ्रंटएंड सिमुलेशन है और वास्तविक खातों को प्रभावित नहीं करता।`,
    statusModalConfirm: 'डेमो परिवर्तन की पुष्टि करें',
    statusModalCancel: 'रद्द करें',
    statusUpdatedFeedback: (displayName, nextStatusLabel) =>
      `"${displayName}" की डेमो स्थिति स्थानीय इन-मेमोरी स्थिति में "${nextStatusLabel}" अपडेट की गई।`,
    fields: {
      adminCode: 'एडमिन आईडी',
      displayName: 'प्रदर्शन नाम (डेमो)',
      demoEmail: 'डेमो ईमेल',
      demoContact: 'डेमो संपर्क नंबर',
      status: 'वर्तमान डेमो स्थिति',
      createdAt: 'निर्माण तिथि',
      lastActivityAt: 'अंतिम दर्ज गतिविधि',
      assignedLocation: 'निर्धारित जिला और राज्य',
      assignedSchemes: 'निर्धारित योजनाएँ',
    },
    unavailableValue: 'डेमो रिकॉर्ड में उपलब्ध नहीं',
  },
};
