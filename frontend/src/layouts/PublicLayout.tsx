import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router';
import { Globe, Menu, X } from 'lucide-react';
import { ROUTES } from '@/app/config/routes';
import { BrandMark } from '@/components';
import { useAdminSession, useCitizenSession, useLanguage } from '@/context';
import { PUBLIC_SITE_COPY } from '@/data';
import { useEscapeKey } from '@/hooks';
import { cn } from '@/utils';

interface PublicNavItem {
  readonly label: string;
  readonly to: string;
  readonly end?: boolean;
}

function NewStarburstBadge() {
  return (
    <svg
      viewBox="0 0 48 30"
      className="inline-block h-6 w-11 shrink-0"
      aria-hidden="true"
    >
      <polygon
        points="24.0,1.0 25.8,5.9 29.1,1.4 29.3,6.3 34.0,2.4 32.5,7.2 38.3,4.1 35.3,8.5 42.0,6.3 37.5,10.1 44.7,8.9 39.1,12.0 46.4,11.9 39.9,14.0 47.0,15.0 39.9,16.0 46.4,18.1 39.1,18.0 44.7,21.1 37.5,19.9 42.0,23.7 35.3,21.5 38.3,25.9 32.5,22.8 34.0,27.6 29.3,23.7 29.1,28.6 25.8,24.1 24.0,29.0 22.2,24.1 18.9,28.6 18.7,23.7 14.0,27.6 15.5,22.8 9.7,25.9 12.7,21.5 6.0,23.7 10.5,19.9 3.3,21.1 8.9,18.0 1.6,18.1 8.1,16.0 1.0,15.0 8.1,14.0 1.6,11.9 8.9,12.0 3.3,8.9 10.5,10.1 6.0,6.3 12.7,8.5 9.7,4.1 15.5,7.2 14.0,2.4 18.7,6.3 18.9,1.4 22.2,5.9"
        fill="#FACC15"
        stroke="#EAB308"
        strokeWidth="0.6"
        strokeLinejoin="round"
      />
      <text
        x="24"
        y="19.5"
        textAnchor="middle"
        fill="#B91C1C"
        fontFamily="Arial, Helvetica, sans-serif"
        fontSize="12.5"
        fontWeight="900"
        letterSpacing="0.2"
      >
        NEW
      </text>
    </svg>
  );
}

/**
 * Isolated public layout shell for Swasth Bharat Yojna Public Website (Module A) and Legal pages (Module H).
 * Provides global EN/HI language switching, responsive navigation (mobile drawer < lg, horizontal nav lg+),
 * and compliance footer.
 */
export function PublicLayout() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { pathname } = useLocation();
  const { language, setLanguage } = useLanguage();
  const { sessionStatus } = useCitizenSession();
  const { sessionStatus: adminSessionStatus } = useAdminSession();
  const copy = PUBLIC_SITE_COPY[language];
  const layoutCopy = copy.layout;
  const disclosures = copy.disclosures;

  // Authenticated citizens returning from a public page go straight back to their
  // portal instead of the login screen (session is preserved across navigation).
  const citizenPortalTarget =
    sessionStatus === 'active' ? ROUTES.citizen.dashboard : ROUTES.auth.login;

  const staffPortalTarget =
    sessionStatus === 'active'
      ? null
      : adminSessionStatus === 'admin'
        ? { to: ROUTES.admin.dashboard, label: layoutCopy.footer.adminPortal }
        : adminSessionStatus === 'super_admin'
          ? { to: ROUTES.superAdmin.dashboard, label: layoutCopy.footer.superAdminPortal }
          : null;

  useEscapeKey(mobileMenuOpen, () => setMobileMenuOpen(false));

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname]);

  const primaryNavItems: readonly PublicNavItem[] = [
    { label: layoutCopy.nav.home, to: ROUTES.public.home, end: true },
    { label: layoutCopy.nav.plans, to: ROUTES.public.insurancePlans },
    { label: layoutCopy.nav.howItWorks, to: ROUTES.public.howItWorks },
    { label: layoutCopy.nav.about, to: ROUTES.public.about },
    { label: layoutCopy.nav.faqs, to: ROUTES.public.faqs },
    { label: language === 'hi' ? 'आईडी सत्यापन' : 'Verify ID', to: '/verify-id' },
    { label: layoutCopy.nav.contact, to: ROUTES.public.contact },
  ];

  const footerPublicLinks: readonly PublicNavItem[] = [
    { label: layoutCopy.nav.home, to: ROUTES.public.home },
    { label: layoutCopy.footer.aboutUs, to: ROUTES.public.about },
    { label: layoutCopy.nav.howItWorks, to: ROUTES.public.howItWorks },
    { label: layoutCopy.footer.insurancePlans, to: ROUTES.public.insurancePlans },
    { label: layoutCopy.comparePlansCta, to: ROUTES.public.comparePlans },
    { label: layoutCopy.hospitalFinderLabel, to: ROUTES.public.hospitalFinder },
    { label: language === 'hi' ? 'आईडी सत्यापन' : 'Verify ID', to: '/verify-id' },
    { label: layoutCopy.nav.faqs, to: ROUTES.public.faqs },
    { label: layoutCopy.footer.contactUs, to: ROUTES.public.contact },
  ];

  const footerLegalLinks: readonly PublicNavItem[] = [
    { label: layoutCopy.footer.privacyPolicy, to: ROUTES.legal.privacyPolicy },
    { label: layoutCopy.footer.terms, to: ROUTES.legal.termsAndConditions },
    { label: layoutCopy.footer.disclaimer, to: ROUTES.legal.disclaimer },
    { label: layoutCopy.footer.refundPolicy, to: ROUTES.legal.refundCancellationPolicy },
    { label: layoutCopy.footer.dataProtection, to: ROUTES.legal.dataProtection },
    { label: layoutCopy.footer.securityInfo, to: ROUTES.legal.security },
  ];

  const footerPortalLinks: readonly PublicNavItem[] =
    sessionStatus === 'active'
      ? [{ label: layoutCopy.footer.citizenLogin, to: citizenPortalTarget }]
      : [
          { label: layoutCopy.footer.citizenLogin, to: citizenPortalTarget },
          { label: layoutCopy.footer.citizenRegister, to: ROUTES.auth.register },
        ];

  const languageSwitcher = (
    <div
      role="group"
      aria-label={layoutCopy.languageGroupLabel}
      className="inline-flex shrink-0 items-center rounded-md border border-border-strong bg-surface-subtle p-0.5"
    >
      <Globe className="mx-1.5 h-3.5 w-3.5 text-ink-muted" aria-hidden="true" />
      <button
        type="button"
        aria-pressed={language === 'en'}
        onClick={() => setLanguage('en')}
        className={cn(
          'inline-flex min-h-10 items-center rounded-sm px-2 text-xs font-semibold transition-colors duration-150 sm:px-2.5',
          language === 'en'
            ? 'bg-brand-700 text-ink-inverse'
            : 'text-ink-secondary hover:text-ink-primary',
        )}
      >
        EN
      </button>
      <button
        type="button"
        aria-pressed={language === 'hi'}
        onClick={() => setLanguage('hi')}
        className={cn(
          'inline-flex min-h-10 items-center rounded-sm px-2 text-xs font-semibold transition-colors duration-150 sm:px-2.5',
          language === 'hi'
            ? 'bg-brand-700 text-ink-inverse'
            : 'text-ink-secondary hover:text-ink-primary',
        )}
      >
        हिन्दी
      </button>
    </div>
  );

  return (
    <div className="flex min-h-dvh flex-col bg-surface-canvas text-ink-primary">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-md focus:bg-brand-700 focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-ink-inverse"
      >
        {layoutCopy.skipToMain}
      </a>

      <header className="sticky top-0 z-30 border-b border-border-strong bg-surface-card">
        <div className="portal-accent-strip" aria-hidden="true" />
        <div
          className="top-ticker-wrapper w-full overflow-hidden border-b-[3px] border-brand-700 bg-white py-2 font-sans text-[15px] font-normal tracking-normal text-red-700"
          role="region"
          aria-label={language === 'hi' ? 'महत्वपूर्ण घोषणा' : 'Important announcement'}
        >
          <p className="top-ticker-track inline-flex items-center gap-2.5">
            <NewStarburstBadge />
            <span>
              {language === 'hi'
                ? 'पहले 25,000 उपयोगकर्ताओं के पास ₹5 लाख तक का निःशुल्क बीमा कवरेज प्राप्त करने का अवसर है। मात्र ₹50 के पंजीकरण शुल्क के साथ शीघ्र पंजीकरण करें; पंजीकरण के बाद, पहले 25,000 उपयोगकर्ताओं को यह ₹5 लाख का बीमा कवरेज जीवन भर के लिए प्राप्त होगा।'
                : 'The first 25,000 users have the opportunity to secure free insurance coverage worth ₹5 lakh. Register as soon as possible for a registration fee of just ₹50; once registered, these first 25,000 users will receive this ₹5 lakh insurance coverage for life.'}
            </span>
            <NewStarburstBadge />
          </p>
        </div>
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-2.5 sm:px-6 lg:px-8">
          <Link
            to={ROUTES.public.home}
            onClick={() => setMobileMenuOpen(false)}
            className="inline-flex min-h-11 min-w-0 items-center gap-2.5 rounded-md pr-1"
          >
            <BrandMark className="h-9 w-9 sm:h-10 sm:w-10" />
            <span className="flex min-w-0 flex-col leading-tight">
              <span className="truncate text-sm font-bold tracking-tight text-brand-800 sm:text-lg">
                Swasth Bharat Yojna
              </span>
              <span className="hidden text-xs font-medium text-ink-muted sm:inline">
                {layoutCopy.brandSubtitle}
              </span>
            </span>
          </Link>

          <div className="hidden items-center gap-2.5 lg:flex">
            {languageSwitcher}
            <Link
              to={ROUTES.public.comparePlans}
              className="inline-flex min-h-11 items-center rounded-md border border-border-control bg-surface-card px-3.5 text-sm font-medium text-ink-primary transition-colors duration-150 hover:bg-surface-subtle whitespace-nowrap"
            >
              {layoutCopy.comparePlansCta}
            </Link>
            {staffPortalTarget && (
              <Link
                to={staffPortalTarget.to}
                className="inline-flex min-h-11 items-center rounded-md border border-brand-600 bg-brand-50 px-3.5 text-sm font-semibold text-brand-800 transition-colors duration-150 hover:bg-brand-100 whitespace-nowrap"
              >
                {staffPortalTarget.label}
              </Link>
            )}
            <Link
              to={citizenPortalTarget}
              className="inline-flex min-h-11 items-center rounded-md bg-brand-700 px-4 text-sm font-semibold text-ink-inverse transition-colors duration-150 hover:bg-brand-800 whitespace-nowrap"
            >
              {layoutCopy.citizenPortalCta}
            </Link>
          </div>

          <div className="flex items-center gap-2 lg:hidden">
            {languageSwitcher}
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-expanded={mobileMenuOpen}
              aria-controls="public-mobile-nav"
              aria-label={mobileMenuOpen ? layoutCopy.closeMenuAria : layoutCopy.openMenuAria}
              className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-md border border-border-control bg-surface-card text-ink-primary transition-colors duration-150 hover:bg-surface-subtle"
            >
              {mobileMenuOpen ? (
                <X className="h-5 w-5" aria-hidden="true" />
              ) : (
                <Menu className="h-5 w-5" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        <nav
          aria-label={layoutCopy.primaryNavAria}
          className="hidden border-t border-brand-800 bg-brand-700 text-ink-inverse lg:block"
        >
          <div className="mx-auto flex max-w-7xl items-center gap-1 px-4 sm:px-6 lg:px-8">
            {primaryNavItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  cn(
                    'inline-flex min-h-11 items-center border-b-2 px-3.5 text-sm font-medium transition-colors duration-150 whitespace-nowrap',
                    isActive
                      ? 'border-accent-saffron bg-brand-800 text-ink-inverse'
                      : 'border-transparent text-brand-100 hover:bg-brand-600 hover:text-ink-inverse',
                  )
                }
              >
                {item.label}
              </NavLink>
            ))}
          </div>
        </nav>

        {mobileMenuOpen && (
          <nav
            id="public-mobile-nav"
            aria-label={layoutCopy.mobileNavAria}
            className="border-t border-border-subtle bg-surface-card px-4 py-3 sm:px-6 lg:hidden"
          >
            <div className="flex flex-col gap-1">
              {primaryNavItems.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  onClick={() => setMobileMenuOpen(false)}
                  className={({ isActive }) =>
                    cn(
                      'inline-flex min-h-11 items-center rounded-lg px-3 text-sm font-medium transition-colors duration-150',
                      isActive
                        ? 'bg-brand-50 text-brand-800'
                        : 'text-ink-secondary hover:bg-surface-subtle hover:text-ink-primary',
                    )
                  }
                >
                  {item.label}
                </NavLink>
              ))}
              <Link
                to={ROUTES.public.comparePlans}
                onClick={() => setMobileMenuOpen(false)}
                className="inline-flex min-h-11 items-center rounded-lg px-3 text-sm font-medium text-ink-secondary transition-colors duration-150 hover:bg-surface-subtle hover:text-ink-primary"
              >
                {layoutCopy.comparePlansCta}
              </Link>
              <Link
                to={ROUTES.public.hospitalFinder}
                onClick={() => setMobileMenuOpen(false)}
                className="inline-flex min-h-11 items-center rounded-lg px-3 text-sm font-medium text-ink-secondary transition-colors duration-150 hover:bg-surface-subtle hover:text-ink-primary"
              >
                {layoutCopy.hospitalFinderLabel}
              </Link>
            </div>

            <div className="mt-3 space-y-2 border-t border-border-subtle pt-3">
              {staffPortalTarget && (
                <Link
                  to={staffPortalTarget.to}
                  onClick={() => setMobileMenuOpen(false)}
                  className="inline-flex min-h-11 w-full items-center justify-center rounded-lg border border-brand-600 bg-brand-50 px-4 text-sm font-semibold text-brand-800 transition-colors duration-150 hover:bg-brand-100"
                >
                  {staffPortalTarget.label}
                </Link>
              )}
              <Link
                to={citizenPortalTarget}
                onClick={() => setMobileMenuOpen(false)}
                className="inline-flex min-h-11 w-full items-center justify-center rounded-lg bg-brand-700 px-4 text-sm font-medium text-ink-inverse transition-colors duration-150 hover:bg-brand-800"
              >
                {layoutCopy.citizenPortalCta}
              </Link>
            </div>
          </nav>
        )}
      </header>

      <main
        id="main-content"
        tabIndex={-1}
        className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 outline-none sm:px-6 sm:py-8 lg:px-8"
      >
        <Outlet />
      </main>

      <footer className="border-t-4 border-brand-700 bg-brand-900 text-ink-inverse">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
            <div className="space-y-3">
              <div className="flex items-center gap-2.5">
                <BrandMark className="h-8 w-8 border-brand-500" />
                <span className="text-base font-bold tracking-tight text-ink-inverse">
                  Swasth Bharat Yojna
                </span>
              </div>
              <p className="text-xs leading-relaxed text-brand-100">
                {layoutCopy.footer.descriptionTail}
              </p>
              <p className="text-xs text-brand-100">
                <a
                  href="mailto:support.sbyhealthservices@gmail.com"
                  className="font-medium text-ink-inverse underline-offset-4 hover:underline"
                >
                  support.sbyhealthservices@gmail.com
                </a>
              </p>
            </div>

            <div>
              <h2 className="border-b border-brand-700 pb-2 text-xs font-semibold tracking-wide text-ink-inverse uppercase">
                {layoutCopy.footer.publicHeading}
              </h2>
              <ul className="mt-3 space-y-0.5">
                {footerPublicLinks.map((item) => (
                  <li key={item.to}>
                    <Link
                      to={item.to}
                      className="inline-flex min-h-11 items-center text-sm text-brand-100 transition-colors duration-150 hover:text-ink-inverse hover:underline"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h2 className="border-b border-brand-700 pb-2 text-xs font-semibold tracking-wide text-ink-inverse uppercase">
                {layoutCopy.footer.legalHeading}
              </h2>
              <ul className="mt-3 space-y-0.5">
                {footerLegalLinks.map((item) => (
                  <li key={item.to}>
                    <Link
                      to={item.to}
                      className="inline-flex min-h-11 items-center text-sm text-brand-100 transition-colors duration-150 hover:text-ink-inverse hover:underline"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h2 className="border-b border-brand-700 pb-2 text-xs font-semibold tracking-wide text-ink-inverse uppercase">
                {layoutCopy.footer.portalsHeading}
              </h2>
              <ul className="mt-3 space-y-0.5">
                {footerPortalLinks.map((item) => (
                  <li key={item.to}>
                    <Link
                      to={item.to}
                      className="inline-flex min-h-11 items-center text-sm text-brand-100 transition-colors duration-150 hover:text-ink-inverse hover:underline"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        <div className="border-t border-brand-800 bg-brand-950">
          <div className="mx-auto flex max-w-7xl flex-col gap-1 px-4 py-4 text-xs leading-relaxed text-brand-200 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
            <p className="font-medium text-ink-inverse">
              © {new Date().getFullYear()} Swasth Bharat Yojna. All rights reserved.
            </p>
            <p>{disclosures.noOutcomeGuarantee}</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
