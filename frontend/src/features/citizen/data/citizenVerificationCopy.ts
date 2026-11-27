import type { SupportedLanguage } from '@/context';
import type {
  CitizenVerificationPaymentStatus,
  DemoPaymentOutcomeMode,
  RequiredProfileFieldKey,
} from './citizenVerification';

export interface CitizenVerificationLocaleCopy {
  readonly common: {
    readonly dashboard: string;
    readonly verification: string;
    readonly demoBadge: string;
    readonly feeName: string;
    readonly feeAmount: string;
    readonly feeCurrency: string;
    readonly feeFrequency: string;
    readonly feePurpose: string;
    readonly notInsurancePremium: string;
    readonly noGuaranteeNotice: string;
    readonly statuses: Record<CitizenVerificationPaymentStatus, string>;
    readonly requiredFieldNames: Record<RequiredProfileFieldKey, string>;
  };
  readonly overview: {
    readonly pageTitle: string;
    readonly eyebrow: string;
    readonly heading: string;
    readonly subtitle: string;
    readonly demoAlertTitle: string;
    readonly demoAlertBody: string;
    readonly statusCardTitle: string;
    readonly profileSummaryTitle: string;
    readonly completionLabel: (filled: number, total: number, pct: number) => string;
    readonly readinessTitle: string;
    readonly readinessCompleteBadge: string;
    readonly readinessIncompleteBadge: string;
    readonly readinessReadyText: string;
    readonly readinessMissingText: string;
    readonly editProfileLink: string;
    readonly familySummaryTitle: string;
    readonly familySummaryCount: (count: number) => string;
    readonly familySummaryNote: string;
    readonly supportingDocsTitle: string;
    readonly supportingDocsLocalCount: (count: number) => string;
    readonly supportingDocsDistinction: string;
    readonly manageDocsLink: string;
    readonly feeCardTitle: string;
    readonly amountLabel: string;
    readonly currencyLabel: string;
    readonly frequencyLabel: string;
    readonly purposeLabel: string;
    readonly proceedToPaymentButton: string;
    readonly checkPendingButton: string;
    readonly viewReceiptButton: string;
    readonly retryPaymentButton: string;
    readonly completeProfileFirstHint: string;
    readonly timelineTitle: string;
    readonly paymentDateLabel: string;
    readonly deadlineLabel: string;
    readonly remainingDaysLabel: (days: number) => string;
    readonly timelineSteps: readonly {
      readonly title: string;
      readonly detail: string;
    }[];
    readonly timelineNoGuarantee: string;
  };
  readonly payment: {
    readonly pageTitle: string;
    readonly eyebrow: string;
    readonly heading: string;
    readonly subtitle: string;
    readonly demoAlertTitle: string;
    readonly demoAlertBody: string;
    readonly incompleteRedirectTitle: string;
    readonly incompleteRedirectBody: string;
    readonly summaryHeading: string;
    readonly memberLabel: string;
    readonly scenarioHeading: string;
    readonly scenarioHint: string;
    readonly scenarioOptions: Record<
      DemoPaymentOutcomeMode,
      { readonly label: string; readonly description: string }
    >;
    readonly payButton: string;
    readonly processingLabel: string;
    readonly backToVerification: string;
    readonly backToDashboard: string;
    readonly confirmModalTitle: string;
    readonly confirmModalDescription: string;
    readonly confirmModalBody: string;
    readonly confirmModalCancel: string;
    readonly confirmModalProceed: string;
    readonly pendingTitle: string;
    readonly pendingBody: string;
    readonly pendingNoDuplicateNote: string;
    readonly checkStatusSuccessButton: string;
    readonly checkStatusFailButton: string;
    readonly checkingStatusLabel: string;
    readonly failedTitle: string;
    readonly failedBody: string;
    readonly retryButton: string;
    readonly alreadyPaidTitle: string;
    readonly alreadyPaidBody: string;
    readonly viewReceiptLink: string;
  };
  readonly receipt: {
    readonly pageTitle: string;
    readonly eyebrow: string;
    readonly heading: string;
    readonly simulatedWatermark: string;
    readonly notTaxInvoiceNotice: string;
    readonly referenceLabel: string;
    readonly memberNameLabel: string;
    readonly feeNameLabel: string;
    readonly amountLabel: string;
    readonly currencyLabel: string;
    readonly paymentDateLabel: string;
    readonly deadlineLabel: string;
    readonly statusLabel: string;
    readonly statusValue: string;
    readonly paymentOnlyDisclaimerTitle: string;
    readonly paymentOnlyDisclaimerBody: string;
    readonly printButton: string;
    readonly backToVerification: string;
    readonly backToDashboard: string;
    readonly unavailableTitle: string;
    readonly unavailableDescription: string;
    readonly goToVerificationButton: string;
  };
}

export const CITIZEN_VERIFICATION_COPY: Record<SupportedLanguage, CitizenVerificationLocaleCopy> = {
  en: {
    common: {
      dashboard: 'Dashboard',
      verification: 'Member Verification',
      demoBadge: 'Frontend Simulation',
      feeName: 'Member Profile Verification Fee',
      feeAmount: '₹50.00',
      feeCurrency: 'INR',
      feeFrequency: 'One-time',
      feePurpose: 'Platform member profile verification and registration workflow.',
      notInsurancePremium:
        'This ₹50.00 fee is a one-time platform verification/registration fee. It is NOT an insurance premium and does NOT purchase insurance coverage.',
      noGuaranteeNotice:
        'Payment confirms the ₹50.00 platform fee only. It does not guarantee profile verification, insurance approval, policy issuance, coverage, or claim settlement.',
      statuses: {
        not_started: 'Not Started (Demo)',
        payment_pending: 'Payment Pending (Demo)',
        payment_failed: 'Payment Failed (Demo)',
        payment_successful: 'Verification In Progress (Demo)',
      },
      requiredFieldNames: {
        fullName: 'Full Name',
        mobileNumber: 'Mobile Number (10 digits)',
        dateOfBirth: 'Date of Birth',
        gender: 'Gender',
        state: 'State',
        district: 'District',
        fullAddress: 'Full Address',
      },
    },
    overview: {
      pageTitle: 'Member Profile Verification',
      eyebrow: 'Citizen Portal · Member Verification',
      heading: 'Member Profile Verification',
      subtitle:
        'Review profile readiness, the one-time ₹50.00 Member Profile Verification fee, and the 30-day verification window.',
      demoAlertTitle: 'Frontend-Only Verification & Payment Simulation',
      demoAlertBody:
        'No live payment gateway, Razorpay transaction, or official authority verification occurs here. All payment and timeline states are local browser demonstrations.',
      statusCardTitle: 'Current Verification Status',
      profileSummaryTitle: 'Citizen Profile Summary',
      completionLabel: (filled, total, pct) => `${filled} of ${total} profile fields filled (${pct}%)`,
      readinessTitle: 'Profile Readiness Check',
      readinessCompleteBadge: 'Ready for Demo Payment',
      readinessIncompleteBadge: 'Profile Incomplete',
      readinessReadyText:
        'All 7 required citizen profile fields are populated. You may proceed to the ₹50.00 demo payment flow.',
      readinessMissingText:
        'Complete the following required profile fields before starting the ₹50.00 demo payment flow:',
      editProfileLink: 'Edit Profile',
      familySummaryTitle: 'Household Family Information',
      familySummaryCount: (count) =>
        count === 0
          ? 'Self only (no additional family members added in this session)'
          : `Self + ${count} additional family ${count === 1 ? 'member' : 'members'} in demo session`,
      familySummaryNote:
        'Family members are shown for informational context only; adding family members is not required to test the ₹50.00 workflow.',
      supportingDocsTitle: 'Supporting Local Documents (Optional Context)',
      supportingDocsLocalCount: (count) => `${count} document(s) added locally (Demo)`,
      supportingDocsDistinction:
        'Distinction: Documents listed here are added locally in browser memory (Demo) only. Official document review or verification is not available in this frontend release, and adding a document does not mean it has been accepted.',
      manageDocsLink: 'Manage My Documents',
      feeCardTitle: '₹50.00 One-Time Platform Verification Fee',
      amountLabel: 'Amount',
      currencyLabel: 'Currency',
      frequencyLabel: 'Frequency',
      purposeLabel: 'Purpose',
      proceedToPaymentButton: 'Proceed to ₹50.00 Demo Payment',
      checkPendingButton: 'Check Pending Payment Status',
      viewReceiptButton: 'View Demo Payment Receipt',
      retryPaymentButton: 'Retry ₹50.00 Demo Payment',
      completeProfileFirstHint: 'Complete required profile fields above to unlock the demo payment button.',
      timelineTitle: '30-Day Verification Window (Demo Workflow)',
      paymentDateLabel: 'Simulated Payment Date',
      deadlineLabel: 'Verification Deadline (Paid + 30 Days)',
      remainingDaysLabel: (days) => `${days} ${days === 1 ? 'day' : 'days'} remaining (Demo)`,
      timelineSteps: [
        {
          title: '1. ₹50.00 Demo Payment Recorded',
          detail: 'Simulated one-time platform fee confirmed in current browser session.',
        },
        {
          title: '2. 30-Day Verification Window Active (Demo)',
          detail: 'Deadline calculated strictly as paidAt + 30 days for workflow demonstration.',
        },
        {
          title: '3. Verification Completion (Not Guaranteed)',
          detail: 'No official authority or insurer verification runs in this frontend preview.',
        },
      ],
      timelineNoGuarantee:
        'Demo Workflow Notice: Completion, verification approval, or insurance eligibility is not guaranteed within the 30-day window.',
    },
    payment: {
      pageTitle: '₹50.00 Verification Payment (Demo)',
      eyebrow: 'Member Verification · Demo Payment',
      heading: '₹50.00 Member Profile Verification Payment (Demo)',
      subtitle:
        'Review the one-time ₹50.00 platform verification fee and test simulated payment outcomes.',
      demoAlertTitle: 'Simulated Payment Only — No Real Gateway or Charge',
      demoAlertBody:
        'No Razorpay, UPI, card, or bank transaction is executed. Do not enter financial details. Fee withdrawal or cancellation is not supported.',
      incompleteRedirectTitle: 'Complete Required Profile Fields First',
      incompleteRedirectBody:
        'Your citizen profile is missing required details. Please update your profile before starting the ₹50.00 demo payment.',
      summaryHeading: 'Payment Summary',
      memberLabel: 'Member Name',
      scenarioHeading: 'Select Frontend Demo Outcome',
      scenarioHint:
        'Choose which simulated outcome to test. In production, real gateway responses determine payment status.',
      scenarioOptions: {
        success: {
          label: 'Simulate Successful Payment (Demo)',
          description: 'Marks ₹50.00 paid locally, starts the 30-day deadline, and unlocks the demo receipt.',
        },
        pending: {
          label: 'Simulate Pending Payment (Demo)',
          description: 'Demonstrates pending state with status-check action (never forces duplicate payment).',
        },
        failed: {
          label: 'Simulate Failed Payment (Demo)',
          description: 'Demonstrates payment failure handling with safe retry action.',
        },
      },
      payButton: 'Confirm & Pay ₹50.00 (Demo)',
      processingLabel: 'Simulating ₹50.00 payment…',
      backToVerification: 'Back to Verification Overview',
      backToDashboard: 'Back to Dashboard',
      confirmModalTitle: 'Confirm ₹50.00 Demo Payment?',
      confirmModalDescription:
        'One-time Member Profile Verification Fee (₹50.00 INR) — Frontend Simulation.',
      confirmModalBody:
        'By proceeding, you acknowledge this is a frontend-only simulation of the ₹50.00 platform verification fee (strictly separate from insurance premiums). Payment does not guarantee verification, policy issuance, or coverage.',
      confirmModalCancel: 'Cancel',
      confirmModalProceed: 'Proceed with Demo Payment',
      pendingTitle: 'Simulated Payment Pending',
      pendingBody:
        'Your simulated ₹50.00 payment is currently pending confirmation. Do not pay again.',
      pendingNoDuplicateNote:
        'Duplicate-payment protection is active: while payment is pending, use the status-check actions below instead of starting a new payment.',
      checkStatusSuccessButton: 'Check Status → Mark Successful (Demo)',
      checkStatusFailButton: 'Check Status → Mark Failed (Demo)',
      checkingStatusLabel: 'Checking simulated payment status…',
      failedTitle: 'Simulated Payment Failed',
      failedBody:
        'The simulated ₹50.00 payment did not complete. No real funds were debited and no 30-day deadline has started.',
      retryButton: 'Retry ₹50.00 Demo Payment',
      alreadyPaidTitle: 'Demo Payment Already Completed',
      alreadyPaidBody:
        'A simulated ₹50.00 one-time verification payment is already recorded for this session. Duplicate payments are prevented.',
      viewReceiptLink: 'View Demo Receipt',
    },
    receipt: {
      pageTitle: 'Demo Payment Receipt (₹50.00)',
      eyebrow: 'Member Verification · Simulated Receipt',
      heading: 'Simulated Payment Receipt',
      simulatedWatermark: 'FRONTEND SIMULATION RECEIPT — NOT AN OFFICIAL TAX INVOICE',
      notTaxInvoiceNotice:
        'This is a frontend-only demonstration receipt. It is not an official tax invoice, legally binding payment receipt, or proof of insurance coverage.',
      referenceLabel: 'Simulated Reference No.',
      memberNameLabel: 'Member Name',
      feeNameLabel: 'Fee Name',
      amountLabel: 'Amount Paid (Simulated)',
      currencyLabel: 'Currency',
      paymentDateLabel: 'Simulated Payment Date',
      deadlineLabel: '30-Day Verification Deadline',
      statusLabel: 'Payment Status',
      statusValue: 'Payment Successful (Demo)',
      paymentOnlyDisclaimerTitle: 'Payment-Only Confirmation',
      paymentOnlyDisclaimerBody:
        'This simulated receipt confirms the ₹50.00 one-time platform verification fee only. It does NOT confirm identity verification, insurer approval, policy activation, or insurance card issuance.',
      printButton: 'Print Demo Receipt',
      backToVerification: 'Back to Verification Overview',
      backToDashboard: 'Back to Dashboard',
      unavailableTitle: 'Demo Receipt Not Available Yet',
      unavailableDescription:
        'No successful simulated ₹50.00 payment exists in this browser session (in-memory demo state resets on full page refresh).',
      goToVerificationButton: 'Go to Member Verification',
    },
  },
  hi: {
    common: {
      dashboard: 'डैशबोर्ड',
      verification: 'सदस्य सत्यापन',
      demoBadge: 'फ्रंटएंड सिमुलेशन',
      feeName: 'सदस्य प्रोफ़ाइल सत्यापन शुल्क',
      feeAmount: '₹50.00',
      feeCurrency: 'INR',
      feeFrequency: 'एकमुश्त',
      feePurpose: 'प्लेटफ़ॉर्म सदस्य प्रोफ़ाइल सत्यापन और पंजीकरण प्रक्रिया।',
      notInsurancePremium:
        'यह ₹50.00 शुल्क एकमुश्त प्लेटफ़ॉर्म सत्यापन/पंजीकरण शुल्क है। यह बीमा प्रीमियम नहीं है और इससे कोई बीमा कवरेज नहीं खरीदा जाता।',
      noGuaranteeNotice:
        'भुगतान केवल ₹50.00 प्लेटफ़ॉर्म शुल्क की पुष्टि करता है। यह प्रोफ़ाइल सत्यापन, बीमा स्वीकृति, पॉलिसी जारी होने या क्लेम निपटान की गारंटी नहीं देता।',
      statuses: {
        not_started: 'प्रारंभ नहीं हुआ (डेमो)',
        payment_pending: 'भुगतान लंबित (डेमो)',
        payment_failed: 'भुगतान विफल (डेमो)',
        payment_successful: 'सत्यापन प्रगति पर (डेमो)',
      },
      requiredFieldNames: {
        fullName: 'पूरा नाम',
        mobileNumber: 'मोबाइल नंबर (10 अंक)',
        dateOfBirth: 'जन्म तिथि',
        gender: 'लिंग',
        state: 'राज्य',
        district: 'ज़िला',
        fullAddress: 'पूरा पता',
      },
    },
    overview: {
      pageTitle: 'सदस्य प्रोफ़ाइल सत्यापन',
      eyebrow: 'नागरिक पोर्टल · सदस्य सत्यापन',
      heading: 'सदस्य प्रोफ़ाइल सत्यापन',
      subtitle:
        'प्रोफ़ाइल तत्परता, एकमुश्त ₹50.00 सदस्य प्रोफ़ाइल सत्यापन शुल्क और 30-दिन की सत्यापन समय-सीमा की समीक्षा करें।',
      demoAlertTitle: 'केवल फ्रंटएंड सत्यापन और भुगतान सिमुलेशन',
      demoAlertBody:
        'यहाँ कोई वास्तविक भुगतान गेटवे, Razorpay लेनदेन या आधिकारिक सत्यापन नहीं होता। सभी भुगतान और समय-सीमा स्थितियाँ स्थानीय ब्राउज़र डेमो हैं।',
      statusCardTitle: 'वर्तमान सत्यापन स्थिति',
      profileSummaryTitle: 'नागरिक प्रोफ़ाइल सारांश',
      completionLabel: (filled, total, pct) => `${total} में से ${filled} प्रोफ़ाइल फ़ील्ड भरे गए (${pct}%)`,
      readinessTitle: 'प्रोफ़ाइल तत्परता जाँच',
      readinessCompleteBadge: 'डेमो भुगतान के लिए तैयार',
      readinessIncompleteBadge: 'प्रोफ़ाइल अपूर्ण',
      readinessReadyText:
        'सभी 7 आवश्यक नागरिक प्रोफ़ाइल फ़ील्ड भरे हुए हैं। आप ₹50.00 डेमो भुगतान प्रक्रिया पर आगे बढ़ सकते हैं।',
      readinessMissingText:
        '₹50.00 डेमो भुगतान शुरू करने से पहले निम्नलिखित आवश्यक प्रोफ़ाइल फ़ील्ड भरें:',
      editProfileLink: 'प्रोफ़ाइल संपादित करें',
      familySummaryTitle: 'परिवार की जानकारी',
      familySummaryCount: (count) =>
        count === 0
          ? 'केवल स्वयं (इस सत्र में कोई अतिरिक्त परिवार सदस्य नहीं जोड़ा गया)'
          : `स्वयं + डेमो सत्र में ${count} अतिरिक्त परिवार सदस्य`,
      familySummaryNote:
        'परिवार के सदस्य केवल जानकारी के लिए दिखाए जाते हैं; ₹50.00 प्रक्रिया जाँचने के लिए सदस्य जोड़ना अनिवार्य नहीं है।',
      supportingDocsTitle: 'सहायक स्थानीय दस्तावेज़ (वैकल्पिक संदर्भ)',
      supportingDocsLocalCount: (count) => `${count} दस्तावेज़ स्थानीय रूप से जोड़े गए (डेमो)`,
      supportingDocsDistinction:
        'स्पष्ट अंतर: यहाँ दिखाए गए दस्तावेज़ केवल ब्राउज़र मेमोरी में स्थानीय रूप से जोड़े गए (डेमो) हैं। इस फ्रंटएंड संस्करण में आधिकारिक समीक्षा या सत्यापन उपलब्ध नहीं है।',
      manageDocsLink: 'मेरे दस्तावेज़ प्रबंधित करें',
      feeCardTitle: '₹50.00 एकमुश्त प्लेटफ़ॉर्म सत्यापन शुल्क',
      amountLabel: 'राशि',
      currencyLabel: 'मुद्रा',
      frequencyLabel: 'आवृत्ति',
      purposeLabel: 'उद्देश्य',
      proceedToPaymentButton: '₹50.00 डेमो भुगतान पर आगे बढ़ें',
      checkPendingButton: 'लंबित भुगतान स्थिति जाँचें',
      viewReceiptButton: 'डेमो भुगतान रसीद देखें',
      retryPaymentButton: '₹50.00 डेमो भुगतान पुनः प्रयास करें',
      completeProfileFirstHint: 'डेमो भुगतान बटन सक्रिय करने के लिए ऊपर आवश्यक प्रोफ़ाइल फ़ील्ड भरें।',
      timelineTitle: '30-दिन की सत्यापन समय-सीमा (डेमो प्रक्रिया)',
      paymentDateLabel: 'सिम्युलेटेड भुगतान तिथि',
      deadlineLabel: 'सत्यापन अंतिम तिथि (भुगतान + 30 दिन)',
      remainingDaysLabel: (days) => `${days} दिन शेष (डेमो)`,
      timelineSteps: [
        {
          title: '1. ₹50.00 डेमो भुगतान दर्ज',
          detail: 'वर्तमान ब्राउज़र सत्र में सिम्युलेटेड एकमुश्त प्लेटफ़ॉर्म शुल्क की पुष्टि हुई।',
        },
        {
          title: '2. 30-दिन की सत्यापन अवधि सक्रिय (डेमो)',
          detail: 'प्रक्रिया प्रदर्शन के लिए अंतिम तिथि भुगतान तिथि + 30 दिन के रूप में गणना की गई।',
        },
        {
          title: '3. सत्यापन पूर्णता (गारंटी नहीं)',
          detail: 'इस फ्रंटएंड प्रीव्यू में कोई आधिकारिक या बीमाकर्ता सत्यापन नहीं चलता।',
        },
      ],
      timelineNoGuarantee:
        'डेमो प्रक्रिया सूचना: 30-दिन की अवधि के भीतर सत्यापन पूर्ण होने या स्वीकृति की गारंटी नहीं है।',
    },
    payment: {
      pageTitle: '₹50.00 सत्यापन भुगतान (डेमो)',
      eyebrow: 'सदस्य सत्यापन · डेमो भुगतान',
      heading: '₹50.00 सदस्य प्रोफ़ाइल सत्यापन भुगतान (डेमो)',
      subtitle:
        'एकमुश्त ₹50.00 प्लेटफ़ॉर्म सत्यापन शुल्क की समीक्षा करें और सिम्युलेटेड भुगतान स्थितियों का परीक्षण करें।',
      demoAlertTitle: 'केवल सिम्युलेटेड भुगतान — कोई वास्तविक गेटवे या शुल्क नहीं',
      demoAlertBody:
        'कोई Razorpay, UPI, कार्ड या बैंक लेनदेन नहीं होता। वित्तीय विवरण दर्ज न करें। शुल्क वापसी या रद्दीकरण उपलब्ध नहीं है।',
      incompleteRedirectTitle: 'पहले आवश्यक प्रोफ़ाइल फ़ील्ड भरें',
      incompleteRedirectBody:
        'आपकी नागरिक प्रोफ़ाइल में आवश्यक विवरण अधूरे हैं। ₹50.00 डेमो भुगतान से पहले अपनी प्रोफ़ाइल अपडेट करें।',
      summaryHeading: 'भुगतान सारांश',
      memberLabel: 'सदस्य का नाम',
      scenarioHeading: 'फ्रंटएंड डेमो परिणाम चुनें',
      scenarioHint:
        'परीक्षण करने के लिए सिम्युलेटेड परिणाम चुनें। वास्तविक प्रणाली में गेटवे प्रतिक्रिया स्थिति तय करती है।',
      scenarioOptions: {
        success: {
          label: 'सफल भुगतान सिम्युलेट करें (डेमो)',
          description: 'स्थानीय रूप से ₹50.00 भुगतान दर्ज करता है, 30-दिन की समय-सीमा शुरू करता है और डेमो रसीद खोलता है।',
        },
        pending: {
          label: 'लंबित भुगतान सिम्युलेट करें (डेमो)',
          description: 'डुप्लिकेट भुगतान के बिना स्थिति-जाँच विकल्प के साथ लंबित अवस्था दिखाता है।',
        },
        failed: {
          label: 'विफल भुगतान सिम्युलेट करें (डेमो)',
          description: 'सुरक्षित पुनः प्रयास विकल्प के साथ भुगतान विफलता दिखाता है।',
        },
      },
      payButton: 'पुष्टि करें और ₹50.00 भुगतान करें (डेमो)',
      processingLabel: '₹50.00 भुगतान सिम्युलेट हो रहा है…',
      backToVerification: 'सत्यापन अवलोकन पर लौटें',
      backToDashboard: 'डैशबोर्ड पर लौटें',
      confirmModalTitle: '₹50.00 डेमो भुगतान की पुष्टि करें?',
      confirmModalDescription:
        'एकमुश्त सदस्य प्रोफ़ाइल सत्यापन शुल्क (₹50.00 INR) — फ्रंटएंड सिमुलेशन।',
      confirmModalBody:
        'आगे बढ़कर आप स्वीकार करते हैं कि यह ₹50.00 प्लेटफ़ॉर्म सत्यापन शुल्क का केवल फ्रंटएंड सिमुलेशन है (बीमा प्रीमियम से पूरी तरह अलग)। भुगतान सत्यापन या बीमा कवरेज की गारंटी नहीं देता।',
      confirmModalCancel: 'रद्द करें',
      confirmModalProceed: 'डेमो भुगतान आगे बढ़ाएँ',
      pendingTitle: 'सिम्युलेटेड भुगतान लंबित है',
      pendingBody:
        'आपका सिम्युलेटेड ₹50.00 भुगतान पुष्टि के लिए लंबित है। दोबारा भुगतान न करें।',
      pendingNoDuplicateNote:
        'डुप्लिकेट भुगतान सुरक्षा सक्रिय है: लंबित अवस्था में नया भुगतान करने के बजाय नीचे स्थिति-जाँच विकल्प उपयोग करें।',
      checkStatusSuccessButton: 'स्थिति जाँचें → सफल चिह्नित करें (डेमो)',
      checkStatusFailButton: 'स्थिति जाँचें → विफल चिह्नित करें (डेमो)',
      checkingStatusLabel: 'सिम्युलेटेड भुगतान स्थिति जाँची जा रही है…',
      failedTitle: 'सिम्युलेटेड भुगतान विफल रहा',
      failedBody:
        'सिम्युलेटेड ₹50.00 भुगतान पूर्ण नहीं हुआ। कोई वास्तविक राशि नहीं कटी और कोई 30-दिन की समय-सीमा शुरू नहीं हुई।',
      retryButton: '₹50.00 डेमो भुगतान पुनः प्रयास करें',
      alreadyPaidTitle: 'डेमो भुगतान पहले ही पूर्ण हो चुका है',
      alreadyPaidBody:
        'इस सत्र के लिए ₹50.00 एकमुश्त सत्यापन भुगतान पहले ही दर्ज है। डुप्लिकेट भुगतान रोका गया है।',
      viewReceiptLink: 'डेमो रसीद देखें',
    },
    receipt: {
      pageTitle: 'डेमो भुगतान रसीद (₹50.00)',
      eyebrow: 'सदस्य सत्यापन · सिम्युलेटेड रसीद',
      heading: 'सिम्युलेटेड भुगतान रसीद',
      simulatedWatermark: 'फ्रंटएंड सिमुलेशन रसीद — आधिकारिक टैक्स इनवॉइस नहीं',
      notTaxInvoiceNotice:
        'यह केवल फ्रंटएंड प्रदर्शन रसीद है। यह आधिकारिक टैक्स इनवॉइस, कानूनी भुगतान प्रमाण या बीमा कवरेज का प्रमाण नहीं है।',
      referenceLabel: 'सिम्युलेटेड संदर्भ संख्या',
      memberNameLabel: 'सदस्य का नाम',
      feeNameLabel: 'शुल्क नाम',
      amountLabel: 'भुगतान राशि (सिम्युलेटेड)',
      currencyLabel: 'मुद्रा',
      paymentDateLabel: 'सिम्युलेटेड भुगतान तिथि',
      deadlineLabel: '30-दिन सत्यापन अंतिम तिथि',
      statusLabel: 'भुगतान स्थिति',
      statusValue: 'भुगतान सफल (डेमो)',
      paymentOnlyDisclaimerTitle: 'केवल भुगतान पुष्टि',
      paymentOnlyDisclaimerBody:
        'यह सिम्युलेटेड रसीद केवल ₹50.00 एकमुश्त प्लेटफ़ॉर्म सत्यापन शुल्क की पुष्टि करती है। यह पहचान सत्यापन, बीमाकर्ता स्वीकृति या पॉलिसी सक्रियण की पुष्टि नहीं करती।',
      printButton: 'डेमो रसीद प्रिंट करें',
      backToVerification: 'सत्यापन अवलोकन पर लौटें',
      backToDashboard: 'डैशबोर्ड पर लौटें',
      unavailableTitle: 'डेमो रसीद अभी उपलब्ध नहीं है',
      unavailableDescription:
        'इस ब्राउज़र सत्र में कोई सफल सिम्युलेटेड ₹50.00 भुगतान दर्ज नहीं है (पेज रिफ्रेश करने पर इन-मेमोरी डेमो डेटा रीसेट हो जाता है)।',
      goToVerificationButton: 'सदस्य सत्यापन पर जाएँ',
    },
  },
};
