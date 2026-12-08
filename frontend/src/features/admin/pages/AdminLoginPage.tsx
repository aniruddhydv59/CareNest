import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { ArrowRight, Globe, Home, ShieldCheck } from 'lucide-react';
import { ROUTES } from '@/app/config/routes';
import { Alert, Badge, Button, Card, Container, Divider, Input } from '@/components';
import {
  resolveSafeAdminRedirect,
  useAdminSession,
  useLanguage,
} from '@/context';
import { useDocumentTitle } from '@/hooks';
import { cn } from '@/utils';
import {
  ADMIN_PORTAL_COPY,
  type AdminLoginErrorKey,
} from '@/data/adminPortalCopy';
import { authApi } from '@/services/api';

const adminLoginSchema = z.object({
  staffId: z.string().trim().min(1, 'staffIdRequired').min(3, 'staffIdMin'),
  passcode: z.string().trim().min(1, 'passcodeRequired').min(6, 'passcodeMin'),
});

type AdminLoginFormValues = z.infer<typeof adminLoginSchema>;

function resolveError(
  key: string | undefined,
  messages: Record<AdminLoginErrorKey, string>,
): string | undefined {
  if (!key) {
    return undefined;
  }
  return key in messages ? messages[key as AdminLoginErrorKey] : key;
}

/**
 * Separate Admin Portal Demo Login ("/admin/login").
 * Strictly isolated from Citizen Login ("/auth/login") and Super Admin Login.
 */
export function AdminLoginPage() {
  const { language, setLanguage } = useLanguage();
  const { sessionStatus, loginAsAdminDemo } = useAdminSession();
  const copy = ADMIN_PORTAL_COPY[language];
  const l = copy.login;
  const location = useLocation();
  const navigate = useNavigate();

  useDocumentTitle(l.adminPageTitle);

  const navState =
    location.state && typeof location.state === 'object'
      ? (location.state as Record<string, unknown>)
      : {};
  const sessionReason =
    navState.sessionReason === 'logged_out' || navState.sessionReason === 'expired'
      ? navState.sessionReason
      : sessionStatus === 'expired'
        ? 'expired'
        : undefined;

  const [serverError, setServerError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<AdminLoginFormValues>({
    resolver: zodResolver(adminLoginSchema),
    mode: 'onSubmit',
    reValidateMode: 'onChange',
    defaultValues: {
      staffId: '',
      passcode: '',
    },
  });

  if (sessionStatus === 'admin' && navState.sessionReason === undefined) {
    return <Navigate to={ROUTES.admin.dashboard} replace />;
  }

  async function onSubmit(values: AdminLoginFormValues): Promise<void> {
    setServerError(null);
    setIsSubmitting(true);
    try {
      const trimmedStaffId = values.staffId.trim();
      const res = await authApi.loginAdmin({
        ...(trimmedStaffId.includes('@')
          ? { email: trimmedStaffId }
          : { staffId: trimmedStaffId }),
        passcode: values.passcode,
      });

      if (!res.success) {
        setServerError(res.error || 'Authentication failed. Please check credentials or contact Super Admin.');
        setIsSubmitting(false);
        return;
      }

      loginAsAdminDemo();
      const target = resolveSafeAdminRedirect(navState.from, 'admin');
      void navigate(target, { replace: true });
    } catch (e) {
      setServerError(e instanceof Error ? e.message : 'Network connectivity error.');
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="flex min-h-dvh flex-col bg-surface-canvas text-ink-primary">
      <div className="portal-accent-strip" aria-hidden="true" />
      <header className="border-b-2 border-b-brand-700 bg-surface-card">
        <div className="mx-auto flex max-w-4xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <Link
            to={ROUTES.public.home}
            className="inline-flex min-h-11 items-center gap-2.5 rounded-md pr-1"
          >
            <span
              aria-hidden="true"
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand-700 text-sm font-bold text-ink-inverse"
            >
              CN
            </span>
            <span className="flex flex-col leading-tight">
              <span className="text-base font-bold tracking-tight text-ink-primary">Swasth Bharat Yojna</span>
              <span className="text-xs text-ink-muted">{copy.adminPortal.portalTitle}</span>
            </span>
          </Link>

          <div
            role="group"
            aria-label={copy.common.languageGroupLabel}
            className="inline-flex items-center rounded-lg border border-border-strong bg-surface-subtle p-0.5"
          >
            <Globe
              className="mr-1 ml-2 hidden h-3.5 w-3.5 text-ink-muted sm:block"
              aria-hidden="true"
            />
            <button
              type="button"
              aria-pressed={language === 'en'}
              onClick={() => setLanguage('en')}
              className={cn(
                'inline-flex min-h-11 items-center rounded-md px-2.5 text-xs font-semibold transition-colors duration-150',
                language === 'en'
                  ? 'bg-brand-700 text-ink-inverse'
                  : 'text-ink-secondary hover:text-ink-primary',
              )}
            >
              EN
            </button>
            <button
              type="button"
              lang="hi"
              aria-pressed={language === 'hi'}
              onClick={() => setLanguage('hi')}
              className={cn(
                'inline-flex min-h-11 items-center rounded-md px-2.5 text-xs font-semibold transition-colors duration-150',
                language === 'hi'
                  ? 'bg-brand-700 text-ink-inverse'
                  : 'text-ink-secondary hover:text-ink-primary',
              )}
            >
              हिन्दी
            </button>
          </div>
        </div>
      </header>

      <main className="flex flex-1 items-center py-8 sm:py-12">
        <Container size="narrow">
          <Card padding="lg" className="space-y-6 border-border-strong border-t-4 border-t-brand-700">
            <div className="space-y-2.5">
              <Badge variant="warning" icon={<ShieldCheck className="h-3.5 w-3.5" />}>
                {l.adminEyebrow}
              </Badge>
              <h1 className="text-2xl font-bold tracking-tight text-ink-primary sm:text-3xl">
                {l.adminHeading}
              </h1>
              <p className="text-sm leading-relaxed text-ink-secondary">{l.adminSubtitle}</p>
            </div>

            {sessionStatus === 'admin' && (
              <Alert variant="success" role="status">
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                  <span>{l.alreadyActiveAdminNotice}</span>
                  <Link
                    to="/admin/dashboard"
                    className="inline-flex min-h-11 shrink-0 items-center gap-1 font-semibold text-brand-800 underline underline-offset-4 hover:text-brand-900"
                  >
                    <span>{l.continueToWorkspace}</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </div>
              </Alert>
            )}

            {sessionReason === 'logged_out' && sessionStatus !== 'admin' && (
              <Alert variant="info" role="status" title={l.loggedOutBannerTitle}>
                {l.loggedOutBannerBody}
              </Alert>
            )}

            {sessionReason === 'expired' && sessionStatus !== 'admin' && (
              <Alert variant="warning" role="status" title={l.expiredBannerTitle}>
                {l.expiredBannerBody}
              </Alert>
            )}

            {serverError && (
              <Alert variant="danger" role="alert" title="Authentication Error">
                {serverError}
              </Alert>
            )}

            <Alert variant="info" title={l.alertTitle}>
              {l.alertBody}
            </Alert>

            <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
              <Input
                id="admin-login-staff-id"
                label={l.adminIdLabel}
                type="text"
                autoComplete="username"
                required
                placeholder={l.adminIdPlaceholder}
                error={resolveError(errors.staffId?.message, l.validationErrors)}
                {...register('staffId')}
              />

              <Input
                id="admin-login-passcode"
                label={l.passcodeLabel}
                type="password"
                autoComplete="current-password"
                required
                placeholder={l.passcodePlaceholder}
                hint={l.passcodeHint}
                error={resolveError(errors.passcode?.message, l.validationErrors)}
                {...register('passcode')}
              />

              <Button
                type="submit"
                variant="primary"
                size="lg"
                fullWidth
                isLoading={isSubmitting}
                rightIcon={<ArrowRight className="h-4 w-4" />}
              >
                {l.adminSubmitButton}
              </Button>
            </form>

            <Divider />

            <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-ink-muted sm:text-sm">
              <Link
                to={ROUTES.public.home}
                className="inline-flex min-h-11 items-center gap-1.5 font-medium text-brand-700 underline-offset-4 hover:underline"
              >
                <Home className="h-4 w-4" aria-hidden="true" />
                <span>{copy.common.backToPublicSite}</span>
              </Link>
              <span>{copy.adminPortal.scopeBadge}</span>
            </div>
          </Card>
        </Container>
      </main>

      <footer className="border-t border-border-subtle bg-surface-card">
        <div className="mx-auto max-w-4xl px-4 py-4 text-xs leading-relaxed text-ink-muted sm:px-6">
          {copy.common.footerNotice}
        </div>
      </footer>
    </div>
  );
}
