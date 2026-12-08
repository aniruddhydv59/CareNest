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
    readonly badge: string;
    readonly categories: Record<DocumentCategory, string>;
    readonly statuses: Record<CitizenDocumentStatus, string>;
  };
  readonly overview: {
    readonly pageTitle: string;
    readonly eyebrow: string;
    readonly heading: string;
    readonly subtitle: string;
    readonly uploadButton: string;
    readonly noticeTitle: string;
    readonly noticeBody: string;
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
    readonly noticeTitle: string;
    readonly noticeBody: string;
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
      badge: 'Saved',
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
        added_demo: 'Added',
        preview_unavailable: 'Preview Unavailable',
        not_uploaded: 'Not Uploaded',
      },
    },
    overview: {
      pageTitle: 'My Documents',
      eyebrow: 'Citizen Portal · Document Manager',
      heading: 'My Documents',
      subtitle:
        'Upload and organize documents for yourself and family members. Files are securely saved in your Swasth Bharat Yojna account.',
      uploadButton: 'Upload Document',
      noticeTitle: 'Document Upload & Storage',
      noticeBody:
        'Uploaded PDF, JPG, and PNG documents (max 2 MB each) are securely stored in your Swasth Bharat Yojna account for application review.',
      summaryTotalLabel: 'Documents',
      summaryCategoriesLabel: 'Categories Used',
      summaryLocalFilesLabel: 'Files Ready',
      searchLabel: 'Search Documents',
      searchPlaceholder: 'Search by document name or file name…',
      filterCategoryLabel: 'Category',
      filterCategoryAll: 'All Categories',
      filterPersonLabel: 'Associated Person',
      filterPersonAll: 'All Household Members',
      filterStatusLabel: 'Status',
      filterStatusAll: 'All Statuses',
      clearFiltersButton: 'Clear Filters',
      resultsCount: (shown, total) => `Showing ${shown} of ${total} documents`,
      emptyTitle: 'No documents added yet',
      emptyDescription:
        'Upload a PDF, JPG, or PNG file (up to 2 MB) to attach it to your Swasth Bharat Yojna profile or applications.',
      emptyAction: 'Upload First Document',
      filteredEmptyTitle: 'No matching documents',
      filteredEmptyDescription:
        'Adjust your search text or clear active category, person, and status filters.',
      personLabel: 'Person',
      uploadedLabel: 'Added On',
      fileLabel: 'File',
      viewDetailsButton: 'View & Preview',
      editButton: 'Edit',
      deleteButton: 'Delete',
      addedBannerTitle: 'Document Uploaded',
      addedBannerBody:
        'Your document was validated and saved securely to your Swasth Bharat Yojna account.',
      deletedBannerTitle: 'Document Removed',
      deletedBannerBody:
        'The document was removed from your Swasth Bharat Yojna account.',
    },
    form: {
      uploadPageTitle: 'Upload Document',
      editPageTitle: 'Edit / Replace Document',
      uploadEyebrow: 'My Documents Upload',
      editEyebrow: 'My Documents · Edit & Replace',
      uploadHeading: 'Upload Document',
      editHeading: 'Edit or Replace Document',
      uploadSubtitle:
        'Upload a PDF, JPG/JPEG, or PNG file (max 2 MB) to save it in your Swasth Bharat Yojna account.',
      editSubtitle:
        'Update document metadata or optionally replace the uploaded file.',
      simulationNoticeTitle: 'Secure Document Upload',
      simulationNoticeBody:
        'Uploaded PDF, JPG, and PNG documents (max 2 MB) are securely stored on Swasth Bharat Yojna servers for verification review.',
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
      replaceFileLabel: 'Replace File (Optional)',
      fileFormatsHint: 'Supported formats: PDF, JPG, JPEG, PNG · Maximum size: 2 MB · Non-empty file.',
      chooseFileButton: 'Choose File',
      replaceFileButton: 'Choose Replacement File',
      removeSelectedFileButton: 'Remove Selected File',
      currentFileLabel: 'Current file:',
      progressLabel: (pct) => `Uploading (${pct}%)`,
      uploadSubmitButton: 'Upload Document',
      editSubmitButton: 'Save Changes',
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
        fileTooLarge: 'File exceeds the 2 MB limit. Please select a smaller file.',
        fileUnsupportedType: 'Unsupported file format. Only PDF, JPG/JPEG, and PNG files are allowed.',
      },
      notFoundTitle: 'Document Not Found',
      notFoundDescription:
        'This document ID could not be found or may have been removed.',
      backToDocuments: 'Back to My Documents',
    },
    details: {
      pageTitle: 'Document Details',
      eyebrow: 'My Documents · Details & Preview',
      editReplaceButton: 'Edit / Replace',
      deleteButton: 'Delete',
      downloadButton: 'Download Document',
      backToDocuments: 'Back to My Documents',
      noticeTitle: 'Stored Document (Verification Pending)',
      noticeBody:
        'This document is securely stored on Swasth Bharat Yojna servers and linked to your profile for verification review.',
      updatedBannerTitle: 'Document Updated',
      updatedBannerBody: 'Document details were updated.',
      metadataHeading: 'Document Metadata',
      categoryLabel: 'Category',
      personLabel: 'Associated Person',
      fileNameLabel: 'File Name',
      fileSizeLabel: 'File Size',
      uploadedAtLabel: 'Added Date',
      statusLabel: 'Status',
      descriptionLabel: 'Description',
      noDescription: 'No description provided',
      previewHeading: 'Document Preview',
      pdfPreviewTitle: (name) => `PDF preview for ${name}`,
      imagePreviewAlt: (name) => `Image preview of ${name}`,
      previewFallbackTitle: 'Preview Unavailable',
      previewFallbackBody:
        'A preview is currently unavailable for this file. Please re-upload or replace the file if needed.',
      notFoundTitle: 'Document Not Found',
      notFoundDescription:
        'The requested document could not be found or may have been removed.',
    },
    deleteModal: {
      title: 'Delete Document?',
      description: (name) => `Confirm removal of "${name}".`,
      body: 'This removes the document from your Swasth Bharat Yojna account.',
      cancelButton: 'Cancel',
      confirmButton: 'Delete Document',
    },
  },
  hi: {
    common: {
      dashboard: 'डैशबोर्ड',
      documents: 'मेरे दस्तावेज़',
      badge: 'सहेजा गया',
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
        added_demo: 'जोड़ा गया',
        preview_unavailable: 'प्रीव्यू उपलब्ध नहीं',
        not_uploaded: 'अपलोड नहीं किया गया',
      },
    },
    overview: {
      pageTitle: 'मेरे दस्तावेज़',
      eyebrow: 'नागरिक पोर्टल · दस्तावेज़ प्रबंधक',
      heading: 'मेरे दस्तावेज़',
      subtitle:
        'अपने और परिवार के सदस्यों के दस्तावेज़ अपलोड और व्यवस्थित करें। फ़ाइलें आपके Swasth Bharat Yojna खाते में सुरक्षित सहेजी जाती हैं।',
      uploadButton: 'दस्तावेज़ अपलोड करें',
      noticeTitle: 'दस्तावेज़ अपलोड व संग्रहण',
      noticeBody:
        'अपलोड किए गए PDF, JPG और PNG दस्तावेज़ (अधिकतम 2 MB) आवेदन समीक्षा के लिए आपके Swasth Bharat Yojna खाते में सुरक्षित रूप से सहेजे जाते हैं।',
      summaryTotalLabel: 'दस्तावेज़',
      summaryCategoriesLabel: 'उपयोग की गई श्रेणियाँ',
      summaryLocalFilesLabel: 'फ़ाइलें तैयार',
      searchLabel: 'दस्तावेज़ खोजें',
      searchPlaceholder: 'दस्तावेज़ नाम या फ़ाइल नाम से खोजें…',
      filterCategoryLabel: 'श्रेणी',
      filterCategoryAll: 'सभी श्रेणियाँ',
      filterPersonLabel: 'संबद्ध व्यक्ति',
      filterPersonAll: 'परिवार के सभी सदस्य',
      filterStatusLabel: 'स्थिति',
      filterStatusAll: 'सभी स्थितियाँ',
      clearFiltersButton: 'फ़िल्टर साफ़ करें',
      resultsCount: (shown, total) => `${total} में से ${shown} दस्तावेज़ दिखाए जा रहे हैं`,
      emptyTitle: 'अभी कोई दस्तावेज़ नहीं जोड़ा गया है',
      emptyDescription:
        'अपनी Swasth Bharat Yojna प्रोफ़ाइल या आवेदनों के लिए PDF, JPG या PNG फ़ाइल (अधिकतम 2 MB) अपलोड करें।',
      emptyAction: 'पहला दस्तावेज़ अपलोड करें',
      filteredEmptyTitle: 'कोई मेल खाने वाला दस्तावेज़ नहीं',
      filteredEmptyDescription:
        'अपना खोज शब्द बदलें या श्रेणी, व्यक्ति और स्थिति फ़िल्टर साफ़ करें।',
      personLabel: 'व्यक्ति',
      uploadedLabel: 'जोड़ने की तिथि',
      fileLabel: 'फ़ाइल',
      viewDetailsButton: 'विवरण व प्रीव्यू',
      editButton: 'संपादित करें',
      deleteButton: 'हटाएँ',
      addedBannerTitle: 'दस्तावेज़ अपलोड हो गया',
      addedBannerBody:
        'आपकी फ़ाइल जाँची गई और आपके Swasth Bharat Yojna खाते में सुरक्षित रूप से सहेजी गई।',
      deletedBannerTitle: 'दस्तावेज़ हटाया गया',
      deletedBannerBody:
        'दस्तावेज़ आपके Swasth Bharat Yojna खाते से हटा दिया गया है।',
    },
    form: {
      uploadPageTitle: 'दस्तावेज़ अपलोड करें',
      editPageTitle: 'दस्तावेज़ संपादित / बदलें',
      uploadEyebrow: 'मेरे दस्तावेज़ अपलोड',
      editEyebrow: 'मेरे दस्तावेज़ · संपादन व प्रतिस्थापन',
      uploadHeading: 'दस्तावेज़ अपलोड करें',
      editHeading: 'दस्तावेज़ संपादित करें या बदलें',
      uploadSubtitle:
        'अपने Swasth Bharat Yojna खाते में सहेजने के लिए PDF, JPG/JPEG या PNG फ़ाइल (अधिकतम 2 MB) अपलोड करें।',
      editSubtitle:
        'दस्तावेज़ विवरण अपडेट करें या वैकल्पिक रूप से अपलोड की गई फ़ाइल बदलें।',
      simulationNoticeTitle: 'सुरक्षित दस्तावेज़ अपलोड',
      simulationNoticeBody:
        'अपलोड किए गए PDF, JPG और PNG दस्तावेज़ (अधिकतम 2 MB) सत्यापन समीक्षा के लिए Swasth Bharat Yojna सर्वर पर सुरक्षित रूप से सहेजे जाते हैं।',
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
      replaceFileLabel: 'फ़ाइल बदलें (वैकल्पिक)',
      fileFormatsHint: 'समर्थित फ़ॉर्मेट: PDF, JPG, JPEG, PNG · अधिकतम आकार: 2 MB · गैर-रिक्त फ़ाइल।',
      chooseFileButton: 'फ़ाइल चुनें',
      replaceFileButton: 'नई फ़ाइल चुनें',
      removeSelectedFileButton: 'चयनित फ़ाइल हटाएँ',
      currentFileLabel: 'वर्तमान फ़ाइल:',
      progressLabel: (pct) => `अपलोड हो रहा है (${pct}%)`,
      uploadSubmitButton: 'दस्तावेज़ अपलोड करें',
      editSubmitButton: 'परिवर्तन सहेजें',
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
        fileTooLarge: 'फ़ाइल 2 MB की सीमा से बड़ी है। कृपया छोटी फ़ाइल चुनें।',
        fileUnsupportedType: 'असमर्थित फ़ाइल फ़ॉर्मेट। केवल PDF, JPG/JPEG और PNG अनुमत हैं।',
      },
      notFoundTitle: 'दस्तावेज़ नहीं मिला',
      notFoundDescription:
        'यह दस्तावेज़ ID उपलब्ध नहीं है या हटाई जा चुकी है।',
      backToDocuments: 'मेरे दस्तावेज़ों पर लौटें',
    },
    details: {
      pageTitle: 'दस्तावेज़ विवरण',
      eyebrow: 'मेरे दस्तावेज़ · विवरण व प्रीव्यू',
      editReplaceButton: 'संपादित / बदलें',
      deleteButton: 'हटाएँ',
      downloadButton: 'दस्तावेज़ डाउनलोड करें',
      backToDocuments: 'मेरे दस्तावेज़ों पर लौटें',
      noticeTitle: 'सहेजा गया दस्तावेज़ (सत्यापन लंबित)',
      noticeBody:
        'यह दस्तावेज़ Swasth Bharat Yojna सर्वर पर सुरक्षित रूप से सहेजा गया है और सत्यापन समीक्षा के लिए आपकी प्रोफ़ाइल से जुड़ा है।',
      updatedBannerTitle: 'दस्तावेज़ अपडेट हुआ',
      updatedBannerBody: 'दस्तावेज़ विवरण अपडेट हो गया है।',
      metadataHeading: 'दस्तावेज़ मेटाडेटा',
      categoryLabel: 'श्रेणी',
      personLabel: 'संबद्ध व्यक्ति',
      fileNameLabel: 'फ़ाइल नाम',
      fileSizeLabel: 'फ़ाइल आकार',
      uploadedAtLabel: 'जोड़ने की तिथि',
      statusLabel: 'स्थिति',
      descriptionLabel: 'विवरण',
      noDescription: 'कोई विवरण नहीं दिया गया',
      previewHeading: 'दस्तावेज़ प्रीव्यू',
      pdfPreviewTitle: (name) => `${name} का PDF प्रीव्यू`,
      imagePreviewAlt: (name) => `${name} का इमेज प्रीव्यू`,
      previewFallbackTitle: 'प्रीव्यू उपलब्ध नहीं',
      previewFallbackBody:
        'इस फ़ाइल का प्रीव्यू अभी उपलब्ध नहीं है। आवश्यकता होने पर कृपया फ़ाइल दोबारा अपलोड करें।',
      notFoundTitle: 'दस्तावेज़ नहीं मिला',
      notFoundDescription:
        'अनुरोधित दस्तावेज़ नहीं मिला या हटाया जा चुका है।',
    },
    deleteModal: {
      title: 'दस्तावेज़ हटाएँ?',
      description: (name) => `"${name}" को हटाने की पुष्टि करें।`,
      body: 'यह दस्तावेज़ आपके Swasth Bharat Yojna खाते से हटा दिया जाएगा।',
      cancelButton: 'रद्द करें',
      confirmButton: 'दस्तावेज़ हटाएँ',
    },
  },
};
