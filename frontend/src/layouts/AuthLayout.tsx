import { useEffect, useRef } from 'react';
import { Link, Outlet, useLocation } from 'react-router';
import { ArrowLeft, CheckCircle2, Globe, Lock, ShieldCheck } from 'lucide-react';
import { ROUTES } from '@/app/config/routes';
import { Badge, Card } from '@/components';
import { useLanguage } from '@/context';
import { AUTH_COPY } from '@/features/authentication/data/authCopy';
import { cn } from '@/utils';

/**
 * Isolated Citizen Authentication layout shell (Phase 3.1).
 * Strictly separated from Admin and Super Admin portals, with built-in English/Hindi toggle.
 */
export function AuthLayout() {
  const { language, setLanguage } = useLanguage();
  const copy = AUTH_COPY[language];
  const { pathname } = useLocation();
  const mainRef = useRef<HTMLElement>(null);
  const isInitialMountRef = useRef(true);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
    if (isInitialMountRef.current) {
      isInitialMountRef.current = false;
      return;
    }
    mainRef.current?.focus();
  }, [pathname]);

  return (
    <div className="flex min-h-dvh flex-col bg-surface-canvas text-ink-primary">
      <a
        href="#auth-main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-md focus:bg-brand-700 focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-ink-inverse"
      >
        {copy.skipToForm}
      </a>

      <header className="sticky top-0 z-30 border-b-2 border-brand-700 bg-surface-card">
        <div className="portal-accent-strip" aria-hidden="true" />
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-2 px-4 py-2.5 sm:px-6 lg:px-8">
          <Link
            to={ROUTES.public.home}
            className="inline-flex min-h-11 items-center gap-2.5 rounded-md pr-1"
          >
            <span
              aria-hidden="true"
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-brand-800 bg-brand-700 text-sm font-bold text-ink-inverse"
            >
              CN
            </span>
            <span className="flex flex-col leading-tight">
              <span className="text-base font-bold tracking-tight text-brand-800">CareNest</span>
              <span className="text-xs font-medium text-ink-muted">{copy.headerSubtitle}</span>
            </span>
          </Link>

          <div className="flex items-center gap-2">
            <div
              role="group"
              aria-label={copy.languageGroupLabel}
              className="inline-flex items-center rounded-md border border-border-strong bg-surface-subtle p-0.5"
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
                  'inline-flex min-h-10 items-center rounded-sm px-2.5 text-xs font-semibold transition-colors duration-150',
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
                  'inline-flex min-h-10 items-center rounded-sm px-2.5 text-xs font-semibold transition-colors duration-150',
                  language === 'hi'
                    ? 'bg-brand-700 text-ink-inverse'
                    : 'text-ink-secondary hover:text-ink-primary',
                )}
              >
                हिन्दी
              </button>
            </div>

            <Link
              to={ROUTES.public.home}
              className="inline-flex min-h-11 items-center gap-1.5 rounded-md border border-border-control bg-surface-card px-3 text-xs font-medium text-ink-primary transition-colors duration-150 hover:bg-surface-subtle sm:text-sm"
            >
              <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{copy.backToHome}</span>
            </Link>
          </div>
        </div>
      </header>

      <main
        ref={mainRef}
        id="auth-main-content"
        tabIndex={-1}
        className="mx-auto flex w-full max-w-5xl flex-1 items-start px-4 py-6 outline-none sm:px-6 sm:py-10 lg:items-center lg:px-8"
      >
        <div className="grid w-full grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start lg:gap-8">
          <div className="order-1 lg:order-2 lg:col-span-7">
            <Outlet />
          </div>

          <aside
            aria-label={copy.asideTitle}
            className="order-2 lg:order-1 lg:col-span-5"
          >
            <Card variant="subtle" padding="md" className="space-y-5">
              <div className="space-y-2.5">
                <Badge variant="brand" icon={<ShieldCheck className="h-3.5 w-3.5" />}>
                  {copy.asideBadge}
                </Badge>
                <h2 className="text-lg font-semibold tracking-tight text-ink-primary">
                  {copy.asideTitle}
                </h2>
                <p className="text-sm leading-relaxed text-ink-secondary">
                  {copy.asideDescription}
                </p>
              </div>

              <ul className="space-y-3">
                {copy.asidePoints.map((point) => (
                  <li
                    key={point.title}
                    className="flex items-start gap-2.5 rounded-lg border border-border-subtle bg-surface-card p-3"
                  >
                    <CheckCircle2
                      className="mt-0.5 h-4 w-4 shrink-0 text-status-success-accent"
                      aria-hidden="true"
                    />
                    <div className="min-w-0 space-y-0.5">
                      <p className="text-xs font-semibold text-ink-primary sm:text-sm">
                        {point.title}
                      </p>
                      <p className="text-xs leading-relaxed text-ink-secondary">{point.detail}</p>
                    </div>
                  </li>
                ))}
              </ul>

              <div className="flex items-start gap-2 rounded-lg border border-border-subtle bg-surface-card px-3 py-2.5 text-xs text-ink-muted">
                <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand-700" aria-hidden="true" />
                <span>{copy.asideIsolationNote}</span>
              </div>
            </Card>
          </aside>
        </div>
      </main>

      <footer className="border-t border-border-subtle bg-surface-card">
        <div className="mx-auto flex max-w-5xl flex-col gap-3 px-4 py-4 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
          <div className="space-y-0.5 text-xs leading-relaxed text-ink-muted">
            <p className="font-medium text-ink-secondary">{copy.footerIndependence}</p>
            <p>{copy.footerNonGovernment}</p>
          </div>
          <nav
            aria-label="Legal links"
            className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs"
          >
            <Link
              to={ROUTES.legal.privacyPolicy}
              className="inline-flex min-h-11 items-center text-ink-secondary underline-offset-4 hover:text-brand-700 hover:underline"
            >
              {copy.footerLinks.privacy}
            </Link>
            <Link
              to={ROUTES.legal.termsAndConditions}
              className="inline-flex min-h-11 items-center text-ink-secondary underline-offset-4 hover:text-brand-700 hover:underline"
            >
              {copy.footerLinks.terms}
            </Link>
            <Link
              to={ROUTES.legal.disclaimer}
              className="inline-flex min-h-11 items-center text-ink-secondary underline-offset-4 hover:text-brand-700 hover:underline"
            >
              {copy.footerLinks.disclaimer}
            </Link>
            <Link
              to={ROUTES.legal.security}
              className="inline-flex min-h-11 items-center text-ink-secondary underline-offset-4 hover:text-brand-700 hover:underline"
            >
              {copy.footerLinks.security}
            </Link>
          </nav>
        </div>
      </footer>
    </div>
  );
}
