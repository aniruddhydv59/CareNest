import type { SupportedLanguage } from '@/context';

export type MobileValidationErrorKey =
  | 'required'
  | 'digitsOnly'
  | 'exactLength'
  | 'invalidPrefix';

export type RegistrationValidationErrorKey =
  | 'fullNameRequired'
  | 'fullNameMin'
  | 'mobileRequired'
  | 'mobileDigitsOnly'
  | 'mobileLength'
  | 'mobilePrefix'
  | 'emailInvalid'
  | 'dobRequired'
  | 'dobFuture'
  | 'dobTooOld'
  | 'genderRequired'
  | 'stateRequired'
  | 'districtRequired'
  | 'addressRequired'
  | 'addressMin';

export interface AuthLocaleCopy {
  readonly skipToForm: string;
  readonly headerSubtitle: string;
  readonly backToHome: string;
  readonly languageGroupLabel: string;
  readonly asideBadge: string;
  readonly asideTitle: string;
  readonly asideDescription: string;
  readonly asidePoints: readonly {
    readonly title: string;
    readonly detail: string;
  }[];
  readonly asideIsolationNote: string;
  readonly footerIndependence: string;
  readonly footerNonGovernment: string;
  readonly footerLinks: {
    readonly privacy: string;
    readonly terms: string;
    readonly disclaimer: string;
    readonly security: string;
  };
  readonly login: {
    readonly pageTitle: string;
    readonly eyebrow: string;
    readonly heading: string;
    readonly subtitle: string;
    readonly demoAlertTitle: string;
    readonly demoAlertBody: string;
    readonly stepsHeading: string;
    readonly steps: readonly string[];
    readonly mobileLabel: string;
    readonly mobilePlaceholder: string;
    readonly mobileHint: string;
    readonly demoTestHint: string;
    readonly continueButton: string;
    readonly submittingLabel: string;
    readonly clearButton: string;
    readonly validationErrors: Record<MobileValidationErrorKey, string>;
    readonly demoErrorTitle: string;
    readonly demoErrorDescription: string;
    readonly demoErrorDetails: string;
    readonly demoErrorRetry: string;
    readonly demoSuccessTitle: string;
    readonly demoSuccessDescriptionPrefix: string;
    readonly demoSuccessNotice: string;
    readonly proceedToOtpButton: string;
    readonly editNumberButton: string;
    readonly howItWorksLink: string;
    readonly newUserPrompt: string;
    readonly registerLink: string;
    readonly helpPrompt: string;
    readonly faqsLink: string;
    readonly contactLink: string;
  };
  readonly otp: {
    readonly pageTitle: string;
    readonly eyebrow: string;
    readonly heading: string;
    readonly subtitlePrefix: string;
    readonly demoAlertTitle: string;
    readonly demoAlertBody: string;
    readonly missingMobileNotice: string;
    readonly enterMobileButton: string;
    readonly changeMobileLink: string;
    readonly otpLabel: string;
    readonly otpHint: string;
    readonly demoScenariosTitle: string;
    readonly demoScenariosBody: string;
    readonly digitAriaLabel: (index: number, total: number) => string;
    readonly verifyButton: string;
    readonly verifyingLabel: string;
    readonly clearButton: string;
    readonly resendButton: string;
    readonly resendCountdown: (seconds: number) => string;
    readonly resendConfirmed: string;
    readonly incompleteError: string;
    readonly invalidError: (remaining: number) => string;
    readonly expiredTitle: string;
    readonly expiredBody: string;
    readonly blockedTitle: string;
    readonly blockedDescription: string;
    readonly blockedDetails: string;
    readonly blockedResetButton: string;
    readonly successTitle: string;
    readonly successDescriptionPrefix: string;
    readonly successNotice: string;
    readonly continueToRegisterButton: string;
    readonly backToLoginButton: string;
  };
  readonly register: {
    readonly pageTitle: string;
    readonly eyebrow: string;
    readonly heading: string;
    readonly subtitle: string;
    readonly demoAlertTitle: string;
    readonly demoAlertBody: string;
    readonly fields: {
      readonly fullNameLabel: string;
      readonly fullNamePlaceholder: string;
      readonly mobileLabel: string;
      readonly mobilePlaceholder: string;
      readonly mobileHint: string;
      readonly emailLabel: string;
      readonly emailOptional: string;
      readonly emailPlaceholder: string;
      readonly dobLabel: string;
      readonly genderLabel: string;
      readonly genderPlaceholder: string;
      readonly stateLabel: string;
      readonly statePlaceholder: string;
      readonly districtLabel: string;
      readonly districtPlaceholder: string;
      readonly districtSelectStateFirst: string;
      readonly addressLabel: string;
      readonly addressPlaceholder: string;
      readonly addressHint: string;
    };
    readonly genderOptions: readonly { readonly value: string; readonly label: string }[];
    readonly validationErrors: Record<RegistrationValidationErrorKey, string>;
    readonly demoErrorTitle: string;
    readonly demoErrorDescription: string;
    readonly demoErrorRetry: string;
    readonly submitButton: string;
    readonly submittingLabel: string;
    readonly clearButton: string;
    readonly existingUserPrompt: string;
    readonly loginLink: string;
  };
  readonly welcome: {
    readonly pageTitle: string;
    readonly eyebrow: string;
    readonly headingWithName: (name: string) => string;
    readonly headingFallback: string;
    readonly subtitle: string;
    readonly demoNotice: string;
    readonly summaryHeading: string;
    readonly nameLabel: string;
    readonly mobileLabel: string;
    readonly locationLabel: string;
    readonly nextStepsHeading: string;
    readonly nextSteps: readonly string[];
    readonly continueToDashboardButton: string;
    readonly previewOtpButton: string;
    readonly backToLoginButton: string;
    readonly backToHomeLink: string;
    readonly directVisitNote: string;
  };
}

export const AUTH_COPY: Record<SupportedLanguage, AuthLocaleCopy> = {
  en: {
    skipToForm: 'Skip to authentication form',
    headerSubtitle: 'Citizen Access',
    backToHome: 'Home',
    languageGroupLabel: 'Select language',
    asideBadge: 'Independent Assistance Platform',
    asideTitle: 'Simple, Transparent Citizen Access',
    asideDescription:
      'Preview the CareNest citizen sign-in, simulated OTP verification, and registration steps with clear disclosures and zero hidden actions.',
    asidePoints: [
      {
        title: 'Not a Government Portal',
        detail:
          'CareNest is an independent healthcare and insurance assistance platform with no government affiliation.',
      },
      {
        title: 'Essential Communications Only',
        detail:
          'Mobile numbers are used strictly for essential OTP, ₹50 verification payment receipts, and account security notices.',
      },
      {
        title: 'Clear Verification Fee Boundary',
        detail:
          'The ₹50 one-time Member Profile Verification fee (30-day completion window) is strictly separate from insurance premiums.',
      },
    ],
    asideIsolationNote:
      'Citizen access is completely isolated from staff Admin and Super Admin portals.',
    footerIndependence:
      'CareNest is an independent healthcare and insurance assistance platform.',
    footerNonGovernment:
      'Not affiliated with, endorsed by, or acting on behalf of any government authority or insurer.',
    footerLinks: {
      privacy: 'Privacy Policy',
      terms: 'Terms & Conditions',
      disclaimer: 'Disclaimer',
      security: 'Security',
    },
    login: {
      pageTitle: 'Citizen Login',
      eyebrow: 'Citizen Portal · Frontend Demo',
      heading: 'Citizen Login',
      subtitle:
        'Enter your 10-digit Indian mobile number to continue. This preview demonstrates client-side validation and simulated login behavior only.',
      demoAlertTitle: 'Frontend-Only Demo Mode',
      demoAlertBody:
        'No real authentication, SMS, or OTP delivery occurs on this page. After validating your mobile number, you can preview the simulated OTP verification UI.',
      stepsHeading: 'How citizen sign-in works',
      steps: [
        'Enter your 10-digit Indian mobile number (starting with 6–9).',
        'Review the frontend demo confirmation and optionally continue to the simulated OTP screen.',
      ],
      mobileLabel: 'Mobile Number',
      mobilePlaceholder: '9876543210',
      mobileHint: 'Enter 10 digits without spaces or country code (+91 is applied automatically).',
      demoTestHint:
        'Demo tip: Enter any valid 10-digit number (e.g., 9876543210) to preview confirmation, or 9000000000 to preview the retryable error state.',
      continueButton: 'Continue (Demo)',
      submittingLabel: 'Validating demo input…',
      clearButton: 'Clear',
      validationErrors: {
        required: 'Please enter your 10-digit mobile number.',
        digitsOnly: 'Use digits 0–9 only, without spaces or symbols.',
        exactLength: 'Mobile number must be exactly 10 digits.',
        invalidPrefix: 'Enter a valid Indian mobile number starting with 6, 7, 8, or 9.',
      },
      demoErrorTitle: 'Simulated Service Interruption (Demo)',
      demoErrorDescription:
        'This preview error state was triggered using demo number 9000000000 so you can verify accessible error messaging and recovery.',
      demoErrorDetails: 'Code: DEMO_SIMULATED_NETWORK_ERROR · No external request was sent.',
      demoErrorRetry: 'Try Again',
      demoSuccessTitle: 'Demo Login Step Validated (No Real Login)',
      demoSuccessDescriptionPrefix: 'Validated mobile number for frontend preview:',
      demoSuccessNotice:
        'Frontend-Only Demo Behavior: No real account session was created and no real OTP was dispatched. You may now preview the simulated OTP verification UI.',
      proceedToOtpButton: 'Continue to Simulated OTP UI',
      editNumberButton: 'Use Another Mobile Number',
      howItWorksLink: 'How Verification Works',
      newUserPrompt: 'New to CareNest?',
      registerLink: 'Citizen Registration',
      helpPrompt: 'Need assistance?',
      faqsLink: 'Read FAQs',
      contactLink: 'Contact Us',
    },
    otp: {
      pageTitle: 'OTP Verification (Demo)',
      eyebrow: 'Citizen Portal · Simulated OTP',
      heading: 'Verify Simulated OTP',
      subtitlePrefix: 'Enter the 6-digit demonstration code for mobile number',
      demoAlertTitle: 'Simulated OTP Verification — No Real SMS Sent',
      demoAlertBody:
        'This screen demonstrates accessible 6-digit OTP entry, countdown resend, and error handling purely in your browser. It does not perform real mobile or identity verification.',
      missingMobileNotice:
        'No mobile number was passed from Login. You can enter a mobile number first or continue previewing with a masked placeholder.',
      enterMobileButton: 'Enter Mobile Number',
      changeMobileLink: 'Change mobile number',
      otpLabel: '6-Digit Simulation Code',
      otpHint: 'Type or paste 6 digits. Use Arrow keys or Backspace to move between boxes.',
      demoScenariosTitle: 'Frontend Simulation Test Scenarios',
      demoScenariosBody:
        'Test inputs (frontend simulation only): 123456 = valid demo · 000000 = expired demo · any other 6 digits = invalid demo (3 failed attempts triggers temporary block).',
      digitAriaLabel: (index, total) => `OTP digit ${index} of ${total}`,
      verifyButton: 'Verify Demo OTP',
      verifyingLabel: 'Checking simulated OTP…',
      clearButton: 'Clear Code',
      resendButton: 'Resend Demo OTP',
      resendCountdown: (seconds) => `Resend available in ${seconds}s`,
      resendConfirmed:
        'Simulated OTP timer restarted. No real SMS was sent; enter a test code to continue.',
      incompleteError: 'Please enter all 6 digits to run the OTP simulation check.',
      invalidError: (remaining) =>
        `Invalid simulated OTP code. ${remaining} ${remaining === 1 ? 'attempt' : 'attempts'} remaining before temporary demo block.`,
      expiredTitle: 'Simulated OTP Expired',
      expiredBody:
        'This test code (000000) demonstrates an expired OTP state. Select "Resend Demo OTP" once the countdown finishes to restart.',
      blockedTitle: 'Temporarily Blocked (Demo Max Attempts Reached)',
      blockedDescription:
        'You reached 3 invalid simulated attempts. In production, repeated failed OTP attempts temporarily pause verification to protect citizen accounts.',
      blockedDetails: 'Code: DEMO_OTP_MAX_ATTEMPTS · Reset demo state or change mobile number.',
      blockedResetButton: 'Reset Demo OTP Session',
      successTitle: 'Simulated OTP Verified (Not Real Verification)',
      successDescriptionPrefix: 'Completed frontend OTP simulation for:',
      successNotice:
        'Frontend-Only Demonstration: No real mobile verification, session token, or citizen account login occurred. Citizen Dashboard views will be built in upcoming phases.',
      continueToRegisterButton: 'Proceed to Citizen Registration',
      backToLoginButton: 'Return to Citizen Login',
    },
    register: {
      pageTitle: 'Citizen Registration',
      eyebrow: 'Citizen Portal · Frontend Demo',
      heading: 'Citizen Registration',
      subtitle:
        'Complete the approved citizen registration fields below. All validation runs client-side with zero backend storage.',
      demoAlertTitle: 'Frontend-Only Registration Demonstration',
      demoAlertBody:
        'Submitting this form validates your inputs locally and displays a demo welcome screen. No real account is created and no personal data is transmitted or stored on a server.',
      fields: {
        fullNameLabel: 'Full Name',
        fullNamePlaceholder: 'e.g., Priya Nair',
        mobileLabel: 'Mobile Number',
        mobilePlaceholder: '9876543210',
        mobileHint: '10-digit Indian mobile number starting with 6–9.',
        emailLabel: 'Email Address',
        emailOptional: 'Optional',
        emailPlaceholder: 'e.g., priya@example.com',
        dobLabel: 'Date of Birth',
        genderLabel: 'Gender',
        genderPlaceholder: 'Select gender',
        stateLabel: 'State',
        statePlaceholder: 'Select state',
        districtLabel: 'District',
        districtPlaceholder: 'Select district',
        districtSelectStateFirst: 'Select a state first',
        addressLabel: 'Full Address',
        addressPlaceholder: 'House/Flat no., street, locality, city, and 6-digit PIN code',
        addressHint: 'Minimum 10 characters; demo validation only (do not enter sensitive IDs).',
      },
      genderOptions: [
        { value: 'female', label: 'Female' },
        { value: 'male', label: 'Male' },
        { value: 'other', label: 'Other' },
        { value: 'prefer_not_to_say', label: 'Prefer not to say' },
      ],
      validationErrors: {
        fullNameRequired: 'Please enter your full name.',
        fullNameMin: 'Full name must be at least 2 characters.',
        mobileRequired: 'Please enter your 10-digit mobile number.',
        mobileDigitsOnly: 'Use digits 0–9 only, without spaces or symbols.',
        mobileLength: 'Mobile number must be exactly 10 digits.',
        mobilePrefix: 'Enter a valid Indian mobile number starting with 6, 7, 8, or 9.',
        emailInvalid: 'If provided, enter a valid email address.',
        dobRequired: 'Please select your date of birth.',
        dobFuture: 'Date of birth cannot be in the future.',
        dobTooOld: 'Please enter a valid date of birth (1900 or later).',
        genderRequired: 'Please select a gender option.',
        stateRequired: 'Please select your state.',
        districtRequired: 'Please select your district.',
        addressRequired: 'Please enter your full address.',
        addressMin: 'Please enter at least 10 characters for your address.',
      },
      demoErrorTitle: 'Simulated Registration Error (Demo)',
      demoErrorDescription:
        'Demo mobile number 9000000000 triggered a simulated submission error so you can verify error recovery.',
      demoErrorRetry: 'Dismiss & Edit Form',
      submitButton: 'Complete Demo Registration',
      submittingLabel: 'Validating demo registration…',
      clearButton: 'Clear Form',
      existingUserPrompt: 'Already have a demo profile?',
      loginLink: 'Back to Citizen Login',
    },
    welcome: {
      pageTitle: 'Registration Complete (Demo)',
      eyebrow: 'Citizen Portal · Demo Welcome',
      headingWithName: (name) => `Welcome to CareNest, ${name}`,
      headingFallback: 'Welcome to CareNest (Frontend Demo)',
      subtitle:
        'Your registration form inputs passed client-side validation in Frontend-Only Simulation Mode.',
      demoNotice:
        'Frontend Demonstration Only: No real citizen account was created, verified, or saved to any database. Citizen Dashboard, Profile, Family Members, and ₹50 Verification UI are scheduled for upcoming phases.',
      summaryHeading: 'Submitted Demo Summary (In-Memory Only)',
      nameLabel: 'Registered Name',
      mobileLabel: 'Masked Mobile',
      locationLabel: 'District & State',
      nextStepsHeading: 'What Comes Next in Upcoming Phases',
      nextSteps: [
        'Continue to the Citizen Dashboard (Demo) to explore your workspace layout and verification workflow overview.',
        'Upcoming Phase 3 sub-phases will enable Profile, Family Members (self, spouse, child, parent), Documents, and the ₹50 Member Profile Verification workflow (30-day window).',
      ],
      continueToDashboardButton: 'Continue to Dashboard (Demo)',
      previewOtpButton: 'Preview Simulated OTP UI',
      backToLoginButton: 'Return to Citizen Login',
      backToHomeLink: 'Back to Home',
      directVisitNote:
        'You opened this page directly without submitting the registration form. Sample demo placeholders are shown.',
    },
  },
  hi: {
    skipToForm: 'लॉगिन फ़ॉर्म पर जाएँ',
    headerSubtitle: 'नागरिक प्रवेश',
    backToHome: 'होम',
    languageGroupLabel: 'भाषा चुनें',
    asideBadge: 'स्वतंत्र सहायता प्लेटफ़ॉर्म',
    asideTitle: 'सरल और पारदर्शी नागरिक प्रवेश',
    asideDescription:
      'स्पष्ट जानकारी और सुरक्षित फ्रंटएंड डेमो अनुभव के साथ CareNest नागरिक लॉगिन, सिम्युलेटेड OTP सत्यापन और पंजीकरण प्रक्रिया देखें।',
    asidePoints: [
      {
        title: 'सरकारी पोर्टल नहीं',
        detail:
          'CareNest एक स्वतंत्र स्वास्थ्य और बीमा सहायता प्लेटफ़ॉर्म है; इसका किसी सरकारी संस्था से कोई संबंध नहीं है।',
      },
      {
        title: 'केवल आवश्यक सूचनाएँ',
        detail:
          'मोबाइल नंबर का उपयोग केवल आवश्यक OTP, ₹50 सत्यापन रसीद और खाता सुरक्षा सूचनाओं के लिए किया जाता है।',
      },
      {
        title: 'स्पष्ट सत्यापन शुल्क सीमा',
        detail:
          '₹50 का एकमुश्त सदस्य प्रोफ़ाइल सत्यापन शुल्क (30-दिन की समय-सीमा) बीमा प्रीमियम से पूरी तरह अलग है।',
      },
    ],
    asideIsolationNote:
      'नागरिक प्रवेश स्टाफ़ एडमिन और सुपर एडमिन पोर्टल से पूरी तरह अलग रखा गया है।',
    footerIndependence:
      'CareNest एक स्वतंत्र स्वास्थ्य और बीमा सहायता प्लेटफ़ॉर्म है।',
    footerNonGovernment:
      'यह किसी भी सरकारी प्राधिकरण या बीमा कंपनी से संबद्ध या समर्थित नहीं है।',
    footerLinks: {
      privacy: 'गोपनीयता नीति',
      terms: 'नियम व शर्तें',
      disclaimer: 'अस्वीकरण',
      security: 'सुरक्षा जानकारी',
    },
    login: {
      pageTitle: 'नागरिक लॉगिन',
      eyebrow: 'नागरिक पोर्टल · फ्रंटएंड डेमो',
      heading: 'नागरिक लॉगिन',
      subtitle:
        'आगे बढ़ने के लिए अपना 10-अंकीय भारतीय मोबाइल नंबर दर्ज करें। यह पृष्ठ केवल क्लाइंट-साइड सत्यापन और सिम्युलेटेड व्यवहार दिखाता है।',
      demoAlertTitle: 'केवल फ्रंटएंड डेमो मोड',
      demoAlertBody:
        'इस पृष्ठ पर कोई वास्तविक लॉगिन, SMS या OTP नहीं भेजा जाता है। मोबाइल नंबर जाँचने के बाद आप सिम्युलेटेड OTP सत्यापन UI देख सकते हैं।',
      stepsHeading: 'नागरिक लॉगिन कैसे काम करता है',
      steps: [
        'अपना 10-अंकीय भारतीय मोबाइल नंबर दर्ज करें (6–9 से शुरू होने वाला)।',
        'फ्रंटएंड डेमो पुष्टि देखें और चाहें तो सिम्युलेटेड OTP स्क्रीन पर आगे बढ़ें।',
      ],
      mobileLabel: 'मोबाइल नंबर',
      mobilePlaceholder: '9876543210',
      mobileHint: 'बिना स्पेस या कंट्री कोड के 10 अंक दर्ज करें (+91 स्वतः जुड़ा है)।',
      demoTestHint:
        'डेमो टिप: पुष्टि देखने के लिए कोई भी मान्य 10-अंकीय नंबर (जैसे 9876543210) दर्ज करें, या त्रुटि स्थिति देखने के लिए 9000000000 दर्ज करें।',
      continueButton: 'आगे बढ़ें (डेमो)',
      submittingLabel: 'डेमो इनपुट जाँचा जा रहा है…',
      clearButton: 'साफ़ करें',
      validationErrors: {
        required: 'कृपया अपना 10-अंकीय मोबाइल नंबर दर्ज करें।',
        digitsOnly: 'बिना स्पेस या चिह्न के केवल 0–9 अंक दर्ज करें।',
        exactLength: 'मोबाइल नंबर ठीक 10 अंकों का होना चाहिए।',
        invalidPrefix: 'कृपया 6, 7, 8 या 9 से शुरू होने वाला मान्य भारतीय मोबाइल नंबर दर्ज करें।',
      },
      demoErrorTitle: 'सिम्युलेटेड सेवा त्रुटि (डेमो)',
      demoErrorDescription:
        'यह डेमो त्रुटि स्थिति परीक्षण नंबर 9000000000 से दिखाई गई है ताकि आप पुनः प्रयास व्यवहार की जाँच कर सकें।',
      demoErrorDetails: 'कोड: DEMO_SIMULATED_NETWORK_ERROR · कोई बाहरी अनुरोध नहीं भेजा गया।',
      demoErrorRetry: 'पुनः प्रयास करें',
      demoSuccessTitle: 'डेमो लॉगिन चरण सत्यापित (वास्तविक लॉगिन नहीं)',
      demoSuccessDescriptionPrefix: 'फ्रंटएंड प्रीव्यू के लिए सत्यापित मोबाइल नंबर:',
      demoSuccessNotice:
        'केवल फ्रंटएंड डेमो व्यवहार: कोई वास्तविक खाता सत्र नहीं बनाया गया और कोई वास्तविक OTP नहीं भेजा गया। अब आप सिम्युलेटेड OTP सत्यापन स्क्रीन देख सकते हैं।',
      proceedToOtpButton: 'सिम्युलेटेड OTP स्क्रीन पर जाएँ',
      editNumberButton: 'दूसरा मोबाइल नंबर दर्ज करें',
      howItWorksLink: 'सत्यापन प्रक्रिया जानें',
      newUserPrompt: 'CareNest पर नए हैं?',
      registerLink: 'नागरिक पंजीकरण',
      helpPrompt: 'सहायता चाहिए?',
      faqsLink: 'अक्सर पूछे जाने वाले प्रश्न',
      contactLink: 'संपर्क करें',
    },
    otp: {
      pageTitle: 'OTP सत्यापन (डेमो)',
      eyebrow: 'नागरिक पोर्टल · सिम्युलेटेड OTP',
      heading: 'सिम्युलेटेड OTP सत्यापित करें',
      subtitlePrefix: 'इस मोबाइल नंबर के लिए 6-अंकीय डेमो कोड दर्ज करें:',
      demoAlertTitle: 'सिम्युलेटेड OTP सत्यापन — कोई वास्तविक SMS नहीं भेजा गया',
      demoAlertBody:
        'यह स्क्रीन केवल ब्राउज़र में 6-अंकीय OTP इनपुट, काउंटडाउन और त्रुटि स्थितियों को दर्शाती है। यह वास्तविक मोबाइल या पहचान सत्यापन नहीं करती।',
      missingMobileNotice:
        'लॉगिन से कोई मोबाइल नंबर प्राप्त नहीं हुआ। आप पहले मोबाइल नंबर दर्ज कर सकते हैं या डेमो प्लेसहोल्डर के साथ परीक्षण जारी रख सकते हैं।',
      enterMobileButton: 'मोबाइल नंबर दर्ज करें',
      changeMobileLink: 'मोबाइल नंबर बदलें',
      otpLabel: '6-अंकीय सिमुलेशन कोड',
      otpHint: '6 अंक टाइप या पेस्ट करें। बॉक्स बदलने के लिए Arrow कुंजियाँ या Backspace उपयोग करें।',
      demoScenariosTitle: 'फ्रंटएंड सिमुलेशन परीक्षण स्थितियाँ',
      demoScenariosBody:
        'परीक्षण इनपुट (केवल फ्रंटएंड सिमुलेशन): 123456 = मान्य डेमो · 000000 = समय-समाप्त डेमो · कोई अन्य 6 अंक = अमान्य डेमो (3 गलत प्रयासों पर अस्थायी लॉक)।',
      digitAriaLabel: (index, total) => `OTP अंक ${index} / ${total}`,
      verifyButton: 'डेमो OTP सत्यापित करें',
      verifyingLabel: 'सिम्युलेटेड OTP जाँचा जा रहा है…',
      clearButton: 'कोड साफ़ करें',
      resendButton: 'डेमो OTP पुनः भेजें',
      resendCountdown: (seconds) => `${seconds} सेकंड में पुनः भेजें`,
      resendConfirmed:
        'सिम्युलेटेड OTP टाइमर पुनः शुरू हो गया है। कोई वास्तविक SMS नहीं भेजा गया।',
      incompleteError: 'OTP सिमुलेशन जाँचने के लिए कृपया सभी 6 अंक दर्ज करें।',
      invalidError: (remaining) =>
        `अमान्य सिम्युलेटेड OTP कोड। अस्थायी डेमो लॉक से पहले ${remaining} प्रयास शेष हैं।`,
      expiredTitle: 'सिम्युलेटेड OTP समय-समाप्त',
      expiredBody:
        'यह परीक्षण कोड (000000) समय-समाप्त OTP स्थिति दिखाता है। काउंटडाउन समाप्त होने पर "डेमो OTP पुनः भेजें" चुनें।',
      blockedTitle: 'अस्थायी रूप से अवरुद्ध (डेमो अधिकतम प्रयास पूर्ण)',
      blockedDescription:
        'आपने 3 अमान्य सिम्युलेटेड प्रयास किए हैं। वास्तविक प्रणाली में खाते की सुरक्षा के लिए सत्यापन अस्थायी रूप से रोका जाता है।',
      blockedDetails: 'कोड: DEMO_OTP_MAX_ATTEMPTS · डेमो सत्र रीसेट करें या मोबाइल नंबर बदलें।',
      blockedResetButton: 'डेमो OTP सत्र रीसेट करें',
      successTitle: 'सिम्युलेटेड OTP सत्यापित (वास्तविक सत्यापन नहीं)',
      successDescriptionPrefix: 'फ्रंटएंड OTP सिमुलेशन पूर्ण हुआ:',
      successNotice:
        'केवल फ्रंटएंड प्रदर्शन: कोई वास्तविक मोबाइल सत्यापन, सत्र टोकन या खाता लॉगिन नहीं हुआ है। नागरिक डैशबोर्ड आगामी चरणों में बनाया जाएगा।',
      continueToRegisterButton: 'नागरिक पंजीकरण पर जाएँ',
      backToLoginButton: 'नागरिक लॉगिन पर लौटें',
    },
    register: {
      pageTitle: 'नागरिक पंजीकरण',
      eyebrow: 'नागरिक पोर्टल · फ्रंटएंड डेमो',
      heading: 'नागरिक पंजीकरण',
      subtitle:
        'नीचे दिए गए अनुमोदित नागरिक पंजीकरण विवरण भरें। सभी जाँच केवल ब्राउज़र में होती है और कोई सर्वर स्टोरेज नहीं है।',
      demoAlertTitle: 'केवल फ्रंटएंड पंजीकरण प्रदर्शन',
      demoAlertBody:
        'यह फ़ॉर्म जमा करने पर आपके इनपुट स्थानीय रूप से जाँचे जाते हैं और डेमो स्वागत पृष्ठ दिखता है। कोई वास्तविक खाता नहीं बनता और न ही डेटा सर्वर पर भेजा जाता है।',
      fields: {
        fullNameLabel: 'पूरा नाम',
        fullNamePlaceholder: 'जैसे: प्रिया नायर',
        mobileLabel: 'मोबाइल नंबर',
        mobilePlaceholder: '9876543210',
        mobileHint: '6–9 से शुरू होने वाला 10-अंकीय भारतीय मोबाइल नंबर।',
        emailLabel: 'ईमेल पता',
        emailOptional: 'वैकल्पिक',
        emailPlaceholder: 'जैसे: priya@example.com',
        dobLabel: 'जन्म तिथि',
        genderLabel: 'लिंग',
        genderPlaceholder: 'लिंग चुनें',
        stateLabel: 'राज्य',
        statePlaceholder: 'राज्य चुनें',
        districtLabel: 'ज़िला',
        districtPlaceholder: 'ज़िला चुनें',
        districtSelectStateFirst: 'पहले राज्य चुनें',
        addressLabel: 'पूरा पता',
        addressPlaceholder: 'मकान/फ़्लैट नंबर, गली, क्षेत्र, शहर और 6-अंकीय पिन कोड',
        addressHint: 'न्यूनतम 10 अक्षर; केवल डेमो सत्यापन (संवेदनशील पहचान संख्या दर्ज न करें)।',
      },
      genderOptions: [
        { value: 'female', label: 'महिला' },
        { value: 'male', label: 'पुरुष' },
        { value: 'other', label: 'अन्य' },
        { value: 'prefer_not_to_say', label: 'नहीं बताना चाहते' },
      ],
      validationErrors: {
        fullNameRequired: 'कृपया अपना पूरा नाम दर्ज करें।',
        fullNameMin: 'पूरा नाम कम से कम 2 अक्षरों का होना चाहिए।',
        mobileRequired: 'कृपया अपना 10-अंकीय मोबाइल नंबर दर्ज करें।',
        mobileDigitsOnly: 'बिना स्पेस या चिह्न के केवल 0–9 अंक दर्ज करें।',
        mobileLength: 'मोबाइल नंबर ठीक 10 अंकों का होना चाहिए।',
        mobilePrefix: 'कृपया 6, 7, 8 या 9 से शुरू होने वाला मान्य भारतीय मोबाइल नंबर दर्ज करें।',
        emailInvalid: 'यदि दर्ज किया गया है, तो मान्य ईमेल पता लिखें।',
        dobRequired: 'कृपया अपनी जन्म तिथि चुनें।',
        dobFuture: 'जन्म तिथि भविष्य की नहीं हो सकती।',
        dobTooOld: 'कृपया मान्य जन्म तिथि (1900 या उसके बाद) दर्ज करें।',
        genderRequired: 'कृपया लिंग विकल्प चुनें।',
        stateRequired: 'कृपया अपना राज्य चुनें।',
        districtRequired: 'कृपया अपना ज़िला चुनें।',
        addressRequired: 'कृपया अपना पूरा पता दर्ज करें।',
        addressMin: 'कृपया पते के लिए कम से कम 10 अक्षर दर्ज करें।',
      },
      demoErrorTitle: 'सिम्युलेटेड पंजीकरण त्रुटि (डेमो)',
      demoErrorDescription:
        'परीक्षण नंबर 9000000000 से सिम्युलेटेड सबमिशन त्रुटि दिखाई गई है ताकि आप त्रुटि सुधार की जाँच कर सकें।',
      demoErrorRetry: 'बंद करें और फ़ॉर्म संपादित करें',
      submitButton: 'डेमो पंजीकरण पूरा करें',
      submittingLabel: 'डेमो पंजीकरण जाँचा जा रहा है…',
      clearButton: 'फ़ॉर्म साफ़ करें',
      existingUserPrompt: 'पहले से डेमो प्रोफ़ाइल है?',
      loginLink: 'नागरिक लॉगिन पर लौटें',
    },
    welcome: {
      pageTitle: 'पंजीकरण पूर्ण (डेमो)',
      eyebrow: 'नागरिक पोर्टल · डेमो स्वागत',
      headingWithName: (name) => `CareNest में स्वागत है, ${name}`,
      headingFallback: 'CareNest में स्वागत है (फ्रंटएंड डेमो)',
      subtitle:
        'आपके पंजीकरण फ़ॉर्म विवरण ने केवल-फ्रंटएंड सिमुलेशन मोड में क्लाइंट-साइड सत्यापन पास कर लिया है।',
      demoNotice:
        'केवल फ्रंटएंड प्रदर्शन: कोई वास्तविक नागरिक खाता नहीं बनाया गया, सत्यापित नहीं हुआ और किसी डेटाबेस में सहेजा नहीं गया। नागरिक डैशबोर्ड, प्रोफ़ाइल, परिवार के सदस्य और ₹50 सत्यापन आगामी चरणों में जोड़े जाएँगे।',
      summaryHeading: 'प्रस्तुत डेमो सारांश (केवल मेमोरी में)',
      nameLabel: 'पंजीकृत नाम',
      mobileLabel: 'मास्क किया गया मोबाइल',
      locationLabel: 'ज़िला और राज्य',
      nextStepsHeading: 'आगामी चरणों में क्या शामिल होगा',
      nextSteps: [
        'नागरिक डैशबोर्ड (डेमो) पर आगे बढ़ें और अपना कार्यक्षेत्र लेआउट तथा सत्यापन प्रक्रिया सारांश देखें।',
        'आगामी फेज़ 3 उप-चरणों में प्रोफ़ाइल, परिवार के सदस्य (स्वयं, जीवनसाथी, बच्चा, माता-पिता), दस्तावेज़ और ₹50 सदस्य प्रोफ़ाइल सत्यापन (30-दिन की समय-सीमा) उपलब्ध होंगे।',
      ],
      continueToDashboardButton: 'डैशबोर्ड पर आगे बढ़ें (डेमो)',
      previewOtpButton: 'सिम्युलेटेड OTP UI देखें',
      backToLoginButton: 'नागरिक लॉगिन पर लौटें',
      backToHomeLink: 'होम पर वापस जाएँ',
      directVisitNote:
        'आपने पंजीकरण फ़ॉर्म भरे बिना यह पृष्ठ सीधे खोला है। उदाहरण डेमो मान दिखाए जा रहे हैं।',
    },
  },
};
