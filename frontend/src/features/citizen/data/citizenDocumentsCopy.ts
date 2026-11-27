import type { SupportedLanguage } from '@/context';
import type {
  CitizenDocumentStatus,
  DocumentCategory,
  DocumentFileValidationErrorKey,
} from './citizenDocuments';

export type DocumentMetadataErrorKey =
  | 'categoryRequired'
  | 'nameRequired'
  | 'nameMin'
  | 'personRequired';

export interface CitizenDocumentsLocaleCopy {
  readonly common: {
    readonly dashboard: string;
    readonly documents: string;
    readonly demoBadge: string;
    readonly categories: Record<DocumentCategory, string>;
    readonly statuses: Record<CitizenDocumentStatus, string>;
  };
  readonly overview: {
    readonly pageTitle: string;
    readonly eyebrow: string;
    readonly heading: string;
    readonly subtitle: string;
    readonly uploadButton: string;
    readonly demoNoticeTitle: string;
    readonly demoNoticeBody: string;
    readonly summaryTotalLabel: string;
    readonly summaryCategoriesLabel: string;
    readonly summaryLocalFilesLabel: string;
    readonly searchLabel: string;
    readonly searchPlaceholder: string;
    readonly filterCategoryLabel: string;
    readonly filterCategoryAll: string;
    readonly filterPersonLabel: string;
    readonly filterPersonAll: string;
    readonly filterStatusLabel: string;
    readonly filterStatusAll: string;
    readonly clearFiltersButton: string;
    readonly resultsCount: (shown: number, total: number) => string;
    readonly emptyTitle: string;
    readonly emptyDescription: string;
    readonly emptyAction: string;
    readonly filteredEmptyTitle: string;
    readonly filteredEmptyDescription: string;
    readonly personLabel: string;
    readonly uploadedLabel: string;
    readonly fileLabel: string;
    readonly viewDetailsButton: string;
    readonly editButton: string;
    readonly deleteButton: string;
    readonly addedBannerTitle: string;
    readonly addedBannerBody: string;
    readonly deletedBannerTitle: string;
    readonly deletedBannerBody: string;
  };
  readonly form: {
    readonly uploadPageTitle: string;
    readonly editPageTitle: string;
    readonly uploadEyebrow: string;
    readonly editEyebrow: string;
    readonly uploadHeading: string;
    readonly editHeading: string;
    readonly uploadSubtitle: string;
    readonly editSubtitle: string;
    readonly simulationNoticeTitle: string;
    readonly simulationNoticeBody: string;
    readonly categoryLabel: string;
    readonly categoryPlaceholder: string;
    readonly nameLabel: string;
    readonly namePlaceholder: string;
    readonly personLabel: string;
    readonly personPlaceholder: string;
    readonly descriptionLabel: string;
    readonly descriptionOptional: string;
    readonly descriptionPlaceholder: string;
    readonly fileLabel: string;
    readonly replaceFileLabel: string;
    readonly fileFormatsHint: string;
    readonly chooseFileButton: string;
    readonly replaceFileButton: string;
    readonly removeSelectedFileButton: string;
    readonly currentFileLabel: string;
    readonly progressLabel: (pct: number) => string;
    readonly uploadSubmitButton: string;
    readonly editSubmitButton: string;
    readonly cancelButton: string;
    readonly metadataErrors: Record<DocumentMetadataErrorKey, string>;
    readonly fileErrors: Record<DocumentFileValidationErrorKey, string>;
    readonly notFoundTitle: string;
    readonly notFoundDescription: string;
    readonly backToDocuments: string;
  };
  readonly details: {
    readonly pageTitle: string;
    readonly eyebrow: string;
    readonly editReplaceButton: string;
    readonly deleteButton: string;
    readonly downloadButton: string;
    readonly backToDocuments: string;
    readonly demoNoticeTitle: string;
    readonly demoNoticeBody: string;
    readonly updatedBannerTitle: string;
    readonly updatedBannerBody: string;
    readonly metadataHeading: string;
    readonly categoryLabel: string;
    readonly personLabel: string;
    readonly fileNameLabel: string;
    readonly fileSizeLabel: string;
    readonly uploadedAtLabel: string;
    readonly statusLabel: string;
    readonly descriptionLabel: string;
    readonly noDescription: string;
    readonly previewHeading: string;
    readonly pdfPreviewTitle: (name: string) => string;
    readonly imagePreviewAlt: (name: string) => string;
    readonly previewFallbackTitle: string;
    readonly previewFallbackBody: string;
    readonly notFoundTitle: string;
    readonly notFoundDescription: string;
  };
  readonly deleteModal: {
    readonly title: string;
    readonly description: (name: string) => string;
    readonly body: string;
    readonly cancelButton: string;
    readonly confirmButton: string;
  };
}

export const CITIZEN_DOCUMENTS_COPY: Record<SupportedLanguage, CitizenDocumentsLocaleCopy> = {
  en: {
    common: {
      dashboard: 'Dashboard',
      documents: 'My Documents',
      demoBadge: 'Local Demo File',
      categories: {
        identity_proof: 'Identity Proof',
        address_proof: 'Address Proof',
        age_proof: 'Age Proof',
        photograph: 'Photograph',
        medical_documents: 'Medical Documents',
        income_proof: 'Income Proof',
        other_documents: 'Other Documents',
      },
      statuses: {
        added_demo: 'Added (Demo)',
        preview_unavailable: 'Preview Unavailable',
        not_uploaded: 'Not Uploaded',
      },
    },
    overview: {
      pageTitle: 'My Documents',
      eyebrow: 'Citizen Portal · Local Document Manager',
      heading: 'My Documents',
      subtitle:
        'Organize local demonstration documents for yourself and family members. Files remain strictly in your browser session.',
      uploadButton: 'Upload Document',
      demoNoticeTitle: 'Frontend-Only Document Simulation (No Server Upload)',
      demoNoticeBody:
        'Documents added here are handled purely in local browser memory using temporary object URLs. No files are transmitted to CareNest servers, officially verified, or persisted across full page refreshes.',
      summaryTotalLabel: 'Demo Documents',
      summaryCategoriesLabel: 'Categories Used',
      summaryLocalFilesLabel: 'Local Previews Ready',
      searchLabel: 'Search Documents',
      searchPlaceholder: 'Search by document name or file name…',
      filterCategoryLabel: 'Category',
      filterCategoryAll: 'All Categories',
      filterPersonLabel: 'Associated Person',
      filterPersonAll: 'All Household Members',
      filterStatusLabel: 'Demo Status',
      filterStatusAll: 'All Statuses',
      clearFiltersButton: 'Clear Filters',
      resultsCount: (shown, total) => `Showing ${shown} of ${total} demo documents`,
      emptyTitle: 'No documents added yet',
      emptyDescription:
        'Add a local PDF, JPG, or PNG file to test CareNest’s client-side document organization and preview experience.',
      emptyAction: 'Upload First Document (Demo)',
      filteredEmptyTitle: 'No matching documents',
      filteredEmptyDescription:
        'Adjust your search text or clear active category, person, and status filters.',
      personLabel: 'Person',
      uploadedLabel: 'Added On',
      fileLabel: 'File',
      viewDetailsButton: 'View & Preview',
      editButton: 'Edit',
      deleteButton: 'Delete',
      addedBannerTitle: 'Demo Document Added Locally',
      addedBannerBody:
        'Your file was validated locally and added to this browser session only. It was not uploaded to any server.',
      deletedBannerTitle: 'Demo Document Removed',
      deletedBannerBody:
        'The document and its temporary local object URL were removed from this browser session.',
    },
    form: {
      uploadPageTitle: 'Upload Document (Demo)',
      editPageTitle: 'Edit / Replace Document (Demo)',
      uploadEyebrow: 'My Documents · Simulated Upload',
      editEyebrow: 'My Documents · Edit & Replace',
      uploadHeading: 'Upload Document (Local Demo)',
      editHeading: 'Edit or Replace Document (Demo)',
      uploadSubtitle:
        'Validate a PDF, JPG/JPEG, or PNG file locally (max 5 MB). No file leaves your device.',
      editSubtitle:
        'Update document metadata or optionally replace the local file for this browser session.',
      simulationNoticeTitle: 'Local Browser Simulation Only',
      simulationNoticeBody:
        'Upload progress is a local UI simulation. CareNest does not transmit files to cloud storage or perform official document verification in this frontend release.',
      categoryLabel: 'Document Category',
      categoryPlaceholder: 'Select document category',
      nameLabel: 'Document Name',
      namePlaceholder: 'e.g., Residential Electricity Bill',
      personLabel: 'Associated Person',
      personPlaceholder: 'Select household member',
      descriptionLabel: 'Description',
      descriptionOptional: 'Optional',
      descriptionPlaceholder: 'Optional notes about this document…',
      fileLabel: 'Select Document File',
      replaceFileLabel: 'Replace Local File (Optional)',
      fileFormatsHint: 'Supported formats: PDF, JPG, JPEG, PNG · Maximum size: 5 MB · Non-empty file.',
      chooseFileButton: 'Choose File',
      replaceFileButton: 'Choose Replacement File',
      removeSelectedFileButton: 'Remove Selected File',
      currentFileLabel: 'Current local file:',
      progressLabel: (pct) => `Local Demo Simulation (${pct}%) — Not transmitted to server`,
      uploadSubmitButton: 'Upload Document (Demo)',
      editSubmitButton: 'Save Changes (Demo)',
      cancelButton: 'Cancel',
      metadataErrors: {
        categoryRequired: 'Please select a document category.',
        nameRequired: 'Please enter a document name.',
        nameMin: 'Document name must be at least 2 characters.',
        personRequired: 'Please select the associated person.',
      },
      fileErrors: {
        fileRequired: 'Please select a PDF, JPG, or PNG file.',
        fileEmpty: 'The selected file is empty (0 bytes). Please choose a valid file.',
        fileTooLarge: 'File exceeds the 5 MB limit. Please select a smaller file.',
        fileUnsupportedType: 'Unsupported file format. Only PDF, JPG/JPEG, and PNG files are allowed.',
      },
      notFoundTitle: 'Document Not Found',
      notFoundDescription:
        'This document ID does not exist in the current browser session (demo files reset on full refresh).',
      backToDocuments: 'Back to My Documents',
    },
    details: {
      pageTitle: 'Document Details',
      eyebrow: 'My Documents · Details & Preview',
      editReplaceButton: 'Edit / Replace',
      deleteButton: 'Delete',
      downloadButton: 'Download Local File',
      backToDocuments: 'Back to My Documents',
      demoNoticeTitle: 'Temporary Local Session File (Not Verified)',
      demoNoticeBody:
        'This document is stored only in browser memory and may disappear after a full page reload. It is not officially verified, approved, or stored on CareNest servers.',
      updatedBannerTitle: 'Demo Document Updated',
      updatedBannerBody: 'Document details were updated locally for this browser session.',
      metadataHeading: 'Document Metadata',
      categoryLabel: 'Category',
      personLabel: 'Associated Person',
      fileNameLabel: 'File Name',
      fileSizeLabel: 'File Size',
      uploadedAtLabel: 'Added Date',
      statusLabel: 'Demo Status',
      descriptionLabel: 'Description',
      noDescription: 'No description provided',
      previewHeading: 'Local File Preview',
      pdfPreviewTitle: (name) => `Local PDF preview for ${name}`,
      imagePreviewAlt: (name) => `Local image preview of ${name}`,
      previewFallbackTitle: 'Local Preview Unavailable',
      previewFallbackBody:
        'A local browser preview is not available for this file (or the temporary file reference is no longer present). Replace the file to generate a new local preview.',
      notFoundTitle: 'Document Not Found',
      notFoundDescription:
        'The requested document ID could not be found in this browser session. Temporary local files are cleared on full page refresh.',
    },
    deleteModal: {
      title: 'Delete Demo Document?',
      description: (name) => `Confirm local removal of "${name}".`,
      body: 'This removes the document from your current browser session and revokes its local preview URL. No server deletion occurs.',
      cancelButton: 'Cancel',
      confirmButton: 'Delete Document (Demo)',
    },
  },
  hi: {
    common: {
      dashboard: 'डैशबोर्ड',
      documents: 'मेरे दस्तावेज़',
      demoBadge: 'स्थानीय डेमो फ़ाइल',
      categories: {
        identity_proof: 'पहचान प्रमाण',
        address_proof: 'पता प्रमाण',
        age_proof: 'आयु प्रमाण',
        photograph: 'फ़ोटोग्राफ़',
        medical_documents: 'चिकित्सा दस्तावेज़',
        income_proof: 'आय प्रमाण',
        other_documents: 'अन्य दस्तावेज़',
      },
      statuses: {
        added_demo: 'जोड़ा गया (डेमो)',
        preview_unavailable: 'प्रीव्यू उपलब्ध नहीं',
        not_uploaded: 'अपलोड नहीं किया गया',
      },
    },
    overview: {
      pageTitle: 'मेरे दस्तावेज़',
      eyebrow: 'नागरिक पोर्टल · स्थानीय दस्तावेज़ प्रबंधक',
      heading: 'मेरे दस्तावेज़',
      subtitle:
        'अपने और परिवार के सदस्यों के लिए स्थानीय डेमो दस्तावेज़ व्यवस्थित करें। फ़ाइलें केवल आपके ब्राउज़र सत्र में रहती हैं।',
      uploadButton: 'दस्तावेज़ अपलोड करें',
      demoNoticeTitle: 'केवल फ्रंटएंड दस्तावेज़ सिमुलेशन (कोई सर्वर अपलोड नहीं)',
      demoNoticeBody:
        'यहाँ जोड़े गए दस्तावेज़ केवल स्थानीय ब्राउज़र मेमोरी और अस्थायी ऑब्जेक्ट URL में रहते हैं। कोई भी फ़ाइल सर्वर पर नहीं भेजी जाती और पेज रिफ्रेश करने पर हट सकती है।',
      summaryTotalLabel: 'डेमो दस्तावेज़',
      summaryCategoriesLabel: 'उपयोग की गई श्रेणियाँ',
      summaryLocalFilesLabel: 'स्थानीय प्रीव्यू तैयार',
      searchLabel: 'दस्तावेज़ खोजें',
      searchPlaceholder: 'दस्तावेज़ नाम या फ़ाइल नाम से खोजें…',
      filterCategoryLabel: 'श्रेणी',
      filterCategoryAll: 'सभी श्रेणियाँ',
      filterPersonLabel: 'संबद्ध व्यक्ति',
      filterPersonAll: 'परिवार के सभी सदस्य',
      filterStatusLabel: 'डेमो स्थिति',
      filterStatusAll: 'सभी स्थितियाँ',
      clearFiltersButton: 'फ़िल्टर साफ़ करें',
      resultsCount: (shown, total) => `${total} में से ${shown} डेमो दस्तावेज़ दिखाए जा रहे हैं`,
      emptyTitle: 'अभी कोई दस्तावेज़ नहीं जोड़ा गया है',
      emptyDescription:
        'CareNest के क्लाइंट-साइड दस्तावेज़ प्रबंधन और प्रीव्यू का परीक्षण करने के लिए PDF, JPG या PNG फ़ाइल चुनें।',
      emptyAction: 'पहला दस्तावेज़ अपलोड करें (डेमो)',
      filteredEmptyTitle: 'कोई मेल खाने वाला दस्तावेज़ नहीं',
      filteredEmptyDescription:
        'अपना खोज शब्द बदलें या श्रेणी, व्यक्ति और स्थिति फ़िल्टर साफ़ करें।',
      personLabel: 'व्यक्ति',
      uploadedLabel: 'जोड़ने की तिथि',
      fileLabel: 'फ़ाइल',
      viewDetailsButton: 'विवरण व प्रीव्यू',
      editButton: 'संपादित करें',
      deleteButton: 'हटाएँ',
      addedBannerTitle: 'डेमो दस्तावेज़ स्थानीय रूप से जोड़ा गया',
      addedBannerBody:
        'आपकी फ़ाइल स्थानीय रूप से जाँची गई और केवल इस ब्राउज़र सत्र में जोड़ी गई। यह किसी सर्वर पर अपलोड नहीं हुई।',
      deletedBannerTitle: 'डेमो दस्तावेज़ हटाया गया',
      deletedBannerBody:
        'दस्तावेज़ और उसका अस्थायी स्थानीय ऑब्जेक्ट URL इस ब्राउज़र सत्र से हटा दिया गया।',
    },
    form: {
      uploadPageTitle: 'दस्तावेज़ अपलोड करें (डेमो)',
      editPageTitle: 'दस्तावेज़ संपादित / बदलें (डेमो)',
      uploadEyebrow: 'मेरे दस्तावेज़ · सिम्युलेटेड अपलोड',
      editEyebrow: 'मेरे दस्तावेज़ · संपादन व प्रतिस्थापन',
      uploadHeading: 'दस्तावेज़ अपलोड करें (स्थानीय डेमो)',
      editHeading: 'दस्तावेज़ संपादित करें या बदलें (डेमो)',
      uploadSubtitle:
        'PDF, JPG/JPEG या PNG फ़ाइल (अधिकतम 5 MB) स्थानीय रूप से जाँचें। कोई फ़ाइल आपके डिवाइस से बाहर नहीं जाती।',
      editSubtitle:
        'दस्तावेज़ विवरण अपडेट करें या वैकल्पिक रूप से इस ब्राउज़र सत्र की स्थानीय फ़ाइल बदलें।',
      simulationNoticeTitle: 'केवल स्थानीय ब्राउज़र सिमुलेशन',
      simulationNoticeBody:
        'अपलोड प्रगति केवल स्थानीय UI सिमुलेशन है। इस फ्रंटएंड संस्करण में कोई फ़ाइल क्लाउड स्टोरेज पर नहीं भेजी जाती और कोई आधिकारिक सत्यापन नहीं होता।',
      categoryLabel: 'दस्तावेज़ श्रेणी',
      categoryPlaceholder: 'दस्तावेज़ श्रेणी चुनें',
      nameLabel: 'दस्तावेज़ का नाम',
      namePlaceholder: 'जैसे: आवासीय बिजली बिल',
      personLabel: 'संबद्ध व्यक्ति',
      personPlaceholder: 'परिवार का सदस्य चुनें',
      descriptionLabel: 'विवरण',
      descriptionOptional: 'वैकल्पिक',
      descriptionPlaceholder: 'इस दस्तावेज़ के बारे में वैकल्पिक नोट्स…',
      fileLabel: 'दस्तावेज़ फ़ाइल चुनें',
      replaceFileLabel: 'स्थानीय फ़ाइल बदलें (वैकल्पिक)',
      fileFormatsHint: 'समर्थित फ़ॉर्मेट: PDF, JPG, JPEG, PNG · अधिकतम आकार: 5 MB · गैर-रिक्त फ़ाइल।',
      chooseFileButton: 'फ़ाइल चुनें',
      replaceFileButton: 'नई फ़ाइल चुनें',
      removeSelectedFileButton: 'चयनित फ़ाइल हटाएँ',
      currentFileLabel: 'वर्तमान स्थानीय फ़ाइल:',
      progressLabel: (pct) => `स्थानीय डेमो सिमुलेशन (${pct}%) — सर्वर पर नहीं भेजा गया`,
      uploadSubmitButton: 'दस्तावेज़ अपलोड करें (डेमो)',
      editSubmitButton: 'परिवर्तन सहेजें (डेमो)',
      cancelButton: 'रद्द करें',
      metadataErrors: {
        categoryRequired: 'कृपया दस्तावेज़ श्रेणी चुनें।',
        nameRequired: 'कृपया दस्तावेज़ का नाम दर्ज करें।',
        nameMin: 'दस्तावेज़ का नाम कम से कम 2 अक्षरों का होना चाहिए।',
        personRequired: 'कृपया संबद्ध व्यक्ति चुनें।',
      },
      fileErrors: {
        fileRequired: 'कृपया PDF, JPG या PNG फ़ाइल चुनें।',
        fileEmpty: 'चयनित फ़ाइल खाली (0 बाइट) है। कृपया मान्य फ़ाइल चुनें।',
        fileTooLarge: 'फ़ाइल 5 MB की सीमा से बड़ी है। कृपया छोटी फ़ाइल चुनें।',
        fileUnsupportedType: 'असमर्थित फ़ाइल फ़ॉर्मेट। केवल PDF, JPG/JPEG और PNG अनुमत हैं।',
      },
      notFoundTitle: 'दस्तावेज़ नहीं मिला',
      notFoundDescription:
        'यह दस्तावेज़ ID वर्तमान ब्राउज़र सत्र में उपलब्ध नहीं है (पेज रिफ्रेश पर डेमो फ़ाइलें रीसेट हो जाती हैं)।',
      backToDocuments: 'मेरे दस्तावेज़ों पर लौटें',
    },
    details: {
      pageTitle: 'दस्तावेज़ विवरण',
      eyebrow: 'मेरे दस्तावेज़ · विवरण व प्रीव्यू',
      editReplaceButton: 'संपादित / बदलें',
      deleteButton: 'हटाएँ',
      downloadButton: 'स्थानीय फ़ाइल डाउनलोड करें',
      backToDocuments: 'मेरे दस्तावेज़ों पर लौटें',
      demoNoticeTitle: 'अस्थायी स्थानीय सत्र फ़ाइल (असत्यापित)',
      demoNoticeBody:
        'यह दस्तावेज़ केवल ब्राउज़र मेमोरी में है और पेज रीलोड करने पर हट सकता है। यह आधिकारिक रूप से सत्यापित या सर्वर पर सहेजा नहीं गया है।',
      updatedBannerTitle: 'डेमो दस्तावेज़ अपडेट हुआ',
      updatedBannerBody: 'दस्तावेज़ विवरण इस ब्राउज़र सत्र के लिए स्थानीय रूप से अपडेट हो गया।',
      metadataHeading: 'दस्तावेज़ मेटाडेटा',
      categoryLabel: 'श्रेणी',
      personLabel: 'संबद्ध व्यक्ति',
      fileNameLabel: 'फ़ाइल नाम',
      fileSizeLabel: 'फ़ाइल आकार',
      uploadedAtLabel: 'जोड़ने की तिथि',
      statusLabel: 'डेमो स्थिति',
      descriptionLabel: 'विवरण',
      noDescription: 'कोई विवरण नहीं दिया गया',
      previewHeading: 'स्थानीय फ़ाइल प्रीव्यू',
      pdfPreviewTitle: (name) => `${name} का स्थानीय PDF प्रीव्यू`,
      imagePreviewAlt: (name) => `${name} का स्थानीय इमेज प्रीव्यू`,
      previewFallbackTitle: 'स्थानीय प्रीव्यू उपलब्ध नहीं',
      previewFallbackBody:
        'इस फ़ाइल के लिए स्थानीय ब्राउज़र प्रीव्यू उपलब्ध नहीं है। नया स्थानीय प्रीव्यू बनाने के लिए फ़ाइल बदलें।',
      notFoundTitle: 'दस्तावेज़ नहीं मिला',
      notFoundDescription:
        'अनुरोधित दस्तावेज़ ID इस ब्राउज़र सत्र में नहीं मिली। पेज रिफ्रेश करने पर अस्थायी स्थानीय फ़ाइलें हट जाती हैं।',
    },
    deleteModal: {
      title: 'डेमो दस्तावेज़ हटाएँ?',
      description: (name) => `"${name}" को स्थानीय सत्र से हटाने की पुष्टि करें।`,
      body: 'यह दस्तावेज़ आपके वर्तमान ब्राउज़र सत्र से हट जाएगा और इसका स्थानीय प्रीव्यू URL समाप्त हो जाएगा। कोई सर्वर डिलीट नहीं होता।',
      cancelButton: 'रद्द करें',
      confirmButton: 'दस्तावेज़ हटाएँ (डेमो)',
    },
  },
};
