import { Navigate, createBrowserRouter } from 'react-router';
import { ROUTES } from '@/app/config/routes';
import {
  AboutPage,
  ComparePlansPage,
  FaqsPage,
  HomePage,
  HowItWorksPage,
  InsurancePlansPage,
  PlanDetailsPage,
} from '@/features/public';
import {
  AdminLayout,
  AuthLayout,
  CitizenLayout,
  PublicLayout,
  SuperAdminLayout,
} from '@/layouts';
import { DesignSystemShowcaseRoute } from './DesignSystemShowcaseRoute';
import {
  AccountSettingsRoute,
  AddFamilyMemberRoute,
  AdminApplicationDetailsRoute,
  AdminApplicationsRoute,
  AdminDashboardRoute,
  AdminLoginRoute,
  AdminProfileRoute,
  ApplicationReceiptRoute,
  CitizenDashboardRoute,
  CitizenApplicationsRoute,
  CitizenLoginRoute,
  CitizenRegistrationRoute,
  ContactRoute,
  DataProtectionRoute,
  DeleteAccountRoute,
  DesignSystemRoute,
  DisclaimerRoute,
  DocumentDetailsRoute,
  EditDocumentRoute,
  EditFamilyMemberRoute,
  EditProfileRoute,
  FamilyMemberDetailsRoute,
  FamilyMembersRoute,
  HospitalDetailsRoute,
  HospitalFinderRoute,
  InsuranceCardRoute,
  MemberVerificationRoute,
  MyDocumentsRoute,
  MyProfileRoute,
  OtpVerificationRoute,
  PreferredHospitalsRoute,
  PrivacyPolicyRoute,
  PublicVerifyIdRoute,
  RefundCancellationPolicyRoute,
  RegistrationWelcomeRoute,
  RouteErrorFallback,
  SecurityInformationRoute,
  SessionExpiredRoute,
  SuperAdminAdminDetailsRoute,
  SuperAdminAssignmentsRoute,
  SuperAdminAuditLogsRoute,
  SuperAdminDashboardRoute,
  SuperAdminDirectoryRoute,
  SuperAdminLoginRoute,
  SuperAdminProfileRoute,
  SuperAdminSettingsRoute,
  TermsAndConditionsRoute,
  UploadDocumentRoute,
  VerificationPaymentRoute,
  VerificationReceiptRoute,
} from './LazyRoute';
import { RoutePlaceholderView } from './RoutePlaceholderView';

/**
 * Top-level client router registering 5 strictly isolated layout groups:
 * Public/Legal (Phase 2), Citizen Auth (Phase 3), Citizen Portal (Phase 3–4),
 * Admin Portal (Phase 5), and Super Admin Portal (Phase 6).
 */
export const appRouter = createBrowserRouter([
  {
    path: '/',
    element: <PublicLayout />,
    errorElement: <RouteErrorFallback />,
    children: [
      {
        index: true,
        element: <HomePage />,
      },
      {
        path: 'about',
        element: <AboutPage />,
      },
      {
        path: 'how-it-works',
        element: <HowItWorksPage />,
      },
      {
        path: 'plans',
        element: <InsurancePlansPage />,
      },
      {
        path: 'plans/compare',
        element: <ComparePlansPage />,
      },
      {
        path: 'plans/:planId',
        element: <PlanDetailsPage />,
      },
      {
        path: 'hospitals',
        element: <HospitalFinderRoute />,
      },
      {
        path: 'hospitals/preferred',
        element: <PreferredHospitalsRoute />,
      },
      {
        path: 'hospitals/:hospitalId',
        element: <HospitalDetailsRoute />,
      },
      {
        path: 'contact',
        element: <ContactRoute />,
      },
      {
        path: 'faqs',
        element: <FaqsPage />,
      },
      {
        path: 'verify-id',
        element: <PublicVerifyIdRoute />,
      },
      {
        path: 'privacy',
        element: <PrivacyPolicyRoute />,
      },
      {
        path: 'delete-account',
        element: <DeleteAccountRoute />,
      },
      {
        path: 'design',
        element: <DesignSystemRoute />,
      },
      {
        path: 'legal',
        element: <Navigate to={ROUTES.legal.disclaimer} replace />,
      },
      {
        path: 'legal/privacy-policy',
        element: <PrivacyPolicyRoute />,
      },
      {
        path: 'legal/terms-and-conditions',
        element: <TermsAndConditionsRoute />,
      },
      {
        path: 'legal/disclaimer',
        element: <DisclaimerRoute />,
      },
      {
        path: 'legal/refund-cancellation-policy',
        element: <RefundCancellationPolicyRoute />,
      },
      {
        path: 'legal/data-protection',
        element: <DataProtectionRoute />,
      },
      {
        path: 'legal/security',
        element: <SecurityInformationRoute />,
      },
      {
        path: '__design-system',
        element: <DesignSystemShowcaseRoute />,
      },
      {
        path: '404',
        element: (
          <RoutePlaceholderView
            portalLabel="Route Not Found"
            layoutScope="PublicLayout"
            plannedPhase="Phase 2+"
            isNotFound
          />
        ),
      },
      {
        path: '*',
        element: (
          <RoutePlaceholderView
            portalLabel="Route Not Found"
            layoutScope="PublicLayout"
            plannedPhase="Phase 2+"
            isNotFound
          />
        ),
      },
    ],
  },
  {
    path: '/auth',
    element: <AuthLayout />,
    errorElement: <RouteErrorFallback />,
    children: [
      {
        index: true,
        element: <Navigate to={ROUTES.auth.login} replace />,
      },
      {
        path: 'login',
        element: <CitizenLoginRoute />,
      },
      {
        path: 'verify-otp',
        element: <OtpVerificationRoute />,
      },
      {
        path: 'register',
        element: <CitizenRegistrationRoute />,
      },
      {
        path: 'welcome',
        element: <RegistrationWelcomeRoute />,
      },
      {
        path: 'session-expired',
        element: <SessionExpiredRoute />,
      },
      {
        path: '*',
        element: (
          <RoutePlaceholderView
            portalLabel="Citizen Authentication Route"
            layoutScope="AuthLayout"
            plannedPhase="Phase 3 — Citizen Authentication"
            isNotFound
          />
        ),
      },
    ],
  },
  {
    path: '/dashboard',
    element: <CitizenLayout />,
    errorElement: <RouteErrorFallback />,
    children: [
      {
        index: true,
        element: <CitizenDashboardRoute />,
      },
      {
        path: 'profile',
        element: <MyProfileRoute />,
      },
      {
        path: 'profile/edit',
        element: <EditProfileRoute />,
      },
      {
        path: 'family',
        element: <FamilyMembersRoute />,
      },
      {
        path: 'family/add',
        element: <AddFamilyMemberRoute />,
      },
      {
        path: 'family/new',
        element: <AddFamilyMemberRoute />,
      },
      {
        path: 'family/:memberId',
        element: <FamilyMemberDetailsRoute />,
      },
      {
        path: 'family/:memberId/edit',
        element: <EditFamilyMemberRoute />,
      },
      {
        path: 'documents',
        element: <MyDocumentsRoute />,
      },
      {
        path: 'documents/upload',
        element: <UploadDocumentRoute />,
      },
      {
        path: 'documents/:documentId',
        element: <DocumentDetailsRoute />,
      },
      {
        path: 'documents/:documentId/edit',
        element: <EditDocumentRoute />,
      },
      {
        path: 'applications',
        element: <CitizenApplicationsRoute />,
      },
      {
        path: 'applications/:referenceId/receipt',
        element: <ApplicationReceiptRoute />,
      },
      {
        path: 'hospitals',
        element: <HospitalFinderRoute />,
      },
      {
        path: 'hospitals/preferred',
        element: <PreferredHospitalsRoute />,
      },
      {
        path: 'verification',
        element: <MemberVerificationRoute />,
      },
      {
        path: 'verification/payment',
        element: <VerificationPaymentRoute />,
      },
      {
        path: 'verification/receipt',
        element: <VerificationReceiptRoute />,
      },
      {
        path: 'verification/payment/receipt',
        element: <VerificationReceiptRoute />,
      },
      {
        path: 'insurance-card',
        element: <InsuranceCardRoute />,
      },
      {
        path: 'settings',
        element: <AccountSettingsRoute />,
      },
      {
        path: '*',
        element: (
          <RoutePlaceholderView
            portalLabel="Citizen Portal Route"
            layoutScope="CitizenLayout"
            plannedPhase="Phase 3.4+ & Phase 4"
            isNotFound
          />
        ),
      },
    ],
  },
  {
    path: '/citizen',
    element: <CitizenLayout />,
    errorElement: <RouteErrorFallback />,
    children: [
      {
        index: true,
        element: <Navigate to={ROUTES.citizen.dashboard} replace />,
      },
      {
        path: 'profile',
        element: <MyProfileRoute />,
      },
      {
        path: 'profile/edit',
        element: <EditProfileRoute />,
      },
      {
        path: 'family',
        element: <FamilyMembersRoute />,
      },
      {
        path: 'family/add',
        element: <AddFamilyMemberRoute />,
      },
      {
        path: 'family/new',
        element: <AddFamilyMemberRoute />,
      },
      {
        path: 'family/:memberId',
        element: <FamilyMemberDetailsRoute />,
      },
      {
        path: 'family/:memberId/edit',
        element: <EditFamilyMemberRoute />,
      },
      {
        path: 'documents',
        element: <MyDocumentsRoute />,
      },
      {
        path: 'documents/upload',
        element: <UploadDocumentRoute />,
      },
      {
        path: 'documents/:documentId',
        element: <DocumentDetailsRoute />,
      },
      {
        path: 'documents/:documentId/edit',
        element: <EditDocumentRoute />,
      },
      {
        path: 'applications',
        element: <CitizenApplicationsRoute />,
      },
      {
        path: 'applications/:referenceId/receipt',
        element: <ApplicationReceiptRoute />,
      },
      {
        path: 'hospitals',
        element: <HospitalFinderRoute />,
      },
      {
        path: 'hospitals/preferred',
        element: <PreferredHospitalsRoute />,
      },
      {
        path: 'verification',
        element: <MemberVerificationRoute />,
      },
      {
        path: 'verification/payment',
        element: <VerificationPaymentRoute />,
      },
      {
        path: 'verification/receipt',
        element: <VerificationReceiptRoute />,
      },
      {
        path: 'verification/payment/receipt',
        element: <VerificationReceiptRoute />,
      },
      {
        path: 'insurance-card',
        element: <InsuranceCardRoute />,
      },
      {
        path: 'settings',
        element: <AccountSettingsRoute />,
      },
      {
        path: '*',
        element: (
          <RoutePlaceholderView
            portalLabel="Citizen Portal Route"
            layoutScope="CitizenLayout"
            plannedPhase="Phase 3.4+ & Phase 4"
            isNotFound
          />
        ),
      },
    ],
  },
  {
    path: '/admin/login',
    element: <AdminLoginRoute />,
    errorElement: <RouteErrorFallback />,
  },
  {
    path: '/admin',
    element: <AdminLayout />,
    errorElement: <RouteErrorFallback />,
    children: [
      {
        index: true,
        element: <Navigate to="/admin/dashboard" replace />,
      },
      {
        path: 'dashboard',
        element: <AdminDashboardRoute />,
      },
      {
        path: 'applications',
        element: <AdminApplicationsRoute />,
      },
      {
        path: 'applications/history',
        element: <AdminApplicationsRoute />,
      },
      {
        path: 'applications/:applicationId',
        element: <AdminApplicationDetailsRoute />,
      },
      {
        path: 'verifications',
        element: <Navigate to="/admin/applications" replace />,
      },
      {
        path: 'documents/review',
        element: <Navigate to="/admin/applications" replace />,
      },
      {
        path: 'support',
        element: <Navigate to="/admin/profile" replace />,
      },
      {
        path: 'profile',
        element: <AdminProfileRoute />,
      },
      {
        path: 'settings',
        element: <Navigate to="/admin/profile" replace />,
      },
      {
        path: '*',
        element: (
          <RoutePlaceholderView
            portalLabel="Admin Portal Route Not Found"
            layoutScope="AdminLayout"
            plannedPhase="Phase 5.2–5.7 — Admin Portal"
            isNotFound
          />
        ),
      },
    ],
  },
  {
    path: '/super-admin/login',
    element: <SuperAdminLoginRoute />,
    errorElement: <RouteErrorFallback />,
  },
  {
    path: '/super-admin',
    element: <SuperAdminLayout />,
    errorElement: <RouteErrorFallback />,
    children: [
      {
        index: true,
        element: <Navigate to="/super-admin/dashboard" replace />,
      },
      {
        path: 'dashboard',
        element: <SuperAdminDashboardRoute />,
      },
      {
        path: 'admins',
        element: <SuperAdminDirectoryRoute />,
      },
      {
        path: 'admins/new',
        element: <Navigate to="/super-admin/admins" replace />,
      },
      {
        path: 'admins/assignments',
        element: <Navigate to="/super-admin/assignments" replace />,
      },
      {
        path: 'admins/:adminId',
        element: <SuperAdminAdminDetailsRoute />,
      },
      {
        path: 'assignments',
        element: <SuperAdminAssignmentsRoute />,
      },
      {
        path: 'hospitals',
        element: <Navigate to="/hospitals" replace />,
      },
      {
        path: 'applications',
        element: <AdminApplicationsRoute />,
      },
      {
        path: 'applications/:applicationId',
        element: <AdminApplicationDetailsRoute />,
      },
      {
        path: 'verifications',
        element: <Navigate to="/super-admin/applications" replace />,
      },
      {
        path: 'payments',
        element: <Navigate to="/super-admin/audit-logs" replace />,
      },
      {
        path: 'audit-logs',
        element: <SuperAdminAuditLogsRoute />,
      },
      {
        path: 'settings',
        element: <SuperAdminSettingsRoute />,
      },
      {
        path: 'profile',
        element: <SuperAdminProfileRoute />,
      },
      {
        path: 'profile-security',
        element: <Navigate to="/super-admin/profile" replace />,
      },
      {
        path: '*',
        element: (
          <RoutePlaceholderView
            portalLabel="Super Admin Route Not Found"
            layoutScope="SuperAdminLayout"
            plannedPhase="Phase 5.5–5.7 — Super Admin Portal"
            isNotFound
          />
        ),
      },
    ],
  },
]);
