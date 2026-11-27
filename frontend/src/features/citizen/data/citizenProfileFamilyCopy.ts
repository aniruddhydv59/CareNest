import type { SupportedLanguage } from '@/context';
import type { FamilyMemberRelationship } from './citizenDemoState';

export type FamilyValidationErrorKey =
  | 'fullNameRequired'
  | 'fullNameMin'
  | 'relationshipRequired'
  | 'dobRequired'
  | 'dobFuture'
  | 'dobTooOld'
  | 'genderRequired'
  | 'mobileInvalid'
  | 'emailInvalid';

export interface ProfileFamilyLocaleCopy {
  readonly common: {
    readonly dashboard: string;
    readonly notProvided: string;
    readonly demoBadge: string;
    readonly unverifiedBadge: string;
    readonly genderLabels: Record<'female' | 'male' | 'other' | 'prefer_not_to_say', string>;
    readonly relationshipLabels: Record<'self' | FamilyMemberRelationship, string>;
  };
  readonly profile: {
    readonly pageTitle: string;
    readonly eyebrow: string;
    readonly heading: string;
    readonly subtitle: string;
    readonly editButton: string;
    readonly demoNoticeTitle: string;
    readonly demoNoticeBody: string;
    readonly updatedBannerTitle: string;
    readonly updatedBannerBody: string;
    readonly completionHeading: string;
    readonly completionSummary: (filled: number, total: number, pct: number) => string;
    readonly completionNote: string;
    readonly detailsHeading: string;
    readonly fields: {
      readonly fullName: string;
      readonly mobile: string;
      readonly email: string;
      readonly dob: string;
      readonly gender: string;
      readonly state: string;
      readonly district: string;
      readonly fullAddress: string;
    };
    readonly familyCtaHeading: string;
    readonly familyCtaBody: string;
    readonly familyCtaLink: string;
  };
  readonly editProfile: {
    readonly pageTitle: string;
    readonly eyebrow: string;
    readonly heading: string;
    readonly subtitle: string;
    readonly demoNoticeTitle: string;
    readonly demoNoticeBody: string;
    readonly saveButton: string;
    readonly savingLabel: string;
    readonly cancelButton: string;
    readonly demoErrorTitle: string;
    readonly demoErrorDescription: string;
    readonly demoErrorRetry: string;
  };
  readonly family: {
    readonly pageTitle: string;
    readonly eyebrow: string;
    readonly heading: string;
    readonly subtitle: string;
    readonly addButton: string;
    readonly demoNoticeTitle: string;
    readonly demoNoticeBody: string;
    readonly primarySelfHeading: string;
    readonly primarySelfNote: string;
    readonly manageSelfLink: string;
    readonly listHeading: string;
    readonly memberCountLabel: (count: number) => string;
    readonly emptyTitle: string;
    readonly emptyDescription: string;
    readonly emptyAction: string;
    readonly viewDetailsButton: string;
    readonly editButton: string;
    readonly removedBannerTitle: string;
    readonly removedBannerBody: string;
    readonly savedBannerTitle: string;
    readonly savedBannerBody: string;
    readonly coverageNoticeTitle: string;
    readonly coverageNoticeBody: string;
  };
  readonly familyForm: {
    readonly addPageTitle: string;
    readonly editPageTitle: string;
    readonly addEyebrow: string;
    readonly editEyebrow: string;
    readonly addHeading: string;
    readonly editHeading: string;
    readonly addSubtitle: string;
    readonly editSubtitle: string;
    readonly selfRuleNotice: string;
    readonly fields: {
      readonly fullNameLabel: string;
      readonly fullNamePlaceholder: string;
      readonly relationshipLabel: string;
      readonly relationshipPlaceholder: string;
      readonly dobLabel: string;
      readonly genderLabel: string;
      readonly genderPlaceholder: string;
      readonly mobileLabel: string;
      readonly mobileOptional: string;
      readonly mobilePlaceholder: string;
      readonly mobileHint: string;
      readonly emailLabel: string;
      readonly emailOptional: string;
      readonly emailPlaceholder: string;
    };
    readonly validationErrors: Record<FamilyValidationErrorKey, string>;
    readonly addSubmitButton: string;
    readonly editSubmitButton: string;
    readonly savingLabel: string;
    readonly cancelButton: string;
    readonly notFoundTitle: string;
    readonly notFoundDescription: string;
    readonly backToFamily: string;
  };
  readonly familyDetails: {
    readonly pageTitle: string;
    readonly eyebrow: string;
    readonly editButton: string;
    readonly removeButton: string;
    readonly backToFamily: string;
    readonly demoNoticeTitle: string;
    readonly demoNoticeBody: string;
    readonly infoHeading: string;
    readonly dobLabel: string;
    readonly genderLabel: string;
    readonly mobileLabel: string;
    readonly emailLabel: string;
    readonly relationshipLabel: string;
    readonly notFoundTitle: string;
    readonly notFoundDescription: string;
    readonly modalTitle: string;
    readonly modalDescription: (name: string) => string;
    readonly modalBody: string;
    readonly modalCancelButton: string;
    readonly modalConfirmButton: string;
  };
}

export const PROFILE_FAMILY_COPY: Record<SupportedLanguage, ProfileFamilyLocaleCopy> = {
  en: {
    common: {
      dashboard: 'Dashboard',
      notProvided: 'Not provided',
      demoBadge: 'Demo Data Only',
      unverifiedBadge: 'Not Officially Verified',
      genderLabels: {
        female: 'Female',
        male: 'Male',
        other: 'Other',
        prefer_not_to_say: 'Prefer not to say',
      },
      relationshipLabels: {
        self: 'Self (Primary Citizen)',
        spouse: 'Spouse',
        child: 'Child',
        parent: 'Parent',
      },
    },
    profile: {
      pageTitle: 'My Profile',
      eyebrow: 'Citizen Portal · My Profile',
      heading: 'My Profile',
      subtitle:
        'Review your current in-memory citizen demo profile details and completion summary.',
      editButton: 'Edit Profile',
      demoNoticeTitle: 'Frontend Demonstration Profile Only',
      demoNoticeBody:
        'Profile information shown here lives strictly in current browser session memory. It is not officially verified, not stored on a server, and does not activate insurance coverage.',
      updatedBannerTitle: 'Demo Profile Updated',
      updatedBannerBody:
        'Your changes were applied to the current in-memory browser session (demo only — not saved to any backend server).',
      completionHeading: 'Demo Profile Completion',
      completionSummary: (filled, total, pct) => `${filled} of ${total} profile fields filled (${pct}%)`,
      completionNote:
        'Calculated dynamically from actual populated fields in this browser session (email is optional).',
      detailsHeading: 'Citizen Identity & Address Details',
      fields: {
        fullName: 'Full Name',
        mobile: 'Mobile Number',
        email: 'Email Address',
        dob: 'Date of Birth',
        gender: 'Gender',
        state: 'State',
        district: 'District',
        fullAddress: 'Full Address',
      },
      familyCtaHeading: 'Manage Household Family Members',
      familyCtaBody:
        'Add Spouse, Children, or Parents to your demo household list. Self is already represented by this primary profile.',
      familyCtaLink: 'Go to Family Members',
    },
    editProfile: {
      pageTitle: 'Edit Profile',
      eyebrow: 'Citizen Portal · Edit Profile',
      heading: 'Edit Profile (Demo)',
      subtitle:
        'Update your citizen profile fields. Changes apply only to the current browser session.',
      demoNoticeTitle: 'Demo-Only Update — No Server Persistence',
      demoNoticeBody:
        'Saving changes updates in-memory state for this browser session only. No server API or real identity update occurs.',
      saveButton: 'Save Changes (Demo)',
      savingLabel: 'Saving demo changes…',
      cancelButton: 'Cancel',
      demoErrorTitle: 'Simulated Save Error (Demo)',
      demoErrorDescription:
        'Mobile number 9000000000 triggered a simulated save error so you can verify error recovery.',
      demoErrorRetry: 'Dismiss & Continue Editing',
    },
    family: {
      pageTitle: 'Family Members',
      eyebrow: 'Citizen Portal · Household Roster',
      heading: 'Family Members',
      subtitle:
        'Manage demo household members under Spouse, Child, and Parent relationships. Self is represented by your primary citizen profile.',
      addButton: 'Add Family Member',
      demoNoticeTitle: 'Frontend Demo Household Roster',
      demoNoticeBody:
        'Family members added here exist only in current browser session memory. Listing a family member does not grant insurance coverage, underwriting approval, or policy activation.',
      primarySelfHeading: 'Primary Member (Self)',
      primarySelfNote:
        'Self is managed in My Profile and cannot be added again as a duplicate family member.',
      manageSelfLink: 'View My Profile',
      listHeading: 'Additional Household Members',
      memberCountLabel: (count) =>
        count === 1 ? '1 family member in demo session' : `${count} family members in demo session`,
      emptyTitle: 'No family members added yet',
      emptyDescription:
        'Add your Spouse, Children, or Parents to build your demo household roster. Multiple children and multiple parents are supported.',
      emptyAction: 'Add First Family Member',
      viewDetailsButton: 'View Details',
      editButton: 'Edit',
      removedBannerTitle: 'Family Member Removed (Demo)',
      removedBannerBody: 'The selected demo family member was removed from this browser session.',
      savedBannerTitle: 'Family Roster Updated (Demo)',
      savedBannerBody: 'Your demo family member details were updated in this browser session.',
      coverageNoticeTitle: 'No Implied Insurance Coverage',
      coverageNoticeBody:
        'CareNest does not imply active policies, verified member status, or guaranteed eligibility for listed family members.',
    },
    familyForm: {
      addPageTitle: 'Add Family Member',
      editPageTitle: 'Edit Family Member',
      addEyebrow: 'Family Members · Add Member',
      editEyebrow: 'Family Members · Edit Member',
      addHeading: 'Add Family Member (Demo)',
      editHeading: 'Edit Family Member (Demo)',
      addSubtitle:
        'Add a Spouse, Child, or Parent to your demo household roster. Multiple children and multiple parents are supported.',
      editSubtitle:
        'Update this demo family member’s details for the current browser session.',
      selfRuleNotice:
        'Self is your primary citizen profile (managed under My Profile) and cannot be added as a duplicate family member.',
      fields: {
        fullNameLabel: 'Full Name',
        fullNamePlaceholder: 'e.g., Rohan Nair',
        relationshipLabel: 'Relationship',
        relationshipPlaceholder: 'Select relationship',
        dobLabel: 'Date of Birth',
        genderLabel: 'Gender',
        genderPlaceholder: 'Select gender',
        mobileLabel: 'Mobile Number',
        mobileOptional: 'Optional',
        mobilePlaceholder: '9876543210',
        mobileHint: 'Optional — if provided, enter a valid 10-digit Indian mobile number.',
        emailLabel: 'Email Address',
        emailOptional: 'Optional',
        emailPlaceholder: 'e.g., rohan@example.com',
      },
      validationErrors: {
        fullNameRequired: 'Please enter the family member’s full name.',
        fullNameMin: 'Full name must be at least 2 characters.',
        relationshipRequired: 'Please select Spouse, Child, or Parent.',
        dobRequired: 'Please select a date of birth.',
        dobFuture: 'Date of birth cannot be in the future.',
        dobTooOld: 'Please enter a valid date of birth (1900 or later).',
        genderRequired: 'Please select a gender option.',
        mobileInvalid: 'If provided, enter a valid 10-digit Indian mobile number starting with 6–9.',
        emailInvalid: 'If provided, enter a valid email address.',
      },
      addSubmitButton: 'Add Member (Demo)',
      editSubmitButton: 'Save Member Changes (Demo)',
      savingLabel: 'Saving demo member…',
      cancelButton: 'Cancel',
      notFoundTitle: 'Family Member Not Found',
      notFoundDescription:
        'The requested family member ID does not exist in this browser session.',
      backToFamily: 'Back to Family Members',
    },
    familyDetails: {
      pageTitle: 'Family Member Details',
      eyebrow: 'Family Members · Member Details',
      editButton: 'Edit Member',
      removeButton: 'Remove Member',
      backToFamily: 'Back to Family Members',
      demoNoticeTitle: 'Demo Household Record (Unverified)',
      demoNoticeBody:
        'This record exists only in current browser memory. It is not officially verified and does not imply active insurance coverage.',
      infoHeading: 'Member Information',
      dobLabel: 'Date of Birth',
      genderLabel: 'Gender',
      mobileLabel: 'Mobile Number',
      emailLabel: 'Email Address',
      relationshipLabel: 'Relationship',
      notFoundTitle: 'Family Member Not Found',
      notFoundDescription:
        'The requested family member ID could not be found in this browser session (in-memory demo entries reset on full page reload).',
      modalTitle: 'Remove Family Member?',
      modalDescription: (name) =>
        `Confirm removal of ${name} from your demo household list.`,
      modalBody:
        'This will remove the member from your current browser session. You can add them again anytime.',
      modalCancelButton: 'Cancel',
      modalConfirmButton: 'Remove Member (Demo)',
    },
  },
  hi: {
    common: {
      dashboard: 'डैशबोर्ड',
      notProvided: 'प्रदान नहीं किया गया',
      demoBadge: 'केवल डेमो डेटा',
      unverifiedBadge: 'आधिकारिक रूप से सत्यापित नहीं',
      genderLabels: {
        female: 'महिला',
        male: 'पुरुष',
        other: 'अन्य',
        prefer_not_to_say: 'नहीं बताना चाहते',
      },
      relationshipLabels: {
        self: 'स्वयं (प्राथमिक नागरिक)',
        spouse: 'जीवनसाथी',
        child: 'बच्चा',
        parent: 'माता-पिता',
      },
    },
    profile: {
      pageTitle: 'मेरी प्रोफ़ाइल',
      eyebrow: 'नागरिक पोर्टल · मेरी प्रोफ़ाइल',
      heading: 'मेरी प्रोफ़ाइल',
      subtitle:
        'अपने वर्तमान इन-मेमोरी नागरिक डेमो प्रोफ़ाइल विवरण और पूर्णता सारांश की समीक्षा करें।',
      editButton: 'प्रोफ़ाइल संपादित करें',
      demoNoticeTitle: 'केवल फ्रंटएंड डेमो प्रोफ़ाइल',
      demoNoticeBody:
        'यहाँ दिखाया गया प्रोफ़ाइल विवरण केवल वर्तमान ब्राउज़र सत्र की मेमोरी में है। यह आधिकारिक रूप से सत्यापित नहीं है और न ही किसी सर्वर पर सहेजा गया है।',
      updatedBannerTitle: 'डेमो प्रोफ़ाइल अपडेट हो गई',
      updatedBannerBody:
        'आपके परिवर्तन वर्तमान ब्राउज़र सत्र में लागू हो गए हैं (केवल डेमो — किसी सर्वर पर सहेजे नहीं गए)।',
      completionHeading: 'डेमो प्रोफ़ाइल पूर्णता',
      completionSummary: (filled, total, pct) => `${total} में से ${filled} विवरण भरे गए (${pct}%)`,
      completionNote:
        'इस ब्राउज़र सत्र में उपलब्ध वास्तविक फ़ील्ड से गणना की गई (ईमेल वैकल्पिक है)।',
      detailsHeading: 'नागरिक पहचान और पता विवरण',
      fields: {
        fullName: 'पूरा नाम',
        mobile: 'मोबाइल नंबर',
        email: 'ईमेल पता',
        dob: 'जन्म तिथि',
        gender: 'लिंग',
        state: 'राज्य',
        district: 'ज़िला',
        fullAddress: 'पूरा पता',
      },
      familyCtaHeading: 'परिवार के सदस्य प्रबंधित करें',
      familyCtaBody:
        'अपनी डेमो परिवार सूची में जीवनसाथी, बच्चे या माता-पिता जोड़ें। स्वयं इस प्राथमिक प्रोफ़ाइल में पहले से शामिल है।',
      familyCtaLink: 'परिवार के सदस्यों पर जाएँ',
    },
    editProfile: {
      pageTitle: 'प्रोफ़ाइल संपादित करें',
      eyebrow: 'नागरिक पोर्टल · प्रोफ़ाइल संपादन',
      heading: 'प्रोफ़ाइल संपादित करें (डेमो)',
      subtitle:
        'अपने नागरिक प्रोफ़ाइल विवरण अपडेट करें। परिवर्तन केवल वर्तमान ब्राउज़र सत्र पर लागू होते हैं।',
      demoNoticeTitle: 'केवल डेमो अपडेट — कोई सर्वर स्टोरेज नहीं',
      demoNoticeBody:
        'परिवर्तन सहेजने पर केवल वर्तमान ब्राउज़र सत्र का इन-मेमोरी डेटा अपडेट होता है। कोई सर्वर API या वास्तविक पहचान अपडेट नहीं होता।',
      saveButton: 'परिवर्तन सहेजें (डेमो)',
      savingLabel: 'डेमो परिवर्तन सहेजे जा रहे हैं…',
      cancelButton: 'रद्द करें',
      demoErrorTitle: 'सिम्युलेटेड सहेजने की त्रुटि (डेमो)',
      demoErrorDescription:
        'मोबाइल नंबर 9000000000 से सिम्युलेटेड त्रुटि दिखाई गई है ताकि आप सुधार प्रक्रिया की जाँच कर सकें।',
      demoErrorRetry: 'बंद करें और संपादन जारी रखें',
    },
    family: {
      pageTitle: 'परिवार के सदस्य',
      eyebrow: 'नागरिक पोर्टल · परिवार सूची',
      heading: 'परिवार के सदस्य',
      subtitle:
        'जीवनसाथी, बच्चा और माता-पिता संबंधों के अंतर्गत डेमो परिवार के सदस्य प्रबंधित करें। स्वयं आपकी प्राथमिक प्रोफ़ाइल है।',
      addButton: 'परिवार का सदस्य जोड़ें',
      demoNoticeTitle: 'फ्रंटएंड डेमो परिवार सूची',
      demoNoticeBody:
        'यहाँ जोड़े गए सदस्य केवल वर्तमान ब्राउज़र सत्र में रहते हैं। किसी सदस्य को सूचीबद्ध करने से बीमा कवरेज या पॉलिसी सक्रिय नहीं होती।',
      primarySelfHeading: 'प्राथमिक सदस्य (स्वयं)',
      primarySelfNote:
        'स्वयं को मेरी प्रोफ़ाइल में प्रबंधित किया जाता है और इसे दोबारा परिवार के सदस्य के रूप में नहीं जोड़ा जा सकता।',
      manageSelfLink: 'मेरी प्रोफ़ाइल देखें',
      listHeading: 'अतिरिक्त परिवार के सदस्य',
      memberCountLabel: (count) => `डेमो सत्र में ${count} परिवार के सदस्य`,
      emptyTitle: 'अभी कोई परिवार का सदस्य नहीं जोड़ा गया है',
      emptyDescription:
        'अपनी डेमो परिवार सूची बनाने के लिए जीवनसाथी, बच्चे या माता-पिता जोड़ें। एक से अधिक बच्चे और माता-पिता जोड़े जा सकते हैं।',
      emptyAction: 'पहला परिवार सदस्य जोड़ें',
      viewDetailsButton: 'विवरण देखें',
      editButton: 'संपादित करें',
      removedBannerTitle: 'परिवार का सदस्य हटाया गया (डेमो)',
      removedBannerBody: 'चयनित डेमो परिवार सदस्य इस ब्राउज़र सत्र से हटा दिया गया।',
      savedBannerTitle: 'परिवार सूची अपडेट हुई (डेमो)',
      savedBannerBody: 'आपके डेमो परिवार सदस्य का विवरण वर्तमान ब्राउज़र सत्र में अपडेट हो गया।',
      coverageNoticeTitle: 'कोई निहित बीमा कवरेज नहीं',
      coverageNoticeBody:
        'CareNest सूचीबद्ध परिवार के सदस्यों के लिए किसी सक्रिय पॉलिसी, सत्यापित स्थिति या गारंटीकृत पात्रता का दावा नहीं करता।',
    },
    familyForm: {
      addPageTitle: 'परिवार का सदस्य जोड़ें',
      editPageTitle: 'परिवार सदस्य संपादित करें',
      addEyebrow: 'परिवार के सदस्य · सदस्य जोड़ें',
      editEyebrow: 'परिवार के सदस्य · सदस्य संपादन',
      addHeading: 'परिवार का सदस्य जोड़ें (डेमो)',
      editHeading: 'परिवार सदस्य संपादित करें (डेमो)',
      addSubtitle:
        'अपनी डेमो परिवार सूची में जीवनसाथी, बच्चा या माता-पिता जोड़ें। एक से अधिक बच्चे और माता-पिता समर्थित हैं।',
      editSubtitle:
        'वर्तमान ब्राउज़र सत्र के लिए इस डेमो परिवार सदस्य का विवरण अपडेट करें।',
      selfRuleNotice:
        'स्वयं आपकी प्राथमिक नागरिक प्रोफ़ाइल है (मेरी प्रोफ़ाइल में प्रबंधित) और इसे दोबारा नहीं जोड़ा जा सकता।',
      fields: {
        fullNameLabel: 'पूरा नाम',
        fullNamePlaceholder: 'जैसे: रोहन नायर',
        relationshipLabel: 'संबंध',
        relationshipPlaceholder: 'संबंध चुनें',
        dobLabel: 'जन्म तिथि',
        genderLabel: 'लिंग',
        genderPlaceholder: 'लिंग चुनें',
        mobileLabel: 'मोबाइल नंबर',
        mobileOptional: 'वैकल्पिक',
        mobilePlaceholder: '9876543210',
        mobileHint: 'वैकल्पिक — यदि दर्ज करें, तो 6–9 से शुरू होने वाला 10-अंकीय नंबर लिखें।',
        emailLabel: 'ईमेल पता',
        emailOptional: 'वैकल्पिक',
        emailPlaceholder: 'जैसे: rohan@example.com',
      },
      validationErrors: {
        fullNameRequired: 'कृपया परिवार के सदस्य का पूरा नाम दर्ज करें।',
        fullNameMin: 'पूरा नाम कम से कम 2 अक्षरों का होना चाहिए।',
        relationshipRequired: 'कृपया जीवनसाथी, बच्चा या माता-पिता चुनें।',
        dobRequired: 'कृपया जन्म तिथि चुनें।',
        dobFuture: 'जन्म तिथि भविष्य की नहीं हो सकती।',
        dobTooOld: 'कृपया मान्य जन्म तिथि (1900 या उसके बाद) दर्ज करें।',
        genderRequired: 'कृपया लिंग विकल्प चुनें।',
        mobileInvalid: 'यदि दर्ज किया गया है, तो 6–9 से शुरू होने वाला 10-अंकीय भारतीय नंबर लिखें।',
        emailInvalid: 'यदि दर्ज किया गया है, तो मान्य ईमेल पता लिखें।',
      },
      addSubmitButton: 'सदस्य जोड़ें (डेमो)',
      editSubmitButton: 'परिवर्तन सहेजें (डेमो)',
      savingLabel: 'डेमो सदस्य सहेजा जा रहा है…',
      cancelButton: 'रद्द करें',
      notFoundTitle: 'परिवार का सदस्य नहीं मिला',
      notFoundDescription:
        'अनुरोधित परिवार सदस्य ID इस ब्राउज़र सत्र में उपलब्ध नहीं है।',
      backToFamily: 'परिवार के सदस्यों पर लौटें',
    },
    familyDetails: {
      pageTitle: 'परिवार सदस्य विवरण',
      eyebrow: 'परिवार के सदस्य · सदस्य विवरण',
      editButton: 'सदस्य संपादित करें',
      removeButton: 'सदस्य हटाएँ',
      backToFamily: 'परिवार के सदस्यों पर लौटें',
      demoNoticeTitle: 'डेमो परिवार रिकॉर्ड (असत्यापित)',
      demoNoticeBody:
        'यह रिकॉर्ड केवल वर्तमान ब्राउज़र मेमोरी में है। यह आधिकारिक रूप से सत्यापित नहीं है और न ही सक्रिय बीमा कवरेज दर्शाता है।',
      infoHeading: 'सदस्य जानकारी',
      dobLabel: 'जन्म तिथि',
      genderLabel: 'लिंग',
      mobileLabel: 'मोबाइल नंबर',
      emailLabel: 'ईमेल पता',
      relationshipLabel: 'संबंध',
      notFoundTitle: 'परिवार का सदस्य नहीं मिला',
      notFoundDescription:
        'अनुरोधित परिवार सदस्य ID इस ब्राउज़र सत्र में नहीं मिली (पेज रीलोड करने पर इन-मेमोरी डेमो डेटा रीसेट हो जाता है)।',
      modalTitle: 'परिवार का सदस्य हटाएँ?',
      modalDescription: (name) => `डेमो परिवार सूची से ${name} को हटाने की पुष्टि करें।`,
      modalBody:
        'इससे यह सदस्य वर्तमान ब्राउज़र सत्र से हट जाएगा। आप इन्हें कभी भी फिर से जोड़ सकते हैं।',
      modalCancelButton: 'रद्द करें',
      modalConfirmButton: 'सदस्य हटाएँ (डेमो)',
    },
  },
};
