import type { SupportedLanguage } from '@/context';
import type { AssignmentValidationErrorCode } from './superAdminAssignmentModel';

export interface SuperAdminAssignmentLocaleCopy {
  readonly pageTitle: string;
  readonly eyebrow: string;
  readonly heading: string;
  readonly subtitle: string;
  readonly demoNoticeTitle: string;
  readonly demoNoticeBody: string;
  readonly metricsHeading: string;
  readonly metricsDescription: string;
  readonly metrics: {
    readonly totalAdmins: string;
    readonly activeAdmins: string;
    readonly inactiveAdmins: string;
    readonly totalAssignedDistricts: string;
    readonly totalAssignedSchemes: string;
    readonly adminsWithAssignments: string;
    readonly adminsWithoutAssignments: string;
    readonly overlappingCombinations: string;
  };
  readonly distributionHeading: string;
  readonly distributionDescription: string;
  readonly districtDistributionTitle: string;
  readonly schemeDistributionTitle: string;
  readonly emptyDistribution: string;
  readonly matrixHeading: string;
  readonly matrixDescription: string;
  readonly searchLabel: string;
  readonly searchPlaceholder: string;
  readonly clearSearchLabel: string;
  readonly adminFilterLabel: string;
  readonly allAdminsOption: string;
  readonly districtFilterLabel: string;
  readonly allDistrictsOption: string;
  readonly schemeFilterLabel: string;
  readonly allSchemesOption: string;
  readonly conflictsOnlyLabel: string;
  readonly clearFiltersButton: string;
  readonly matrixSummary: (filtered: number, total: number) => string;
  readonly columns: {
    readonly district: string;
    readonly scheme: string;
    readonly responsibleAdmins: string;
    readonly status: string;
    readonly action: string;
  };
  readonly conflictBadge: string;
  readonly clearScopeBadge: string;
  readonly manageAssignmentLink: string;
  readonly adminRosterHeading: string;
  readonly adminRosterDescription: string;
  readonly noAssignmentsLabel: string;
  readonly incompleteScopeBadge: string;
  readonly emptyOverviewTitle: string;
  readonly emptyOverviewDescription: string;
  readonly emptyMatrixTitle: string;
  readonly emptyMatrixDescription: string;
  readonly quickManageHeading: string;
  readonly quickManageDescription: string;
  readonly selectAdminToManageLabel: string;
  readonly selectAdminPlaceholder: string;
  // Admin Details Assignment Management Section
  readonly sectionHeading: string;
  readonly sectionDescription: string;
  readonly scopeRuleNote: string;
  readonly inactiveBannerTitle: string;
  readonly inactiveBannerBody: string;
  readonly currentDistrictsHeading: string;
  readonly currentSchemesHeading: string;
  readonly noDistrictsAssigned: string;
  readonly noSchemesAssigned: string;
  readonly addDistrictHeading: string;
  readonly selectStateLabel: string;
  readonly selectStatePlaceholder: string;
  readonly selectDistrictLabel: string;
  readonly selectDistrictPlaceholder: string;
  readonly addDistrictButton: string;
  readonly removeDistrictButton: string;
  readonly addSchemeHeading: string;
  readonly selectSchemeLabel: string;
  readonly selectSchemePlaceholder: string;
  readonly addSchemeButton: string;
  readonly removeSchemeButton: string;
  readonly resultingSummaryHeading: string;
  readonly resultingSummaryDescription: string;
  readonly resultingSummaryEmpty: string;
  readonly removeModalTitle: string;
  readonly removeDistrictModalBody: (districtLabel: string, adminName: string) => string;
  readonly removeSchemeModalBody: (schemeLabel: string, adminName: string) => string;
  readonly removeModalConfirm: string;
  readonly removeModalCancel: string;
  readonly conflictModalTitle: string;
  readonly conflictModalDescription: string;
  readonly conflictModalNotice: string;
  readonly conflictModalConfirm: string;
  readonly conflictModalCancel: string;
  readonly districtAddedFeedback: (districtLabel: string) => string;
  readonly districtRemovedFeedback: (districtLabel: string) => string;
  readonly schemeAddedFeedback: (schemeLabel: string) => string;
  readonly schemeRemovedFeedback: (schemeLabel: string) => string;
  readonly overlapConfirmedSuffix: string;
  readonly validationErrors: Record<AssignmentValidationErrorCode, string>;
  readonly countAdmins: (count: number) => string;
  readonly viewPlatformOverviewLink: string;
}

export const SUPER_ADMIN_ASSIGNMENT_COPY: Record<
  SupportedLanguage,
  SuperAdminAssignmentLocaleCopy
> = {
  en: {
    pageTitle: 'Assignment Management',
    eyebrow: 'Super Admin Portal · Platform-Wide Assignment Oversight',
    heading: 'Assignment Management & Platform Oversight',
    subtitle:
      'Review and manage temporary frontend-only District + Scheme responsibilities across fictional CareNest Admins.',
    demoNoticeTitle: 'Frontend-Only Demonstration Assignments — Zero Persistent Storage',
    demoNoticeBody:
      'All District and Scheme assignments below are stored strictly in in-memory React state for this Super Admin session. Changes are never written to localStorage or sessionStorage, do not modify real permissions, and reset automatically on logout or session expiry.',
    metricsHeading: 'Platform Assignment Summary (Demo)',
    metricsDescription:
      'All totals below are computed directly from the active in-memory assignment dataset.',
    metrics: {
      totalAdmins: 'Total Admins (Demo)',
      activeAdmins: 'Active Admins (Demo)',
      inactiveAdmins: 'Inactive Admins (Demo)',
      totalAssignedDistricts: 'Assigned Districts',
      totalAssignedSchemes: 'Assigned Schemes',
      adminsWithAssignments: 'Admins with Assignments',
      adminsWithoutAssignments: 'Admins without Assignments',
      overlappingCombinations: 'Overlapping Scopes (Conflicts)',
    },
    distributionHeading: 'Assignment Distribution (Demo)',
    distributionDescription:
      'Breakdown of assigned Admins grouped by approved District and approved Scheme.',
    districtDistributionTitle: 'Distribution by District',
    schemeDistributionTitle: 'Distribution by Scheme',
    emptyDistribution: 'No active assignments recorded in this category.',
    matrixHeading: 'District + Scheme Responsibility Matrix',
    matrixDescription:
      'An Admin is responsible for a combination only when both the District and Scheme are assigned. Overlapping responsibilities are flagged explicitly.',
    searchLabel: 'Search District, Scheme, or Admin',
    searchPlaceholder: 'e.g. New Delhi, ADM-DL-01, CN-DEMO-SCH-01',
    clearSearchLabel: 'Clear search',
    adminFilterLabel: 'Filter by Admin',
    allAdminsOption: 'All Admins',
    districtFilterLabel: 'Filter by District',
    allDistrictsOption: 'All Districts',
    schemeFilterLabel: 'Filter by Scheme',
    allSchemesOption: 'All Schemes',
    conflictsOnlyLabel: 'Show overlapping conflicts only',
    clearFiltersButton: 'Clear Filters',
    matrixSummary: (filtered, total) =>
      `Showing ${filtered} of ${total} active District + Scheme responsibility combination(s).`,
    columns: {
      district: 'District & State',
      scheme: 'Approved Scheme',
      responsibleAdmins: 'Responsible Admin(s)',
      status: 'Scope Status',
      action: 'Action',
    },
    conflictBadge: 'Overlap Conflict',
    clearScopeBadge: 'Single Owner',
    manageAssignmentLink: 'Manage Assignments',
    adminRosterHeading: 'Admin Assignment Roster (Demo)',
    adminRosterDescription:
      'All Active and Inactive Admins remain visible. Only Active Admins are eligible for assignment changes.',
    noAssignmentsLabel: 'No District or Scheme assignments',
    incompleteScopeBadge: 'Incomplete Scope',
    emptyOverviewTitle: 'No Assignment Data Available',
    emptyOverviewDescription:
      'No fictional Admin records are currently loaded to compute platform-wide assignments.',
    emptyMatrixTitle: 'No Matching Responsibilities Found',
    emptyMatrixDescription:
      'No District + Scheme combinations match your current search or filter criteria.',
    quickManageHeading: 'Quick Admin Assignment Editor (Demo)',
    quickManageDescription:
      'Select an Admin below to inspect or update their District + Scheme scope directly, or open their full Admin Details page.',
    selectAdminToManageLabel: 'Select Admin to Manage',
    selectAdminPlaceholder: 'Choose an Admin...',
    sectionHeading: 'District & Scheme Assignment Management (Demo)',
    sectionDescription:
      'Assign or remove approved Districts and owner-approved Schemes in temporary in-memory state.',
    scopeRuleNote:
      'Scope rule: Assigning a District does not automatically grant access to all Schemes, and assigning a Scheme does not grant access to all Districts. Operational coverage applies only to explicit District + Scheme pairs.',
    inactiveBannerTitle: 'Assignment Controls Disabled — Admin Is Inactive (Demo)',
    inactiveBannerBody:
      'Only Active Admins are eligible for new assignment changes. This Inactive Admin remains visible in the overview, and their assignment controls are locked until re-activated.',
    currentDistrictsHeading: 'Assigned Districts',
    currentSchemesHeading: 'Assigned Schemes',
    noDistrictsAssigned: 'No Districts currently assigned.',
    noSchemesAssigned: 'No Schemes currently assigned.',
    addDistrictHeading: 'Add Approved District',
    selectStateLabel: 'State',
    selectStatePlaceholder: 'Select State',
    selectDistrictLabel: 'District',
    selectDistrictPlaceholder: 'Select District',
    addDistrictButton: 'Add District (Demo)',
    removeDistrictButton: 'Remove',
    addSchemeHeading: 'Add Approved Scheme',
    selectSchemeLabel: 'Approved Scheme',
    selectSchemePlaceholder: 'Select Approved Scheme',
    addSchemeButton: 'Add Scheme (Demo)',
    removeSchemeButton: 'Remove',
    resultingSummaryHeading: 'Resulting District + Scheme Scope Summary',
    resultingSummaryDescription:
      'Effective District + Scheme combinations derived from the assignments above.',
    resultingSummaryEmpty:
      'No active District + Scheme combinations. Assign at least one District and one Scheme to establish operational scope.',
    removeModalTitle: 'Confirm Assignment Removal (Demo)',
    removeDistrictModalBody: (districtLabel, adminName) =>
      `Remove District "${districtLabel}" from "${adminName}"? This temporary frontend demo update will recalculate their District + Scheme scope immediately.`,
    removeSchemeModalBody: (schemeLabel, adminName) =>
      `Remove Scheme "${schemeLabel}" from "${adminName}"? This temporary frontend demo update will recalculate their District + Scheme scope immediately.`,
    removeModalConfirm: 'Confirm Removal (Demo)',
    removeModalCancel: 'Cancel',
    conflictModalTitle: 'Overlapping District + Scheme Responsibility Detected',
    conflictModalDescription:
      'Proceeding will create shared responsibility with one or more existing Admins. Existing Admin assignments will NOT be overwritten.',
    conflictModalNotice:
      'Review the overlapping District + Scheme combination(s) below and choose whether to cancel or explicitly allow shared demo coverage.',
    conflictModalConfirm: 'Confirm Shared Overlap (Demo)',
    conflictModalCancel: 'Cancel Change',
    districtAddedFeedback: (districtLabel) =>
      `District "${districtLabel}" added to temporary in-memory assignments.`,
    districtRemovedFeedback: (districtLabel) =>
      `District "${districtLabel}" removed from temporary in-memory assignments.`,
    schemeAddedFeedback: (schemeLabel) =>
      `Scheme "${schemeLabel}" added to temporary in-memory assignments.`,
    schemeRemovedFeedback: (schemeLabel) =>
      `Scheme "${schemeLabel}" removed from temporary in-memory assignments.`,
    overlapConfirmedSuffix: ' (Explicit shared overlap confirmed; existing Admins unchanged.)',
    validationErrors: {
      admin_not_found: 'Admin record could not be found. Assignment changes were blocked.',
      admin_inactive: 'Inactive Admins cannot receive or modify assignments.',
      invalid_state: 'Please select a valid State from the approved reference list.',
      invalid_district: 'Please select a valid District from the approved reference list.',
      invalid_state_district_pair:
        'The selected District does not belong to the selected State.',
      invalid_scheme: 'Please select a valid owner-approved Scheme.',
      duplicate_district: 'This District is already assigned to this Admin.',
      duplicate_scheme: 'This Scheme is already assigned to this Admin.',
      district_not_assigned: 'Cannot remove a District that is not currently assigned.',
      scheme_not_assigned: 'Cannot remove a Scheme that is not currently assigned.',
    },
    countAdmins: (count) => `${count} ${count === 1 ? 'Admin' : 'Admins'}`,
    viewPlatformOverviewLink: 'View Platform Assignment Overview',
  },
  hi: {
    pageTitle: 'असाइनमेंट प्रबंधन',
    eyebrow: 'सुपर एडमिन पोर्टल · प्लेटफ़ॉर्म-व्यापी असाइनमेंट निगरानी',
    heading: 'असाइनमेंट प्रबंधन और प्लेटफ़ॉर्म निगरानी',
    subtitle:
      'काल्पनिक CareNest एडमिन के लिए अस्थायी फ्रंटएंड-केवल जिला + योजना जिम्मेदारियों की समीक्षा और प्रबंधन करें।',
    demoNoticeTitle: 'केवल फ्रंटएंड डेमो असाइनमेंट — कोई स्थायी स्टोरेज नहीं',
    demoNoticeBody:
      'नीचे दिए गए सभी जिला और योजना असाइनमेंट केवल इस सुपर एडमिन सत्र के लिए इन-मेमोरी React स्टेट में संग्रहीत हैं। परिवर्तन कभी भी localStorage या sessionStorage में नहीं लिखे जाते और लॉग आउट या सत्र समाप्ति पर स्वतः रीसेट हो जाते हैं।',
    metricsHeading: 'प्लेटफ़ॉर्म असाइनमेंट सारांश (डेमो)',
    metricsDescription:
      'नीचे दिए गए सभी आंकड़े सीधे सक्रिय इन-मेमोरी असाइनमेंट डेटासेट से गणना किए गए हैं।',
    metrics: {
      totalAdmins: 'कुल एडमिन (डेमो)',
      activeAdmins: 'सक्रिय एडमिन (डेमो)',
      inactiveAdmins: 'निष्क्रिय एडमिन (डेमो)',
      totalAssignedDistricts: 'नियुक्त जिले',
      totalAssignedSchemes: 'नियुक्त योजनाएँ',
      adminsWithAssignments: 'असाइनमेंट वाले एडमिन',
      adminsWithoutAssignments: 'बिना असाइनमेंट वाले एडमिन',
      overlappingCombinations: 'ओवरलैपिंग दायरे (टकराव)',
    },
    distributionHeading: 'असाइनमेंट वितरण (डेमो)',
    distributionDescription:
      'स्वीकृत जिला और स्वीकृत योजना के अनुसार नियुक्त एडमिन का विवरण।',
    districtDistributionTitle: 'जिले के अनुसार वितरण',
    schemeDistributionTitle: 'योजना के अनुसार वितरण',
    emptyDistribution: 'इस श्रेणी में कोई सक्रिय असाइनमेंट दर्ज नहीं है।',
    matrixHeading: 'जिला + योजना जिम्मेदारी मैट्रिक्स',
    matrixDescription:
      'एडमिन किसी संयोजन के लिए तभी जिम्मेदार होता है जब जिला और योजना दोनों नियुक्त हों। ओवरलैपिंग जिम्मेदारियाँ स्पष्ट रूप से चिह्नित की गई हैं।',
    searchLabel: 'जिला, योजना या एडमिन खोजें',
    searchPlaceholder: 'जैसे नई दिल्ली, ADM-DL-01, CN-DEMO-SCH-01',
    clearSearchLabel: 'खोज साफ़ करें',
    adminFilterLabel: 'एडमिन द्वारा फ़िल्टर करें',
    allAdminsOption: 'सभी एडमिन',
    districtFilterLabel: 'जिले द्वारा फ़िल्टर करें',
    allDistrictsOption: 'सभी जिले',
    schemeFilterLabel: 'योजना द्वारा फ़िल्टर करें',
    allSchemesOption: 'सभी योजनाएँ',
    conflictsOnlyLabel: 'केवल ओवरलैपिंग टकराव दिखाएँ',
    clearFiltersButton: 'फ़िल्टर साफ़ करें',
    matrixSummary: (filtered, total) =>
      `${total} सक्रिय जिला + योजना संयोजनों में से ${filtered} दिखाए जा रहे हैं।`,
    columns: {
      district: 'जिला और राज्य',
      scheme: 'स्वीकृत योजना',
      responsibleAdmins: 'जिम्मेदार एडमिन',
      status: 'दायरा स्थिति',
      action: 'कार्रवाई',
    },
    conflictBadge: 'ओवरलैप टकराव',
    clearScopeBadge: 'एकल स्वामित्व',
    manageAssignmentLink: 'असाइनमेंट प्रबंधित करें',
    adminRosterHeading: 'एडमिन असाइनमेंट सूची (डेमो)',
    adminRosterDescription:
      'सभी सक्रिय और निष्क्रिय एडमिन दिखाई देते हैं। केवल सक्रिय एडमिन ही असाइनमेंट परिवर्तन के पात्र हैं।',
    noAssignmentsLabel: 'कोई जिला या योजना असाइनमेंट नहीं',
    incompleteScopeBadge: 'अपूर्ण दायरा',
    emptyOverviewTitle: 'कोई असाइनमेंट डेटा उपलब्ध नहीं',
    emptyOverviewDescription:
      'प्लेटफ़ॉर्म-व्यापी असाइनमेंट की गणना के लिए वर्तमान में कोई डेमो एडमिन रिकॉर्ड लोड नहीं है।',
    emptyMatrixTitle: 'कोई मेल खाने वाली जिम्मेदारी नहीं मिली',
    emptyMatrixDescription:
      'आपकी वर्तमान खोज या फ़िल्टर मानदंड से कोई जिला + योजना संयोजन मेल नहीं खाता।',
    quickManageHeading: 'त्वरित एडमिन असाइनमेंट संपादक (डेमो)',
    quickManageDescription:
      'जिला + योजना दायरे की जांच या अपडेट करने के लिए नीचे किसी एडमिन का चयन करें, या उनका पूर्ण विवरण पृष्ठ खोलें।',
    selectAdminToManageLabel: 'प्रबंधन के लिए एडमिन चुनें',
    selectAdminPlaceholder: 'एडमिन चुनें...',
    sectionHeading: 'जिला और योजना असाइनमेंट प्रबंधन (डेमो)',
    sectionDescription:
      'अस्थायी इन-मेमोरी स्टेट में स्वीकृत जिले और स्वामी-अनुमोदित योजनाएँ जोड़ें या हटाएँ।',
    scopeRuleNote:
      'दायरा नियम: किसी जिले को असाइन करने से सभी योजनाओं तक स्वतः पहुँच नहीं मिलती, और किसी योजना को असाइन करने से सभी जिलों तक पहुँच नहीं मिलती।',
    inactiveBannerTitle: 'असाइनमेंट नियंत्रण अक्षम — एडमिन निष्क्रिय है (डेमो)',
    inactiveBannerBody:
      'केवल सक्रिय एडमिन ही नए असाइनमेंट परिवर्तनों के पात्र हैं। यह निष्क्रिय एडमिन अवलोकन में दिखाई देता रहेगा, लेकिन पुनः सक्रिय होने तक इसके असाइनमेंट नियंत्रण बंद रहेंगे।',
    currentDistrictsHeading: 'नियुक्त जिले',
    currentSchemesHeading: 'नियुक्त योजनाएँ',
    noDistrictsAssigned: 'वर्तमान में कोई जिला नियुक्त नहीं है।',
    noSchemesAssigned: 'वर्तमान में कोई योजना नियुक्त नहीं है।',
    addDistrictHeading: 'स्वीकृत जिला जोड़ें',
    selectStateLabel: 'राज्य',
    selectStatePlaceholder: 'राज्य चुनें',
    selectDistrictLabel: 'जिला',
    selectDistrictPlaceholder: 'जिला चुनें',
    addDistrictButton: 'जिला जोड़ें (डेमो)',
    removeDistrictButton: 'हटाएँ',
    addSchemeHeading: 'स्वीकृत योजना जोड़ें',
    selectSchemeLabel: 'स्वीकृत योजना',
    selectSchemePlaceholder: 'स्वीकृत योजना चुनें',
    addSchemeButton: 'योजना जोड़ें (डेमो)',
    removeSchemeButton: 'हटाएँ',
    resultingSummaryHeading: 'परिणामी जिला + योजना दायरा सारांश',
    resultingSummaryDescription:
      'उपरोक्त असाइनमेंट से प्राप्त प्रभावी जिला + योजना संयोजन।',
    resultingSummaryEmpty:
      'कोई सक्रिय जिला + योजना संयोजन नहीं। संचालन दायरा स्थापित करने के लिए कम से कम एक जिला और एक योजना नियुक्त करें।',
    removeModalTitle: 'असाइनमेंट हटाने की पुष्टि करें (डेमो)',
    removeDistrictModalBody: (districtLabel, adminName) =>
      `क्या आप "${adminName}" से जिला "${districtLabel}" हटाना चाहते हैं? यह अस्थायी फ्रंटएंड डेमो अपडेट तुरंत जिला + योजना दायरे की पुनः गणना करेगा।`,
    removeSchemeModalBody: (schemeLabel, adminName) =>
      `क्या आप "${adminName}" से योजना "${schemeLabel}" हटाना चाहते हैं? यह अस्थायी फ्रंटएंड डेमो अपडेट तुरंत जिला + योजना दायरे की पुनः गणना करेगा।`,
    removeModalConfirm: 'हटाने की पुष्टि करें (डेमो)',
    removeModalCancel: 'रद्द करें',
    conflictModalTitle: 'ओवरलैपिंग जिला + योजना जिम्मेदारी का पता चला',
    conflictModalDescription:
      'आगे बढ़ने से एक या अधिक मौजूदा एडमिन के साथ साझा जिम्मेदारी बनेगी। मौजूदा एडमिन के असाइनमेंट ओवरराइट नहीं होंगे।',
    conflictModalNotice:
      'नीचे दिए गए ओवरलैपिंग जिला + योजना संयोजन की समीक्षा करें और रद्द करने या स्पष्ट रूप से साझा डेमो कवरेज की अनुमति देने का निर्णय लें।',
    conflictModalConfirm: 'साझा ओवरलैप की पुष्टि करें (डेमो)',
    conflictModalCancel: 'परिवर्तन रद्द करें',
    districtAddedFeedback: (districtLabel) =>
      `जिला "${districtLabel}" अस्थायी इन-मेमोरी असाइनमेंट में जोड़ा गया।`,
    districtRemovedFeedback: (districtLabel) =>
      `जिला "${districtLabel}" अस्थायी इन-मेमोरी असाइनमेंट से हटाया गया।`,
    schemeAddedFeedback: (schemeLabel) =>
      `योजना "${schemeLabel}" अस्थायी इन-मेमोरी असाइनमेंट में जोड़ी गई।`,
    schemeRemovedFeedback: (schemeLabel) =>
      `योजना "${schemeLabel}" अस्थायी इन-मेमोरी असाइनमेंट से हटाई गई।`,
    overlapConfirmedSuffix: ' (स्पष्ट साझा ओवरलैप की पुष्टि हुई; मौजूदा एडमिन अपरिवर्तित हैं।)',
    validationErrors: {
      admin_not_found: 'एडमिन रिकॉर्ड नहीं मिला। असाइनमेंट परिवर्तन अवरुद्ध किया गया।',
      admin_inactive: 'निष्क्रिय एडमिन के लिए असाइनमेंट जोड़े या संशोधित नहीं किए जा सकते।',
      invalid_state: 'कृपया स्वीकृत संदर्भ सूची से एक मान्य राज्य चुनें।',
      invalid_district: 'कृपया स्वीकृत संदर्भ सूची से एक मान्य जिला चुनें।',
      invalid_state_district_pair: 'चयनित जिला चयनित राज्य से संबंधित नहीं है।',
      invalid_scheme: 'कृपया एक मान्य स्वामी-अनुमोदित योजना चुनें।',
      duplicate_district: 'यह जिला इस एडमिन को पहले से ही नियुक्त है।',
      duplicate_scheme: 'यह योजना इस एडमिन को पहले से ही नियुक्त है।',
      district_not_assigned: 'ऐसे जिले को नहीं हटाया जा सकता जो वर्तमान में नियुक्त नहीं है।',
      scheme_not_assigned: 'ऐसी योजना को नहीं हटाया जा सकता जो वर्तमान में नियुक्त नहीं है।',
    },
    countAdmins: (count) => `${count} एडमिन`,
    viewPlatformOverviewLink: 'प्लेटफ़ॉर्म असाइनमेंट अवलोकन देखें',
  },
};
