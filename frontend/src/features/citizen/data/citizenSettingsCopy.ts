import type { SupportedLanguage } from '@/context';

export interface CitizenSettingsLocaleCopy {
  readonly common: {
    readonly dashboard: string;
    readonly settings: string;
    readonly demoBadge: string;
    readonly notProvided: string;
  };
  readonly settings: {
    readonly pageTitle: string;
    readonly eyebrow: string;
    readonly heading: string;
    readonly subtitle: string;
    readonly demoAlertTitle: string;
    readonly demoAlertBody: string;
    readonly accountHeading: string;
    readonly fullNameLabel: string;
    readonly mobileLabel: string;
    readonly emailLabel: string;
    readonly accountTypeLabel: string;
    readonly accountTypeValue: string;
    readonly manageProfileLink: string;
    readonly languageHeading: string;
    readonly languageDescription: string;
    readonly englishOption: string;
    readonly hindiOption: string;
    readonly selectedBadge: string;
    readonly sessionHeading: string;
    readonly sessionStatusLabel: string;
    readonly sessionStatusActive: string;
    readonly sessionTypeLabel: string;
    readonly sessionTypeValue: string;
    readonly sessionNotice: string;
    readonly logoutButton: string;
    readonly simulateExpiryButton: string;
    readonly simulateExpiryHint: string;
  };
  readonly logoutModal: {
    readonly triggerLabel: string;
    readonly title: string;
    readonly description: string;
    readonly body: string;
    readonly cancelButton: string;
    readonly confirmButton: string;
  };
  readonly sessionExpired: {
    readonly pageTitle: string;
    readonly eyebrow: string;
    readonly heading: string;
    readonly description: string;
    readonly simulationNotice: string;
    readonly returnToLoginButton: string;
    readonly backToHomeLink: string;
  };
  readonly loginFeedback: {
    readonly loggedOutTitle: string;
    readonly loggedOutBody: string;
    readonly expiredTitle: string;
    readonly expiredBody: string;
  };
}

export const CITIZEN_SETTINGS_COPY: Record<SupportedLanguage, CitizenSettingsLocaleCopy> = {
  en: {
    common: {
      dashboard: 'Dashboard',
      settings: 'Account Settings',
      demoBadge: 'Frontend Demo',
      notProvided: 'Not provided',
    },
    settings: {
      pageTitle: 'Account Settings',
      eyebrow: 'Citizen Portal · Account & Session',
      heading: 'Account Settings',
      subtitle:
        'Review your demo account details, switch interface language, and test frontend logout or simulated session expiry.',
      demoAlertTitle: 'Frontend-Only Demonstration Settings',
      demoAlertBody:
        'CareNest has no live backend authentication, server session tokens, or password storage in this release. Session actions below operate strictly on local browser memory.',
      accountHeading: 'Account Information',
      fullNameLabel: 'Full Name',
      mobileLabel: 'Masked Mobile Number',
      emailLabel: 'Email Address',
      accountTypeLabel: 'Account Type',
      accountTypeValue: 'Citizen Demo Account',
      manageProfileLink: 'Edit Personal Info in My Profile',
      languageHeading: 'Language Preferences',
      languageDescription:
        'Choose your preferred CareNest interface language. Changes apply immediately without reloading the page.',
      englishOption: 'English',
      hindiOption: 'हिन्दी (Hindi)',
      selectedBadge: 'Selected',
      sessionHeading: 'Session Information & Controls',
      sessionStatusLabel: 'Session Status',
      sessionStatusActive: 'Active (Frontend Demo)',
      sessionTypeLabel: 'Session Type',
      sessionTypeValue: 'Frontend Demo Session (In-Memory Only)',
      sessionNotice:
        'Logging out or simulating session expiry clears your in-memory profile, family members, uploaded local documents (revoking object URLs), and ₹50.00 verification payment demo state.',
      logoutButton: 'Log Out (Demo)',
      simulateExpiryButton: 'Simulate Session Expiry (Demo)',
      simulateExpiryHint:
        'Deterministic frontend test action: simulates an expired session without pretending a real server security timeout occurred.',
    },
    logoutModal: {
      triggerLabel: 'Log Out (Demo)',
      title: 'Log Out of Demo Session?',
      description: 'Confirm sign-out from the CareNest Citizen Portal frontend demonstration.',
      body: 'Logging out clears your in-memory demo profile, family members, temporary local documents, and simulated ₹50.00 verification state, then returns you to Citizen Login.',
      cancelButton: 'Cancel',
      confirmButton: 'Confirm Logout (Demo)',
    },
    sessionExpired: {
      pageTitle: 'Session Expired (Demo)',
      eyebrow: 'Citizen Portal · Simulated Session Expiry',
      heading: 'Simulated Demo Session Expired',
      description:
        'Your frontend demo citizen session has been cleared and protected dashboard routes are now locked until you sign in again.',
      simulationNotice:
        'Frontend-Only Simulation Notice: This screen was triggered by a local demo action and does not represent a real server authentication or security timeout.',
      returnToLoginButton: 'Return to Citizen Login',
      backToHomeLink: 'Back to Public Home',
    },
    loginFeedback: {
      loggedOutTitle: 'Logged Out of Frontend Demo Session',
      loggedOutBody:
        'Your in-memory citizen demo data was cleared. Enter a 10-digit Indian mobile number to start a new frontend demo session.',
      expiredTitle: 'Simulated Demo Session Expired',
      expiredBody:
        'Your previous frontend demo session expired and local demo data was cleared. Sign in again to access Citizen Dashboard routes.',
    },
  },
  hi: {
    common: {
      dashboard: 'डैशबोर्ड',
      settings: 'खाता सेटिंग्स',
      demoBadge: 'फ्रंटएंड डेमो',
      notProvided: 'प्रदान नहीं किया गया',
    },
    settings: {
      pageTitle: 'खाता सेटिंग्स',
      eyebrow: 'नागरिक पोर्टल · खाता और सत्र',
      heading: 'खाता सेटिंग्स',
      subtitle:
        'अपने डेमो खाते का विवरण देखें, इंटरफ़ेस भाषा बदलें, और फ्रंटएंड लॉगआउट या सिम्युलेटेड सत्र समाप्ति का परीक्षण करें।',
      demoAlertTitle: 'केवल फ्रंटएंड प्रदर्शन सेटिंग्स',
      demoAlertBody:
        'इस संस्करण में कोई लाइव बैकएंड प्रमाणीकरण, सर्वर सत्र टोकन या पासवर्ड स्टोरेज नहीं है। नीचे दी गई सत्र क्रियाएँ केवल स्थानीय ब्राउज़र मेमोरी पर काम करती हैं।',
      accountHeading: 'खाता जानकारी',
      fullNameLabel: 'पूरा नाम',
      mobileLabel: 'मास्क किया गया मोबाइल नंबर',
      emailLabel: 'ईमेल पता',
      accountTypeLabel: 'खाता प्रकार',
      accountTypeValue: 'नागरिक डेमो खाता',
      manageProfileLink: 'मेरी प्रोफ़ाइल में व्यक्तिगत जानकारी संपादित करें',
      languageHeading: 'भाषा प्राथमिकताएँ',
      languageDescription:
        'अपनी पसंदीदा CareNest इंटरफ़ेस भाषा चुनें। परिवर्तन बिना पेज रीलोड किए तुरंत लागू होते हैं।',
      englishOption: 'English (अंग्रेज़ी)',
      hindiOption: 'हिन्दी',
      selectedBadge: 'चयनित',
      sessionHeading: 'सत्र जानकारी और नियंत्रण',
      sessionStatusLabel: 'सत्र स्थिति',
      sessionStatusActive: 'सक्रिय (फ्रंटएंड डेमो)',
      sessionTypeLabel: 'सत्र प्रकार',
      sessionTypeValue: 'फ्रंटएंड डेमो सत्र (केवल मेमोरी)',
      sessionNotice:
        'लॉग आउट करने या सत्र समाप्ति सिम्युलेट करने पर आपकी इन-मेमोरी प्रोफ़ाइल, परिवार के सदस्य, स्थानीय दस्तावेज़ (ऑब्जेक्ट URL सहित) और ₹50.00 सत्यापन भुगतान स्थिति साफ़ हो जाती है।',
      logoutButton: 'लॉग आउट (डेमो)',
      simulateExpiryButton: 'सत्र समाप्ति सिम्युलेट करें (डेमो)',
      simulateExpiryHint:
        'निर्धारित फ्रंटएंड परीक्षण क्रिया: यह किसी वास्तविक सर्वर सुरक्षा टाइमआउट का दावा किए बिना सत्र समाप्ति दिखाती है।',
    },
    logoutModal: {
      triggerLabel: 'लॉग आउट (डेमो)',
      title: 'डेमो सत्र से लॉग आउट करें?',
      description: 'CareNest नागरिक पोर्टल फ्रंटएंड प्रदर्शन से साइन-आउट की पुष्टि करें।',
      body: 'लॉग आउट करने पर आपकी इन-मेमोरी डेमो प्रोफ़ाइल, परिवार के सदस्य, अस्थायी स्थानीय दस्तावेज़ और ₹50.00 सत्यापन स्थिति साफ़ हो जाएगी और आप नागरिक लॉगिन पर लौट जाएँगे।',
      cancelButton: 'रद्द करें',
      confirmButton: 'लॉगआउट की पुष्टि करें (डेमो)',
    },
    sessionExpired: {
      pageTitle: 'सत्र समाप्त (डेमो)',
      eyebrow: 'नागरिक पोर्टल · सिम्युलेटेड सत्र समाप्ति',
      heading: 'सिम्युलेटेड डेमो सत्र समाप्त हो गया',
      description:
        'आपका फ्रंटएंड डेमो नागरिक सत्र साफ़ कर दिया गया है और दोबारा लॉगिन करने तक सुरक्षित डैशबोर्ड मार्ग बंद हैं।',
      simulationNotice:
        'केवल फ्रंटएंड सिमुलेशन सूचना: यह स्क्रीन स्थानीय डेमो परीक्षण से दिखाई गई है और किसी वास्तविक सर्वर सुरक्षा टाइमआउट को नहीं दर्शाती।',
      returnToLoginButton: 'नागरिक लॉगिन पर लौटें',
      backToHomeLink: 'पब्लिक होम पर जाएँ',
    },
    loginFeedback: {
      loggedOutTitle: 'फ्रंटएंड डेमो सत्र से लॉग आउट हो गए',
      loggedOutBody:
        'आपका इन-मेमोरी नागरिक डेमो डेटा साफ़ कर दिया गया है। नया फ्रंटएंड डेमो सत्र शुरू करने के लिए 10-अंकीय मोबाइल नंबर दर्ज करें।',
      expiredTitle: 'सिम्युलेटेड डेमो सत्र समाप्त',
      expiredBody:
        'आपका पिछला फ्रंटएंड डेमो सत्र समाप्त हो गया और स्थानीय डेटा साफ़ कर दिया गया। नागरिक डैशबोर्ड के लिए दोबारा लॉगिन करें।',
    },
  },
};
