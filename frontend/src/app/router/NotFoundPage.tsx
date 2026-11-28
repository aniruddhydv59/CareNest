import { ArrowLeft, Compass, FileQuestion, Home, LayoutDashboard } from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router';
import { ROUTES } from '@/app/config/routes';
import { Badge, Button, Card } from '@/components';
import { useLanguage } from '@/context';
import { PUBLIC_SITE_COPY } from '@/data';
import { useDocumentTitle } from '@/hooks';

export interface NotFoundPageProps {
  readonly layoutScope?: string;
  readonly pageTitleOverride?: string;
}

/**
 * Dedicated bilingual 404 Page Not Found view preserving portal isolation.
 */
export function NotFoundPage({ layoutScope, pageTitleOverride }: NotFoundPageProps) {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { language } = useLanguage();
  const copy = PUBLIC_SITE_COPY[language].notFound;

  useDocumentTitle(pageTitleOverride ?? copy.pageTitle);

  const isCitizenPortal = layoutScope === 'CitizenLayout';
  const isAdminPortal = layoutScope === 'AdminLayout';
  const isSuperAdminPortal = layoutScope === 'SuperAdminLayout';

  const primaryAction = isCitizenPortal
    ? { to: ROUTES.citizen.dashboard, label: copy.returnCitizenDashboard, isPortal: true }
    : isAdminPortal
      ? { to: '/admin/dashboard', label: copy.returnAdminDashboard, isPortal: true }
      : isSuperAdminPortal
        ? { to: '/super-admin/dashboard', label: copy.returnSuperAdminDashboard, isPortal: true }
        : { to: ROUTES.public.home, label: copy.returnHome, isPortal: false };

  return (
    <div className="mx-auto max-w-2xl py-8 sm:py-12">
      <Card
        padding="lg"
        className="border-border-strong border-t-4 border-t-brand-700 text-center space-y-6"
      >
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-50 text-brand-700">
          <FileQuestion className="h-8 w-8" aria-hidden="true" />
        </div>

        <div className="space-y-2.5">
          <div className="flex justify-center">
            <Badge variant="info">{copy.badge}</Badge>
          </div>
          <p className="font-mono text-5xl font-extrabold tracking-tight text-brand-700 sm:text-6xl">
            404
          </p>
          <h1 className="text-xl font-bold text-ink-primary sm:text-2xl">{copy.heading}</h1>
          <p className="mx-auto max-w-lg text-sm leading-relaxed text-ink-secondary">
            {copy.description}
          </p>
        </div>

        <div className="rounded-lg border border-border-subtle bg-surface-subtle px-4 py-2.5 text-xs text-ink-secondary">
          <span className="font-medium">{copy.requestedPathLabel}</span>{' '}
          <code className="break-all font-mono font-semibold text-ink-primary">{pathname}</code>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
          <Link to={primaryAction.to}>
            <Button
              variant="primary"
              size="md"
              leftIcon={
                primaryAction.isPortal ? (
                  <LayoutDashboard className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Home className="h-4 w-4" aria-hidden="true" />
                )
              }
            >
              {primaryAction.label}
            </Button>
          </Link>

          <Button
            type="button"
            variant="outline"
            size="md"
            onClick={() => void navigate(-1)}
            leftIcon={<ArrowLeft className="h-4 w-4" aria-hidden="true" />}
          >
            {copy.goBack}
          </Button>

          {primaryAction.isPortal && (
            <Link to={ROUTES.public.home}>
              <Button
                variant="ghost"
                size="md"
                leftIcon={<Home className="h-4 w-4" aria-hidden="true" />}
              >
                {copy.returnHome}
              </Button>
            </Link>
          )}
        </div>

        {!primaryAction.isPortal && (
          <div className="border-t border-border-subtle pt-4">
            <p className="mb-2.5 flex items-center justify-center gap-1.5 text-xs font-medium text-ink-muted">
              <Compass className="h-3.5 w-3.5" aria-hidden="true" />
              {copy.helpfulLinksLabel}
            </p>
            <div className="flex flex-wrap items-center justify-center gap-4 text-sm font-medium">
              <Link
                to={ROUTES.public.insurancePlans}
                className="text-brand-700 hover:underline"
              >
                {copy.plansLink}
              </Link>
              <Link
                to={ROUTES.public.healthSchemes}
                className="text-brand-700 hover:underline"
              >
                {copy.schemesLink}
              </Link>
              <Link
                to={ROUTES.public.contact}
                className="text-brand-700 hover:underline"
              >
                {copy.contactLink}
              </Link>
            </div>
          </div>
        )}
      </Card>
    </div>
  );
}
