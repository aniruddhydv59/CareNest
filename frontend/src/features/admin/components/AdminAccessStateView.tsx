import { Link, useNavigate } from 'react-router';
import { ArrowRight, Clock, Globe, LogOut, ShieldAlert } from 'lucide-react';
import { Alert, Badge, Button, Card, Container } from '@/components';
import {
  getRoleDashboardPath,
  getRoleLoginPath,
  useAdminSession,
  useLanguage,
  type AdminPortalRole,
} from '@/context';
import { useDocumentTitle } from '@/hooks';
import { cn } from '@/utils';
import { ADMIN_PORTAL_COPY } from '@/data/adminPortalCopy';

export type AdminAccessStateViewProps =
  | {
      readonly mode: 'access_denied';
      readonly activeRole: AdminPortalRole;
      readonly requiredRole: AdminPortalRole;
    }
  | {
      readonly mode: 'session_expired';
      readonly requiredRole: AdminPortalRole;
    };

/**
 * Shared accessible Access Denied (403 role mismatch) and Session Expired state view
 * for Admin and Super Admin protected route boundaries (Phase 5.1).
 */
export function AdminAccessStateView(props: AdminAccessStateViewProps) {
  const { language, setLanguage } = useLanguage();
  const { logoutAdminSession } = useAdminSession();
  const navigate = useNavigate();
  const copy = ADMIN_PORTAL_COPY[language];
  const st = copy.accessStates;

  const isDenied = props.mode === 'access_denied';
  useDocumentTitle(isDenied ? st.accessDeniedPageTitle : st.sessionExpiredPageTitle);

  function handleSignOutToSwitch(): void {
    logoutAdminSession();
    void navigate(getRoleLoginPath(props.requiredRole), {
      replace: true,
      state: { sessionReason: 'logged_out' },
    });
  }

  return (
    <div className="flex min-h-dvh flex-col bg-surface-canvas text-ink-primary">
      <header className="border-b border-border-subtle bg-surface-card">
        <div className="mx-auto flex max-w-4xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-2.5">
            <span
              aria-hidden="true"
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand-700 text-sm font-bold text-ink-inverse"
            >
              CN
            </span>
            <span className="text-sm font-bold text-ink-primary sm:text-base">Swasth Bharat Yojna</span>
          </div>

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

      <main className="flex flex-1 items-center py-10">
        <Container size="narrow">
          <Card padding="lg" className="space-y-5">
            <div className="space-y-2.5">
              <Badge
                variant={isDenied ? 'danger' : 'warning'}
                icon={
                  isDenied ? (
                    <ShieldAlert className="h-3.5 w-3.5" />
                  ) : (
                    <Clock className="h-3.5 w-3.5" />
                  )
                }
              >
                {isDenied ? st.accessDeniedBadge : st.sessionExpiredBadge}
              </Badge>
              <h1 className="text-2xl font-bold tracking-tight text-ink-primary">
                {isDenied ? st.accessDeniedHeading : st.sessionExpiredHeading}
              </h1>
              <p className="text-sm leading-relaxed text-ink-secondary">
                {isDenied
                  ? props.activeRole === 'admin'
                    ? st.accessDeniedAdminToSuperBody
                    : st.accessDeniedSuperToAdminBody
                  : st.sessionExpiredBody}
              </p>
            </div>

            <Alert variant="info">{copy.common.notProductionSecurityNote}</Alert>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              {isDenied ? (
                <>
                  <Link
                    to={getRoleDashboardPath(props.activeRole)}
                    className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-brand-700 px-4 text-sm font-medium text-ink-inverse transition-colors duration-150 hover:bg-brand-800"
                  >
                    <span>{st.returnToActivePortal}</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleSignOutToSwitch}
                    leftIcon={<LogOut className="h-4 w-4" />}
                  >
                    {st.signOutToSwitchRole}
                  </Button>
                </>
              ) : (
                <Link
                  to={getRoleLoginPath(props.requiredRole)}
                  state={{ sessionReason: 'expired' }}
                  className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-brand-700 px-4 text-sm font-medium text-ink-inverse transition-colors duration-150 hover:bg-brand-800"
                >
                  <span>
                    {props.requiredRole === 'super_admin'
                      ? st.returnToSuperAdminLogin
                      : st.returnToAdminLogin}
                  </span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              )}
            </div>
          </Card>
        </Container>
      </main>
    </div>
  );
}
