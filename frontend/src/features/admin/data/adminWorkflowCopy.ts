import type { SupportedLanguage } from '@/context';
import type { AdminDocumentReviewStatus } from './adminWorkflowUtils';

export interface AdminWorkflowLocaleCopy {
  readonly docReviewSectionTitle: string;
  readonly docReviewSectionDescription: string;
  readonly docReviewDemoBanner: string;
  readonly docReviewEmpty: string;
  readonly docReviewStatusLabels: Record<AdminDocumentReviewStatus, string>;
  readonly acceptDocButton: string;
  readonly correctionDocButton: string;
  readonly docReviewModalAcceptTitle: string;
  readonly docReviewModalAcceptBody: (fileName: string) => string;
  readonly docReviewModalCorrectionTitle: string;
  readonly docReviewModalCorrectionBody: (fileName: string) => string;
  readonly correctionReasonLabel: string;
  readonly correctionReasonPlaceholder: string;
  readonly correctionReasonHint: string;
  readonly confirmActionButton: string;
  readonly cancelButton: string;
  readonly docAcceptedSuccess: (fileName: string) => string;
  readonly docCorrectionSuccess: (fileName: string) => string;
  readonly docDuplicateError: string;
  readonly docReviewHistoryHeading: string;
  readonly docReviewHistoryEmpty: string;
  readonly addDocReqHeading: string;
  readonly addDocReqDescription: string;
  readonly addDocReqNoNotificationNote: string;
  readonly addDocReqNameLabel: string;
  readonly addDocReqNamePlaceholder: string;
  readonly addDocReqInstructionLabel: string;
  readonly addDocReqInstructionPlaceholder: string;
  readonly addDocReqSubmitButton: string;
  readonly addDocReqSuccess: (docName: string) => string;
  readonly addDocReqHistoryHeading: string;
  readonly addDocReqHistoryEmpty: string;
  readonly addDocReqStatusBadge: string;
  readonly statusWorkflowTitle: string;
  readonly statusWorkflowDescription: string;
  readonly currentStatusLabel: string;
  readonly allowedActionsLabel: string;
  readonly terminalStatusNote: string;
  readonly transitionButtonPrefix: string;
  readonly statusModalTitle: string;
  readonly statusModalTransitionSummary: (fromLabel: string, toLabel: string) => string;
  readonly statusModalApprovalDisclaimer: string;
  readonly rejectionReasonLabel: string;
  readonly rejectionReasonPlaceholder: string;
  readonly optionalNoteLabel: string;
  readonly optionalNotePlaceholder: string;
  readonly statusChangeSuccess: (newStatusLabel: string) => string;
  readonly statusHistoryHeading: string;
  readonly statusHistoryEmpty: string;
  readonly localInMemoryNotice: string;
  readonly errors: {
    readonly reasonEmpty: string;
    readonly reasonTooShort: string;
    readonly reasonTooLong: string;
    readonly docNameEmpty: string;
    readonly docNameTooShort: string;
    readonly docNameTooLong: string;
    readonly invalidTransition: string;
    readonly genericError: string;
  };
}

export const ADMIN_WORKFLOW_COPY: Record<SupportedLanguage, AdminWorkflowLocaleCopy> = {
  en: {
    docReviewSectionTitle: 'Document Review & Additional Document Requests',
    docReviewSectionDescription:
      'Review submitted document metadata and record acceptance, correction requests, or additional document requests.',
    docReviewDemoBanner:
      'no real file download, storage, malware scanning, or citizen notifications are performed.',
    docReviewEmpty: 'No submitted document metadata is available to review for this application.',
    docReviewStatusLabels: {
      pending_review: 'Pending Review',
      accepted_demo: 'Accepted',
      correction_required_demo: 'Correction Required',
    },
    acceptDocButton: 'Accept',
    correctionDocButton: 'Correction Required',
    docReviewModalAcceptTitle: 'Confirm Document Acceptance',
    docReviewModalAcceptBody: (fileName) =>
      `Mark "${fileName}" as Accepted in this local session? This is a .`,
    docReviewModalCorrectionTitle: 'Mark Document as Correction Required',
    docReviewModalCorrectionBody: (fileName) =>
      `Provide a clear correction reason for "${fileName}". This records a local review entry without contacting any citizen.`,
    correctionReasonLabel: 'Correction Reason (Required)',
    correctionReasonPlaceholder: 'e.g. Document image is cropped or unreadable at the bottom edge.',
    correctionReasonHint: '5 to 300 characters. Recorded locally in-memory for review history.',
    confirmActionButton: 'Confirm Action',
    cancelButton: 'Cancel',
    docAcceptedSuccess: (fileName) => `"${fileName}" marked as Accepted in local session.`,
    docCorrectionSuccess: (fileName) =>
      `"${fileName}" marked as Correction Required in local session.`,
    docDuplicateError: 'This document already has that review status.',
    docReviewHistoryHeading: 'Document Review History (Local)',
    docReviewHistoryEmpty: 'No document review actions recorded in this session yet.',
    addDocReqHeading: 'Request Additional Document',
    addDocReqDescription:
      'Record a request for a supplementary document on this scoped application.',
    addDocReqNoNotificationNote:
      'request only no SMS, email, push notification, or real citizen message is sent.',
    addDocReqNameLabel: 'Requested Document Name / Type',
    addDocReqNamePlaceholder: 'e.g. Updated Residence Proof or Clinic Slip',
    addDocReqInstructionLabel: 'Reason / Instruction for Request',
    addDocReqInstructionPlaceholder: 'Explain why this supporting document is needed (only) ...',
    addDocReqSubmitButton: 'Record Additional Document Request',
    addDocReqSuccess: (docName) =>
      `request for "${docName}" recorded in local history (no citizen contacted) .`,
    addDocReqHistoryHeading: 'Additional Document Request History (Local)',
    addDocReqHistoryEmpty: 'No additional document requests recorded in this session yet.',
    addDocReqStatusBadge: 'Request Recorded',
    statusWorkflowTitle: 'Application Status Workflow',
    statusWorkflowDescription:
      'Controlled frontend status transitions with explicit validation, confirmation, and chronological history.',
    currentStatusLabel: 'Current Status',
    allowedActionsLabel: 'Allowed Next Transitions',
    terminalStatusNote:
      'This application is in a terminal status. No further status transitions are permitted.',
    transitionButtonPrefix: 'Move to',
    statusModalTitle: 'Confirm Status Change',
    statusModalTransitionSummary: (fromLabel, toLabel) =>
      `Change status from "${fromLabel}" to "${toLabel}"?`,
    statusModalApprovalDisclaimer:
      'approval does NOT represent official scheme approval, insurance coverage, policy issuance, or cashless eligibility.',
    rejectionReasonLabel: 'Rejection Reason (Required)',
    rejectionReasonPlaceholder: 'Provide a clear reason for rejection...',
    optionalNoteLabel: 'Optional Workflow Note',
    optionalNotePlaceholder: 'Optional administrative context for this transition...',
    statusChangeSuccess: (newStatusLabel) =>
      `Application status updated to "${newStatusLabel}" in local in-memory state.`,
    statusHistoryHeading: 'Status Transition History (Local)',
    statusHistoryEmpty: 'No status transitions performed in this session yet.',
    localInMemoryNotice:
      'All Phase 5.4 review actions, requests, and status changes live in local in-memory React state only (zero browser storage) and reset on reload.',
    errors: {
      reasonEmpty: 'Please enter a reason before confirming.',
      reasonTooShort: 'Please provide a more meaningful reason (at least 5 characters).',
      reasonTooLong: 'Reason cannot exceed 300 characters.',
      docNameEmpty: 'Please enter the requested document name or type.',
      docNameTooShort: 'Document name must be at least 2 characters.',
      docNameTooLong: 'Document name cannot exceed 120 characters.',
      invalidTransition: 'This status transition is not allowed from the current status.',
      genericError: 'Unable to complete this action.',
    },
  },
  hi: {
    docReviewSectionTitle: 'दस्तावेज़ समीक्षा और अतिरिक्त दस्तावेज़ अनुरोध',
    docReviewSectionDescription:
      'जमा किए गए दस्तावेज़ मेटाडेटा की समीक्षा करें और स्वीकृति, सुधार अनुरोध या अतिरिक्त दस्तावेज़ अनुरोध दर्ज करें।',
    docReviewDemoBanner:
      'केवल फ्रंटएंड कोई वास्तविक फ़ाइल डाउनलोड, स्टोरेज, मैलवेयर स्कैनिंग या नागरिक सूचना नहीं भेजी जाती।',
    docReviewEmpty: 'इस आवेदन के लिए समीक्षा हेतु कोई दस्तावेज़ मेटाडेटा उपलब्ध नहीं है।',
    docReviewStatusLabels: {
      pending_review: 'समीक्षा लंबित',
      accepted_demo: 'स्वीकृत',
      correction_required_demo: 'सुधार आवश्यक',
    },
    acceptDocButton: 'स्वीकार करें',
    correctionDocButton: 'सुधार आवश्यक',
    docReviewModalAcceptTitle: 'दस्तावेज़ स्वीकृति की पुष्टि करें',
    docReviewModalAcceptBody: (fileName) =>
      `क्या इस स्थानीय सत्र में "${fileName}" को स्वीकृत चिह्नित करें? यह केवल फ्रंटएंड है।`,
    docReviewModalCorrectionTitle: 'दस्तावेज़ को सुधार आवश्यक चिह्नित करें',
    docReviewModalCorrectionBody: (fileName) =>
      `"${fileName}" के लिए स्पष्ट सुधार कारण दर्ज करें। यह किसी नागरिक को संदेश भेजे बिना स्थानीय प्रविष्टि दर्ज करता है।`,
    correctionReasonLabel: 'सुधार का कारण (अनिवार्य)',
    correctionReasonPlaceholder: 'उदा. दस्तावेज़ का निचला हिस्सा कटा हुआ या अस्पष्ट है।',
    correctionReasonHint: '5 से 300 वर्ण। समीक्षा इतिहास के लिए स्थानीय मेमोरी में दर्ज।',
    confirmActionButton: 'कार्रवाई की पुष्टि करें',
    cancelButton: 'रद्द करें',
    docAcceptedSuccess: (fileName) => `"${fileName}" को स्थानीय सत्र में स्वीकृत चिह्नित किया गया।`,
    docCorrectionSuccess: (fileName) =>
      `"${fileName}" को स्थानीय सत्र में सुधार आवश्यक चिह्नित किया गया।`,
    docDuplicateError: 'इस दस्तावेज़ की पहले से यही समीक्षा स्थिति है।',
    docReviewHistoryHeading: 'दस्तावेज़ समीक्षा इतिहास (स्थानीय)',
    docReviewHistoryEmpty: 'इस सत्र में अभी तक कोई दस्तावेज़ समीक्षा कार्रवाई दर्ज नहीं है।',
    addDocReqHeading: 'अतिरिक्त दस्तावेज़ अनुरोध',
    addDocReqDescription:
      'इस दायरे के आवेदन के लिए पूरक दस्तावेज़ का अनुरोध दर्ज करें।',
    addDocReqNoNotificationNote:
      'केवल अनुरोध कोई SMS, ईमेल, पुश नोटिफ़िकेशन या वास्तविक नागरिक संदेश नहीं भेजा जाता।',
    addDocReqNameLabel: 'अनुरोधित दस्तावेज़ का नाम / प्रकार',
    addDocReqNamePlaceholder: 'उदा. अद्यतन निवास प्रमाण या क्लिनिक पर्ची',
    addDocReqInstructionLabel: 'अनुरोध का कारण / निर्देश',
    addDocReqInstructionPlaceholder: 'स्पष्ट करें कि यह सहायक दस्तावेज़ क्यों आवश्यक है (केवल) ...',
    addDocReqSubmitButton: 'अतिरिक्त दस्तावेज़ अनुरोध दर्ज करें',
    addDocReqSuccess: (docName) =>
      `"${docName}" के लिए अनुरोध स्थानीय इतिहास में दर्ज किया गया (किसी नागरिक से संपर्क नहीं) ।`,
    addDocReqHistoryHeading: 'अतिरिक्त दस्तावेज़ अनुरोध इतिहास (स्थानीय)',
    addDocReqHistoryEmpty: 'इस सत्र में अभी तक कोई अतिरिक्त दस्तावेज़ अनुरोध दर्ज नहीं है।',
    addDocReqStatusBadge: 'अनुरोध दर्ज',
    statusWorkflowTitle: 'आवेदन स्थिति वर्कफ़्लो',
    statusWorkflowDescription:
      'स्पष्ट सत्यापन, पुष्टि और कालानुक्रमिक इतिहास के साथ नियंत्रित फ्रंटएंड स्थिति परिवर्तन।',
    currentStatusLabel: 'वर्तमान स्थिति',
    allowedActionsLabel: 'अनुमत अगले परिवर्तन',
    terminalStatusNote:
      'यह प्रदर्शन आवेदन अंतिम स्थिति में है। आगे कोई स्थिति परिवर्तन अनुमत नहीं है।',
    transitionButtonPrefix: 'बदलें:',
    statusModalTitle: 'स्थिति परिवर्तन की पुष्टि करें',
    statusModalTransitionSummary: (fromLabel, toLabel) =>
      `क्या स्थिति "${fromLabel}" से "${toLabel}" में बदलें?`,
    statusModalApprovalDisclaimer:
      'स्वीकृति आधिकारिक योजना स्वीकृति, बीमा कवरेज, पॉलिसी जारी होना या कैशलेस पात्रता नहीं दर्शाती।',
    rejectionReasonLabel: 'अस्वीकृति का कारण (अनिवार्य)',
    rejectionReasonPlaceholder: 'अस्वीकृति के लिए स्पष्ट प्रदर्शन कारण दर्ज करें...',
    optionalNoteLabel: 'वैकल्पिक वर्कफ़्लो टिप्पणी',
    optionalNotePlaceholder: 'इस परिवर्तन के लिए वैकल्पिक प्रशासनिक टिप्पणी...',
    statusChangeSuccess: (newStatusLabel) =>
      `आवेदन की स्थिति स्थानीय इन-मेमोरी स्थिति में "${newStatusLabel}" अपडेट की गई।`,
    statusHistoryHeading: 'स्थिति परिवर्तन इतिहास (स्थानीय)',
    statusHistoryEmpty: 'इस सत्र में अभी तक कोई स्थिति परिवर्तन नहीं किया गया।',
    localInMemoryNotice:
      'सभी फेज़ 5.4 समीक्षा कार्रवाइयाँ, अनुरोध और स्थिति परिवर्तन केवल स्थानीय इन-मेमोरी React स्थिति में रहते हैं (कोई ब्राउज़र स्टोरेज नहीं) और रीलोड पर रीसेट होते हैं।',
    errors: {
      reasonEmpty: 'कृपया पुष्टि करने से पहले कारण दर्ज करें।',
      reasonTooShort: 'कृपया कम से कम 5 वर्णों का स्पष्ट कारण दर्ज करें।',
      reasonTooLong: 'कारण 300 वर्णों से अधिक नहीं हो सकता।',
      docNameEmpty: 'कृपया अनुरोधित दस्तावेज़ का नाम या प्रकार दर्ज करें।',
      docNameTooShort: 'दस्तावेज़ का नाम कम से कम 2 वर्णों का होना चाहिए।',
      docNameTooLong: 'दस्तावेज़ का नाम 120 वर्णों से अधिक नहीं हो सकता।',
      invalidTransition: 'वर्तमान स्थिति से यह स्थिति परिवर्तन अनुमत नहीं है।',
      genericError: 'यह प्रदर्शन कार्रवाई पूर्ण नहीं की जा सकी।',
    },
  },
};
