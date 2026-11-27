import { useLocation } from 'react-router';
import { Layers } from 'lucide-react';
import { Alert, Badge, Card, Section } from '@/components';
import { useLanguage } from '@/context';
import { useDocumentTitle } from '@/hooks';
import { ADMIN_PORTAL_COPY } from '@/data/adminPortalCopy';

export interface AdminReservedPageViewProps {
  readonly titleEn: string;
  readonly titleHi: string;
  readonly descriptionEn: string;
  readonly descriptionHi: string;
  readonly plannedPhase: string;
  readonly portalScopeEn: string;
  readonly portalScopeHi: string;
}

/**
 * Clean, clearly labelled Phase 5.1 reserved page shell for future Phase 5.2–5.7 routes.
 * Contains zero premature operational data, tables, or simulated workflows.
 */
export function AdminReservedPageView({
  titleEn,
  titleHi,
  descriptionEn,
  descriptionHi,
  plannedPhase,
  portalScopeEn,
  portalScopeHi,
}: AdminReservedPageViewProps) {
  const { language } = useLanguage();
  const { pathname } = useLocation();
  const copy = ADMIN_PORTAL_COPY[language];

  const title = language === 'hi' ? titleHi : titleEn;
  const description = language === 'hi' ? descriptionHi : descriptionEn;
  const portalScope = language === 'hi' ? portalScopeHi : portalScopeEn;

  useDocumentTitle(title);

  return (
    <div className="space-y-6">
      <Section
        eyebrow={portalScope}
        title={title}
        headingLevel="h1"
        description={description}
        surface="card"
        spacing="lg"
      >
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="brand" icon={<Layers className="h-3.5 w-3.5" />}>
            {copy.reserved.badgePrefix} {plannedPhase}
          </Badge>
          <Badge variant="info">{copy.common.demoBadge}</Badge>
        </div>
      </Section>

      <Alert variant="info" title={copy.reserved.noticeTitle}>
        {copy.reserved.noticeBody}
      </Alert>

      <Card padding="md">
        <p className="text-xs text-ink-muted">{copy.reserved.currentPathLabel}</p>
        <p className="mt-1 font-mono text-sm font-medium text-ink-primary">{pathname}</p>
      </Card>
    </div>
  );
}
