import type { SupportedLanguage } from '@/context';

export interface CitizenSettingsLocaleCopy {
  readonly common: {
    readonly dashboard: string;
    readonly settings: string;
    readonly badge: string;
    readonly notProvided: string;
  };
  readonly settings: {
    readonly pageTitle: string;
    readonly eyebrow: string;
    readonly heading: string;
    readonly subtitle: string;
    readonly alertTitle: string;
    readonly alertBody: string;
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
      badge: 'Frontend',
      notProvided: 'Not provided',
    },
    settings: {
      pageTitle: 'Account Settings',
      eyebrow: 'Citizen Portal · Account & Session',
      heading: 'Account Settings',
      subtitle:
        'Review your account details, switch interface language, and manage your active session.',
      alertTitle: 'Account & Session Settings',
      alertBody:
        'Your Swasth Bharat Yojna session uses authenticated JWT tokens. You can switch your display language or sign out safely below.',
      accountHeading: 'Account Information',
      fullNameLabel: 'Full Name',
      mobileLabel: 'Masked Mobile Number',
      emailLabel: 'Email Address',
      accountTypeLabel: 'Account Type',
      accountTypeValue: 'Citizen Account',
      manageProfileLink: 'Edit Personal Info in My Profile',
      languageHeading: 'Language Preferences',
      languageDescription:
        'Choose your preferred Swasth Bharat Yojna interface language. Changes apply immediately without reloading the page.',
      englishOption: 'English',
      hindiOption: 'हिन्दी (Hindi)',
      selectedBadge: 'Selected',
      sessionHeading: 'Session Information & Controls',
      sessionStatusLabel: 'Session Status',
      sessionStatusActive: 'Active',
      sessionTypeLabel: 'Session Type',
      sessionTypeValue: 'Authenticated JWT Session',
      sessionNotice:
        'Logging out or ending your session signs you out of this browser safely. Your saved profile, family members, uploaded documents, and verification records remain securely stored in your account.',
      logoutButton: 'Log Out',
      simulateExpiryButton: 'End Session',
      simulateExpiryHint:
        'Ends your current session immediately and requires OTP verification to sign back in.',
    },
    logoutModal: {
      triggerLabel: 'Log Out',
      title: 'Log Out of Session?',
      description: 'Confirm sign-out from the Swasth Bharat Yojna Citizen Portal.',
      body: 'Logging out ends your active session on this browser and returns you to Citizen Login. Your saved account data remains safe.',
      cancelButton: 'Cancel',
      confirmButton: 'Confirm Logout',
    },
    sessionExpired: {
      pageTitle: 'Session Expired',
      eyebrow: 'Citizen Portal Session Expiry',
      heading: 'Session Expired',
      description:
        'Your frontend citizen session has been cleared and protected dashboard routes are now locked until you sign in again.',
      simulationNotice:
        'Notice: This screen was triggered by a local action and does not represent a real server authentication or security timeout.',
      returnToLoginButton: 'Return to Citizen Login',
      backToHomeLink: 'Back to Public Home',
    },
    loginFeedback: {
      loggedOutTitle: 'Logged Out',
      loggedOutBody:
        'You have been signed out safely. Enter your 10-digit Indian mobile number to sign in again.',
      expiredTitle: 'Session Expired',
      expiredBody:
        'Your previous session expired. Sign in again to access your Citizen Dashboard.',
    },
  },
  hi: {
    common: {
      dashboard: 'डैशबोर्ड',
      settings: 'खाता सेटिंग्स',
      badge: 'लाइव पोर्टल',
      notProvided: 'प्रदान नहीं किया गया',
    },
    settings: {
      pageTitle: 'खाता सेटिंग्स',
      eyebrow: 'नागरिक पोर्टल · खाता और सत्र',
      heading: 'खाता सेटिंग्स',
      subtitle:
        'अपने खाते का विवरण देखें, इंटरफ़ेस भाषा बदलें, और अपना सत्र सुरक्षित रूप से प्रबंधित करें।',
      alertTitle: 'खाता और सत्र सेटिंग्स',
      alertBody:
        'आपका Swasth Bharat Yojna सत्र प्रमाणित JWT टोकन का उपयोग करता है। आप नीचे अपनी भाषा बदल सकते हैं या सुरक्षित रूप से लॉग आउट कर सकते हैं।',
      accountHeading: 'खाता जानकारी',
      fullNameLabel: 'पूरा नाम',
      mobileLabel: 'मास्क किया गया मोबाइल नंबर',
      emailLabel: 'ईमेल पता',
      accountTypeLabel: 'खाता प्रकार',
      accountTypeValue: 'नागरिक खाता',
      manageProfileLink: 'मेरी प्रोफ़ाइल में व्यक्तिगत जानकारी संपादित करें',
      languageHeading: 'भाषा प्राथमिकताएँ',
      languageDescription:
        'अपनी पसंदीदा Swasth Bharat Yojna इंटरफ़ेस भाषा चुनें। परिवर्तन बिना पेज रीलोड किए तुरंत लागू होते हैं।',
      englishOption: 'English (अंग्रेज़ी)',
      hindiOption: 'हिन्दी',
      selectedBadge: 'चयनित',
      sessionHeading: 'सत्र जानकारी और नियंत्रण',
      sessionStatusLabel: 'सत्र स्थिति',
      sessionStatusActive: 'सक्रिय',
      sessionTypeLabel: 'सत्र प्रकार',
      sessionTypeValue: 'प्रमाणित JWT सत्र',
      sessionNotice:
        'लॉग आउट करने या सत्र समाप्त करने पर इस ब्राउज़र से आपका सत्र सुरक्षित रूप से बंद हो जाता है। आपकी सहेजी गई प्रोफ़ाइल, परिवार के सदस्य, अपलोड किए गए दस्तावेज़ और सत्यापन रिकॉर्ड आपके खाते में सुरक्षित रहते हैं।',
      logoutButton: 'लॉग आउट',
      simulateExpiryButton: 'सत्र समाप्त करें',
      simulateExpiryHint:
        'आपका वर्तमान सत्र तुरंत समाप्त हो जाएगा और दोबारा लॉग इन करने के लिए OTP सत्यापन आवश्यक होगा।',
    },
    logoutModal: {
      triggerLabel: 'लॉग आउट',
      title: 'सत्र से लॉग आउट करें?',
      description: 'Swasth Bharat Yojna नागरिक पोर्टल से साइन-आउट की पुष्टि करें।',
      body: 'लॉग आउट करने पर इस ब्राउज़र में आपका सक्रिय सत्र समाप्त हो जाएगा और आप नागरिक लॉगिन पर लौट जाएँगे। आपका सहेजा गया डेटा सुरक्षित रहेगा।',
      cancelButton: 'रद्द करें',
      confirmButton: 'लॉगआउट की पुष्टि करें',
    },
    sessionExpired: {
      pageTitle: 'सत्र समाप्त',
      eyebrow: 'नागरिक पोर्टल सत्र समाप्ति',
      heading: 'सत्र समाप्त हो गया',
      description:
        'आपका नागरिक सत्र समाप्त हो गया है और दोबारा लॉगिन करने तक सुरक्षित डैशबोर्ड मार्ग बंद हैं।',
      simulationNotice:
        'सुरक्षा सूचना: अपने खाते की सुरक्षा के लिए दोबारा लॉग इन करने हेतु OTP सत्यापन पूरा करें।',
      returnToLoginButton: 'नागरिक लॉगिन पर लौटें',
      backToHomeLink: 'पब्लिक होम पर जाएँ',
    },
    loginFeedback: {
      loggedOutTitle: 'आप लॉग आउट हो गए हैं',
      loggedOutBody:
        'आपका सत्र सुरक्षित रूप से बंद कर दिया गया है। दोबारा साइन इन करने के लिए अपना 10-अंकीय मोबाइल नंबर दर्ज करें।',
      expiredTitle: 'सत्र समाप्त',
      expiredBody:
        'आपका पिछला सत्र समाप्त हो गया है। नागरिक डैशबोर्ड के लिए दोबारा लॉगिन करें।',
    },
  },
};
