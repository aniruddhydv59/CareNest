import { Link } from 'react-router';
import { ArrowRight, Clock, Home } from 'lucide-react';
import { ROUTES } from '@/app/config/routes';
import { Alert, Badge, Card, Divider } from '@/components';
import { useLanguage } from '@/context';
import { CITIZEN_SETTINGS_COPY } from '@/features/citizen/data/citizenSettingsCopy';
import { useDocumentTitle } from '@/hooks';

/**
 * Simulated Citizen Session Expired Screen ("/auth/session-expired").
 * Clearly labelled frontend-only simulation with safe navigation back to Citizen Login.
 */
export function SessionExpiredPage() {
  const { language } = useLanguage();
  const copy = CITIZEN_SETTINGS_COPY[language].sessionExpired;

  useDocumentTitle(copy.pageTitle);

  return (
    <Card padding="lg" className="space-y-6 border-border-strong border-t-4 border-t-brand-700">
      <div className="space-y-2.5">
        <Badge variant="warning" icon={<Clock className="h-3.5 w-3.5" />}>
          {copy.eyebrow}
        </Badge>
        <h1 className="text-2xl font-bold tracking-tight text-ink-primary sm:text-3xl">
          {copy.heading}
        </h1>
        <p className="text-sm leading-relaxed text-ink-secondary">{copy.description}</p>
      </div>

      <Alert variant="info" role="status">
        {copy.simulationNotice}
      </Alert>

      <Divider />

      <div className="flex flex-wrap items-center gap-3">
        <Link
          to={ROUTES.auth.login}
          state={{ sessionReason: 'expired' }}
          className="inline-flex min-h-11 items-center gap-1.5 rounded-lg bg-brand-700 px-5 text-sm font-medium text-ink-inverse transition-colors duration-150 hover:bg-brand-800"
        >
          <span>{copy.returnToLoginButton}</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
        <Link
          to={ROUTES.public.home}
          className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-border-strong bg-surface-card px-4 text-sm font-medium text-ink-primary hover:bg-surface-subtle"
        >
          <Home className="h-4 w-4" aria-hidden="true" />
          <span>{copy.backToHomeLink}</span>
        </Link>
      </div>
    </Card>
  );
}
