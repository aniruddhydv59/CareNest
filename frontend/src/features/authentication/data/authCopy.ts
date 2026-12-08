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
    readonly alertTitle: string;
    readonly alertBody: string;
    readonly stepsHeading: string;
    readonly steps: readonly string[];
    readonly mobileLabel: string;
    readonly mobilePlaceholder: string;
    readonly mobileHint: string;
    readonly testHint: string;
    readonly continueButton: string;
    readonly submittingLabel: string;
    readonly clearButton: string;
    readonly validationErrors: Record<MobileValidationErrorKey, string>;
    readonly errorTitle: string;
    readonly errorDescription: string;
    readonly errorDetails: string;
    readonly errorRetry: string;
    readonly successTitle: string;
    readonly successDescriptionPrefix: string;
    readonly successNotice: string;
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
    readonly alertTitle: string;
    readonly alertBody: string;
    readonly missingMobileNotice: string;
    readonly enterMobileButton: string;
    readonly changeMobileLink: string;
    readonly otpLabel: string;
    readonly otpHint: string;
    readonly scenariosTitle: string;
    readonly scenariosBody: string;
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
    readonly alertTitle: string;
    readonly alertBody: string;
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
    readonly errorTitle: string;
    readonly errorDescription: string;
    readonly errorRetry: string;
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
    readonly notice: string;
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
      'Preview the Swasth Bharat Yojna citizen sign-in, OTP verification, and registration steps with clear disclosures and zero hidden actions.',
    asidePoints: [
      {
        title: 'Verified Healthcare Support',
        detail:
          'Swasth Bharat Yojna helps families explore health insurance options, verify member profiles, and search verified hospitals.',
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
      'Swasth Bharat Yojna is an independent healthcare and insurance assistance platform.',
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
      eyebrow: 'Citizen Portal Frontend',
      heading: 'Citizen Login',
      subtitle:
        'Enter your registered 10-digit Indian mobile number to sign in securely with SMS OTP verification.',
      alertTitle: 'Mode',
      alertBody:
        'No real authentication, SMS, or OTP delivery occurs on this page. After validating your mobile number, you can preview the OTP verification UI.',
      stepsHeading: 'How citizen sign-in works',
      steps: [
        'Enter your 10-digit Indian mobile number (starting with 6–9).',
        'Review the frontend confirmation and optionally continue to the OTP screen.',
      ],
      mobileLabel: 'Mobile Number',
      mobilePlaceholder: '9876543210',
      mobileHint: 'Enter 10 digits without spaces or country code (+91 is applied automatically).',
      testHint:
        'tip: Enter any valid 10-digit number (e.g., 9876543210) to preview confirmation, or 9000000000 to preview the retryable error state.',
      continueButton: 'Continue',
      submittingLabel: 'Validating input…',
      clearButton: 'Clear',
      validationErrors: {
        required: 'Please enter your 10-digit mobile number.',
        digitsOnly: 'Use digits 0–9 only, without spaces or symbols.',
        exactLength: 'Mobile number must be exactly 10 digits.',
        invalidPrefix: 'Enter a valid Indian mobile number starting with 6, 7, 8, or 9.',
      },
      errorTitle: 'Service Interruption',
      errorDescription:
        'This preview error state was triggered using number 9000000000 so you can verify accessible error messaging and recovery.',
      errorDetails: 'Code: NETWORK_ERROR · No external request was sent.',
      errorRetry: 'Try Again',
      successTitle: 'Login Step Validated (No Real Login)',
      successDescriptionPrefix: 'Validated mobile number for frontend preview:',
      successNotice:
        'Behavior: No real account session was created and no real OTP was dispatched. You may now preview the OTP verification UI.',
      proceedToOtpButton: 'Continue to OTP UI',
      editNumberButton: 'Use Another Mobile Number',
      howItWorksLink: 'How Verification Works',
      newUserPrompt: 'New to Swasth Bharat Yojna?',
      registerLink: 'Citizen Registration',
      helpPrompt: 'Need assistance?',
      faqsLink: 'Read FAQs',
      contactLink: 'Contact Us',
    },
    otp: {
      pageTitle: 'OTP Verification',
      eyebrow: 'Citizen Portal OTP',
      heading: 'Verify OTP',
      subtitlePrefix: 'Enter the 6-digit code for mobile number',
      alertTitle: 'OTP Verification No Real SMS Sent',
      alertBody:
        'This screen shows accessible 6-digit OTP entry, countdown resend, and error handling purely in your browser. It does not perform real mobile or identity verification.',
      missingMobileNotice:
        'No mobile number was passed from Login. You can enter a mobile number first or continue previewing with a masked placeholder.',
      enterMobileButton: 'Enter Mobile Number',
      changeMobileLink: 'Change mobile number',
      otpLabel: '6-Digit Code',
      otpHint: 'Type or paste 6 digits. Use Arrow keys or Backspace to move between boxes.',
      scenariosTitle: 'Frontend Test Scenarios',
      scenariosBody:
        'Test inputs : 123456 = valid 000000 = expired any other 6 digits = invalid (3 failed attempts triggers temporary block) .',
      digitAriaLabel: (index, total) => `OTP digit ${index} of ${total}`,
      verifyButton: 'Verify OTP',
      verifyingLabel: 'Checking OTP…',
      clearButton: 'Clear Code',
      resendButton: 'Resend OTP',
      resendCountdown: (seconds) => `Resend available in ${seconds}s`,
      resendConfirmed:
        'OTP timer restarted. No real SMS was sent; enter a test code to continue.',
      incompleteError: 'Please enter all 6 digits to run the OTP check.',
      invalidError: (remaining) =>
        `Invalid OTP code. ${remaining} ${remaining === 1 ? 'attempt' : 'attempts'} remaining before temporary block.`,
      expiredTitle: 'OTP Expired',
      expiredBody:
        'This test code (000000) shows an expired OTP state. Select "Resend OTP" once the countdown finishes to restart.',
      blockedTitle: 'Temporarily Blocked (Max Attempts Reached)',
      blockedDescription:
        'You reached 3 invalid attempts. In production, repeated failed OTP attempts temporarily pause verification to protect citizen accounts.',
      blockedDetails: 'Code: OTP_MAX_ATTEMPTS Reset state or change mobile number.',
      blockedResetButton: 'Reset OTP Session',
      successTitle: 'OTP Verified (Not Real Verification)',
      successDescriptionPrefix: 'Completed frontend OTP for:',
      successNotice:
        ': No real mobile verification, session token, or citizen account login occurred. Citizen Dashboard views will be built in upcoming phases.',
      continueToRegisterButton: 'Proceed to Citizen Registration',
      backToLoginButton: 'Return to Citizen Login',
    },
    register: {
      pageTitle: 'Citizen Registration',
      eyebrow: 'Citizen Portal · Registration',
      heading: 'Citizen Registration',
      subtitle:
        'Complete your citizen registration details below to create your Swasth Bharat Yojna profile and continue to document upload.',
      alertTitle: 'Secure Citizen Registration',
      alertBody:
        'Your registration details are securely saved to your Swasth Bharat Yojna account. After verification, you can upload documents, add family members, and complete verification payment.',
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
        addressHint: 'Minimum 10 characters; validation only (do not enter sensitive IDs) .',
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
      errorTitle: 'Registration Error',
      errorDescription:
        'mobile number 9000000000 triggered a submission error so you can verify error recovery.',
      errorRetry: 'Dismiss & Edit Form',
      submitButton: 'Complete Registration',
      submittingLabel: 'Validating registration…',
      clearButton: 'Clear Form',
      existingUserPrompt: 'Already have a profile?',
      loginLink: 'Back to Citizen Login',
    },
    welcome: {
      pageTitle: 'Registration Complete',
      eyebrow: 'Citizen Portal Welcome',
      headingWithName: (name) => `Welcome to Swasth Bharat Yojna, ${name}`,
      headingFallback: 'Welcome to Swasth Bharat Yojna (Frontend)',
      subtitle:
        'Your registration form inputs passed client-side validation in Mode.',
      notice:
        ': No real citizen account was created, verified, or saved to any database. Citizen Dashboard, Profile, Family Members, and ₹50 Verification UI are scheduled for upcoming phases.',
      summaryHeading: 'Submitted Summary (In-Memory Only)',
      nameLabel: 'Registered Name',
      mobileLabel: 'Masked Mobile',
      locationLabel: 'District & State',
      nextStepsHeading: 'What Comes Next in Upcoming Phases',
      nextSteps: [
        'Continue to the Citizen Dashboard to explore your workspace layout and verification workflow overview.',
        'Upcoming Phase 3 sub-phases will enable Profile, Family Members (self, spouse, child, parent, sibling), Documents, and the ₹50 Member Profile Verification workflow (30-day window).',
      ],
      continueToDashboardButton: 'Continue to Dashboard',
      previewOtpButton: 'Preview OTP UI',
      backToLoginButton: 'Return to Citizen Login',
      backToHomeLink: 'Back to Home',
      directVisitNote:
        'You opened this page directly without submitting the registration form. Sample placeholders are shown.',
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
      'स्पष्ट जानकारी और सुरक्षित फ्रंटएंड अनुभव के साथ Swasth Bharat Yojna नागरिक लॉगिन, OTP सत्यापन और पंजीकरण प्रक्रिया देखें।',
    asidePoints: [
      {
        title: 'सत्यापित स्वास्थ्य सहायता',
        detail:
          'Swasth Bharat Yojna परिवारों को स्वास्थ्य बीमा विकल्प देखने, प्रोफ़ाइल सत्यापित करने और सत्यापित अस्पताल खोजने में सहायता करता है।',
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
      'Swasth Bharat Yojna एक स्वतंत्र स्वास्थ्य और बीमा सहायता प्लेटफ़ॉर्म है।',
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
      eyebrow: 'नागरिक पोर्टल फ्रंटएंड',
      heading: 'नागरिक लॉगिन',
      subtitle:
        'आगे बढ़ने के लिए अपना 10-अंकीय भारतीय मोबाइल नंबर दर्ज करें। यह पृष्ठ केवल क्लाइंट-साइड सत्यापन और व्यवहार दिखाता है।',
      alertTitle: 'केवल फ्रंटएंड मोड',
      alertBody:
        'इस पृष्ठ पर कोई वास्तविक लॉगिन, SMS या OTP नहीं भेजा जाता है। मोबाइल नंबर जाँचने के बाद आप OTP सत्यापन UI देख सकते हैं।',
      stepsHeading: 'नागरिक लॉगिन कैसे काम करता है',
      steps: [
        'अपना 10-अंकीय भारतीय मोबाइल नंबर दर्ज करें (6–9 से शुरू होने वाला)।',
        'फ्रंटएंड पुष्टि देखें और चाहें तो OTP स्क्रीन पर आगे बढ़ें।',
      ],
      mobileLabel: 'मोबाइल नंबर',
      mobilePlaceholder: '9876543210',
      mobileHint: 'बिना स्पेस या कंट्री कोड के 10 अंक दर्ज करें (+91 स्वतः जुड़ा है)।',
      testHint:
        'टिप: पुष्टि देखने के लिए कोई भी मान्य 10-अंकीय नंबर (जैसे 9876543210) दर्ज करें, या त्रुटि स्थिति देखने के लिए 9000000000 दर्ज करें।',
      continueButton: 'आगे बढ़ें',
      submittingLabel: 'इनपुट जाँचा जा रहा है…',
      clearButton: 'साफ़ करें',
      validationErrors: {
        required: 'कृपया अपना 10-अंकीय मोबाइल नंबर दर्ज करें।',
        digitsOnly: 'बिना स्पेस या चिह्न के केवल 0–9 अंक दर्ज करें।',
        exactLength: 'मोबाइल नंबर ठीक 10 अंकों का होना चाहिए।',
        invalidPrefix: 'कृपया 6, 7, 8 या 9 से शुरू होने वाला मान्य भारतीय मोबाइल नंबर दर्ज करें।',
      },
      errorTitle: 'सेवा त्रुटि',
      errorDescription:
        'यह त्रुटि स्थिति परीक्षण नंबर 9000000000 से दिखाई गई है ताकि आप पुनः प्रयास व्यवहार की जाँच कर सकें।',
      errorDetails: 'कोड: NETWORK_ERROR · कोई बाहरी अनुरोध नहीं भेजा गया।',
      errorRetry: 'पुनः प्रयास करें',
      successTitle: 'लॉगिन चरण सत्यापित (वास्तविक लॉगिन नहीं)',
      successDescriptionPrefix: 'फ्रंटएंड प्रीव्यू के लिए सत्यापित मोबाइल नंबर:',
      successNotice:
        'केवल फ्रंटएंड व्यवहार: कोई वास्तविक खाता सत्र नहीं बनाया गया और कोई वास्तविक OTP नहीं भेजा गया। अब आप OTP सत्यापन स्क्रीन देख सकते हैं।',
      proceedToOtpButton: 'OTP स्क्रीन पर जाएँ',
      editNumberButton: 'दूसरा मोबाइल नंबर दर्ज करें',
      howItWorksLink: 'सत्यापन प्रक्रिया जानें',
      newUserPrompt: 'Swasth Bharat Yojna पर नए हैं?',
      registerLink: 'नागरिक पंजीकरण',
      helpPrompt: 'सहायता चाहिए?',
      faqsLink: 'अक्सर पूछे जाने वाले प्रश्न',
      contactLink: 'संपर्क करें',
    },
    otp: {
      pageTitle: 'OTP सत्यापन',
      eyebrow: 'नागरिक पोर्टल OTP',
      heading: 'OTP सत्यापित करें',
      subtitlePrefix: 'इस मोबाइल नंबर के लिए 6-अंकीय कोड दर्ज करें:',
      alertTitle: 'OTP सत्यापन कोई वास्तविक SMS नहीं भेजा गया',
      alertBody:
        'यह स्क्रीन केवल ब्राउज़र में 6-अंकीय OTP इनपुट, काउंटडाउन और त्रुटि स्थितियों को दर्शाती है। यह वास्तविक मोबाइल या पहचान सत्यापन नहीं करती।',
      missingMobileNotice:
        'लॉगिन से कोई मोबाइल नंबर प्राप्त नहीं हुआ। आप पहले मोबाइल नंबर दर्ज कर सकते हैं या प्लेसहोल्डर के साथ परीक्षण जारी रख सकते हैं।',
      enterMobileButton: 'मोबाइल नंबर दर्ज करें',
      changeMobileLink: 'मोबाइल नंबर बदलें',
      otpLabel: '6-अंकीय कोड',
      otpHint: '6 अंक टाइप या पेस्ट करें। बॉक्स बदलने के लिए Arrow कुंजियाँ या Backspace उपयोग करें।',
      scenariosTitle: 'फ्रंटएंड परीक्षण स्थितियाँ',
      scenariosBody:
        'परीक्षण इनपुट (केवल फ्रंटएंड) : 123456 = मान्य 000000 = समय-समाप्त कोई अन्य 6 अंक = अमान्य (3 गलत प्रयासों पर अस्थायी लॉक) ।',
      digitAriaLabel: (index, total) => `OTP अंक ${index} / ${total}`,
      verifyButton: 'OTP सत्यापित करें',
      verifyingLabel: 'OTP जाँचा जा रहा है…',
      clearButton: 'कोड साफ़ करें',
      resendButton: 'OTP पुनः भेजें',
      resendCountdown: (seconds) => `${seconds} सेकंड में पुनः भेजें`,
      resendConfirmed:
        'OTP टाइमर पुनः शुरू हो गया है। कोई वास्तविक SMS नहीं भेजा गया।',
      incompleteError: 'OTP जाँचने के लिए कृपया सभी 6 अंक दर्ज करें।',
      invalidError: (remaining) =>
        `अमान्य OTP कोड। अस्थायी लॉक से पहले ${remaining} प्रयास शेष हैं।`,
      expiredTitle: 'OTP समय-समाप्त',
      expiredBody:
        'यह परीक्षण कोड (000000) समय-समाप्त OTP स्थिति दिखाता है। काउंटडाउन समाप्त होने पर " OTP पुनः भेजें" चुनें।',
      blockedTitle: 'अस्थायी रूप से अवरुद्ध (अधिकतम प्रयास पूर्ण)',
      blockedDescription:
        'आपने 3 अमान्य प्रयास किए हैं। वास्तविक प्रणाली में खाते की सुरक्षा के लिए सत्यापन अस्थायी रूप से रोका जाता है।',
      blockedDetails: 'कोड: OTP_MAX_ATTEMPTS सत्र रीसेट करें या मोबाइल नंबर बदलें।',
      blockedResetButton: 'OTP सत्र रीसेट करें',
      successTitle: 'OTP सत्यापित (वास्तविक सत्यापन नहीं)',
      successDescriptionPrefix: 'फ्रंटएंड OTP पूर्ण हुआ:',
      successNotice:
        'केवल फ्रंटएंड प्रदर्शन: कोई वास्तविक मोबाइल सत्यापन, सत्र टोकन या खाता लॉगिन नहीं हुआ है। नागरिक डैशबोर्ड आगामी चरणों में बनाया जाएगा।',
      continueToRegisterButton: 'नागरिक पंजीकरण पर जाएँ',
      backToLoginButton: 'नागरिक लॉगिन पर लौटें',
    },
    register: {
      pageTitle: 'नागरिक पंजीकरण',
      eyebrow: 'नागरिक पोर्टल · पंजीकरण',
      heading: 'नागरिक पंजीकरण',
      subtitle:
        'अपनी Swasth Bharat Yojna प्रोफ़ाइल बनाने और दस्तावेज़ अपलोड करने के लिए नीचे दिए गए नागरिक पंजीकरण विवरण भरें।',
      alertTitle: 'सुरक्षित नागरिक पंजीकरण',
      alertBody:
        'आपका पंजीकरण विवरण आपके Swasth Bharat Yojna खाते में सुरक्षित रूप से सहेजा जाता है। सत्यापन के बाद आप दस्तावेज़ अपलोड कर सकते हैं, परिवार के सदस्य जोड़ सकते हैं और भुगतान पूरा कर सकते हैं।',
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
        addressHint: 'न्यूनतम 10 अक्षर; केवल सत्यापन (संवेदनशील पहचान संख्या दर्ज न करें) ।',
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
      errorTitle: 'पंजीकरण त्रुटि',
      errorDescription:
        'परीक्षण नंबर 9000000000 से सबमिशन त्रुटि दिखाई गई है ताकि आप त्रुटि सुधार की जाँच कर सकें।',
      errorRetry: 'बंद करें और फ़ॉर्म संपादित करें',
      submitButton: 'पंजीकरण पूरा करें',
      submittingLabel: 'पंजीकरण जाँचा जा रहा है…',
      clearButton: 'फ़ॉर्म साफ़ करें',
      existingUserPrompt: 'पहले से प्रोफ़ाइल है?',
      loginLink: 'नागरिक लॉगिन पर लौटें',
    },
    welcome: {
      pageTitle: 'पंजीकरण पूर्ण',
      eyebrow: 'नागरिक पोर्टल स्वागत',
      headingWithName: (name) => `Swasth Bharat Yojna में स्वागत है, ${name}`,
      headingFallback: 'Swasth Bharat Yojna में स्वागत है (फ्रंटएंड)',
      subtitle:
        'आपके पंजीकरण फ़ॉर्म विवरण ने केवल-फ्रंटएंड मोड में क्लाइंट-साइड सत्यापन पास कर लिया है।',
      notice:
        'केवल फ्रंटएंड प्रदर्शन: कोई वास्तविक नागरिक खाता नहीं बनाया गया, सत्यापित नहीं हुआ और किसी डेटाबेस में सहेजा नहीं गया। नागरिक डैशबोर्ड, प्रोफ़ाइल, परिवार के सदस्य और ₹50 सत्यापन आगामी चरणों में जोड़े जाएँगे।',
      summaryHeading: 'प्रस्तुत सारांश (केवल मेमोरी में)',
      nameLabel: 'पंजीकृत नाम',
      mobileLabel: 'मास्क किया गया मोबाइल',
      locationLabel: 'ज़िला और राज्य',
      nextStepsHeading: 'आगामी चरणों में क्या शामिल होगा',
      nextSteps: [
        'नागरिक डैशबोर्ड पर आगे बढ़ें और अपना कार्यक्षेत्र लेआउट तथा सत्यापन प्रक्रिया सारांश देखें।',
        'आगामी फेज़ 3 उप-चरणों में प्रोफ़ाइल, परिवार के सदस्य (स्वयं, जीवनसाथी, बच्चा, माता-पिता, भाई-बहन), दस्तावेज़ और ₹50 सदस्य प्रोफ़ाइल सत्यापन (30-दिन की समय-सीमा) उपलब्ध होंगे।',
      ],
      continueToDashboardButton: 'डैशबोर्ड पर आगे बढ़ें',
      previewOtpButton: 'OTP UI देखें',
      backToLoginButton: 'नागरिक लॉगिन पर लौटें',
      backToHomeLink: 'होम पर वापस जाएँ',
      directVisitNote:
        'आपने पंजीकरण फ़ॉर्म भरे बिना यह पृष्ठ सीधे खोला है। उदाहरण मान दिखाए जा रहे हैं।',
    },
  },
};
