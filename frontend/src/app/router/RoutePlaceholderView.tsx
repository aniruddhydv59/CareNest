import { ArrowLeft, Shield } from 'lucide-react';
import { Link, useLocation } from 'react-router';
import { ROUTES } from '@/app/config/routes';
import { SimulationBanner } from '@/components';
import { useLanguage } from '@/context';
import { PUBLIC_SITE_COPY } from '@/data';
import { useDocumentTitle } from '@/hooks';

export interface RoutePlaceholderViewProps {
  readonly portalLabel: string;
  readonly layoutScope: string;
  readonly plannedPhase: string;
  readonly isNotFound?: boolean;
}

/**
 * Bilingual 404 / unmatched route fallback preserving layout isolation.
 */
export function RoutePlaceholderView({
  portalLabel,
  isNotFound = false,
}: RoutePlaceholderViewProps) {
  const { pathname } = useLocation();
  const { language } = useLanguage();
  const copy = PUBLIC_SITE_COPY[language].notFound;

  useDocumentTitle(isNotFound ? copy.pageTitle : portalLabel);

  return (
    <div className="space-y-5">
      <section className="rounded-xl border border-border-subtle bg-surface-card p-6 shadow-card">
        <div className="flex items-start gap-3">
          <Shield className="mt-0.5 h-5 w-5 shrink-0 text-brand-700" aria-hidden="true" />
          <div className="space-y-2">
            <p className="font-mono text-xs text-ink-muted">{copy.badge}</p>
            <h1 className="text-lg font-bold text-ink-primary sm:text-xl">{copy.heading}</h1>
            <p className="text-sm text-ink-secondary">
              {copy.requestedPathLabel}{' '}
              <code className="rounded bg-surface-subtle px-1.5 py-0.5 font-mono text-xs text-ink-primary">
                {pathname}
              </code>
            </p>
            <p className="text-sm text-ink-secondary">{copy.description}</p>
            <div className="pt-2">
              <Link
                to={ROUTES.public.home}
                className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-brand-700 px-4 py-2 text-sm font-medium text-ink-inverse hover:bg-brand-800"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                {copy.returnHome}
              </Link>
            </div>
          </div>
        </div>
      </section>

      <SimulationBanner />
    </div>
  );
}
