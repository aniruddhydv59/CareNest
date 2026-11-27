import { getLegalDocumentBySlug } from '@/data';
import { LegalDocumentView } from '../components/LegalDocumentView';

/** Module H1 — Privacy Policy ("/legal/privacy-policy"). */
export function PrivacyPolicyPage() {
  return <LegalDocumentView document={getLegalDocumentBySlug('privacy-policy')} />;
}

/** Module H2 — Terms and Conditions ("/legal/terms-and-conditions"). */
export function TermsAndConditionsPage() {
  return <LegalDocumentView document={getLegalDocumentBySlug('terms-and-conditions')} />;
}

/** Module H3 — Platform Disclaimer ("/legal/disclaimer"). */
export function DisclaimerPage() {
  return <LegalDocumentView document={getLegalDocumentBySlug('disclaimer')} />;
}

/** Module H4 — Refund and Cancellation Policy ("/legal/refund-cancellation-policy"). */
export function RefundCancellationPolicyPage() {
  return <LegalDocumentView document={getLegalDocumentBySlug('refund-cancellation-policy')} />;
}

/** Module H5 — Data Protection Information ("/legal/data-protection"). */
export function DataProtectionPage() {
  return <LegalDocumentView document={getLegalDocumentBySlug('data-protection')} />;
}

/** Module H6 — Security Information ("/legal/security"). */
export function SecurityInformationPage() {
  return <LegalDocumentView document={getLegalDocumentBySlug('security')} />;
}

