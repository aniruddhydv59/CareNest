import type { SupportedLanguage } from '@/context';
import type { HospitalVerificationStatus } from './hospitalModel';

export interface HospitalLocaleCopy {
  readonly moduleTitle: string;
  readonly demoBadge: string;
  readonly demoFixtureNotVerifiedLabel: string;
  readonly disclosures: {
    readonly independentPlatform: string;
    readonly noInsurerNetworkImplication: string;
    readonly noCashlessImplication: string;
    readonly preferredNoCoverageImplication: string;
    readonly demoDataNotice: string;
  };
  readonly verificationStatuses: Record<HospitalVerificationStatus, string>;
  readonly optionalFallbacks: {
    readonly phoneUnavailable: string;
    readonly coordinatesUnavailable: string;
    readonly lastVerifiedUnavailable: string;
  };
  readonly validationMessages: {
    readonly invalidPinFormat: string;
    readonly unknownState: string;
    readonly districtStateMismatch: string;
    readonly pinDistrictMismatch: string;
    readonly hospitalNotFound: string;
  };
  readonly routePlaceholders: {
    readonly searchTitle: string;
    readonly detailsTitle: string;
    readonly preferredTitle: string;
    readonly foundationNotice: string;
  };
  readonly search: {
    readonly pageTitle: string;
    readonly eyebrow: string;
    readonly heading: string;
    readonly subtitle: string;
    readonly languageGroupLabel: string;
    readonly trustNoticeTitle: string;
    readonly filterCardTitle: string;
    readonly filterInstructions: string;
    readonly nameLabel: string;
    readonly namePlaceholder: string;
    readonly stateLabel: string;
    readonly statePlaceholder: string;
    readonly stateDisabledPlaceholder: string;
    readonly districtLabel: string;
    readonly districtPlaceholder: string;
    readonly districtDisabledPlaceholder: string;
    readonly districtUnavailablePlaceholder: string;
    readonly districtHint: string;
    readonly pinLabel: string;
    readonly pinPlaceholder: string;
    readonly pinHint: string;
    readonly clearFiltersButton: string;
    readonly resultsCountLabel: (shown: number, total: number) => string;
    readonly emptyVerifiedTitle: string;
    readonly emptyVerifiedDescription: string;
    readonly noMatchesTitle: string;
    readonly noMatchesDescription: string;
    readonly invalidPinTitle: string;
    readonly invalidPinDescription: string;
  };
  readonly card: {
    readonly pinLabel: string;
    readonly phoneLabel: string;
    readonly viewDetailsButton: string;
  };
  readonly details: {
    readonly pageTitle: string;
    readonly eyebrow: string;
    readonly breadcrumbSearch: string;
    readonly breadcrumbDetails: string;
    readonly backToSearchButton: string;
    readonly identitySectionTitle: string;
    readonly addressLabel: string;
    readonly districtLabel: string;
    readonly stateLabel: string;
    readonly pinLabel: string;
    readonly lastVerifiedLabel: string;
    readonly contactSectionTitle: string;
    readonly phoneLabel: string;
    readonly callHospitalButton: string;
    readonly phoneUnavailable: string;
    readonly mapSectionTitle: string;
    readonly mapIframeTitle: (name: string) => string;
    readonly directionsButton: string;
    readonly coordinatesLabel: string;
    readonly mapUnavailable: string;
    readonly infoSectionTitle: string;
    readonly verificationSummaryLabel: string;
    readonly verificationDistinctionTitle: string;
    readonly verificationDistinctionBody: string;
    readonly unavailablePageTitle: string;
    readonly unavailableHeading: string;
    readonly unavailableDescription: string;
  };
  readonly preferred: {
    readonly pageTitle: string;
    readonly eyebrow: string;
    readonly heading: string;
    readonly subtitle: string;
    readonly breadcrumbPreferred: string;
    readonly viewPreferredLink: (count: number) => string;
    readonly savedCountLabel: (count: number) => string;
    readonly saveButton: string;
    readonly savedButton: string;
    readonly removeButton: string;
    readonly saveAriaLabel: (name: string) => string;
    readonly removeAriaLabel: (name: string) => string;
    readonly demoDisclosureTitle: string;
    readonly demoDisclosureBody: string;
    readonly emptyTitle: string;
    readonly emptyDescription: string;
    readonly browseHospitalsButton: string;
    readonly feedbackSaved: string;
    readonly feedbackRemoved: string;
    readonly feedbackIneligible: string;
    readonly storageUnavailableError: string;
    readonly storageCorruptedNotice: string;
  };
}

/**
 * Bilingual English & Hindi translation dictionary for the Hospital Finder foundation (Phase 4.1).
 * Reuses the existing LanguageProvider / SupportedLanguage architecture.
 */
export const HOSPITAL_COPY: Record<SupportedLanguage, HospitalLocaleCopy> = {
  en: {
    moduleTitle: 'Hospital Finder',
    demoBadge: 'Frontend Demonstration Data',
    demoFixtureNotVerifiedLabel: 'Demo Fixture — Not a Verified Hospital',
    disclosures: {
      independentPlatform:
        'CareNest is an independent healthcare and insurance assistance platform.',
      noInsurerNetworkImplication:
        'Hospital listing on CareNest does not mean insurer-network approval.',
      noCashlessImplication:
        'Hospital listing does not mean cashless treatment availability.',
      preferredNoCoverageImplication:
        'Marking a hospital as preferred does not imply insurance coverage or claim approval.',
      demoDataNotice:
        'Demonstration fixtures are strictly non-verified frontend placeholders and are never exposed as genuinely verified real-world hospitals.',
    },
    verificationStatuses: {
      verified: 'Verified',
      pending: 'Pending Verification',
      rejected: 'Rejected',
    },
    optionalFallbacks: {
      phoneUnavailable: 'Phone number not provided in demonstration record',
      coordinatesUnavailable: 'Map coordinates not provided in demonstration record',
      lastVerifiedUnavailable: 'Not verified',
    },
    validationMessages: {
      invalidPinFormat: 'Enter a valid 6-digit Indian PIN code (cannot start with 0).',
      unknownState: 'Selected state is not available in the current reference dataset.',
      districtStateMismatch: 'Selected district does not belong to the chosen state.',
      pinDistrictMismatch: 'Entered 6-digit PIN code does not match the selected district.',
      hospitalNotFound: 'No verified hospital record matches the requested ID.',
    },
    routePlaceholders: {
      searchTitle: 'Hospital Finder (Phase 4.1 Foundation Reserved)',
      detailsTitle: 'Hospital Details (Phase 4.1 Foundation Reserved)',
      preferredTitle: 'Preferred Hospitals (Phase 4.1 Foundation Reserved)',
      foundationNotice:
        'Phase 4.1 establishes the hospital data model, verification rules, and route foundation. Interactive search, details, and preferred hospital UI belong to Phases 4.2–4.5.',
    },
    search: {
      pageTitle: 'Hospital Finder',
      eyebrow: 'Public Directory · Verified Listings Only',
      heading: 'Hospital Finder',
      subtitle:
        'Search genuinely verified CareNest hospital records by hospital name, State, District, or 6-digit Indian PIN code.',
      languageGroupLabel: 'Select display language',
      trustNoticeTitle: 'Verification & Coverage Transparency Notice',
      filterCardTitle: 'Search & Filter Verified Hospitals',
      filterInstructions:
        'Combine hospital name, State → District, and a 6-digit PIN code. Only genuinely verified records appear in public results.',
      nameLabel: 'Hospital Name',
      namePlaceholder: 'Search by hospital name…',
      stateLabel: 'State',
      statePlaceholder: 'All states',
      stateDisabledPlaceholder: 'No verified states available',
      districtLabel: 'District',
      districtPlaceholder: 'All districts',
      districtDisabledPlaceholder: 'Select a state first',
      districtUnavailablePlaceholder: 'No verified districts available',
      districtHint: 'District options follow the selected State.',
      pinLabel: '6-Digit PIN Code',
      pinPlaceholder: 'e.g. 110001',
      pinHint: 'Enter 6 digits (cannot start with 0).',
      clearFiltersButton: 'Clear All Filters',
      resultsCountLabel: (shown, total) =>
        `Showing ${shown} of ${total} verified hospital${total === 1 ? '' : 's'}`,
      emptyVerifiedTitle: 'Verified Hospital Listings Not Currently Available',
      emptyVerifiedDescription:
        'No genuinely verified real-world hospital records are published in this frontend-only phase. CareNest never displays fictional demonstration fixtures as verified hospitals.',
      noMatchesTitle: 'No Verified Hospitals Match Your Filters',
      noMatchesDescription:
        'Try broadening your hospital name, changing State or District, or clearing all filters.',
      invalidPinTitle: 'Invalid 6-Digit PIN Code',
      invalidPinDescription:
        'Enter an exact 6-digit Indian PIN code (digits 0–9, cannot start with 0) or clear the PIN field.',
    },
    card: {
      pinLabel: 'PIN',
      phoneLabel: 'Phone',
      viewDetailsButton: 'View Details',
    },
    details: {
      pageTitle: 'Hospital Details',
      eyebrow: 'Public Directory · Verified Hospital Details',
      breadcrumbSearch: 'Hospital Finder',
      breadcrumbDetails: 'Hospital Details',
      backToSearchButton: 'Back to Hospital Search',
      identitySectionTitle: 'Hospital Identity & Location',
      addressLabel: 'Address',
      districtLabel: 'District',
      stateLabel: 'State',
      pinLabel: '6-Digit PIN Code',
      lastVerifiedLabel: 'Last Verified',
      contactSectionTitle: 'Contact Information',
      phoneLabel: 'Verified Phone Number',
      callHospitalButton: 'Call Hospital',
      phoneUnavailable: 'No verified phone number is available for this hospital record.',
      mapSectionTitle: 'Map & Directions',
      mapIframeTitle: (name) => `Verified map location for ${name}`,
      directionsButton: 'Get Directions on Google Maps',
      coordinatesLabel: 'Verified Coordinates',
      mapUnavailable:
        'Verified map coordinates are not available for this hospital record. CareNest does not estimate or fabricate coordinates from street addresses.',
      infoSectionTitle: 'Verification Information & Disclosures',
      verificationSummaryLabel: 'Verification Summary',
      verificationDistinctionTitle: 'Hospital Verification vs. Insurer Network Approval',
      verificationDistinctionBody:
        'CareNest hospital verification confirms basic directory record details only. It does NOT mean insurer-network empanelment, cashless treatment availability, or insurance coverage.',
      unavailablePageTitle: 'Hospital Details Unavailable',
      unavailableHeading: 'Hospital Details Not Available',
      unavailableDescription:
        'The requested hospital record could not be found or is not currently available in CareNest’s verified public hospital directory.',
    },
    preferred: {
      pageTitle: 'My Preferred Hospitals',
      eyebrow: 'Citizen Preferences · Frontend Demo',
      heading: 'My Preferred Hospitals',
      subtitle:
        'Manage your saved verified hospitals for quick reference during this frontend demonstration session.',
      breadcrumbPreferred: 'My Preferred Hospitals',
      viewPreferredLink: (count) => `My Preferred Hospitals (${count})`,
      savedCountLabel: (count) =>
        `${count} verified hospital${count === 1 ? '' : 's'} saved in this demo session`,
      saveButton: 'Save as Preferred',
      savedButton: 'Saved as Preferred',
      removeButton: 'Remove',
      saveAriaLabel: (name) => `Save ${name} to My Preferred Hospitals`,
      removeAriaLabel: (name) => `Remove ${name} from My Preferred Hospitals`,
      demoDisclosureTitle: 'Local Frontend Demo Preference Only',
      demoDisclosureBody:
        'Preferred hospitals are stored only as hospital IDs in this browser tab’s demo session (cleared on logout or session expiry) and do not sync across devices. Saving a preferred hospital does NOT imply insurer-network approval, cashless treatment availability, or insurance coverage.',
      emptyTitle: 'No Preferred Hospitals Saved Yet',
      emptyDescription:
        'You have no verified hospitals saved in your preferred list. Browse the Hospital Finder to save eligible verified hospitals.',
      browseHospitalsButton: 'Browse Hospital Finder',
      feedbackSaved: 'Hospital saved to My Preferred Hospitals for this demo session.',
      feedbackRemoved: 'Hospital removed from My Preferred Hospitals.',
      feedbackIneligible: 'Only genuinely verified public hospitals can be saved as preferred.',
      storageUnavailableError:
        'Browser session storage is unavailable, so your preferred hospital change could not be saved.',
      storageCorruptedNotice:
        'Stored preferred hospital data could not be read and was safely reset.',
    },
  },
  hi: {
    moduleTitle: 'अस्पताल खोजक',
    demoBadge: 'फ्रंटएंड प्रदर्शन डेटा',
    demoFixtureNotVerifiedLabel: 'डेमो फ़िक्स्चर — सत्यापित अस्पताल नहीं',
    disclosures: {
      independentPlatform:
        'CareNest एक स्वतंत्र स्वास्थ्य और बीमा सहायता प्लेटफ़ॉर्म है।',
      noInsurerNetworkImplication:
        'CareNest पर अस्पताल सूचीबद्ध होने का अर्थ बीमाकर्ता-नेटवर्क स्वीकृति नहीं है।',
      noCashlessImplication:
        'अस्पताल सूचीबद्ध होने का अर्थ कैशलेस उपचार की उपलब्धता नहीं है।',
      preferredNoCoverageImplication:
        'किसी अस्पताल को पसंदीदा चुनने का अर्थ बीमा कवरेज या दावा स्वीकृति नहीं है।',
      demoDataNotice:
        'प्रदर्शन फ़िक्स्चर केवल गैर-सत्यापित फ्रंटएंड प्लेसहोल्डर हैं और इन्हें कभी भी वास्तविक सत्यापित अस्पताल के रूप में नहीं दिखाया जाता।',
    },
    verificationStatuses: {
      verified: 'सत्यापित',
      pending: 'सत्यापन लंबित',
      rejected: 'अस्वीकृत',
    },
    optionalFallbacks: {
      phoneUnavailable: 'प्रदर्शन रिकॉर्ड में फ़ोन नंबर उपलब्ध नहीं है',
      coordinatesUnavailable: 'प्रदर्शन रिकॉर्ड में मानचित्र निर्देशांक उपलब्ध नहीं हैं',
      lastVerifiedUnavailable: 'सत्यापित नहीं',
    },
    validationMessages: {
      invalidPinFormat: 'कृपया एक मान्य 6-अंकीय भारतीय पिन कोड दर्ज करें (0 से शुरू नहीं हो सकता)।',
      unknownState: 'चयनित राज्य वर्तमान संदर्भ डेटासेट में उपलब्ध नहीं है।',
      districtStateMismatch: 'चयनित जिला चुने गए राज्य से संबंधित नहीं है।',
      pinDistrictMismatch: 'दर्ज 6-अंकीय पिन कोड चयनित जिले से मेल नहीं खाता।',
      hospitalNotFound: 'अनुरोधित आईडी से मेल खाने वाला कोई सत्यापित अस्पताल रिकॉर्ड नहीं मिला।',
    },
    routePlaceholders: {
      searchTitle: 'अस्पताल खोजक (फेज़ 4.1 आधार आरक्षित)',
      detailsTitle: 'अस्पताल विवरण (फेज़ 4.1 आधार आरक्षित)',
      preferredTitle: 'पसंदीदा अस्पताल (फेज़ 4.1 आधार आरक्षित)',
      foundationNotice:
        'फेज़ 4.1 अस्पताल डेटा मॉडल, सत्यापन नियम और रूट आधार स्थापित करता है। खोज, विवरण और पसंदीदा अस्पताल UI फेज़ 4.2–4.5 में बनाए जाएँगे।',
    },
    search: {
      pageTitle: 'अस्पताल खोजक',
      eyebrow: 'सार्वजनिक निर्देशिका · केवल सत्यापित सूची',
      heading: 'अस्पताल खोजक',
      subtitle:
        'अस्पताल के नाम, राज्य, जिला या 6-अंकीय भारतीय पिन कोड द्वारा CareNest के वास्तविक सत्यापित अस्पताल रिकॉर्ड खोजें।',
      languageGroupLabel: 'प्रदर्शन भाषा चुनें',
      trustNoticeTitle: 'सत्यापन और कवरेज पारदर्शिता सूचना',
      filterCardTitle: 'सत्यापित अस्पताल खोजें और फ़िल्टर करें',
      filterInstructions:
        'अस्पताल का नाम, राज्य → जिला और 6-अंकीय पिन कोड संयोजित करें। सार्वजनिक परिणामों में केवल वास्तविक सत्यापित रिकॉर्ड दिखते हैं।',
      nameLabel: 'अस्पताल का नाम',
      namePlaceholder: 'अस्पताल के नाम से खोजें…',
      stateLabel: 'राज्य',
      statePlaceholder: 'सभी राज्य',
      stateDisabledPlaceholder: 'कोई सत्यापित राज्य उपलब्ध नहीं',
      districtLabel: 'जिला',
      districtPlaceholder: 'सभी जिले',
      districtDisabledPlaceholder: 'पहले राज्य चुनें',
      districtUnavailablePlaceholder: 'कोई सत्यापित जिला उपलब्ध नहीं',
      districtHint: 'जिला विकल्प चयनित राज्य के अनुसार बदलते हैं।',
      pinLabel: '6-अंकीय पिन कोड',
      pinPlaceholder: 'उदा. 110001',
      pinHint: '6 अंक दर्ज करें (0 से शुरू नहीं हो सकता)।',
      clearFiltersButton: 'सभी फ़िल्टर साफ़ करें',
      resultsCountLabel: (shown, total) =>
        `कुल ${total} में से ${shown} सत्यापित अस्पताल दिखाए जा रहे हैं`,
      emptyVerifiedTitle: 'सत्यापित अस्पताल सूचियाँ अभी उपलब्ध नहीं हैं',
      emptyVerifiedDescription:
        'इस केवल-फ्रंटएंड चरण में कोई वास्तविक सत्यापित अस्पताल रिकॉर्ड प्रकाशित नहीं हैं। CareNest कभी भी काल्पनिक डेमो फ़िक्स्चर को सत्यापित अस्पताल के रूप में नहीं दिखाता।',
      noMatchesTitle: 'आपके फ़िल्टर से कोई सत्यापित अस्पताल मेल नहीं खाता',
      noMatchesDescription:
        'अस्पताल का नाम बदलकर, राज्य/जिला समायोजित करके या सभी फ़िल्टर साफ़ करके पुनः प्रयास करें।',
      invalidPinTitle: 'अमान्य 6-अंकीय पिन कोड',
      invalidPinDescription:
        'कृपया एक मान्य 6-अंकीय भारतीय पिन कोड दर्ज करें (0 से शुरू नहीं हो सकता) या पिन फ़ील्ड साफ़ करें।',
    },
    card: {
      pinLabel: 'पिन',
      phoneLabel: 'फ़ोन',
      viewDetailsButton: 'विवरण देखें',
    },
    details: {
      pageTitle: 'अस्पताल विवरण',
      eyebrow: 'सार्वजनिक निर्देशिका · सत्यापित अस्पताल विवरण',
      breadcrumbSearch: 'अस्पताल खोजक',
      breadcrumbDetails: 'अस्पताल विवरण',
      backToSearchButton: 'अस्पताल खोज पर लौटें',
      identitySectionTitle: 'अस्पताल पहचान और पता',
      addressLabel: 'पता',
      districtLabel: 'जिला',
      stateLabel: 'राज्य',
      pinLabel: '6-अंकीय पिन कोड',
      lastVerifiedLabel: 'अंतिम सत्यापन',
      contactSectionTitle: 'संपर्क जानकारी',
      phoneLabel: 'सत्यापित फ़ोन नंबर',
      callHospitalButton: 'अस्पताल को कॉल करें',
      phoneUnavailable: 'इस अस्पताल रिकॉर्ड के लिए कोई सत्यापित फ़ोन नंबर उपलब्ध नहीं है।',
      mapSectionTitle: 'मानचित्र और दिशा-निर्देश',
      mapIframeTitle: (name) => `${name} के लिए सत्यापित मानचित्र स्थान`,
      directionsButton: 'Google Maps पर दिशा-निर्देश देखें',
      coordinatesLabel: 'सत्यापित निर्देशांक',
      mapUnavailable:
        'इस अस्पताल रिकॉर्ड के लिए सत्यापित मानचित्र निर्देशांक उपलब्ध नहीं हैं। CareNest पते के आधार पर काल्पनिक निर्देशांक नहीं बनाता।',
      infoSectionTitle: 'सत्यापन जानकारी और स्पष्टीकरण',
      verificationSummaryLabel: 'सत्यापन सारांश',
      verificationDistinctionTitle: 'अस्पताल सत्यापन बनाम बीमाकर्ता नेटवर्क स्वीकृति',
      verificationDistinctionBody:
        'CareNest अस्पताल सत्यापन केवल बुनियादी निर्देशिका विवरण की पुष्टि करता है। इसका अर्थ बीमाकर्ता-नेटवर्क पैनल, कैशलेस उपचार उपलब्धता या बीमा कवरेज नहीं है।',
      unavailablePageTitle: 'अस्पताल विवरण अनुपलब्ध',
      unavailableHeading: 'अस्पताल विवरण उपलब्ध नहीं है',
      unavailableDescription:
        'अनुरोधित अस्पताल रिकॉर्ड नहीं मिला या वर्तमान में CareNest की सत्यापित सार्वजनिक अस्पताल निर्देशिका में उपलब्ध नहीं है।',
    },
    preferred: {
      pageTitle: 'मेरे पसंदीदा अस्पताल',
      eyebrow: 'नागरिक प्राथमिकताएँ · फ्रंटएंड डेमो',
      heading: 'मेरे पसंदीदा अस्पताल',
      subtitle:
        'इस फ्रंटएंड प्रदर्शन सत्र के दौरान त्वरित संदर्भ के लिए अपने सहेजे गए सत्यापित अस्पतालों को प्रबंधित करें।',
      breadcrumbPreferred: 'मेरे पसंदीदा अस्पताल',
      viewPreferredLink: (count) => `मेरे पसंदीदा अस्पताल (${count})`,
      savedCountLabel: (count) =>
        `इस डेमो सत्र में ${count} सत्यापित अस्पताल सहेजे गए हैं`,
      saveButton: 'पसंदीदा के रूप में सहेजें',
      savedButton: 'पसंदीदा में सहेजा गया',
      removeButton: 'हटाएँ',
      saveAriaLabel: (name) => `${name} को मेरे पसंदीदा अस्पतालों में सहेजें`,
      removeAriaLabel: (name) => `${name} को मेरे पसंदीदा अस्पतालों से हटाएँ`,
      demoDisclosureTitle: 'केवल स्थानीय फ्रंटएंड डेमो प्राथमिकता',
      demoDisclosureBody:
        'पसंदीदा अस्पताल केवल इस ब्राउज़र टैब के डेमो सत्र में अस्पताल आईडी के रूप में रखे जाते हैं (लॉगआउट या सत्र समाप्ति पर साफ़ हो जाते हैं) और उपकरणों के बीच सिंक नहीं होते। किसी अस्पताल को पसंदीदा चुनने का अर्थ बीमाकर्ता-नेटवर्क स्वीकृति, कैशलेस उपचार या बीमा कवरेज नहीं है।',
      emptyTitle: 'अभी कोई पसंदीदा अस्पताल सहेजा नहीं गया',
      emptyDescription:
        'आपकी पसंदीदा सूची में कोई सत्यापित अस्पताल सहेजा नहीं गया है। योग्य सत्यापित अस्पताल सहेजने के लिए अस्पताल खोजक देखें।',
      browseHospitalsButton: 'अस्पताल खोजक देखें',
      feedbackSaved: 'इस डेमो सत्र के लिए अस्पताल मेरे पसंदीदा अस्पतालों में सहेजा गया।',
      feedbackRemoved: 'अस्पताल मेरे पसंदीदा अस्पतालों से हटाया गया।',
      feedbackIneligible: 'केवल वास्तविक सत्यापित सार्वजनिक अस्पताल ही पसंदीदा के रूप में सहेजे जा सकते हैं।',
      storageUnavailableError:
        'ब्राउज़र सत्र स्टोरेज उपलब्ध नहीं है, इसलिए आपका पसंदीदा अस्पताल परिवर्तन सहेजा नहीं जा सका।',
      storageCorruptedNotice:
        'सहेजा गया पसंदीदा अस्पताल डेटा पढ़ा नहीं जा सका और सुरक्षित रूप से रीसेट कर दिया गया।',
    },
  },
};
