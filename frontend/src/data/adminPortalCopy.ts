import type { SupportedLanguage } from '@/context';

export type AdminLoginErrorKey =
  | 'staffIdRequired'
  | 'staffIdMin'
  | 'passcodeRequired'
  | 'passcodeMin';

export interface AdminPortalLocaleCopy {
  readonly common: {
    readonly languageGroupLabel: string;
    readonly demoBadge: string;
    readonly notProductionSecurityNote: string;
    readonly backToPublicSite: string;
    readonly simulateExpiryButton: string;
    readonly logoutButton: string;
    readonly logoutModalTitle: string;
    readonly logoutModalDescription: string;
    readonly logoutModalBody: string;
    readonly logoutModalCancel: string;
    readonly logoutModalConfirm: string;
    readonly openMenuLabel: string;
    readonly closeMenuLabel: string;
    readonly skipToWorkspace: string;
    readonly footerNotice: string;
  };
  readonly adminPortal: {
    readonly portalTitle: string;
    readonly scopeBadge: string;
    readonly sidebarNavLabel: string;
    readonly mobileNavLabel: string;
    readonly isolationNote: string;
    readonly nav: {
      readonly dashboard: string;
      readonly applications: string;
      readonly profile: string;
    };
  };
  readonly superAdminPortal: {
    readonly portalTitle: string;
    readonly scopeBadge: string;
    readonly sidebarNavLabel: string;
    readonly mobileNavLabel: string;
    readonly isolationNote: string;
    readonly nav: {
      readonly dashboard: string;
      readonly admins: string;
      readonly assignments: string;
      readonly applications: string;
      readonly auditLogs: string;
      readonly settings: string;
      readonly profile: string;
    };
  };
  readonly login: {
    readonly adminPageTitle: string;
    readonly adminEyebrow: string;
    readonly adminHeading: string;
    readonly adminSubtitle: string;
    readonly adminIdLabel: string;
    readonly adminIdPlaceholder: string;
    readonly adminSubmitButton: string;
    readonly superAdminPageTitle: string;
    readonly superAdminEyebrow: string;
    readonly superAdminHeading: string;
    readonly superAdminSubtitle: string;
    readonly superAdminIdLabel: string;
    readonly superAdminIdPlaceholder: string;
    readonly superAdminSubmitButton: string;
    readonly passcodeLabel: string;
    readonly passcodePlaceholder: string;
    readonly passcodeHint: string;
    readonly demoAlertTitle: string;
    readonly demoAlertBody: string;
    readonly loggedOutBannerTitle: string;
    readonly loggedOutBannerBody: string;
    readonly expiredBannerTitle: string;
    readonly expiredBannerBody: string;
    readonly alreadyActiveAdminNotice: string;
    readonly alreadyActiveSuperAdminNotice: string;
    readonly continueToWorkspace: string;
    readonly validationErrors: Record<AdminLoginErrorKey, string>;
  };
  readonly accessStates: {
    readonly accessDeniedPageTitle: string;
    readonly accessDeniedBadge: string;
    readonly accessDeniedHeading: string;
    readonly accessDeniedAdminToSuperBody: string;
    readonly accessDeniedSuperToAdminBody: string;
    readonly returnToActivePortal: string;
    readonly signOutToSwitchRole: string;
    readonly sessionExpiredPageTitle: string;
    readonly sessionExpiredBadge: string;
    readonly sessionExpiredHeading: string;
    readonly sessionExpiredBody: string;
    readonly returnToAdminLogin: string;
    readonly returnToSuperAdminLogin: string;
  };
  readonly reserved: {
    readonly badgePrefix: string;
    readonly noticeTitle: string;
    readonly noticeBody: string;
    readonly currentPathLabel: string;
  };
}

/**
 * Bilingual English & Hindi copy for CareNest Phase 5.1 Admin & Super Admin Foundation.
 * Reuses the existing LanguageProvider / SupportedLanguage system.
 */
export const ADMIN_PORTAL_COPY: Record<SupportedLanguage, AdminPortalLocaleCopy> = {
  en: {
    common: {
      languageGroupLabel: 'Select display language',
      demoBadge: 'Frontend Demo Only',
      notProductionSecurityNote:
        'Frontend-only role demonstration: route guards illustrate portal boundaries and are not production security enforcement.',
      backToPublicSite: 'Public Website',
      simulateExpiryButton: 'Simulate Session Expiry (Demo)',
      logoutButton: 'Log Out (Demo)',
      logoutModalTitle: 'Confirm Administrative Logout (Demo)',
      logoutModalDescription: 'Ends the current frontend administrative demo session in this tab.',
      logoutModalBody:
        'Logging out clears the administrative demo session marker and blocks protected portal routes until you sign in again.',
      logoutModalCancel: 'Cancel',
      logoutModalConfirm: 'Confirm Logout',
      openMenuLabel: 'Open portal navigation menu',
      closeMenuLabel: 'Close portal navigation menu',
      skipToWorkspace: 'Skip to portal workspace',
      footerNotice:
        'CareNest Administrative Portal (Frontend Demonstration) — separate from Citizen Portal. No live backend, database, or official approvals are active.',
    },
    adminPortal: {
      portalTitle: 'Admin Portal',
      scopeBadge: 'District + Scheme Scope (Demo)',
      sidebarNavLabel: 'Admin portal navigation',
      mobileNavLabel: 'Mobile admin portal navigation',
      isolationNote:
        'Isolated Admin workspace — strictly separate from Citizen Portal and Super Admin Governance.',
      nav: {
        dashboard: 'Dashboard',
        applications: 'Applications',
        profile: 'Admin Profile',
      },
    },
    superAdminPortal: {
      portalTitle: 'Super Admin Portal',
      scopeBadge: 'Platform Governance (Demo)',
      sidebarNavLabel: 'Super Admin portal navigation',
      mobileNavLabel: 'Mobile Super Admin portal navigation',
      isolationNote:
        'Isolated Super Admin Governance workspace — strictly separate from Citizen and District Admin portals.',
      nav: {
        dashboard: 'Dashboard',
        admins: 'Admin Management',
        assignments: 'Assignments',
        applications: 'Application Oversight',
        auditLogs: 'Audit Logs',
        settings: 'Platform Settings',
        profile: 'Super Admin Profile',
      },
    },
    login: {
      adminPageTitle: 'Admin Portal Login',
      adminEyebrow: 'CareNest Operations · Separate Admin Entry',
      adminHeading: 'Admin Portal Login',
      adminSubtitle:
        'Sign in to the frontend demonstration Admin Portal (District + Scheme operational scope).',
      adminIdLabel: 'Demo Admin Staff ID',
      adminIdPlaceholder: 'e.g. ADM-DL-01',
      adminSubmitButton: 'Enter Admin Portal (Demo)',
      superAdminPageTitle: 'Super Admin Portal Login',
      superAdminEyebrow: 'CareNest Governance · Separate Super Admin Entry',
      superAdminHeading: 'Super Admin Portal Login',
      superAdminSubtitle:
        'Sign in to the frontend demonstration Super Admin Portal (platform-level governance oversight).',
      superAdminIdLabel: 'Demo Super Admin ID',
      superAdminIdPlaceholder: 'e.g. SUP-GOV-01',
      superAdminSubmitButton: 'Enter Super Admin Portal (Demo)',
      passcodeLabel: 'Demo Access Passcode',
      passcodePlaceholder: 'Enter any 6+ character demo passcode',
      passcodeHint: 'Frontend demonstration only — entered values are never sent to a server or saved in storage.',
      demoAlertTitle: 'Frontend-Only Administrative Authentication Demo',
      demoAlertBody:
        'This login screen simulates role-based portal entry locally in your browser. No real credentials, identity verification, or backend authentication is performed.',
      loggedOutBannerTitle: 'Administrative Demo Session Signed Out',
      loggedOutBannerBody:
        'Your previous administrative demo session was cleared. Sign in below to enter the portal again.',
      expiredBannerTitle: 'Simulated Administrative Session Expired',
      expiredBannerBody:
        'Your simulated administrative session expired and protected routes were blocked. Sign in again to continue.',
      alreadyActiveAdminNotice: 'An Admin demo session is currently active in this tab.',
      alreadyActiveSuperAdminNotice: 'A Super Admin demo session is currently active in this tab.',
      continueToWorkspace: 'Continue to Active Portal',
      validationErrors: {
        staffIdRequired: 'Please enter a demo administrative ID.',
        staffIdMin: 'Administrative ID must be at least 3 characters.',
        passcodeRequired: 'Please enter a demo access passcode.',
        passcodeMin: 'Demo passcode must be at least 6 characters.',
      },
    },
    accessStates: {
      accessDeniedPageTitle: 'Access Denied | CareNest',
      accessDeniedBadge: '403 · Role Boundary Enforced (Demo)',
      accessDeniedHeading: 'Access Denied — Restricted Role Area',
      accessDeniedAdminToSuperBody:
        'Your current session is signed in as a District + Scheme Admin. Admin sessions cannot access Super Admin Governance routes or settings.',
      accessDeniedSuperToAdminBody:
        'Your current session is signed in as Super Admin Governance. Admin-only operational routes are isolated from Super Admin sessions.',
      returnToActivePortal: 'Return to My Active Portal',
      signOutToSwitchRole: 'Log Out to Switch Role',
      sessionExpiredPageTitle: 'Administrative Session Expired | CareNest',
      sessionExpiredBadge: 'Session Expired (Demo)',
      sessionExpiredHeading: 'Simulated Administrative Session Expired',
      sessionExpiredBody:
        'Your frontend administrative demo session has expired. Protected portal routes are blocked until you sign in again.',
      returnToAdminLogin: 'Return to Admin Login',
      returnToSuperAdminLogin: 'Return to Super Admin Login',
    },
    reserved: {
      badgePrefix: 'Scheduled for',
      noticeTitle: 'Phase 5.1 Foundation Shell — Module Scheduled Next',
      noticeBody:
        'This route is registered and role-protected inside the Phase 5.1 portal shell. Operational data, tables, and workflows for this screen will be implemented in its approved sub-phase.',
      currentPathLabel: 'Registered route path',
    },
  },
  hi: {
    common: {
      languageGroupLabel: 'प्रदर्शन भाषा चुनें',
      demoBadge: 'केवल फ्रंटएंड डेमो',
      notProductionSecurityNote:
        'केवल फ्रंटएंड भूमिका प्रदर्शन: रूट गार्ड पोर्टल सीमाएँ दर्शाते हैं और वास्तविक उत्पादन सुरक्षा नहीं हैं।',
      backToPublicSite: 'पब्लिक वेबसाइट',
      simulateExpiryButton: 'सत्र समाप्ति सिम्युलेट करें (डेमो)',
      logoutButton: 'लॉग आउट (डेमो)',
      logoutModalTitle: 'प्रशासनिक लॉग आउट की पुष्टि करें (डेमो)',
      logoutModalDescription: 'इस टैब में वर्तमान फ्रंटएंड प्रशासनिक डेमो सत्र समाप्त करता है।',
      logoutModalBody:
        'लॉग आउट करने से प्रशासनिक डेमो सत्र मार्कर साफ़ हो जाता है और पुनः साइन इन करने तक संरक्षित पोर्टल रूट अवरुद्ध हो जाते हैं।',
      logoutModalCancel: 'रद्द करें',
      logoutModalConfirm: 'लॉग आउट की पुष्टि करें',
      openMenuLabel: 'पोर्टल नेविगेशन मेनू खोलें',
      closeMenuLabel: 'पोर्टल नेविगेशन मेनू बंद करें',
      skipToWorkspace: 'पोर्टल कार्यक्षेत्र पर जाएँ',
      footerNotice:
        'CareNest प्रशासनिक पोर्टल (फ्रंटएंड प्रदर्शन) — नागरिक पोर्टल से पृथक। कोई लाइव बैकएंड, डेटाबेस या आधिकारिक स्वीकृति सक्रिय नहीं है।',
    },
    adminPortal: {
      portalTitle: 'एडमिन पोर्टल',
      scopeBadge: 'जिला + योजना दायरा (डेमो)',
      sidebarNavLabel: 'एडमिन पोर्टल नेविगेशन',
      mobileNavLabel: 'मोबाइल एडमिन पोर्टल नेविगेशन',
      isolationNote:
        'पृथक एडमिन कार्यक्षेत्र — नागरिक पोर्टल और सुपर एडमिन गवर्नेंस से पूरी तरह अलग।',
      nav: {
        dashboard: 'डैशबोर्ड',
        applications: 'आवेदन',
        profile: 'एडमिन प्रोफ़ाइल',
      },
    },
    superAdminPortal: {
      portalTitle: 'सुपर एडमिन पोर्टल',
      scopeBadge: 'प्लेटफ़ॉर्म गवर्नेंस (डेमो)',
      sidebarNavLabel: 'सुपर एडमिन पोर्टल नेविगेशन',
      mobileNavLabel: 'मोबाइल सुपर एडमिन पोर्टल नेविगेशन',
      isolationNote:
        'पृथक सुपर एडमिन गवर्नेंस कार्यक्षेत्र — नागरिक और जिला एडमिन पोर्टल से पूरी तरह अलग।',
      nav: {
        dashboard: 'डैशबोर्ड',
        admins: 'एडमिन प्रबंधन',
        assignments: 'असाइनमेंट',
        applications: 'आवेदन निगरानी',
        auditLogs: 'ऑडिट लॉग्स',
        settings: 'प्लेटफ़ॉर्म सेटिंग्स',
        profile: 'सुपर एडमिन प्रोफ़ाइल',
      },
    },
    login: {
      adminPageTitle: 'एडमिन पोर्टल लॉगिन',
      adminEyebrow: 'CareNest संचालन · पृथक एडमिन प्रवेश',
      adminHeading: 'एडमिन पोर्टल लॉगिन',
      adminSubtitle:
        'फ्रंटएंड प्रदर्शन एडमिन पोर्टल (जिला + योजना संचालन दायरा) में प्रवेश करें।',
      adminIdLabel: 'डेमो एडमिन स्टाफ आईडी',
      adminIdPlaceholder: 'उदा. ADM-DL-01',
      adminSubmitButton: 'एडमिन पोर्टल में प्रवेश करें (डेमो)',
      superAdminPageTitle: 'सुपर एडमिन पोर्टल लॉगिन',
      superAdminEyebrow: 'CareNest गवर्नेंस · पृथक सुपर एडमिन प्रवेश',
      superAdminHeading: 'सुपर एडमिन पोर्टल लॉगिन',
      superAdminSubtitle:
        'फ्रंटएंड प्रदर्शन सुपर एडमिन पोर्टल (प्लेटफ़ॉर्म-स्तरीय गवर्नेंस निगरानी) में प्रवेश करें।',
      superAdminIdLabel: 'डेमो सुपर एडमिन आईडी',
      superAdminIdPlaceholder: 'उदा. SUP-GOV-01',
      superAdminSubmitButton: 'सुपर एडमिन पोर्टल में प्रवेश करें (डेमो)',
      passcodeLabel: 'डेमो एक्सेस पासकोड',
      passcodePlaceholder: 'कोई भी 6+ अक्षरों का डेमो पासकोड दर्ज करें',
      passcodeHint: 'केवल फ्रंटएंड प्रदर्शन — दर्ज किए गए मान सर्वर पर नहीं भेजे जाते और स्टोरेज में नहीं सहेजे जाते।',
      demoAlertTitle: 'केवल फ्रंटएंड प्रशासनिक प्रमाणीकरण डेमो',
      demoAlertBody:
        'यह लॉगिन पृष्ठ आपके ब्राउज़र में स्थानीय रूप से भूमिका-आधारित प्रवेश का प्रदर्शन करता है। कोई वास्तविक क्रेडेंशियल या बैकएंड प्रमाणीकरण नहीं होता।',
      loggedOutBannerTitle: 'प्रशासनिक डेमो सत्र लॉग आउट किया गया',
      loggedOutBannerBody:
        'आपका पिछला प्रशासनिक डेमो सत्र साफ़ कर दिया गया है। पुनः प्रवेश के लिए नीचे साइन इन करें।',
      expiredBannerTitle: 'सिम्युलेटेड प्रशासनिक सत्र समाप्त हो गया',
      expiredBannerBody:
        'आपका सिम्युलेटेड प्रशासनिक सत्र समाप्त हो गया और संरक्षित रूट अवरुद्ध कर दिए गए। जारी रखने के लिए पुनः साइन इन करें।',
      alreadyActiveAdminNotice: 'इस टैब में एक एडमिन डेमो सत्र पहले से सक्रिय है।',
      alreadyActiveSuperAdminNotice: 'इस टैब में एक सुपर एडमिन डेमो सत्र पहले से सक्रिय है।',
      continueToWorkspace: 'सक्रिय पोर्टल पर जारी रखें',
      validationErrors: {
        staffIdRequired: 'कृपया डेमो प्रशासनिक आईडी दर्ज करें।',
        staffIdMin: 'प्रशासनिक आईडी कम से कम 3 अक्षरों की होनी चाहिए।',
        passcodeRequired: 'कृपया डेमो एक्सेस पासकोड दर्ज करें।',
        passcodeMin: 'डेमो पासकोड कम से कम 6 अक्षरों का होना चाहिए।',
      },
    },
    accessStates: {
      accessDeniedPageTitle: 'प्रवेश अस्वीकृत | CareNest',
      accessDeniedBadge: '403 · भूमिका सीमा लागू (डेमो)',
      accessDeniedHeading: 'प्रवेश अस्वीकृत — प्रतिबंधित भूमिका क्षेत्र',
      accessDeniedAdminToSuperBody:
        'आपका वर्तमान सत्र जिला + योजना एडमिन के रूप में सक्रिय है। एडमिन सत्र सुपर एडमिन गवर्नेंस रूट या सेटिंग्स नहीं खोल सकते।',
      accessDeniedSuperToAdminBody:
        'आपका वर्तमान सत्र सुपर एडमिन गवर्नेंस के रूप में सक्रिय है। केवल-एडमिन संचालन रूट सुपर एडमिन सत्र से पृथक हैं।',
      returnToActivePortal: 'अपने सक्रिय पोर्टल पर लौटें',
      signOutToSwitchRole: 'भूमिका बदलने के लिए लॉग आउट करें',
      sessionExpiredPageTitle: 'प्रशासनिक सत्र समाप्त | CareNest',
      sessionExpiredBadge: 'सत्र समाप्त (डेमो)',
      sessionExpiredHeading: 'सिम्युलेटेड प्रशासनिक सत्र समाप्त हो गया',
      sessionExpiredBody:
        'आपका फ्रंटएंड प्रशासनिक डेमो सत्र समाप्त हो गया है। पुनः साइन इन करने तक संरक्षित पोर्टल रूट अवरुद्ध हैं।',
      returnToAdminLogin: 'एडमिन लॉगिन पर लौटें',
      returnToSuperAdminLogin: 'सुपर एडमिन लॉगिन पर लौटें',
    },
    reserved: {
      badgePrefix: 'निर्धारित चरण:',
      noticeTitle: 'फेज़ 5.1 आधार शेल — मॉड्यूल आगामी चरण में निर्धारित',
      noticeBody:
        'यह रूट फेज़ 5.1 पोर्टल शेल में पंजीकृत और भूमिका-संरक्षित है। इस पृष्ठ का डेटा और कार्यप्रवाह इसके अनुमोदित उप-चरण में लागू किया जाएगा।',
      currentPathLabel: 'पंजीकृत रूट पथ',
    },
  },
};
