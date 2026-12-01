import type { SupportedLanguage } from '@/context';

export type CitizenModuleKey =
  | 'profile'
  | 'family'
  | 'documents'
  | 'verification'
  | 'settings';

export interface CitizenModuleMeta {
  readonly key: CitizenModuleKey;
  readonly routePath: string;
  readonly phaseTag: string;
  readonly title: string;
  readonly shortDescription: string;
  readonly plannedScope: readonly string[];
}

export interface CitizenLocaleCopy {
  readonly skipToWorkspace: string;
  readonly portalSubtitle: string;
  readonly modeBadge: string;
  readonly languageGroupLabel: string;
  readonly openNavLabel: string;
  readonly closeNavLabel: string;
  readonly sidebarNavLabel: string;
  readonly mobileNavLabel: string;
  readonly greetingPrefix: string;
  readonly fallbackName: string;
  readonly profileBadge: string;
  readonly navItems: {
    readonly dashboard: string;
    readonly profile: string;
    readonly family: string;
    readonly documents: string;
    readonly applications: string;
    readonly schemes: string;
    readonly hospitals: string;
    readonly verification: string;
    readonly settings: string;
  };
  readonly sidebarFooter: {
    readonly publicHome: string;
    readonly citizenLogin: string;
    readonly isolationNote: string;
  };
  readonly footerNotice: string;
  readonly footerNoGuarantee: string;
  readonly overview: {
    readonly pageTitle: string;
    readonly eyebrow: string;
    readonly welcomeHeading: (name: string) => string;
    readonly welcomeSubtitle: string;
    readonly noticeTitle: string;
    readonly noticeBody: string;
    readonly fallbackBannerTitle: string;
    readonly fallbackBannerBody: string;
    readonly fallbackRegisterLink: string;
    readonly cards: {
      readonly verificationTitle: string;
      readonly verificationStatusBadge: string;
      readonly verificationSummary: string;
      readonly verificationFootnote: string;
      readonly paymentTitle: string;
      readonly paymentStatusBadge: string;
      readonly paymentSummary: string;
      readonly paymentFootnote: string;
      readonly windowTitle: string;
      readonly windowBadge: string;
      readonly windowSummary: string;
      readonly windowFootnote: string;
    };
    readonly quickLinksHeading: string;
    readonly quickLinksDescription: string;
    readonly openPlaceholderLabel: string;
    readonly nextStepsHeading: string;
    readonly nextStepsDescription: string;
    readonly nextSteps: readonly {
      readonly title: string;
      readonly detail: string;
    }[];
    readonly coverageBoundaryTitle: string;
    readonly coverageBoundaryBody: string;
  };
  readonly placeholder: {
    readonly eyebrow: string;
    readonly statusBadgePrefix: string;
    readonly boundaryTitle: string;
    readonly boundaryBody: string;
    readonly plannedCapabilitiesHeading: string;
    readonly backToDashboard: string;
    readonly breadcrumbDashboard: string;
  };
  readonly modules: Record<CitizenModuleKey, CitizenModuleMeta>;
}

export const CITIZEN_COPY: Record<SupportedLanguage, CitizenLocaleCopy> = {
  en: {
    skipToWorkspace: 'Skip to citizen workspace',
    portalSubtitle: 'Citizen Portal',
    modeBadge: 'Live Portal',
    languageGroupLabel: 'Select language',
    openNavLabel: 'Open citizen navigation menu',
    closeNavLabel: 'Close citizen navigation menu',
    sidebarNavLabel: 'Citizen portal navigation',
    mobileNavLabel: 'Mobile citizen navigation',
    greetingPrefix: 'Welcome,',
    fallbackName: 'Citizen',
    profileBadge: 'Citizen Session',
    navItems: {
      dashboard: 'Dashboard',
      profile: 'My Profile',
      family: 'Family Members',
      documents: 'My Documents',
      applications: 'My Applications',
      schemes: 'Health Schemes',
      hospitals: 'Find Hospitals',
      verification: 'Member Verification',
      settings: 'Account Settings',
    },
    sidebarFooter: {
      publicHome: 'Public Website',
      citizenLogin: 'Citizen Login',
      isolationNote: 'Isolated Citizen Portal — separate from Admin & Super Admin portals.',
    },
    footerNotice:
      'CareNest is an independent healthcare and insurance assistance platform (not affiliated with any government authority).',
    footerNoGuarantee:
      ' — CareNest does not issue insurance policies or guarantee coverage; underwriting remains with the insurer.',
    overview: {
      pageTitle: 'Citizen Dashboard',
      eyebrow: 'Citizen Workspace',
      welcomeHeading: (name) => `Hello, ${name}`,
      welcomeSubtitle:
        'Manage your citizen profile, household members, documents, and ₹50 Member Profile Verification workflow.',
      noticeTitle: 'Independent Assistance Platform',
      noticeBody:
        'Your citizen records and verification progress are synced to your CareNest account. CareNest is an independent assistance platform—submitting details or paying the ₹50.00 verification fee does not issue an insurance policy or guarantee coverage.',
      fallbackBannerTitle: 'Complete Your Citizen Profile',
      fallbackBannerBody:
        'Your profile details appear incomplete. Update My Profile or finish registration so your verified citizen details are saved to your account.',
      fallbackRegisterLink: 'Open Registration',
      cards: {
        verificationTitle: 'Member Profile Verification',
        verificationStatusBadge: 'Not Started',
        verificationSummary:
          'Complete your required profile details and proceed to the ₹50 one-time verification workflow.',
        verificationFootnote:
          'CareNest never marks a profile as verified without completing the verification workflow.',
        paymentTitle: '₹50 Registration / Payment Status',
        paymentStatusBadge: 'Not Paid',
        paymentSummary:
          'The ₹50.00 one-time Member Profile Verification fee is inside Member Verification once required profile fields are complete.',
        paymentFootnote:
          'Strictly separate from insurance premiums; processed securely via Razorpay.',
        windowTitle: '30-Day Verification Window',
        windowBadge: 'Starts After Payment',
        windowSummary:
          'After a successful ₹50 verification payment, members have 30 days from the payment date to complete profile verification.',
        windowFootnote:
          'Deadline = successful payment date + 30 days.',
      },
      quickLinksHeading: 'Citizen Portal Modules',
      quickLinksDescription:
        'Access your profile, family roster, uploaded documents, ₹50 verification workflow, and account settings.',
      openPlaceholderLabel: 'Open Module',
      nextStepsHeading: 'How Your Verification Workflow Works',
      nextStepsDescription:
        'A transparent roadmap of what will be enabled inside this Citizen Portal.',
      nextSteps: [
        {
          title: 'Profile & Family Roster (Phase 3.4)',
          detail:
            'Manage citizen profile details and household members strictly under Self, Spouse, Child, Parent, and Sibling relationships.',
        },
        {
          title: 'Documents & ₹50 Verification UI (Phase 3.5)',
          detail:
            'Client-side document attachment checks, Member Verification checklist, and clearly labelled ₹50 verification payment .',
        },
        {
          title: 'Support & Essential Account Settings (Phase 3.6)',
          detail:
            'Support ticket workflows and essential security preferences (OTP, payment, security only — no standalone notifications module).',
        },
      ],
      coverageBoundaryTitle: 'No Active Policy or Insurance Coverage Shown',
      coverageBoundaryBody:
        'CareNest does not display fake policy activation, guaranteed approval, or automatic insurance cards. Insurance card issuance is always conditional on required underwriting, insurer approval, and actual policy activation.',
    },
    placeholder: {
      eyebrow: 'Citizen Portal · Scheduled Module',
      statusBadgePrefix: 'Scheduled for',
      boundaryTitle: 'Module Not Implemented Yet (Phase 3.3 Boundary)',
      boundaryBody:
        'This navigation route is reserved for an upcoming Phase 3 sub-phase. No live actions, uploads, payments, or misleading success states are active here.',
      plannedCapabilitiesHeading: 'Planned Capabilities in Approved Inventory',
      backToDashboard: 'Back to Dashboard Overview',
      breadcrumbDashboard: 'Dashboard',
    },
    modules: {
      profile: {
        key: 'profile',
        routePath: '/dashboard/profile',
        phaseTag: 'Phase 3.4',
        title: 'My Profile',
        shortDescription: 'View and edit citizen identity details and essential security preferences.',
        plannedScope: [
          'Read-only citizen identity summary (My Profile).',
          'Zod-validated Edit Profile form with English/Hindi support.',
          'Essential communication visibility (OTP, payment, security only).',
        ],
      },
      family: {
        key: 'family',
        routePath: '/dashboard/family',
        phaseTag: 'Phase 3.4',
        title: 'Family Members',
        shortDescription: 'Organize household members strictly under Self, Spouse, Child, Parent, and Sibling.',
        plannedScope: [
          'Household member directory and individual member detail views.',
          'Add Family Member form enforcing Self, Spouse, Child, Parent, or Sibling relationship.',
          'Verification readiness indicators per family member.',
        ],
      },
      documents: {
        key: 'documents',
        routePath: '/dashboard/documents',
        phaseTag: 'Phase 3.5',
        title: 'My Documents',
        shortDescription: 'Review required verification documents and client-side upload checks.',
        plannedScope: [
          'Mock document inventory with clear verification status badges.',
          'Client-side file type and size validation UI (no external server upload).',
          'Document checklist linked to Member Profile Verification.',
        ],
      },
      verification: {
        key: 'verification',
        routePath: '/dashboard/verification',
        phaseTag: 'Phase 3.5',
        title: 'Member Verification',
        shortDescription: 'Track the ₹50 one-time profile verification workflow and 30-day window.',
        plannedScope: [
          'Member Verification Status and detailed checklist breakdown.',
          'Clearly labelled ₹50 Registration Payment UI (separate from insurance premiums) .',
          'Watermarked receipt and 30-day verification window tracking.',
        ],
      },
      settings: {
        key: 'settings',
        routePath: '/dashboard/settings',
        phaseTag: 'Phase 3.6',
        title: 'Account Settings',
        shortDescription: 'Manage essential OTP, payment receipt, and account security settings.',
        plannedScope: [
          'Essential communication preferences (OTP, payment, security only).',
          'Language preference and accessibility display controls.',
          'Explicit exclusion of any standalone Citizen Notifications inbox.',
        ],
      },
    },
  },
  hi: {
    skipToWorkspace: 'नागरिक कार्यक्षेत्र पर जाएँ',
    portalSubtitle: 'नागरिक पोर्टल',
    modeBadge: 'फ्रंटएंड',
    languageGroupLabel: 'भाषा चुनें',
    openNavLabel: 'नागरिक नेविगेशन मेनू खोलें',
    closeNavLabel: 'नागरिक नेविगेशन मेनू बंद करें',
    sidebarNavLabel: 'नागरिक पोर्टल नेविगेशन',
    mobileNavLabel: 'मोबाइल नागरिक नेविगेशन',
    greetingPrefix: 'स्वागत है,',
    fallbackName: 'नागरिक',
    profileBadge: 'सत्र (केवल मेमोरी)',
    navItems: {
      dashboard: 'डैशबोर्ड',
      profile: 'मेरी प्रोफ़ाइल',
      family: 'परिवार के सदस्य',
      documents: 'मेरे दस्तावेज़',
      applications: 'मेरे आवेदन',
      schemes: 'स्वास्थ्य योजनाएं',
      hospitals: 'अस्पताल खोजें',
      verification: 'सदस्य सत्यापन',
      settings: 'खाता सेटिंग्स',
    },
    sidebarFooter: {
      publicHome: 'पब्लिक वेबसाइट',
      citizenLogin: 'नागरिक लॉगिन',
      isolationNote: 'अलग नागरिक पोर्टल — एडमिन और सुपर एडमिन पोर्टल से पूरी तरह पृथक।',
    },
    footerNotice:
      'CareNest एक स्वतंत्र स्वास्थ्य और बीमा सहायता प्लेटफ़ॉर्म है (किसी सरकारी संस्था से संबद्ध नहीं)।',
    footerNoGuarantee:
      'केवल फ्रंटएंड प्रदर्शन: कोई वास्तविक लॉगिन, भुगतान प्रोसेसिंग, पॉलिसी सक्रियण या कवरेज गारंटी नहीं।',
    overview: {
      pageTitle: 'नागरिक डैशबोर्ड',
      eyebrow: 'नागरिक कार्यक्षेत्र फ्रंटएंड',
      welcomeHeading: (name) => `नमस्ते, ${name}`,
      welcomeSubtitle:
        'अपने नागरिक कार्यक्षेत्र लेआउट, सत्यापन प्रक्रिया सारांश और आगामी CareNest मॉड्यूल की समीक्षा करें।',
      noticeTitle: 'केवल फ्रंटएंड प्रवेश',
      noticeBody:
        'यह डैशबोर्ड केवल फ्रंटएंड UI प्रीव्यू है जिसमें कोई लाइव बैकएंड, वास्तविक सत्र या सर्वर डेटाबेस नहीं है। कोई सत्यापन, भुगतान या बीमा कवरेज सक्रिय नहीं हुआ है।',
      fallbackBannerTitle: 'सुरक्षित फ़ॉलबैक प्रोफ़ाइल दिखाई जा रही है',
      fallbackBannerBody:
        'पृष्ठ रिफ्रेश करने या सीधे URL खोलने पर मेमोरी में रखा पंजीकरण डेटा साफ़ हो जाता है (localStorage में नहीं सहेजा जाता) । अपना नाम देखने के लिए पंजीकरण फ़ॉर्म भरें।',
      fallbackRegisterLink: 'पंजीकरण खोलें',
      cards: {
        verificationTitle: 'सदस्य प्रोफ़ाइल सत्यापन',
        verificationStatusBadge: 'प्रारंभ नहीं हुआ',
        verificationSummary:
          'अपनी आवश्यक प्रोफ़ाइल जानकारी पूर्ण करें और ₹50 एकमुश्त सत्यापन प्रक्रिया पर आगे बढ़ें।',
        verificationFootnote:
          'सत्यापन प्रक्रिया पूर्ण हुए बिना CareNest किसी प्रोफ़ाइल को सत्यापित नहीं दर्शाता।',
        paymentTitle: '₹50 पंजीकरण / भुगतान स्थिति',
        paymentStatusBadge: 'भुगतान शेष',
        paymentSummary:
          'आवश्यक प्रोफ़ाइल फ़ील्ड पूर्ण होने के बाद सदस्य सत्यापन अनुभाग में ₹50.00 एकमुश्त सत्यापन शुल्क का उपलब्ध है।',
        paymentFootnote:
          'बीमा प्रीमियम से पूरी तरह अलग; कोई भुगतान गेटवे सक्रिय नहीं है।',
        windowTitle: '30-दिन की सत्यापन समय-सीमा',
        windowBadge: 'भुगतान के बाद प्रारंभ',
        windowSummary:
          'सफल ₹50 सत्यापन भुगतान के बाद, सदस्यों के पास प्रोफ़ाइल सत्यापन पूर्ण करने के लिए भुगतान तिथि से 30 दिन होते हैं।',
        windowFootnote:
          'समय-सीमा = सफल भुगतान तिथि + 30 दिन (केवल फ्रंटएंड प्रदर्शन)।',
      },
      quickLinksHeading: 'नागरिक पोर्टल मॉड्यूल',
      quickLinksDescription:
        'अपनी प्रोफ़ाइल, परिवार के सदस्य, स्थानीय दस्तावेज़, ₹50 सत्यापन प्रक्रिया और खाता सेटिंग्स खोलें।',
      openPlaceholderLabel: 'मॉड्यूल खोलें',
      nextStepsHeading: 'आगामी चरणों में क्या जोड़ा जाएगा',
      nextStepsDescription:
        'इस नागरिक पोर्टल में आगे उपलब्ध होने वाली सुविधाओं का पारदर्शी क्रम।',
      nextSteps: [
        {
          title: 'प्रोफ़ाइल और परिवार सूची (फेज़ 3.4)',
          detail:
            'नागरिक प्रोफ़ाइल विवरण और परिवार के सदस्यों (स्वयं, जीवनसाथी, बच्चा, माता-पिता, भाई-बहन) का प्रबंधन।',
        },
        {
          title: 'दस्तावेज़ और ₹50 सत्यापन UI (फेज़ 3.5)',
          detail:
            'क्लाइंट-साइड दस्तावेज़ जाँच, सदस्य सत्यापन चेकलिस्ट और स्पष्ट रूप से चिह्नित ₹50 सत्यापन भुगतान ।',
        },
        {
          title: 'सहायता और आवश्यक खाता सेटिंग्स (फेज़ 3.6)',
          detail:
            'सहायता टिकट और केवल आवश्यक सुरक्षा प्राथमिकताएँ (OTP, भुगतान, सुरक्षा — कोई अलग नोटिफ़िकेशन मॉड्यूल नहीं)।',
        },
      ],
      coverageBoundaryTitle: 'कोई सक्रिय पॉलिसी या बीमा कवरेज नहीं दर्शाया गया',
      coverageBoundaryBody:
        'CareNest कोई नकली पॉलिसी सक्रियण, स्वीकृति की गारंटी या स्वतः बीमा कार्ड नहीं दिखाता। बीमा कार्ड जारी होना सदैव अंडरराइटिंग, बीमाकर्ता स्वीकृति और वास्तविक पॉलिसी सक्रियण पर निर्भर करता है।',
    },
    placeholder: {
      eyebrow: 'नागरिक पोर्टल · निर्धारित मॉड्यूल',
      statusBadgePrefix: 'निर्धारित चरण:',
      boundaryTitle: 'यह मॉड्यूल अभी लागू नहीं है (फेज़ 3.3 सीमा)',
      boundaryBody:
        'यह नेविगेशन मार्ग आगामी फेज़ 3 उप-चरण के लिए आरक्षित है। यहाँ कोई लाइव कार्य, अपलोड, भुगतान या भ्रामक सफलता स्थिति सक्रिय नहीं है।',
      plannedCapabilitiesHeading: 'अनुमोदित सूची में नियोजित क्षमताएँ',
      backToDashboard: 'डैशबोर्ड अवलोकन पर लौटें',
      breadcrumbDashboard: 'डैशबोर्ड',
    },
    modules: {
      profile: {
        key: 'profile',
        routePath: '/dashboard/profile',
        phaseTag: 'Phase 3.4',
        title: 'मेरी प्रोफ़ाइल',
        shortDescription: 'नागरिक पहचान विवरण और आवश्यक सुरक्षा प्राथमिकताएँ देखें व संपादित करें।',
        plannedScope: [
          'केवल-पढ़ने योग्य नागरिक पहचान सारांश (मेरी प्रोफ़ाइल)।',
          'अंग्रेज़ी/हिंदी समर्थन के साथ Zod-सत्यापित प्रोफ़ाइल संपादन फ़ॉर्म।',
          'आवश्यक संचार दृश्यता (केवल OTP, भुगतान, सुरक्षा)।',
        ],
      },
      family: {
        key: 'family',
        routePath: '/dashboard/family',
        phaseTag: 'Phase 3.4',
        title: 'परिवार के सदस्य',
        shortDescription: 'स्वयं, जीवनसाथी, बच्चा, माता-पिता और भाई-बहन संबंधों के अंतर्गत परिवार प्रबंधित करें।',
        plannedScope: [
          'परिवार के सदस्यों की सूची और व्यक्तिगत विवरण दृश्य।',
          'स्वयं, जीवनसाथी, बच्चा, माता-पिता या भाई-बहन संबंध के साथ सदस्य जोड़ने का फ़ॉर्म।',
          'प्रत्येक सदस्य के लिए सत्यापन तत्परता संकेतक।',
        ],
      },
      documents: {
        key: 'documents',
        routePath: '/dashboard/documents',
        phaseTag: 'Phase 3.5',
        title: 'मेरे दस्तावेज़',
        shortDescription: 'आवश्यक सत्यापन दस्तावेज़ और क्लाइंट-साइड अपलोड जाँच देखें।',
        plannedScope: [
          'स्पष्ट सत्यापन स्थिति बैज के साथ दस्तावेज़ सूची।',
          'क्लाइंट-साइड फ़ाइल प्रकार व आकार जाँच UI (कोई सर्वर अपलोड नहीं)।',
          'सदस्य प्रोफ़ाइल सत्यापन से जुड़ी दस्तावेज़ चेकलिस्ट।',
        ],
      },
      verification: {
        key: 'verification',
        routePath: '/dashboard/verification',
        phaseTag: 'Phase 3.5',
        title: 'सदस्य सत्यापन',
        shortDescription: '₹50 एकमुश्त प्रोफ़ाइल सत्यापन प्रक्रिया और 30-दिन की समय-सीमा ट्रैक करें।',
        plannedScope: [
          'सदस्य सत्यापन स्थिति और विस्तृत चेकलिस्ट विवरण।',
          'स्पष्ट रूप से चिह्नित ₹50 पंजीकरण भुगतान UI (बीमा प्रीमियम से अलग) ।',
          'वॉटरमार्क युक्त रसीद और 30-दिन की समय-सीमा ट्रैकिंग।',
        ],
      },
      settings: {
        key: 'settings',
        routePath: '/dashboard/settings',
        phaseTag: 'Phase 3.6',
        title: 'खाता सेटिंग्स',
        shortDescription: 'आवश्यक OTP, भुगतान रसीद और खाता सुरक्षा सेटिंग्स प्रबंधित करें।',
        plannedScope: [
          'आवश्यक संचार प्राथमिकताएँ (केवल OTP, भुगतान, सुरक्षा)।',
          'भाषा और सुगम्यता प्रदर्शन नियंत्रण।',
          'किसी भी अलग नागरिक नोटिफ़िकेशन इनबॉक्स का स्पष्ट बहिष्करण।',
        ],
      },
    },
  },
};
