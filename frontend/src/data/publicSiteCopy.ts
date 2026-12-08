import type { SupportedLanguage } from '@/context';
import { PLATFORM_DISCLOSURES } from '@/constants';

export interface PublicSiteLocaleCopy {
  readonly disclosures: {
    readonly independentPlatform: string;
    readonly noGovernmentAffiliation: string;
    readonly noUnverifiedInsurerPartnership: string;
    readonly noOutcomeGuarantee: string;
    readonly separateVerificationFee: string;
    readonly verificationDeadline: string;
    readonly conditionalCardIssuance: string;
    readonly verifiedHospitalsOnly: string;
    readonly ownerApprovedSchemesOnly: string;
    readonly noStandaloneNotifications: string;
  };
  readonly layout: {
    readonly skipToMain: string;
    readonly brandSubtitle: string;
    readonly languageGroupLabel: string;
    readonly primaryNavAria: string;
    readonly mobileNavAria: string;
    readonly openMenuAria: string;
    readonly closeMenuAria: string;
    readonly nav: {
      readonly home: string;
      readonly plans: string;
      readonly schemes: string;
      readonly howItWorks: string;
      readonly about: string;
      readonly faqs: string;
      readonly contact: string;
    };
    readonly comparePlansCta: string;
    readonly citizenPortalCta: string;
    readonly hospitalFinderLabel: string;
    readonly footer: {
      readonly descriptionTail: string;
      readonly publicHeading: string;
      readonly legalHeading: string;
      readonly portalsHeading: string;
      readonly aboutUs: string;
      readonly insurancePlans: string;
      readonly healthSchemes: string;
      readonly contactUs: string;
      readonly privacyPolicy: string;
      readonly terms: string;
      readonly disclaimer: string;
      readonly refundPolicy: string;
      readonly dataProtection: string;
      readonly securityInfo: string;
      readonly citizenLogin: string;
      readonly citizenRegister: string;
      readonly adminPortal: string;
      readonly superAdminPortal: string;
    };
  };
  readonly simulationBanner: {
    readonly ariaLabel: string;
    readonly modeLabel: string;
    readonly disclaimerText: string;
  };
  readonly errorBoundary: {
    readonly title: string;
    readonly body: string;
    readonly retryButton: string;
  };
  readonly notFound: {
    readonly pageTitle: string;
    readonly badge: string;
    readonly heading: string;
    readonly requestedPathLabel: string;
    readonly description: string;
    readonly returnHome: string;
    readonly goBack: string;
    readonly returnCitizenDashboard: string;
    readonly returnAdminDashboard: string;
    readonly returnSuperAdminDashboard: string;
    readonly helpfulLinksLabel: string;
    readonly plansLink: string;
    readonly schemesLink: string;
    readonly contactLink: string;
  };
  readonly legalChrome: {
    readonly home: string;
    readonly legalInfo: string;
    readonly eyebrow: string;
    readonly effectiveLabel: string;
    readonly lastReviewedLabel: string;
    readonly onThisPage: string;
    readonly allDocuments: string;
    readonly keyTakeaways: string;
    readonly noticeTitle: string;
    readonly contactLink: string;
    readonly noticeSuffix: string;
  };
}

export const PUBLIC_SITE_COPY: Record<SupportedLanguage, PublicSiteLocaleCopy> = {
  en: {
    disclosures: PLATFORM_DISCLOSURES,
    layout: {
      skipToMain: 'Skip to main content',
      brandSubtitle: 'Independent Assistance Platform',
      languageGroupLabel: 'Select display language',
      primaryNavAria: 'Primary navigation',
      mobileNavAria: 'Mobile navigation',
      openMenuAria: 'Open navigation menu',
      closeMenuAria: 'Close navigation menu',
      nav: {
        home: 'Home',
        plans: 'Plans',
        schemes: 'Schemes',
        howItWorks: 'How It Works',
        about: 'About',
        faqs: 'FAQs',
        contact: 'Contact',
      },
      comparePlansCta: 'Compare Plans',
      citizenPortalCta: 'Citizen Portal',
      hospitalFinderLabel: 'Hospital Finder',
      footer: {
        descriptionTail:
          'Structured health-plan comparison, owner-approved scheme guidance, and transparent verification workflows.',
        publicHeading: 'Public Website',
        legalHeading: 'Legal & Compliance',
        portalsHeading: 'Isolated Portals',
        aboutUs: 'About Us',
        insurancePlans: 'Insurance Plans',
        healthSchemes: 'Health Schemes',
        contactUs: 'Contact Us',
        privacyPolicy: 'Privacy Policy',
        terms: 'Terms & Conditions',
        disclaimer: 'Platform Disclaimer',
        refundPolicy: 'Refund & Cancellation Policy',
        dataProtection: 'Data Protection Information',
        securityInfo: 'Security Information',
        citizenLogin: 'Citizen Login',
        citizenRegister: 'Citizen Registration',
        adminPortal: 'Admin Portal',
        superAdminPortal: 'Super Admin Portal',
      },
    },
    simulationBanner: {
      ariaLabel: 'Platform disclosure',
      modeLabel: 'Healthcare Assistance Portal',
      disclaimerText: `${PLATFORM_DISCLOSURES.independentPlatform} ${PLATFORM_DISCLOSURES.noGovernmentAffiliation} ${PLATFORM_DISCLOSURES.separateVerificationFee}`,
    },
    errorBoundary: {
      title: 'Application Display Error',
      body: 'Swasth Bharat Yojna encountered an unexpected interface error. No user data or transactions were affected.',
      retryButton: 'Try reloading view',
    },
    notFound: {
      pageTitle: 'Page Not Found',
      badge: 'HTTP 404 — Page Not Found',
      heading: 'We Could Not Find That Page',
      requestedPathLabel: 'Requested path:',
      description:
        'The page you are looking for does not exist or may have moved. Use the options below to continue navigating Swasth Bharat Yojna.',
      returnHome: 'Return to Home',
      goBack: 'Go Back',
      returnCitizenDashboard: 'Return to Citizen Dashboard',
      returnAdminDashboard: 'Return to Admin Dashboard',
      returnSuperAdminDashboard: 'Return to Super Admin Dashboard',
      helpfulLinksLabel: 'Popular destinations:',
      plansLink: 'Insurance Plans',
      schemesLink: 'Health Schemes',
      contactLink: 'Contact Support',
    },
    legalChrome: {
      home: 'Home',
      legalInfo: 'Legal & Information',
      eyebrow: 'Legal & Compliance',
      effectiveLabel: 'Effective:',
      lastReviewedLabel: 'Last Reviewed:',
      onThisPage: 'On This Page',
      allDocuments: 'All Legal Documents',
      keyTakeaways: 'Key Takeaways',
      noticeTitle: 'Platform Information Notice',
      contactLink: 'Contact Swasth Bharat Yojna',
      noticeSuffix: 'with compliance or privacy questions.',
    },
  },
  hi: {
    disclosures: {
      independentPlatform:
        'Swasth Bharat Yojna एक स्वतंत्र स्वास्थ्य देखभाल और बीमा सहायता प्लेटफ़ॉर्म है।',
      noGovernmentAffiliation:
        'Swasth Bharat Yojna किसी भी सरकारी प्राधिकरण या सार्वजनिक एजेंसी से संबद्ध, समर्थित या उसकी ओर से कार्यरत नहीं है।',
      noUnverifiedInsurerPartnership:
        'Swasth Bharat Yojna बिना सत्यापित प्रमाण के किसी भी बीमाकर्ता साझेदारी का दावा या संकेत नहीं करता।',
      noOutcomeGuarantee:
        'Swasth Bharat Yojna बीमा स्वीकृति, पॉलिसी कवरेज या दावा निपटान की कोई गारंटी नहीं देता।',
      separateVerificationFee:
        '₹50 का एकमुश्त सदस्य प्रोफ़ाइल सत्यापन शुल्क बीमा प्रीमियम भुगतान से पूरी तरह अलग है।',
      verificationDeadline:
        'पंजीकरण भुगतान सफल होने के 30 दिनों के भीतर सदस्य प्रोफ़ाइल सत्यापन पूरा करना अनिवार्य है।',
      conditionalCardIssuance:
        'बीमा कार्ड जारी होना आवश्यक अंडरराइटिंग, बीमाकर्ता स्वीकृति और वास्तविक पॉलिसी सक्रियण पर निर्भर करता है।',
      verifiedHospitalsOnly:
        'केवल सत्यापित अस्पताल जानकारी ही सत्यापित रूप में दिखाई जाती है; Swasth Bharat Yojna सूचीबद्ध अस्पतालों को स्वतः कैशलेस या नेटवर्क अस्पताल नहीं बताता।',
      ownerApprovedSchemesOnly:
        'सक्रिय रूप में दिखाए जाने से पहले योजना रिकॉर्ड का सत्यापित और स्वामी-अनुमोदित होना आवश्यक है।',
      noStandaloneNotifications:
        'नागरिक सूचनाएँ एक अलग मॉड्यूल के रूप में शामिल नहीं हैं; केवल आवश्यक OTP, भुगतान और सुरक्षा संचार समर्थित हैं।',
    },
    layout: {
      skipToMain: 'मुख्य सामग्री पर जाएँ',
      brandSubtitle: 'स्वतंत्र सहायता प्लेटफ़ॉर्म',
      languageGroupLabel: 'प्रदर्शन भाषा चुनें',
      primaryNavAria: 'मुख्य नेविगेशन',
      mobileNavAria: 'मोबाइल नेविगेशन',
      openMenuAria: 'नेविगेशन मेनू खोलें',
      closeMenuAria: 'नेविगेशन मेनू बंद करें',
      nav: {
        home: 'होम',
        plans: 'योजनाएँ (प्लान)',
        schemes: 'स्वास्थ्य योजनाएँ',
        howItWorks: 'यह कैसे काम करता है',
        about: 'हमारे बारे में',
        faqs: 'सामान्य प्रश्न',
        contact: 'संपर्क करें',
      },
      comparePlansCta: 'प्लान तुलना करें',
      citizenPortalCta: 'नागरिक पोर्टल',
      hospitalFinderLabel: 'अस्पताल खोजें',
      footer: {
        descriptionTail:
          'संरचित स्वास्थ्य-योजना तुलना, स्वामी-अनुमोदित योजना मार्गदर्शन और पारदर्शी सत्यापन प्रक्रियाएँ।',
        publicHeading: 'सार्वजनिक वेबसाइट',
        legalHeading: 'कानूनी और अनुपालन',
        portalsHeading: 'पृथक पोर्टल',
        aboutUs: 'हमारे बारे में',
        insurancePlans: 'बीमा प्लान',
        healthSchemes: 'स्वास्थ्य योजनाएँ',
        contactUs: 'संपर्क करें',
        privacyPolicy: 'गोपनीयता नीति',
        terms: 'नियम एवं शर्तें',
        disclaimer: 'प्लेटफ़ॉर्म अस्वीकरण',
        refundPolicy: 'धनवापसी और रद्दीकरण नीति',
        dataProtection: 'डेटा सुरक्षा जानकारी',
        securityInfo: 'सुरक्षा जानकारी',
        citizenLogin: 'नागरिक लॉगिन',
        citizenRegister: 'नागरिक पंजीकरण',
        adminPortal: 'एडमिन पोर्टल',
        superAdminPortal: 'सुपर एडमिन पोर्टल',
      },
    },
    simulationBanner: {
      ariaLabel: 'प्लेटफ़ॉर्म प्रकटीकरण',
      modeLabel: 'स्वतंत्र प्लेटफ़ॉर्म',
      disclaimerText:
        'Swasth Bharat Yojna एक स्वतंत्र स्वास्थ्य देखभाल और बीमा सहायता प्लेटफ़ॉर्म है। हम किसी भी सरकारी प्राधिकरण से संबद्ध नहीं हैं और ₹50 का सदस्य प्रोफ़ाइल सत्यापन शुल्क बीमा प्रीमियम से अलग है।',
    },
    errorBoundary: {
      title: 'एप्लिकेशन प्रदर्शन त्रुटि',
      body: 'Swasth Bharat Yojna में एक अनपेक्षित इंटरफ़ेस त्रुटि हुई। कोई भी उपयोगकर्ता डेटा या लेनदेन प्रभावित नहीं हुआ है।',
      retryButton: 'दृश्य पुनः लोड करने का प्रयास करें',
    },
    notFound: {
      pageTitle: 'पृष्ठ नहीं मिला',
      badge: 'HTTP 404 — पृष्ठ नहीं मिला',
      heading: 'यह पृष्ठ उपलब्ध नहीं है',
      requestedPathLabel: 'अनुरोधित पथ:',
      description:
        'आप जो पृष्ठ खोज रहे हैं वह मौजूद नहीं है या स्थानांतरित हो गया है। Swasth Bharat Yojna पर आगे बढ़ने के लिए नीचे दिए गए विकल्पों का उपयोग करें।',
      returnHome: 'होम पर लौटें',
      goBack: 'पीछे जाएँ',
      returnCitizenDashboard: 'नागरिक डैशबोर्ड पर लौटें',
      returnAdminDashboard: 'एडमिन डैशबोर्ड पर लौटें',
      returnSuperAdminDashboard: 'सुपर एडमिन डैशबोर्ड पर लौटें',
      helpfulLinksLabel: 'उपयोगी लिंक:',
      plansLink: 'बीमा प्लान',
      schemesLink: 'स्वास्थ्य योजनाएँ',
      contactLink: 'सहायता से संपर्क करें',
    },
    legalChrome: {
      home: 'होम',
      legalInfo: 'कानूनी और जानकारी',
      eyebrow: 'कानूनी और अनुपालन',
      effectiveLabel: 'प्रभावी तिथि:',
      lastReviewedLabel: 'अंतिम समीक्षा:',
      onThisPage: 'इस पृष्ठ पर',
      allDocuments: 'सभी कानूनी दस्तावेज़',
      keyTakeaways: 'मुख्य बिंदु',
      noticeTitle: 'स्वतंत्र प्लेटफ़ॉर्म सूचना',
      contactLink: 'Swasth Bharat Yojna से संपर्क करें',
      noticeSuffix: '— अनुपालन या गोपनीयता प्रश्नों के लिए।',
    },
  },
};
