import { Suspense, lazy, type ComponentType, type ReactNode } from 'react';
import { Link, isRouteErrorResponse, useRouteError } from 'react-router';
import { Button, ErrorState, LoadingState } from '@/components';
import { useLanguage } from '@/context';

const CHUNK_RELOAD_KEY = 'carenest_chunk_reload_ts';

function isChunkLoadError(error: unknown): boolean {
  const message =
    error instanceof Error
      ? `${error.name} ${error.message}`
      : typeof error === 'string'
        ? error
        : '';
  return /Failed to fetch dynamically imported module|Importing a module script failed|error loading dynamically imported module|ChunkLoadError|Loading chunk \d+ failed/i.test(
    message,
  );
}

/**
 * Wraps React.lazy with automatic one-time page reload when a new Vercel deployment
 * invalidates hashed JS chunk URLs in an already-open tab.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function lazyWithRetry<T extends ComponentType<any>>(
  factory: () => Promise<{ default: T }>,
) {
  return lazy(async () => {
    try {
      return await factory();
    } catch (error) {
      if (isChunkLoadError(error) && typeof window !== 'undefined') {
        try {
          const lastReload = Number(sessionStorage.getItem(CHUNK_RELOAD_KEY) || '0');
          if (Date.now() - lastReload > 10000) {
            sessionStorage.setItem(CHUNK_RELOAD_KEY, String(Date.now()));
            window.location.reload();
            return await new Promise<{ default: T }>(() => undefined);
          }
        } catch {
          window.location.reload();
          return await new Promise<{ default: T }>(() => undefined);
        }
      }
      throw error;
    }
  });
}

export function RouteErrorFallback() {
  const { language } = useLanguage();
  const isHi = language === 'hi';
  const error = useRouteError();
  const isStaleChunk = isChunkLoadError(error);
  const title = isStaleChunk
    ? isHi
      ? 'नया ऐप संस्करण उपलब्ध है'
      : 'New App Version Available'
    : isRouteErrorResponse(error)
      ? `${isHi ? 'त्रुटि' : 'Error'} ${error.status}: ${error.statusText || (isHi ? 'पृष्ठ अनुपलब्ध' : 'Page Unavailable')}`
      : isHi
        ? 'कुछ गलत हो गया'
        : 'Something Went Wrong';
  const description = isStaleChunk
    ? isHi
      ? 'Swasth Bharat Yojna का नया संस्करण अभी डिप्लॉय हुआ है। नवीनतम संस्करण लोड करने के लिए पृष्ठ पुनः लोड करें।'
      : 'A newer version of Swasth Bharat Yojna was just deployed. Reload the page to load the latest version.'
    : error instanceof Error && error.message
      ? error.message
      : isHi
        ? 'अभी यह पृष्ठ प्रदर्शित नहीं हो सका। पृष्ठ पुनः लोड करने से समस्या ठीक हो सकती है।'
        : 'Unable to display this page right now. Reloading usually resolves temporary connection issues.';

  return (
    <div className="mx-auto my-10 max-w-xl px-4">
      <div className="space-y-4">
        <ErrorState
          title={title}
          description={description}
          onRetry={() => window.location.reload()}
          retryLabel={isHi ? 'पृष्ठ पुनः लोड करें' : 'Reload Page'}
        />
        <div className="flex justify-start">
          <Link to="/">
            <Button variant="outline" size="sm">
              {isHi ? 'होम पर वापस जाएं' : 'Back to Home'}
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}

const LazyContactPage = lazyWithRetry(() =>
  import('@/features/public/pages/ContactPage').then((module) => ({
    default: module.ContactPage,
  })),
);

const LazyCitizenLoginPage = lazyWithRetry(() =>
  import('@/features/authentication/pages/CitizenLoginPage').then((module) => ({
    default: module.CitizenLoginPage,
  })),
);

const LazyOtpVerificationPage = lazyWithRetry(() =>
  import('@/features/authentication/pages/OtpVerificationPage').then((module) => ({
    default: module.OtpVerificationPage,
  })),
);

const LazyCitizenRegistrationPage = lazyWithRetry(() =>
  import('@/features/authentication/pages/CitizenRegistrationPage').then((module) => ({
    default: module.CitizenRegistrationPage,
  })),
);

const LazyRegistrationWelcomePage = lazyWithRetry(() =>
  import('@/features/authentication/pages/RegistrationWelcomePage').then((module) => ({
    default: module.RegistrationWelcomePage,
  })),
);

const LazyCitizenDashboardPage = lazyWithRetry(() =>
  import('@/features/citizen/pages/CitizenDashboardPage').then((module) => ({
    default: module.CitizenDashboardPage,
  })),
);

const LazyMyProfilePage = lazyWithRetry(() =>
  import('@/features/citizen/pages/MyProfilePage').then((module) => ({
    default: module.MyProfilePage,
  })),
);

const LazyEditProfilePage = lazyWithRetry(() =>
  import('@/features/citizen/pages/EditProfilePage').then((module) => ({
    default: module.EditProfilePage,
  })),
);

const LazyFamilyMembersPage = lazyWithRetry(() =>
  import('@/features/citizen/pages/FamilyMembersPage').then((module) => ({
    default: module.FamilyMembersPage,
  })),
);

const LazyFamilyMemberFormPage = lazyWithRetry(() =>
  import('@/features/citizen/pages/FamilyMemberFormPage').then((module) => ({
    default: module.FamilyMemberFormPage,
  })),
);

const LazyFamilyMemberDetailsPage = lazyWithRetry(() =>
  import('@/features/citizen/pages/FamilyMemberDetailsPage').then((module) => ({
    default: module.FamilyMemberDetailsPage,
  })),
);

const LazyMyDocumentsPage = lazyWithRetry(() =>
  import('@/features/citizen/pages/MyDocumentsPage').then((module) => ({
    default: module.MyDocumentsPage,
  })),
);

const LazyCitizenApplicationsPage = lazyWithRetry(() =>
  import('@/features/citizen/pages/CitizenApplicationsPage').then((module) => ({
    default: module.CitizenApplicationsPage,
  })),
);

const LazyApplicationReceiptPage = lazyWithRetry(() =>
  import('@/features/citizen/pages/ApplicationReceiptPage').then((module) => ({
    default: module.ApplicationReceiptPage,
  })),
);

const LazyDocumentFormPage = lazyWithRetry(() =>
  import('@/features/citizen/pages/DocumentFormPage').then((module) => ({
    default: module.DocumentFormPage,
  })),
);

const LazyDocumentDetailsPage = lazyWithRetry(() =>
  import('@/features/citizen/pages/DocumentDetailsPage').then((module) => ({
    default: module.DocumentDetailsPage,
  })),
);

const LazyMemberVerificationPage = lazyWithRetry(() =>
  import('@/features/citizen/pages/MemberVerificationPage').then((module) => ({
    default: module.MemberVerificationPage,
  })),
);

const LazyVerificationPaymentPage = lazyWithRetry(() =>
  import('@/features/citizen/pages/VerificationPaymentPage').then((module) => ({
    default: module.VerificationPaymentPage,
  })),
);

const LazyVerificationReceiptPage = lazyWithRetry(() =>
  import('@/features/citizen/pages/VerificationReceiptPage').then((module) => ({
    default: module.VerificationReceiptPage,
  })),
);

const LazyInsuranceCardPage = lazyWithRetry(() =>
  import('@/features/citizen/pages/InsuranceCardPage').then((module) => ({
    default: module.InsuranceCardPage,
  })),
);

const LazyAccountSettingsPage = lazyWithRetry(() =>
  import('@/features/citizen/pages/AccountSettingsPage').then((module) => ({
    default: module.AccountSettingsPage,
  })),
);

const LazySessionExpiredPage = lazyWithRetry(() =>
  import('@/features/authentication/pages/SessionExpiredPage').then((module) => ({
    default: module.SessionExpiredPage,
  })),
);

const LazyHospitalFinderPage = lazyWithRetry(() =>
  import('@/features/hospitals/pages/HospitalFinderPage').then((module) => ({
    default: module.HospitalFinderPage,
  })),
);

const LazyHospitalDetailsPage = lazyWithRetry(() =>
  import('@/features/hospitals/pages/HospitalDetailsPage').then((module) => ({
    default: module.HospitalDetailsPage,
  })),
);

const LazyPreferredHospitalsPage = lazyWithRetry(() =>
  import('@/features/hospitals/pages/PreferredHospitalsPage').then((module) => ({
    default: module.PreferredHospitalsPage,
  })),
);

const LazyAdminLoginPage = lazyWithRetry(() =>
  import('@/features/admin/pages/AdminLoginPage').then((module) => ({
    default: module.AdminLoginPage,
  })),
);

const LazyAdminDashboardPage = lazyWithRetry(() =>
  import('@/features/admin/pages/AdminDashboardPage').then((module) => ({
    default: module.AdminDashboardPage,
  })),
);

const LazyAdminApplicationsPage = lazyWithRetry(() =>
  import('@/features/admin/pages/AdminApplicationsPage').then((module) => ({
    default: module.AdminApplicationsPage,
  })),
);

const LazyAdminApplicationDetailsPage = lazyWithRetry(() =>
  import('@/features/admin/pages/AdminApplicationDetailsPage').then((module) => ({
    default: module.AdminApplicationDetailsPage,
  })),
);

const LazyAdminProfilePage = lazyWithRetry(() =>
  import('@/features/admin/pages/AdminProfilePage').then((module) => ({
    default: module.AdminProfilePage,
  })),
);

const LazySuperAdminLoginPage = lazyWithRetry(() =>
  import('@/features/super-admin/pages/SuperAdminLoginPage').then((module) => ({
    default: module.SuperAdminLoginPage,
  })),
);

const LazySuperAdminDashboardPage = lazyWithRetry(() =>
  import('@/features/super-admin/pages/SuperAdminDashboardPage').then((module) => ({
    default: module.SuperAdminDashboardPage,
  })),
);

const LazySuperAdminDirectoryPage = lazyWithRetry(() =>
  import('@/features/super-admin/pages/SuperAdminDirectoryPage').then((module) => ({
    default: module.SuperAdminDirectoryPage,
  })),
);

const LazySuperAdminAdminDetailsPage = lazyWithRetry(() =>
  import('@/features/super-admin/pages/SuperAdminAdminDetailsPage').then((module) => ({
    default: module.SuperAdminAdminDetailsPage,
  })),
);

const LazySuperAdminAssignmentsPage = lazyWithRetry(() =>
  import('@/features/super-admin/pages/SuperAdminAssignmentsPage').then((module) => ({
    default: module.SuperAdminAssignmentsPage,
  })),
);

const LazySuperAdminAuditLogsPage = lazyWithRetry(() =>
  import('@/features/super-admin/pages/SuperAdminAuditLogsPage').then((module) => ({
    default: module.SuperAdminAuditLogsPage,
  })),
);

const LazySuperAdminSettingsPage = lazyWithRetry(() =>
  import('@/features/super-admin/pages/SuperAdminSettingsPage').then((module) => ({
    default: module.SuperAdminSettingsPage,
  })),
);

const LazySuperAdminProfilePage = lazyWithRetry(() =>
  import('@/features/super-admin/pages/SuperAdminProfilePage').then((module) => ({
    default: module.SuperAdminProfilePage,
  })),
);

const LazyPrivacyPolicyPage = lazyWithRetry(() =>
  import('@/features/legal/pages/LegalPages').then((module) => ({
    default: module.PrivacyPolicyPage,
  })),
);

const LazyDeleteAccountPage = lazyWithRetry(() =>
  import('@/features/legal/pages/DeleteAccountPage').then((module) => ({
    default: module.DeleteAccountPage,
  })),
);

const LazyDesignSystemPage = lazyWithRetry(() =>
  import('@/features/design/pages/DesignSystemPage').then((module) => ({
    default: module.DesignSystemPage,
  })),
);

const LazyTermsAndConditionsPage = lazyWithRetry(() =>
  import('@/features/legal/pages/LegalPages').then((module) => ({
    default: module.TermsAndConditionsPage,
  })),
);

const LazyDisclaimerPage = lazyWithRetry(() =>
  import('@/features/legal/pages/LegalPages').then((module) => ({
    default: module.DisclaimerPage,
  })),
);

const LazyRefundCancellationPolicyPage = lazyWithRetry(() =>
  import('@/features/legal/pages/LegalPages').then((module) => ({
    default: module.RefundCancellationPolicyPage,
  })),
);

const LazyDataProtectionPage = lazyWithRetry(() =>
  import('@/features/legal/pages/LegalPages').then((module) => ({
    default: module.DataProtectionPage,
  })),
);

const LazySecurityInformationPage = lazyWithRetry(() =>
  import('@/features/legal/pages/LegalPages').then((module) => ({
    default: module.SecurityInformationPage,
  })),
);

function RouteBoundary({ title, children }: { readonly title: string; readonly children: ReactNode }) {
  return (
    <Suspense fallback={<LoadingState variant="skeleton" title={title} />}>
      {children}
    </Suspense>
  );
}

export function ContactRoute() {
  return (
    <RouteBoundary title="Loading Contact Us form…">
      <LazyContactPage />
    </RouteBoundary>
  );
}

export function CitizenLoginRoute() {
  return (
    <RouteBoundary title="Loading Citizen Login…">
      <LazyCitizenLoginPage />
    </RouteBoundary>
  );
}

export function OtpVerificationRoute() {
  return (
    <RouteBoundary title="Loading OTP Verification…">
      <LazyOtpVerificationPage />
    </RouteBoundary>
  );
}

export function CitizenRegistrationRoute() {
  return (
    <RouteBoundary title="Loading Citizen Registration…">
      <LazyCitizenRegistrationPage />
    </RouteBoundary>
  );
}

export function RegistrationWelcomeRoute() {
  return (
    <RouteBoundary title="Loading Registration Welcome…">
      <LazyRegistrationWelcomePage />
    </RouteBoundary>
  );
}

export function CitizenDashboardRoute() {
  return (
    <RouteBoundary title="Loading Citizen Dashboard…">
      <LazyCitizenDashboardPage />
    </RouteBoundary>
  );
}

export function MyProfileRoute() {
  return (
    <RouteBoundary title="Loading My Profile…">
      <LazyMyProfilePage />
    </RouteBoundary>
  );
}

export function EditProfileRoute() {
  return (
    <RouteBoundary title="Loading Edit Profile…">
      <LazyEditProfilePage />
    </RouteBoundary>
  );
}

export function FamilyMembersRoute() {
  return (
    <RouteBoundary title="Loading Family Members…">
      <LazyFamilyMembersPage />
    </RouteBoundary>
  );
}

export function AddFamilyMemberRoute() {
  return (
    <RouteBoundary title="Loading Add Family Member…">
      <LazyFamilyMemberFormPage mode="add" />
    </RouteBoundary>
  );
}

export function EditFamilyMemberRoute() {
  return (
    <RouteBoundary title="Loading Edit Family Member…">
      <LazyFamilyMemberFormPage mode="edit" />
    </RouteBoundary>
  );
}

export function FamilyMemberDetailsRoute() {
  return (
    <RouteBoundary title="Loading Family Member Details…">
      <LazyFamilyMemberDetailsPage />
    </RouteBoundary>
  );
}

export function MyDocumentsRoute() {
  return (
    <RouteBoundary title="Loading My Documents…">
      <LazyMyDocumentsPage />
    </RouteBoundary>
  );
}

export function CitizenApplicationsRoute() {
  return (
    <RouteBoundary title="Loading My Applications…">
      <LazyCitizenApplicationsPage />
    </RouteBoundary>
  );
}

export function ApplicationReceiptRoute() {
  return (
    <RouteBoundary title="Loading Application Receipt…">
      <LazyApplicationReceiptPage />
    </RouteBoundary>
  );
}

export function UploadDocumentRoute() {
  return (
    <RouteBoundary title="Loading Upload Document…">
      <LazyDocumentFormPage mode="upload" />
    </RouteBoundary>
  );
}

export function EditDocumentRoute() {
  return (
    <RouteBoundary title="Loading Edit Document…">
      <LazyDocumentFormPage mode="edit" />
    </RouteBoundary>
  );
}

export function DocumentDetailsRoute() {
  return (
    <RouteBoundary title="Loading Document Details…">
      <LazyDocumentDetailsPage />
    </RouteBoundary>
  );
}

export function MemberVerificationRoute() {
  return (
    <RouteBoundary title="Loading Member Verification…">
      <LazyMemberVerificationPage />
    </RouteBoundary>
  );
}

export function VerificationPaymentRoute() {
  return (
    <RouteBoundary title="Loading Verification Payment…">
      <LazyVerificationPaymentPage />
    </RouteBoundary>
  );
}

export function VerificationReceiptRoute() {
  return (
    <RouteBoundary title="Loading Receipt…">
      <LazyVerificationReceiptPage />
    </RouteBoundary>
  );
}

export function InsuranceCardRoute() {
  return (
    <RouteBoundary title="Loading ₹5 Lakh Insurance Card…">
      <LazyInsuranceCardPage />
    </RouteBoundary>
  );
}

export function AccountSettingsRoute() {
  return (
    <RouteBoundary title="Loading Account Settings…">
      <LazyAccountSettingsPage />
    </RouteBoundary>
  );
}

export function SessionExpiredRoute() {
  return (
    <RouteBoundary title="Loading Session Notice…">
      <LazySessionExpiredPage />
    </RouteBoundary>
  );
}

export function HospitalFinderRoute() {
  return (
    <RouteBoundary title="Loading Hospital Finder…">
      <LazyHospitalFinderPage />
    </RouteBoundary>
  );
}

export function HospitalDetailsRoute() {
  return (
    <RouteBoundary title="Loading Hospital Details…">
      <LazyHospitalDetailsPage />
    </RouteBoundary>
  );
}

export function PreferredHospitalsRoute() {
  return (
    <RouteBoundary title="Loading My Preferred Hospitals…">
      <LazyPreferredHospitalsPage />
    </RouteBoundary>
  );
}

export function AdminLoginRoute() {
  return (
    <RouteBoundary title="Loading Admin Login…">
      <LazyAdminLoginPage />
    </RouteBoundary>
  );
}

export function AdminDashboardRoute() {
  return (
    <RouteBoundary title="Loading Admin Dashboard…">
      <LazyAdminDashboardPage />
    </RouteBoundary>
  );
}

export function AdminApplicationsRoute() {
  return (
    <RouteBoundary title="Loading Assigned Applications…">
      <LazyAdminApplicationsPage />
    </RouteBoundary>
  );
}

export function AdminApplicationDetailsRoute() {
  return (
    <RouteBoundary title="Loading Application Details…">
      <LazyAdminApplicationDetailsPage />
    </RouteBoundary>
  );
}

export function AdminProfileRoute() {
  return (
    <RouteBoundary title="Loading Admin Profile…">
      <LazyAdminProfilePage />
    </RouteBoundary>
  );
}

export function SuperAdminLoginRoute() {
  return (
    <RouteBoundary title="Loading Super Admin Login…">
      <LazySuperAdminLoginPage />
    </RouteBoundary>
  );
}

export function SuperAdminDashboardRoute() {
  return (
    <RouteBoundary title="Loading Super Admin Dashboard…">
      <LazySuperAdminDashboardPage />
    </RouteBoundary>
  );
}

export function SuperAdminDirectoryRoute() {
  return (
    <RouteBoundary title="Loading Admin Management…">
      <LazySuperAdminDirectoryPage />
    </RouteBoundary>
  );
}

export function SuperAdminAdminDetailsRoute() {
  return (
    <RouteBoundary title="Loading Admin Details…">
      <LazySuperAdminAdminDetailsPage />
    </RouteBoundary>
  );
}

export function SuperAdminAssignmentsRoute() {
  return (
    <RouteBoundary title="Loading Assignment Management…">
      <LazySuperAdminAssignmentsPage />
    </RouteBoundary>
  );
}

export function SuperAdminAuditLogsRoute() {
  return (
    <RouteBoundary title="Loading Audit Logs…">
      <LazySuperAdminAuditLogsPage />
    </RouteBoundary>
  );
}

export function SuperAdminSettingsRoute() {
  return (
    <RouteBoundary title="Loading Platform Settings…">
      <LazySuperAdminSettingsPage />
    </RouteBoundary>
  );
}

export function SuperAdminProfileRoute() {
  return (
    <RouteBoundary title="Loading Super Admin Profile…">
      <LazySuperAdminProfilePage />
    </RouteBoundary>
  );
}

export function PrivacyPolicyRoute() {
  return (
    <RouteBoundary title="Loading Privacy Policy…">
      <LazyPrivacyPolicyPage />
    </RouteBoundary>
  );
}

export function DeleteAccountRoute() {
  return (
    <RouteBoundary title="Loading Account Deletion…">
      <LazyDeleteAccountPage />
    </RouteBoundary>
  );
}

export function DesignSystemRoute() {
  return (
    <RouteBoundary title="Loading Design System…">
      <LazyDesignSystemPage />
    </RouteBoundary>
  );
}

export function TermsAndConditionsRoute() {
  return (
    <RouteBoundary title="Loading Terms and Conditions…">
      <LazyTermsAndConditionsPage />
    </RouteBoundary>
  );
}

export function DisclaimerRoute() {
  return (
    <RouteBoundary title="Loading Platform Disclaimer…">
      <LazyDisclaimerPage />
    </RouteBoundary>
  );
}

export function RefundCancellationPolicyRoute() {
  return (
    <RouteBoundary title="Loading Refund and Cancellation Policy…">
      <LazyRefundCancellationPolicyPage />
    </RouteBoundary>
  );
}

export function DataProtectionRoute() {
  return (
    <RouteBoundary title="Loading Data Protection Information…">
      <LazyDataProtectionPage />
    </RouteBoundary>
  );
}

const LazyPublicVerifyIdPage = lazyWithRetry(() =>
  import('@/features/public/pages/PublicVerifyIdPage').then((module) => ({
    default: module.PublicVerifyIdPage,
  })),
);

export function SecurityInformationRoute() {
  return (
    <RouteBoundary title="Loading Security Information…">
      <LazySecurityInformationPage />
    </RouteBoundary>
  );
}

export function PublicVerifyIdRoute() {
  return (
    <RouteBoundary title="Loading Verification…">
      <LazyPublicVerifyIdPage />
    </RouteBoundary>
  );
}
