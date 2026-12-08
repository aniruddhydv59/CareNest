import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, Navigate, Outlet, useLocation, useNavigate } from 'react-router';
import {
  Building2,
  ClipboardList,
  Clock,
  FileSearch,
  Globe,
  Home,
  LayoutDashboard,
  Lock,
  LogOut,
  Menu,
  ScrollText,
  Settings,
  ShieldAlert,
  ShieldCheck,
  Users,
  X,
} from 'lucide-react';
import { ROUTES } from '@/app/config/routes';
import { Badge, Button, Modal } from '@/components';
import { evaluateAdminRouteAccess, useAdminSession, useLanguage } from '@/context';
import { ADMIN_PORTAL_COPY } from '@/data/adminPortalCopy';
import { AdminAccessStateView } from '@/features/admin/components/AdminAccessStateView';
import { authApi } from '@/services/api';
import { SuperAdminDemoStoreProvider } from '@/features/super-admin/context/SuperAdminDemoStoreProvider';
import { useEscapeKey, useFocusTrap } from '@/hooks';
import { cn } from '@/utils';

interface SuperAdminNavItem {
  readonly id: string;
  readonly to: string;
  readonly label: string;
  readonly end?: boolean;
  readonly icon: typeof LayoutDashboard;
}

/**
 * Completely isolated Super Admin Portal Layout (Platform Governance scope).
 * Enforces role-based route protection via AdminSessionContext without sharing Citizen or Admin menus.
 */
export function SuperAdminLayout() {
  const { language, setLanguage } = useLanguage();
  const { sessionStatus, logoutAdminSession, expireAdminSession } = useAdminSession();
  const copy = ADMIN_PORTAL_COPY[language];
  const location = useLocation();
  const navigate = useNavigate();

  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [logoutModalOpen, setLogoutModalOpen] = useState(false);

  const mainRef = useRef<HTMLElement>(null);
  const drawerRef = useRef<HTMLDivElement>(null);
  const isInitialMountRef = useRef(true);

  useEscapeKey(mobileDrawerOpen, () => setMobileDrawerOpen(false));
  useFocusTrap(drawerRef, mobileDrawerOpen);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
    if (isInitialMountRef.current) {
      isInitialMountRef.current = false;
      return;
    }
    mainRef.current?.focus();
  }, [location.pathname]);

  const access = evaluateAdminRouteAccess(sessionStatus, 'super_admin');

  if (access.decision === 'redirect_login') {
    return (
      <Navigate
        to={access.loginPath}
        replace
        state={{ from: location.pathname, sessionReason: 'logged_out' }}
      />
    );
  }

  if (access.decision === 'session_expired') {
    return <AdminAccessStateView mode="session_expired" requiredRole="super_admin" />;
  }

  if (access.decision === 'access_denied') {
    return (
      <AdminAccessStateView
        mode="access_denied"
        activeRole={access.activeRole}
        requiredRole={access.requiredRole}
      />
    );
  }

  const navItems: readonly SuperAdminNavItem[] = [
    {
      id: 'dashboard',
      to: '/super-admin/dashboard',
      end: true,
      label: copy.superAdminPortal.nav.dashboard,
      icon: LayoutDashboard,
    },
    {
      id: 'admins',
      to: '/super-admin/admins',
      label: copy.superAdminPortal.nav.admins,
      icon: Users,
    },
    {
      id: 'assignments',
      to: '/super-admin/assignments',
      label: copy.superAdminPortal.nav.assignments,
      icon: ClipboardList,
    },
    {
      id: 'applications',
      to: '/super-admin/applications',
      label: copy.superAdminPortal.nav.applications,
      icon: FileSearch,
    },
    {
      id: 'schemes',
      to: '/schemes',
      label: copy.superAdminPortal.nav.schemes,
      icon: ShieldAlert,
    },
    {
      id: 'hospitals',
      to: '/hospitals',
      label: copy.superAdminPortal.nav.hospitals,
      icon: Building2,
    },
    {
      id: 'audit-logs',
      to: '/super-admin/audit-logs',
      label: copy.superAdminPortal.nav.auditLogs,
      icon: ScrollText,
    },
    {
      id: 'settings',
      to: '/super-admin/settings',
      label: copy.superAdminPortal.nav.settings,
      icon: Settings,
    },
    {
      id: 'profile',
      to: '/super-admin/profile',
      label: copy.superAdminPortal.nav.profile,
      icon: ShieldCheck,
    },
  ];

  function handleConfirmLogout(): void {
    setLogoutModalOpen(false);
    setMobileDrawerOpen(false);
    void authApi.logout();
    logoutAdminSession();
    void navigate('/super-admin/login', {
      replace: true,
      state: { sessionReason: 'logged_out' },
    });
  }

  function handleSimulateExpiry(): void {
    setMobileDrawerOpen(false);
    setLogoutModalOpen(false);
    expireAdminSession();
  }

  function renderNavLinks(onItemClick?: () => void) {
    return (
      <ul className="space-y-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <li key={item.id}>
              <NavLink
                to={item.to}
                end={item.end}
                onClick={onItemClick}
                className={({ isActive }) =>
                  cn(
                    'flex min-h-10 items-center gap-2.5 rounded-md border-l-4 px-3 py-2 text-sm font-medium transition-colors duration-150',
                    isActive
                      ? 'border-accent-saffron bg-brand-800 text-ink-inverse'
                      : 'border-transparent text-brand-100 hover:bg-brand-800/70 hover:text-ink-inverse',
                  )
                }
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="truncate">{item.label}</span>
              </NavLink>
            </li>
          );
        })}
      </ul>
    );
  }

  return (
    <div className="flex min-h-dvh bg-surface-canvas text-ink-primary">
      <a
        href="#super-admin-main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-md focus:bg-brand-700 focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-ink-inverse"
      >
        {copy.common.skipToWorkspace}
      </a>

      {/* Desktop Sidebar (lg+) */}
      <aside
        aria-label={copy.superAdminPortal.sidebarNavLabel}
        className="hidden w-64 shrink-0 flex-col border-r border-brand-800 bg-brand-950 text-ink-inverse lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:flex"
      >
        <div className="border-b border-brand-800 px-4 py-3">
          <Link
            to="/super-admin/dashboard"
            className="inline-flex min-h-10 min-w-0 items-center gap-2.5 rounded-md"
          >
            <span
              aria-hidden="true"
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-status-danger-border/40 bg-status-danger-accent text-sm font-bold text-ink-inverse"
            >
              SA
            </span>
            <span className="flex min-w-0 flex-col leading-tight">
              <span className="truncate text-sm font-bold tracking-tight text-ink-inverse">Swasth Bharat Yojna</span>
              <span className="text-xs font-normal text-brand-200">
                {copy.superAdminPortal.portalTitle}
              </span>
            </span>
          </Link>
        </div>

        <nav
          aria-label={copy.superAdminPortal.sidebarNavLabel}
          className="flex-1 overflow-y-auto px-3 py-3"
        >
          {renderNavLinks()}
        </nav>

        <div className="space-y-1 border-t border-brand-800 p-3">
          <Link
            to={ROUTES.public.home}
            className="flex min-h-10 items-center gap-2.5 rounded-md px-3 text-sm font-medium text-brand-100 hover:bg-brand-800 hover:text-ink-inverse"
          >
            <Home className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{copy.common.backToPublicSite}</span>
          </Link>
          <button
            type="button"
            onClick={handleSimulateExpiry}
            className="flex min-h-10 w-full items-center gap-2.5 rounded-md px-3 text-left text-sm font-medium text-accent-saffron-border hover:bg-brand-800 hover:text-ink-inverse"
          >
            <Clock className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="truncate">{copy.common.simulateExpiryButton}</span>
          </button>
          <button
            type="button"
            onClick={() => setLogoutModalOpen(true)}
            className="flex min-h-10 w-full items-center gap-2.5 rounded-md px-3 text-left text-sm font-medium text-status-danger-border hover:bg-brand-800 hover:text-ink-inverse"
          >
            <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{copy.common.logoutButton}</span>
          </button>
          <p className="mt-1 flex items-start gap-1.5 rounded-md border border-brand-800 bg-brand-900/70 px-2.5 py-2 text-[11px] leading-snug text-brand-200">
            <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent-saffron" aria-hidden="true" />
            <span>{copy.superAdminPortal.isolationNote}</span>
          </p>
        </div>
      </aside>

      {/* Mobile Drawer (< lg) */}
      {mobileDrawerOpen && (
        <div
          className="fixed inset-0 z-50 flex bg-surface-overlay lg:hidden"
          onClick={() => setMobileDrawerOpen(false)}
        >
          <div
            ref={drawerRef}
            id="super-admin-mobile-drawer"
            role="dialog"
            aria-modal="true"
            aria-label={copy.superAdminPortal.mobileNavLabel}
            tabIndex={-1}
            onClick={(event) => event.stopPropagation()}
            className="flex h-full w-72 max-w-[85vw] flex-col border-r border-brand-800 bg-brand-950 text-ink-inverse shadow-modal outline-none"
          >
            <div className="flex items-center justify-between border-b border-brand-800 px-4 py-3">
              <span className="text-sm font-bold text-ink-inverse">
                {copy.superAdminPortal.portalTitle}
              </span>
              <button
                type="button"
                onClick={() => setMobileDrawerOpen(false)}
                aria-label={copy.common.closeMenuLabel}
                className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-md text-brand-100 hover:bg-brand-800 hover:text-ink-inverse"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <nav
              aria-label={copy.superAdminPortal.mobileNavLabel}
              className="flex-1 overflow-y-auto px-3 py-4"
            >
              {renderNavLinks(() => setMobileDrawerOpen(false))}
            </nav>

            <div className="space-y-1 border-t border-brand-800 p-3">
              <button
                type="button"
                onClick={handleSimulateExpiry}
                className="flex min-h-11 w-full items-center gap-2.5 rounded-md px-3 text-left text-sm font-medium text-accent-saffron-border hover:bg-brand-800 hover:text-ink-inverse"
              >
                <Clock className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="truncate">{copy.common.simulateExpiryButton}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileDrawerOpen(false);
                  setLogoutModalOpen(true);
                }}
                className="flex min-h-11 w-full items-center gap-2.5 rounded-md px-3 text-left text-sm font-medium text-status-danger-border hover:bg-brand-800 hover:text-ink-inverse"
              >
                <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{copy.common.logoutButton}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col lg:pl-64">
        <header className="sticky top-0 z-30 border-b-2 border-brand-700 bg-surface-card">
          <div className="portal-accent-strip" aria-hidden="true" />
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-4 py-2.5 sm:px-6 lg:px-8">
            <div className="flex min-w-0 items-center gap-2.5">
              <button
                type="button"
                onClick={() => setMobileDrawerOpen(true)}
                aria-expanded={mobileDrawerOpen}
                aria-controls="super-admin-mobile-drawer"
                aria-label={copy.common.openMenuLabel}
                className="inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-lg border border-border-strong bg-surface-card text-ink-primary hover:bg-surface-subtle lg:hidden"
              >
                <Menu className="h-5 w-5" aria-hidden="true" />
              </button>
              <div className="flex min-w-0 flex-wrap items-center gap-2">
                <span className="truncate text-sm font-semibold text-ink-primary sm:text-base">
                  {copy.superAdminPortal.portalTitle}
                </span>
                <Badge variant="danger" size="sm" className="hidden sm:inline-flex">
                  {copy.superAdminPortal.scopeBadge}
                </Badge>
              </div>
            </div>

            <div
              role="group"
              aria-label={copy.common.languageGroupLabel}
              className="inline-flex shrink-0 items-center rounded-lg border border-border-strong bg-surface-subtle p-0.5"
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
                  'inline-flex min-h-10 items-center rounded-md px-2 text-xs font-semibold transition-colors duration-150 sm:px-2.5',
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
                  'inline-flex min-h-10 items-center rounded-md px-2 text-xs font-semibold transition-colors duration-150 sm:px-2.5',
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

        <main
          ref={mainRef}
          id="super-admin-main-content"
          tabIndex={-1}
          className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 outline-none sm:px-6 sm:py-8 lg:px-8"
        >
          <SuperAdminDemoStoreProvider>
            <Outlet />
          </SuperAdminDemoStoreProvider>
        </main>

        <footer className="border-t border-border-subtle bg-surface-card">
          <div className="mx-auto max-w-6xl px-4 py-4 text-xs leading-relaxed text-ink-muted sm:px-6 lg:px-8">
            {copy.common.footerNotice}
          </div>
        </footer>
      </div>

      <Modal
        isOpen={logoutModalOpen}
        onClose={() => setLogoutModalOpen(false)}
        title={copy.common.logoutModalTitle}
        description={copy.common.logoutModalDescription}
        size="sm"
        footer={
          <>
            <Button variant="outline" onClick={() => setLogoutModalOpen(false)}>
              {copy.common.logoutModalCancel}
            </Button>
            <Button variant="danger" onClick={handleConfirmLogout}>
              {copy.common.logoutModalConfirm}
            </Button>
          </>
        }
      >
        <p className="text-sm leading-relaxed text-ink-secondary">{copy.common.logoutModalBody}</p>
      </Modal>
    </div>
  );
}
