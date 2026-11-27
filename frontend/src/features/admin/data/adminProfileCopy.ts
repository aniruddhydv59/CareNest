import type { SupportedLanguage } from '@/context';
import type { AdminProfileValidationError } from './adminProfileUtils';

export interface AdminProfileLocaleCopy {
  readonly pageTitle: string;
  readonly eyebrow: string;
  readonly heading: string;
  readonly subtitle: string;
  readonly demoNoticeTitle: string;
  readonly demoNoticeBody: string;
  readonly identityHeading: string;
  readonly identityDescription: string;
  readonly scopeHeading: string;
  readonly scopeDescription: string;
  readonly scopeReadOnlyNote: string;
  readonly editHeading: string;
  readonly editDescription: string;
  readonly fields: {
    readonly adminCode: string;
    readonly role: string;
    readonly status: string;
    readonly demoEmail: string;
    readonly lastLogin: string;
    readonly assignedLocation: string;
    readonly assignedSchemes: string;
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
  readonly validationErrors: Record<AdminProfileValidationError, string>;
}

export const ADMIN_PROFILE_COPY: Record<SupportedLanguage, AdminProfileLocaleCopy> = {
  en: {
    pageTitle: 'Admin Profile',
    eyebrow: 'Admin Portal · Scoped Staff Identity (Demo)',
    heading: 'Admin Profile (Demo)',
    subtitle:
      'Review your read-only District + Scheme assignment scope and manage safe in-memory display fields.',
    demoNoticeTitle: 'Scoped Fictional Admin Profile — In-Memory Edits Only',
    demoNoticeBody:
      'This page shows only your own fictional Admin identity and assigned District + Scheme scope. Other Admins cannot be viewed here, and safe display edits reset automatically on logout or session expiry.',
    identityHeading: 'Admin Account Summary (Read-Only)',
    identityDescription: 'Non-sensitive operational staff identity metadata.',
    scopeHeading: 'Assigned District + Scheme Scope (Read-Only)',
    scopeDescription:
      'Your operational queue is restricted strictly to the District and Schemes listed below.',
    scopeReadOnlyNote:
      'Admins cannot modify their own District or Scheme scope. Assignment changes require Super Admin governance.',
    editHeading: 'Edit Safe Display Information (Demo)',
    editDescription:
      'Update only non-sensitive display name and contact display fields in React memory.',
    fields: {
      adminCode: 'Admin ID',
      role: 'Portal Role',
      status: 'Account Status',
      demoEmail: 'Demo Staff Email',
      lastLogin: 'Last Demo Login (IST)',
      assignedLocation: 'Assigned District & State',
      assignedSchemes: 'Assigned Approved Schemes',
      displayName: 'Display Name (Demo)',
      contactDisplay: 'Contact Display (Demo)',
    },
    roleValue: 'Admin (District + Scheme Operations)',
    activeStatusBadge: 'Active (Demo)',
    saveButton: 'Save Profile Changes',
    cancelButton: 'Cancel Edits',
    resetButton: 'Reset to Default',
    savedFeedback: 'Admin demo display profile updated in memory for this session.',
    resetFeedback: 'Admin demo profile restored to baseline defaults.',
    noSecurityChangesNote:
      'Security notice: Password changes, OTP settings, and permission changes are intentionally excluded in frontend demo mode.',
    validationErrors: {
      display_name_invalid: 'Display name must be between 2 and 80 characters.',
      contact_display_invalid: 'Contact display must be empty or between 6 and 50 characters.',
      sensitive_data_forbidden:
        'Sensitive credential terms (passwords, OTPs, tokens, or API keys) are not permitted.',
    },
  },
  hi: {
    pageTitle: 'एडमिन प्रोफ़ाइल',
    eyebrow: 'एडमिन पोर्टल · सीमित स्टाफ़ पहचान (डेमो)',
    heading: 'एडमिन प्रोफ़ाइल (डेमो)',
    subtitle:
      'अपना केवल-पढ़ने योग्य जिला + योजना असाइनमेंट दायरा देखें और सुरक्षित इन-मेमोरी प्रदर्शन फ़ील्ड प्रबंधित करें।',
    demoNoticeTitle: 'सीमित काल्पनिक एडमिन प्रोफ़ाइल — केवल इन-मेमोरी संपादन',
    demoNoticeBody:
      'यह पृष्ठ केवल आपकी अपनी काल्पनिक एडमिन पहचान और नियुक्त जिला + योजना दायरा दिखाता है। अन्य एडमिन का डेटा यहाँ नहीं दिखाया जाता और सभी संपादन लॉग आउट या सत्र समाप्ति पर रीसेट हो जाते हैं।',
    identityHeading: 'एडमिन खाता सारांश (केवल-पढ़ने योग्य)',
    identityDescription: 'गैर-संवेदनशील स्टाफ़ पहचान मेटाडेटा।',
    scopeHeading: 'नियुक्त जिला + योजना दायरा (केवल-पढ़ने योग्य)',
    scopeDescription: 'आपकी संचालन कतार केवल नीचे दिए गए जिले और योजनाओं तक सीमित है।',
    scopeReadOnlyNote:
      'एडमिन अपना जिला या योजना दायरा स्वयं नहीं बदल सकते। असाइनमेंट परिवर्तन के लिए सुपर एडमिन आवश्यक है।',
    editHeading: 'सुरक्षित प्रदर्शन जानकारी संपादित करें (डेमो)',
    editDescription: 'केवल React मेमोरी में प्रदर्शन नाम और संपर्क प्रदर्शन अपडेट करें।',
    fields: {
      adminCode: 'एडमिन आईडी',
      role: 'पोर्टल भूमिका',
      status: 'खाता स्थिति',
      demoEmail: 'डेमो स्टाफ़ ईमेल',
      lastLogin: 'अंतिम डेमो लॉगिन (IST)',
      assignedLocation: 'नियुक्त जिला और राज्य',
      assignedSchemes: 'नियुक्त स्वीकृत योजनाएँ',
      displayName: 'प्रदर्शन नाम (डेमो)',
      contactDisplay: 'संपर्क प्रदर्शन (डेमो)',
    },
    roleValue: 'एडमिन (जिला + योजना संचालन)',
    activeStatusBadge: 'सक्रिय (डेमो)',
    saveButton: 'प्रोफ़ाइल परिवर्तन सहेजें',
    cancelButton: 'संपादन रद्द करें',
    resetButton: 'डिफ़ॉल्ट पर रीसेट करें',
    savedFeedback: 'इस सत्र के लिए एडमिन डेमो प्रदर्शन प्रोफ़ाइल मेमोरी में अपडेट की गई।',
    resetFeedback: 'एडमिन डेमो प्रोफ़ाइल बेसलाइन डिफ़ॉल्ट पर पुनर्स्थापित की गई।',
    noSecurityChangesNote:
      'सुरक्षा सूचना: फ्रंटएंड डेमो मोड में पासवर्ड परिवर्तन, OTP सेटिंग्स और अनुमति परिवर्तन जानबूझकर बाहर रखे गए हैं।',
    validationErrors: {
      display_name_invalid: 'प्रदर्शन नाम 2 से 80 अक्षरों के बीच होना चाहिए।',
      contact_display_invalid: 'संपर्क प्रदर्शन खाली या 6 से 50 अक्षरों के बीच होना चाहिए।',
      sensitive_data_forbidden:
        'संवेदनशील क्रेडेंशियल शब्द (पासवर्ड, OTP, टोकन या API कुंजी) की अनुमति नहीं है।',
    },
  },
};
