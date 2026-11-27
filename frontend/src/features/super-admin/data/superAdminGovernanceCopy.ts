import type { SupportedLanguage } from '@/context';
import type {
  DemoAuditActorRole,
  DemoAuditEventCategory,
  DemoAuditEventStatus,
  PlatformSettingsFieldError,
  SafeProfileValidationError,
} from './superAdminGovernanceModel';

export interface SuperAdminGovernanceLocaleCopy {
  readonly audit: {
    readonly pageTitle: string;
    readonly eyebrow: string;
    readonly heading: string;
    readonly subtitle: string;
    readonly demoNoticeTitle: string;
    readonly demoNoticeBody: string;
    readonly searchLabel: string;
    readonly searchPlaceholder: string;
    readonly clearSearchLabel: string;
    readonly roleFilterLabel: string;
    readonly allRolesOption: string;
    readonly categoryFilterLabel: string;
    readonly allCategoriesOption: string;
    readonly statusFilterLabel: string;
    readonly allStatusesOption: string;
    readonly dateFromLabel: string;
    readonly dateToLabel: string;
    readonly sortOrderLabel: string;
    readonly sortNewest: string;
    readonly sortOldest: string;
    readonly clearFiltersButton: string;
    readonly invalidDateOrderError: string;
    readonly invalidDateFormatError: string;
    readonly resultsSummary: (start: number, end: number, filtered: number, total: number) => string;
    readonly zeroResultsSummary: (total: number) => string;
    readonly emptyTitle: string;
    readonly emptyDescription: string;
    readonly columns: {
      readonly eventId: string;
      readonly eventType: string;
      readonly actor: string;
      readonly affectedEntity: string;
      readonly timestamp: string;
      readonly status: string;
      readonly action: string;
    };
    readonly roleLabels: Record<DemoAuditActorRole, string>;
    readonly categoryLabels: Record<DemoAuditEventCategory, string>;
    readonly statusLabels: Record<DemoAuditEventStatus, string>;
    readonly originLabels: {
      readonly seeded_demo: string;
      readonly session_demo: string;
    };
    readonly inspectButton: string;
    readonly detailModalTitle: string;
    readonly detailCloseButton: string;
    readonly detailFields: {
      readonly eventId: string;
      readonly origin: string;
      readonly category: string;
      readonly actor: string;
      readonly affectedEntity: string;
      readonly timestamp: string;
      readonly description: string;
      readonly notes: string;
    };
  };
  readonly settings: {
    readonly pageTitle: string;
    readonly eyebrow: string;
    readonly heading: string;
    readonly subtitle: string;
    readonly demoNoticeTitle: string;
    readonly demoNoticeBody: string;
    readonly brandingSectionTitle: string;
    readonly brandingSectionDescription: string;
    readonly displayNameLabel: string;
    readonly taglineLabel: string;
    readonly languageSectionTitle: string;
    readonly languageSectionDescription: string;
    readonly defaultLanguageLabel: string;
    readonly supportedLanguagesLabel: string;
    readonly supportedLanguagesValue: string;
    readonly policySectionTitle: string;
    readonly policySectionDescription: string;
    readonly sessionTimeoutLabel: string;
    readonly sessionTimeoutHint: string;
    readonly contactSectionTitle: string;
    readonly contactSectionDescription: string;
    readonly supportEmailLabel: string;
    readonly supportPhoneLabel: string;
    readonly environmentSectionTitle: string;
    readonly environmentLabel: string;
    readonly environmentDisclosure: string;
    readonly saveButton: string;
    readonly resetButton: string;
    readonly saveModalTitle: string;
    readonly saveModalBody: string;
    readonly saveModalConfirm: string;
    readonly resetModalTitle: string;
    readonly resetModalBody: string;
    readonly resetModalConfirm: string;
    readonly cancelButton: string;
    readonly savedFeedback: string;
    readonly resetFeedback: string;
    readonly validationErrors: Record<PlatformSettingsFieldError, string>;
  };
  readonly profile: {
    readonly pageTitle: string;
    readonly eyebrow: string;
    readonly heading: string;
    readonly subtitle: string;
    readonly demoNoticeTitle: string;
    readonly demoNoticeBody: string;
    readonly identityHeading: string;
    readonly identityDescription: string;
    readonly editHeading: string;
    readonly editDescription: string;
    readonly fields: {
      readonly superAdminCode: string;
      readonly role: string;
      readonly status: string;
      readonly governanceScope: string;
      readonly demoEmail: string;
      readonly lastLogin: string;
      readonly displayName: string;
      readonly contactDisplay: string;
    };
    readonly roleValue: string;
    readonly activeStatusBadge: string;
    readonly saveButton: string;
    readonly cancelButton: string;
    readonly resetButton: string;
    readonly savedFeedback: string;
    readonly resetFeedback: string;
    readonly noSecurityChangesNote: string;
    readonly validationErrors: Record<SafeProfileValidationError, string>;
  };
}

export const SUPER_ADMIN_GOVERNANCE_COPY: Record<
  SupportedLanguage,
  SuperAdminGovernanceLocaleCopy
> = {
  en: {
    audit: {
      pageTitle: 'Audit Logs',
      eyebrow: 'Super Admin Portal · Governance Activity (Demo)',
      heading: 'Audit Logs (Frontend Demo)',
      subtitle:
        'Searchable and filterable demonstration audit trail combining seeded demo history with in-memory actions performed during this Super Admin session.',
      demoNoticeTitle: 'Frontend Demonstration Audit Data Only — Not Production Compliance Logs',
      demoNoticeBody:
        'Events listed below are fictional frontend demonstration records. They are NOT legally compliant, tamper-proof, immutable, or real backend audit logs. Session events reset automatically on logout or session expiry, and no passwords, OTPs, or tokens are ever logged.',
      searchLabel: 'Search Event ID, Actor, Entity, or Description',
      searchPlaceholder: 'e.g. AUD-DEMO, ADM-DL-01, CN-APP-2026',
      clearSearchLabel: 'Clear search',
      roleFilterLabel: 'Actor Role',
      allRolesOption: 'All Roles',
      categoryFilterLabel: 'Event Category',
      allCategoriesOption: 'All Categories',
      statusFilterLabel: 'Event Status',
      allStatusesOption: 'All Statuses',
      dateFromLabel: 'From Date',
      dateToLabel: 'To Date',
      sortOrderLabel: 'Timestamp Order',
      sortNewest: 'Newest First',
      sortOldest: 'Oldest First',
      clearFiltersButton: 'Clear All Filters',
      invalidDateOrderError: 'Start date cannot be later than end date. Please adjust the range.',
      invalidDateFormatError: 'Please enter a valid date in YYYY-MM-DD format.',
      resultsSummary: (start, end, filtered, total) =>
        `Showing ${start}–${end} of ${filtered} matching demo audit event(s) (${total} total).`,
      zeroResultsSummary: (total) => `Showing 0 of ${total} demo audit events.`,
      emptyTitle: 'No Matching Audit Events Found',
      emptyDescription: 'Adjust your search keywords, category, role, or date range filters.',
      columns: {
        eventId: 'Event ID',
        eventType: 'Action / Event',
        actor: 'Actor & Role',
        affectedEntity: 'Affected Entity',
        timestamp: 'Timestamp (IST)',
        status: 'Status',
        action: 'Details',
      },
      roleLabels: {
        super_admin: 'Super Admin',
        admin: 'Admin',
        system_demo: 'Demo System',
      },
      categoryLabels: {
        admin_status: 'Admin Status',
        assignment: 'Assignments',
        application_workflow: 'Application Workflow',
        document_review: 'Document Review',
        settings: 'Platform Settings',
        profile: 'Profile',
      },
      statusLabels: {
        completed: 'Completed',
        conflict_confirmed: 'Overlap Confirmed',
        correction_requested: 'Action Requested',
        info: 'Informational',
      },
      originLabels: {
        seeded_demo: 'Seeded Demo History',
        session_demo: 'Current Session (In-Memory)',
      },
      inspectButton: 'View Details',
      detailModalTitle: 'Demo Audit Event Details',
      detailCloseButton: 'Close',
      detailFields: {
        eventId: 'Event ID',
        origin: 'Record Source',
        category: 'Category',
        actor: 'Actor & Role',
        affectedEntity: 'Affected Entity',
        timestamp: 'Timestamp (IST)',
        description: 'Summary',
        notes: 'Governance Context (Demo)',
      },
    },
    settings: {
      pageTitle: 'Platform Settings',
      eyebrow: 'Super Admin Portal · Configuration Preview (Demo)',
      heading: 'Platform Settings (Frontend Demo)',
      subtitle:
        'Manage safe, non-sensitive frontend demonstration branding, language defaults, and support display metadata.',
      demoNoticeTitle: 'Simulated Frontend-Only Settings — No Production Infrastructure Effect',
      demoNoticeBody:
        'Changes saved here are held strictly in React memory for this Super Admin session and reset automatically on logout or session expiry. Nothing is written to localStorage/sessionStorage, and no real security policies, API keys, email/SMS gateways, or payment settings are modified.',
      brandingSectionTitle: 'Platform Branding & Display',
      brandingSectionDescription: 'Safe display labels used across frontend demonstration headers.',
      displayNameLabel: 'Platform Display Name',
      taglineLabel: 'Platform Tagline (Demo)',
      languageSectionTitle: 'Language Preferences',
      languageSectionDescription:
        'Informational default language preference and supported interface locales.',
      defaultLanguageLabel: 'Default Language Preference',
      supportedLanguagesLabel: 'Supported Interface Languages',
      supportedLanguagesValue: 'English (EN) & हिन्दी (HI)',
      policySectionTitle: 'Session Policy Information (Informational)',
      policySectionDescription:
        'Frontend demonstration display value only — does not enforce server-side session timeouts.',
      sessionTimeoutLabel: 'Demo Session Timeout Display (Minutes, 5–120)',
      sessionTimeoutHint: 'Informational display only (5 to 120 minutes).',
      contactSectionTitle: 'Platform Support Contact Display (Demo)',
      contactSectionDescription:
        'Fictional placeholder contact information displayed for demonstration purposes.',
      supportEmailLabel: 'Support Contact Email (Demo)',
      supportPhoneLabel: 'Support Contact Phone (Demo)',
      environmentSectionTitle: 'Demo Environment & Data Disclosure',
      environmentLabel: 'Active Environment Mode',
      environmentDisclosure:
        'CareNest is running in frontend-only demonstration mode. Zero real citizen PII, credentials, or production settings are persisted.',
      saveButton: 'Save Demo Settings',
      resetButton: 'Reset to Defaults',
      saveModalTitle: 'Confirm Demo Settings Update',
      saveModalBody:
        'Save these temporary frontend demonstration settings in React memory for the current Super Admin session?',
      saveModalConfirm: 'Confirm Save (Demo)',
      resetModalTitle: 'Reset Platform Settings to Defaults',
      resetModalBody:
        'Restore all temporary platform settings back to their immutable frontend demonstration defaults?',
      resetModalConfirm: 'Confirm Reset (Demo)',
      cancelButton: 'Cancel',
      savedFeedback:
        'Temporary platform settings saved in React memory and logged to Demo Audit Logs.',
      resetFeedback: 'Platform settings restored to immutable frontend demonstration defaults.',
      validationErrors: {
        display_name_invalid: 'Platform display name must be between 2 and 80 characters.',
        tagline_invalid: 'Platform tagline must be between 4 and 160 characters.',
        default_language_invalid: 'Default language must be English or Hindi.',
        session_timeout_invalid: 'Session timeout display must be a whole number between 5 and 120.',
        support_email_invalid: 'Please enter a valid demo contact email format.',
        support_phone_invalid: 'Support phone display must be between 6 and 40 characters.',
        sensitive_data_forbidden:
          'Sensitive credential terms (passwords, OTPs, tokens, or API keys) are not permitted.',
      },
    },
    profile: {
      pageTitle: 'Super Admin Profile',
      eyebrow: 'Super Admin Portal · Governance Identity (Demo)',
      heading: 'Super Admin Profile (Demo)',
      subtitle:
        'Inspect your fictional Super Admin identity metadata and update safe in-memory display fields.',
      demoNoticeTitle: 'Fictional Governance Profile — In-Memory Session Edits Only',
      demoNoticeBody:
        'Only safe display fields (Display Name and Contact Display) can be edited temporarily in React memory. Role permissions, passwords, OTPs, and real accounts cannot be modified here, and all edits reset on logout or session expiry.',
      identityHeading: 'Governance Account Summary (Read-Only)',
      identityDescription: 'Non-sensitive role and session identity metadata.',
      editHeading: 'Edit Safe Display Information (Demo)',
      editDescription: 'Changes apply only to the current in-memory Super Admin session.',
      fields: {
        superAdminCode: 'Super Admin ID',
        role: 'Portal Role',
        status: 'Account Status',
        governanceScope: 'Governance Scope',
        demoEmail: 'Demo Governance Email',
        lastLogin: 'Last Demo Login (IST)',
        displayName: 'Display Name (Demo)',
        contactDisplay: 'Contact Display (Demo)',
      },
      roleValue: 'Super Admin (Platform Governance)',
      activeStatusBadge: 'Active (Demo)',
      saveButton: 'Save Profile Changes',
      cancelButton: 'Cancel Edits',
      resetButton: 'Reset to Default',
      savedFeedback: 'Super Admin demo display profile updated in memory.',
      resetFeedback: 'Super Admin demo profile restored to baseline defaults.',
      noSecurityChangesNote:
        'Security notice: Password changes, OTP settings, and role/permission escalations are intentionally excluded in frontend demo mode.',
      validationErrors: {
        display_name_invalid: 'Display name must be between 2 and 80 characters.',
        contact_display_invalid: 'Contact display must be empty or between 6 and 50 characters.',
        sensitive_data_forbidden:
          'Sensitive credential terms (passwords, OTPs, tokens, or API keys) are not permitted.',
      },
    },
  },
  hi: {
    audit: {
      pageTitle: 'ऑडिट लॉग्स',
      eyebrow: 'सुपर एडमिन पोर्टल · गवर्नेंस गतिविधि (डेमो)',
      heading: 'ऑडिट लॉग्स (फ्रंटएंड डेमो)',
      subtitle:
        'सीडेड डेमो इतिहास और वर्तमान सुपर एडमिन सत्र की इन-मेमोरी कार्रवाइयों को दर्शाने वाला खोजने योग्य ऑडिट लॉग।',
      demoNoticeTitle: 'केवल फ्रंटएंड डेमो ऑडिट डेटा — वास्तविक प्रोडक्शन ऑडिट लॉग नहीं',
      demoNoticeBody:
        'नीचे सूचीबद्ध घटनाएँ काल्पनिक फ्रंटएंड डेमो रिकॉर्ड हैं। ये कानूनी रूप से बाध्यकारी या स्थायी बैकएंड लॉग नहीं हैं। लॉग आउट या सत्र समाप्ति पर सत्र घटनाएँ स्वतः रीसेट हो जाती हैं।',
      searchLabel: 'इवेंट आईडी, अभिनेता, इकाई या विवरण खोजें',
      searchPlaceholder: 'जैसे AUD-DEMO, ADM-DL-01, CN-APP-2026',
      clearSearchLabel: 'खोज साफ़ करें',
      roleFilterLabel: 'अभिनेता भूमिका',
      allRolesOption: 'सभी भूमिकाएँ',
      categoryFilterLabel: 'इवेंट श्रेणी',
      allCategoriesOption: 'सभी श्रेणियाँ',
      statusFilterLabel: 'इवेंट स्थिति',
      allStatusesOption: 'सभी स्थितियाँ',
      dateFromLabel: 'प्रारंभ तिथि',
      dateToLabel: 'अंतिम तिथि',
      sortOrderLabel: 'समय क्रम',
      sortNewest: 'नवीनतम पहले',
      sortOldest: 'सबसे पुराना पहले',
      clearFiltersButton: 'सभी फ़िल्टर साफ़ करें',
      invalidDateOrderError: 'प्रारंभ तिथि अंतिम तिथि के बाद नहीं हो सकती। कृपया तिथि सीमा सुधारें।',
      invalidDateFormatError: 'कृपया YYYY-MM-DD प्रारूप में मान्य तिथि दर्ज करें।',
      resultsSummary: (start, end, filtered, total) =>
        `${filtered} मेल खाने वाले डेमो ऑडिट इवेंट में से ${start}–${end} दिखाए जा रहे हैं (कुल ${total})।`,
      zeroResultsSummary: (total) => `कुल ${total} डेमो ऑडिट इवेंट में से 0 दिखाए जा रहे हैं।`,
      emptyTitle: 'कोई मेल खाने वाला ऑडिट इवेंट नहीं मिला',
      emptyDescription: 'अपने खोज शब्द, श्रेणी, भूमिका या तिथि सीमा फ़िल्टर बदलकर देखें।',
      columns: {
        eventId: 'इवेंट आईडी',
        eventType: 'कार्रवाई / इवेंट',
        actor: 'अभिनेता और भूमिका',
        affectedEntity: 'प्रभावित इकाई',
        timestamp: 'समय (IST)',
        status: 'स्थिति',
        action: 'विवरण',
      },
      roleLabels: {
        super_admin: 'सुपर एडमिन',
        admin: 'एडमिन',
        system_demo: 'डेमो सिस्टम',
      },
      categoryLabels: {
        admin_status: 'एडमिन स्थिति',
        assignment: 'असाइनमेंट',
        application_workflow: 'आवेदन वर्कफ़्लो',
        document_review: 'दस्तावेज़ समीक्षा',
        settings: 'प्लेटफ़ॉर्म सेटिंग्स',
        profile: 'प्रोफ़ाइल',
      },
      statusLabels: {
        completed: 'पूर्ण',
        conflict_confirmed: 'ओवरलैप पुष्ट',
        correction_requested: 'कार्रवाई अनुरोधित',
        info: 'सूचनात्मक',
      },
      originLabels: {
        seeded_demo: 'सीडेड डेमो इतिहास',
        session_demo: 'वर्तमान सत्र (इन-मेमोरी)',
      },
      inspectButton: 'विवरण देखें',
      detailModalTitle: 'डेमो ऑडिट इवेंट विवरण',
      detailCloseButton: 'बंद करें',
      detailFields: {
        eventId: 'इवेंट आईडी',
        origin: 'रिकॉर्ड स्रोत',
        category: 'श्रेणी',
        actor: 'अभिनेता और भूमिका',
        affectedEntity: 'प्रभावित इकाई',
        timestamp: 'समय (IST)',
        description: 'सारांश',
        notes: 'गवर्नेंस संदर्भ (डेमो)',
      },
    },
    settings: {
      pageTitle: 'प्लेटफ़ॉर्म सेटिंग्स',
      eyebrow: 'सुपर एडमिन पोर्टल · कॉन्फ़िगरेशन प्रीव्यू (डेमो)',
      heading: 'प्लेटफ़ॉर्म सेटिंग्स (फ्रंटएंड डेमो)',
      subtitle:
        'सुरक्षित, गैर-संवेदनशील फ्रंटएंड डेमो ब्रांडिंग, भाषा प्राथमिकता और सहायता संपर्क विवरण प्रबंधित करें।',
      demoNoticeTitle: 'नकली फ्रंटएंड-केवल सेटिंग्स — वास्तविक बुनियादी ढाँचे पर कोई प्रभाव नहीं',
      demoNoticeBody:
        'यहाँ सहेजे गए परिवर्तन केवल इस सुपर एडमिन सत्र के लिए React मेमोरी में रहते हैं और लॉग आउट या सत्र समाप्ति पर स्वतः रीसेट हो जाते हैं। ब्राउज़र स्टोरेज में कुछ भी नहीं लिखा जाता।',
      brandingSectionTitle: 'प्लेटफ़ॉर्म ब्रांडिंग और प्रदर्शन',
      brandingSectionDescription: 'फ्रंटएंड डेमो शीर्षकों में प्रयुक्त सुरक्षित प्रदर्शन लेबल।',
      displayNameLabel: 'प्लेटफ़ॉर्म प्रदर्शन नाम',
      taglineLabel: 'प्लेटफ़ॉर्म टैगलाइन (डेमो)',
      languageSectionTitle: 'भाषा प्राथमिकताएँ',
      languageSectionDescription: 'सूचनात्मक डिफ़ॉल्ट भाषा प्राथमिकता और समर्थित इंटरफ़ेस भाषाएँ।',
      defaultLanguageLabel: 'डिफ़ॉल्ट भाषा प्राथमिकता',
      supportedLanguagesLabel: 'समर्थित इंटरफ़ेस भाषाएँ',
      supportedLanguagesValue: 'English (EN) और हिन्दी (HI)',
      policySectionTitle: 'सत्र नीति जानकारी (सूचनात्मक)',
      policySectionDescription:
        'केवल फ्रंटएंड डेमो प्रदर्शन मान — वास्तविक सर्वर सत्र समय-सीमा लागू नहीं करता।',
      sessionTimeoutLabel: 'डेमो सत्र समय-सीमा प्रदर्शन (मिनट, 5–120)',
      sessionTimeoutHint: 'केवल सूचनात्मक प्रदर्शन (5 से 120 मिनट)।',
      contactSectionTitle: 'प्लेटफ़ॉर्म सहायता संपर्क प्रदर्शन (डेमो)',
      contactSectionDescription: 'प्रदर्शन उद्देश्यों के लिए काल्पनिक संपर्क जानकारी।',
      supportEmailLabel: 'सहायता संपर्क ईमेल (डेमो)',
      supportPhoneLabel: 'सहायता संपर्क फ़ोन (डेमो)',
      environmentSectionTitle: 'डेमो वातावरण और डेटा प्रकटीकरण',
      environmentLabel: 'सक्रिय वातावरण मोड',
      environmentDisclosure:
        'CareNest केवल फ्रंटएंड डेमो मोड में चल रहा है। कोई वास्तविक नागरिक डेटा या क्रेडेंशियल सहेजा नहीं जाता।',
      saveButton: 'डेमो सेटिंग्स सहेजें',
      resetButton: 'डिफ़ॉल्ट पर रीसेट करें',
      saveModalTitle: 'डेमो सेटिंग्स अपडेट की पुष्टि करें',
      saveModalBody:
        'क्या आप वर्तमान सुपर एडमिन सत्र के लिए ये अस्थायी फ्रंटएंड डेमो सेटिंग्स React मेमोरी में सहेजना चाहते हैं?',
      saveModalConfirm: 'सहेजने की पुष्टि करें (डेमो)',
      resetModalTitle: 'प्लेटफ़ॉर्म सेटिंग्स डिफ़ॉल्ट पर रीसेट करें',
      resetModalBody:
        'क्या आप सभी अस्थायी प्लेटफ़ॉर्म सेटिंग्स को उनके अपरिवर्तनीय डिफ़ॉल्ट पर पुनर्स्थापित करना चाहते हैं?',
      resetModalConfirm: 'रीसेट की पुष्टि करें (डेमो)',
      cancelButton: 'रद्द करें',
      savedFeedback: 'अस्थायी प्लेटफ़ॉर्म सेटिंग्स React मेमोरी में सहेजी गईं और डेमो ऑडिट लॉग में दर्ज हुईं।',
      resetFeedback: 'प्लेटफ़ॉर्म सेटिंग्स अपरिवर्तनीय फ्रंटएंड डेमो डिफ़ॉल्ट पर पुनर्स्थापित की गईं।',
      validationErrors: {
        display_name_invalid: 'प्लेटफ़ॉर्म नाम 2 से 80 अक्षरों के बीच होना चाहिए।',
        tagline_invalid: 'टैगलाइन 4 से 160 अक्षरों के बीच होनी चाहिए।',
        default_language_invalid: 'डिफ़ॉल्ट भाषा अंग्रेज़ी या हिंदी होनी चाहिए।',
        session_timeout_invalid: 'सत्र समय-सीमा 5 से 120 के बीच पूर्ण संख्या होनी चाहिए।',
        support_email_invalid: 'कृपया मान्य डेमो ईमेल प्रारूप दर्ज करें।',
        support_phone_invalid: 'सहायता फ़ोन प्रदर्शन 6 से 40 अक्षरों के बीच होना चाहिए।',
        sensitive_data_forbidden:
          'संवेदनशील क्रेडेंशियल शब्द (पासवर्ड, OTP, टोकन या API कुंजी) की अनुमति नहीं है।',
      },
    },
    profile: {
      pageTitle: 'सुपर एडमिन प्रोफ़ाइल',
      eyebrow: 'सुपर एडमिन पोर्टल · गवर्नेंस पहचान (डेमो)',
      heading: 'सुपर एडमिन प्रोफ़ाइल (डेमो)',
      subtitle:
        'अपनी काल्पनिक सुपर एडमिन पहचान देखें और सुरक्षित इन-मेमोरी प्रदर्शन फ़ील्ड अपडेट करें।',
      demoNoticeTitle: 'काल्पनिक गवर्नेंस प्रोफ़ाइल — केवल इन-मेमोरी सत्र संपादन',
      demoNoticeBody:
        'केवल सुरक्षित प्रदर्शन फ़ील्ड (प्रदर्शन नाम और संपर्क प्रदर्शन) अस्थायी रूप से React मेमोरी में संपादित किए जा सकते हैं। लॉग आउट या सत्र समाप्ति पर सभी संपादन स्वतः रीसेट हो जाते हैं।',
      identityHeading: 'गवर्नेंस खाता सारांश (केवल-पढ़ने योग्य)',
      identityDescription: 'गैर-संवेदनशील भूमिका और सत्र पहचान मेटाडेटा।',
      editHeading: 'सुरक्षित प्रदर्शन जानकारी संपादित करें (डेमो)',
      editDescription: 'परिवर्तन केवल वर्तमान इन-मेमोरी सुपर एडमिन सत्र पर लागू होते हैं।',
      fields: {
        superAdminCode: 'सुपर एडमिन आईडी',
        role: 'पोर्टल भूमिका',
        status: 'खाता स्थिति',
        governanceScope: 'गवर्नेंस दायरा',
        demoEmail: 'डेमो गवर्नेंस ईमेल',
        lastLogin: 'अंतिम डेमो लॉगिन (IST)',
        displayName: 'प्रदर्शन नाम (डेमो)',
        contactDisplay: 'संपर्क प्रदर्शन (डेमो)',
      },
      roleValue: 'सुपर एडमिन (प्लेटफ़ॉर्म गवर्नेंस)',
      activeStatusBadge: 'सक्रिय (डेमो)',
      saveButton: 'प्रोफ़ाइल परिवर्तन सहेजें',
      cancelButton: 'संपादन रद्द करें',
      resetButton: 'डिफ़ॉल्ट पर रीसेट करें',
      savedFeedback: 'सुपर एडमिन डेमो प्रदर्शन प्रोफ़ाइल मेमोरी में अपडेट की गई।',
      resetFeedback: 'सुपर एडमिन डेमो प्रोफ़ाइल बेसलाइन डिफ़ॉल्ट पर पुनर्स्थापित की गई।',
      noSecurityChangesNote:
        'सुरक्षा सूचना: फ्रंटएंड डेमो मोड में पासवर्ड परिवर्तन, OTP सेटिंग्स और भूमिका परिवर्तन जानबूझकर बाहर रखे गए हैं।',
      validationErrors: {
        display_name_invalid: 'प्रदर्शन नाम 2 से 80 अक्षरों के बीच होना चाहिए।',
        contact_display_invalid: 'संपर्क प्रदर्शन खाली या 6 से 50 अक्षरों के बीच होना चाहिए।',
        sensitive_data_forbidden:
          'संवेदनशील क्रेडेंशियल शब्द (पासवर्ड, OTP, टोकन या API कुंजी) की अनुमति नहीं है।',
      },
    },
  },
};
