import type { SupportedLanguage } from '@/context';

export type AdminLoginErrorKey =
  | 'staffIdRequired'
  | 'staffIdMin'
  | 'passcodeRequired'
  | 'passcodeMin';

export interface AdminPortalLocaleCopy {
  readonly common: {
    readonly languageGroupLabel: string;
    readonly badge: string;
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
      readonly schemes: string;
      readonly hospitals: string;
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
      readonly schemes: string;
      readonly hospitals: string;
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
    readonly alertTitle: string;
    readonly alertBody: string;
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
 * Bilingual English & Hindi copy for Swasth Bharat Yojna Phase 5.1 Admin & Super Admin Foundation.
 * Reuses the existing LanguageProvider / SupportedLanguage system.
 */
export const ADMIN_PORTAL_COPY: Record<SupportedLanguage, AdminPortalLocaleCopy> = {
  en: {
    common: {
      languageGroupLabel: 'Select display language',
      badge: '',
      notProductionSecurityNote:
        'role : route guards illustrate portal boundaries and are not production security enforcement.',
      backToPublicSite: 'Public Website',
      simulateExpiryButton: 'Session Expiry',
      logoutButton: 'Log Out',
      logoutModalTitle: 'Confirm Administrative Logout',
      logoutModalDescription: 'Ends the current frontend administrative session in this tab.',
      logoutModalBody:
        'Logging out clears the administrative session marker and blocks protected portal routes until you sign in again.',
      logoutModalCancel: 'Cancel',
      logoutModalConfirm: 'Confirm Logout',
      openMenuLabel: 'Open portal navigation menu',
      closeMenuLabel: 'Close portal navigation menu',
      skipToWorkspace: 'Skip to portal workspace',
      footerNotice:
        'Swasth Bharat Yojna Administrative Portal — separate from Citizen Portal. Role-based access and audit logging are enforced.',
    },
    adminPortal: {
      portalTitle: 'Admin Portal',
      scopeBadge: 'District + Scheme Scope',
      sidebarNavLabel: 'Admin portal navigation',
      mobileNavLabel: 'Mobile admin portal navigation',
      isolationNote:
        'Isolated Admin workspace — strictly separate from Citizen Portal and Super Admin Governance.',
      nav: {
        dashboard: 'Dashboard',
        applications: 'Applications',
        schemes: 'Health Schemes',
        hospitals: 'Hospital Directory',
        profile: 'Admin Profile',
      },
    },
    superAdminPortal: {
      portalTitle: 'Super Admin Portal',
      scopeBadge: 'Platform Governance',
      sidebarNavLabel: 'Super Admin portal navigation',
      mobileNavLabel: 'Mobile Super Admin portal navigation',
      isolationNote:
        'Isolated Super Admin Governance workspace — strictly separate from Citizen and District Admin portals.',
      nav: {
        dashboard: 'Dashboard',
        admins: 'Admin Management',
        assignments: 'Assignments',
        applications: 'Application Oversight',
        schemes: 'Health Schemes',
        hospitals: 'Hospital Directory',
        auditLogs: 'Audit Logs',
        settings: 'Platform Settings',
        profile: 'Super Admin Profile',
      },
    },
    login: {
      adminPageTitle: 'Admin Portal Login',
      adminEyebrow: 'Swasth Bharat Yojna Operations · Separate Admin Entry',
      adminHeading: 'Admin Portal Login',
      adminSubtitle:
        'Sign in to the frontend Admin Portal (District + Scheme operational scope) .',
      adminIdLabel: 'Admin Staff ID',
      adminIdPlaceholder: 'e.g. ADM-DL-01',
      adminSubmitButton: 'Enter Admin Portal',
      superAdminPageTitle: 'Super Admin Portal Login',
      superAdminEyebrow: 'Swasth Bharat Yojna Governance · Separate Super Admin Entry',
      superAdminHeading: 'Super Admin Portal Login',
      superAdminSubtitle:
        'Sign in to the frontend Super Admin Portal (platform-level governance oversight) .',
      superAdminIdLabel: 'Super Admin ID',
      superAdminIdPlaceholder: 'e.g. SUP-GOV-01',
      superAdminSubmitButton: 'Enter Super Admin Portal',
      passcodeLabel: 'Access Passcode',
      passcodePlaceholder: 'Enter your passcode',
      passcodeHint: 'Verified securely against the Swasth Bharat Yojna authentication service.',
      alertTitle: 'Administrative Authentication',
      alertBody:
        'Sign in with your authorized Staff ID or email and passcode to access your role-scoped workspace.',
      loggedOutBannerTitle: 'Administrative Session Signed Out',
      loggedOutBannerBody:
        'Your previous administrative session was cleared. Sign in below to enter the portal again.',
      expiredBannerTitle: 'Administrative Session Expired',
      expiredBannerBody:
        'Your administrative session expired and protected routes were blocked. Sign in again to continue.',
      alreadyActiveAdminNotice: 'An Admin session is currently active in this tab.',
      alreadyActiveSuperAdminNotice: 'A Super Admin session is currently active in this tab.',
      continueToWorkspace: 'Continue to Active Portal',
      validationErrors: {
        staffIdRequired: 'Please enter a administrative ID.',
        staffIdMin: 'Administrative ID must be at least 3 characters.',
        passcodeRequired: 'Please enter a access passcode.',
        passcodeMin: 'passcode must be at least 6 characters.',
      },
    },
    accessStates: {
      accessDeniedPageTitle: 'Access Denied | Swasth Bharat Yojna',
      accessDeniedBadge: '403 Role Boundary Enforced',
      accessDeniedHeading: 'Access Denied — Restricted Role Area',
      accessDeniedAdminToSuperBody:
        'Your current session is signed in as a District + Scheme Admin. Admin sessions cannot access Super Admin Governance routes or settings.',
      accessDeniedSuperToAdminBody:
        'Your current session is signed in as Super Admin Governance. Admin-only operational routes are isolated from Super Admin sessions.',
      returnToActivePortal: 'Return to My Active Portal',
      signOutToSwitchRole: 'Log Out to Switch Role',
      sessionExpiredPageTitle: 'Administrative Session Expired | Swasth Bharat Yojna',
      sessionExpiredBadge: 'Session Expired',
      sessionExpiredHeading: 'Administrative Session Expired',
      sessionExpiredBody:
        'Your frontend administrative session has expired. Protected portal routes are blocked until you sign in again.',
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
      badge: 'प्रशासनिक पोर्टल',
      notProductionSecurityNote:
        'पृथक प्रशासनिक कार्यक्षेत्र — भूमिका-आधारित पहुँच नियंत्रण और ऑडिट लॉगिंग सक्रिय है।',
      backToPublicSite: 'पब्लिक वेबसाइट',
      simulateExpiryButton: 'सत्र समाप्त करें',
      logoutButton: 'लॉग आउट',
      logoutModalTitle: 'प्रशासनिक लॉग आउट की पुष्टि करें',
      logoutModalDescription: 'इस टैब में वर्तमान प्रशासनिक सत्र समाप्त करता है।',
      logoutModalBody:
        'लॉग आउट करने से आपका प्रशासनिक सत्र समाप्त हो जाता है और पुनः साइन इन करने तक संरक्षित पोर्टल रूट बंद रहते हैं।',
      logoutModalCancel: 'रद्द करें',
      logoutModalConfirm: 'लॉग आउट की पुष्टि करें',
      openMenuLabel: 'पोर्टल नेविगेशन मेनू खोलें',
      closeMenuLabel: 'पोर्टल नेविगेशन मेनू बंद करें',
      skipToWorkspace: 'पोर्टल कार्यक्षेत्र पर जाएँ',
      footerNotice:
        'Swasth Bharat Yojna प्रशासनिक पोर्टल — नागरिक पोर्टल से पृथक। भूमिका-आधारित पहुँच और ऑडिट लॉगिंग सक्रिय है।',
    },
    adminPortal: {
      portalTitle: 'एडमिन पोर्टल',
      scopeBadge: 'जिला + योजना दायरा',
      sidebarNavLabel: 'एडमिन पोर्टल नेविगेशन',
      mobileNavLabel: 'मोबाइल एडमिन पोर्टल नेविगेशन',
      isolationNote:
        'पृथक एडमिन कार्यक्षेत्र — नागरिक पोर्टल और सुपर एडमिन गवर्नेंस से पूरी तरह अलग।',
      nav: {
        dashboard: 'डैशबोर्ड',
        applications: 'आवेदन',
        schemes: 'स्वास्थ्य योजनाएं',
        hospitals: 'अस्पताल निर्देशिका',
        profile: 'एडमिन प्रोफ़ाइल',
      },
    },
    superAdminPortal: {
      portalTitle: 'सुपर एडमिन पोर्टल',
      scopeBadge: 'प्लेटफ़ॉर्म गवर्नेंस',
      sidebarNavLabel: 'सुपर एडमिन पोर्टल नेविगेशन',
      mobileNavLabel: 'मोबाइल सुपर एडमिन पोर्टल नेविगेशन',
      isolationNote:
        'पृथक सुपर एडमिन गवर्नेंस कार्यक्षेत्र — नागरिक और जिला एडमिन पोर्टल से पूरी तरह अलग।',
      nav: {
        dashboard: 'डैशबोर्ड',
        admins: 'एडमिन प्रबंधन',
        assignments: 'असाइनमेंट',
        applications: 'आवेदन निगरानी',
        schemes: 'स्वास्थ्य योजनाएं',
        hospitals: 'अस्पताल निर्देशिका',
        auditLogs: 'ऑडिट लॉग्स',
        settings: 'प्लेटफ़ॉर्म सेटिंग्स',
        profile: 'सुपर एडमिन प्रोफ़ाइल',
      },
    },
    login: {
      adminPageTitle: 'एडमिन पोर्टल लॉगिन',
      adminEyebrow: 'Swasth Bharat Yojna संचालन · पृथक एडमिन प्रवेश',
      adminHeading: 'एडमिन पोर्टल लॉगिन',
      adminSubtitle:
        'अपने जिला + योजना संचालन कार्यक्षेत्र में प्रवेश करने के लिए लॉग इन करें।',
      adminIdLabel: 'एडमिन स्टाफ आईडी या ईमेल',
      adminIdPlaceholder: 'उदा. ADM-DL-01',
      adminSubmitButton: 'एडमिन पोर्टल में प्रवेश करें',
      superAdminPageTitle: 'सुपर एडमिन पोर्टल लॉगिन',
      superAdminEyebrow: 'Swasth Bharat Yojna गवर्नेंस · पृथक सुपर एडमिन प्रवेश',
      superAdminHeading: 'सुपर एडमिन पोर्टल लॉगिन',
      superAdminSubtitle:
        'प्लेटफ़ॉर्म-स्तरीय गवर्नेंस और निगरानी कार्यक्षेत्र में प्रवेश करने के लिए लॉग इन करें।',
      superAdminIdLabel: 'सुपर एडमिन आईडी या ईमेल',
      superAdminIdPlaceholder: 'उदा. SADM-MAIN-01',
      superAdminSubmitButton: 'सुपर एडमिन पोर्टल में प्रवेश करें',
      passcodeLabel: 'एक्सेस पासकोड',
      passcodePlaceholder: 'अपना पासकोड दर्ज करें',
      passcodeHint: 'Swasth Bharat Yojna प्रमाणीकरण सेवा द्वारा सुरक्षित रूप से सत्यापित।',
      alertTitle: 'प्रशासनिक प्रमाणीकरण',
      alertBody:
        'अपने कार्यक्षेत्र में प्रवेश करने के लिए अधिकृत स्टाफ आईडी या ईमेल और पासकोड से साइन इन करें।',
      loggedOutBannerTitle: 'प्रशासनिक सत्र लॉग आउट किया गया',
      loggedOutBannerBody:
        'आपका पिछला प्रशासनिक सत्र साफ़ कर दिया गया है। पुनः प्रवेश के लिए नीचे साइन इन करें।',
      expiredBannerTitle: 'प्रशासनिक सत्र समाप्त हो गया',
      expiredBannerBody:
        'आपका प्रशासनिक सत्र समाप्त हो गया और संरक्षित रूट अवरुद्ध कर दिए गए। जारी रखने के लिए पुनः साइन इन करें।',
      alreadyActiveAdminNotice: 'इस टैब में एक एडमिन सत्र पहले से सक्रिय है।',
      alreadyActiveSuperAdminNotice: 'इस टैब में एक सुपर एडमिन सत्र पहले से सक्रिय है।',
      continueToWorkspace: 'सक्रिय पोर्टल पर जारी रखें',
      validationErrors: {
        staffIdRequired: 'कृपया प्रशासनिक आईडी दर्ज करें।',
        staffIdMin: 'प्रशासनिक आईडी कम से कम 3 अक्षरों की होनी चाहिए।',
        passcodeRequired: 'कृपया एक्सेस पासकोड दर्ज करें।',
        passcodeMin: 'पासकोड कम से कम 6 अक्षरों का होना चाहिए।',
      },
    },
    accessStates: {
      accessDeniedPageTitle: 'प्रवेश अस्वीकृत | Swasth Bharat Yojna',
      accessDeniedBadge: '403 भूमिका सीमा लागू',
      accessDeniedHeading: 'प्रवेश अस्वीकृत — प्रतिबंधित भूमिका क्षेत्र',
      accessDeniedAdminToSuperBody:
        'आपका वर्तमान सत्र जिला + योजना एडमिन के रूप में सक्रिय है। एडमिन सत्र सुपर एडमिन गवर्नेंस रूट या सेटिंग्स नहीं खोल सकते।',
      accessDeniedSuperToAdminBody:
        'आपका वर्तमान सत्र सुपर एडमिन गवर्नेंस के रूप में सक्रिय है। केवल-एडमिन संचालन रूट सुपर एडमिन सत्र से पृथक हैं।',
      returnToActivePortal: 'अपने सक्रिय पोर्टल पर लौटें',
      signOutToSwitchRole: 'भूमिका बदलने के लिए लॉग आउट करें',
      sessionExpiredPageTitle: 'प्रशासनिक सत्र समाप्त | Swasth Bharat Yojna',
      sessionExpiredBadge: 'सत्र समाप्त',
      sessionExpiredHeading: 'प्रशासनिक सत्र समाप्त हो गया',
      sessionExpiredBody:
        'आपका फ्रंटएंड प्रशासनिक सत्र समाप्त हो गया है। पुनः साइन इन करने तक संरक्षित पोर्टल रूट अवरुद्ध हैं।',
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
