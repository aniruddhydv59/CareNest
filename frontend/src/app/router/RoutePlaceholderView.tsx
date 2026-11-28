import { NotFoundPage } from './NotFoundPage';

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
  layoutScope,
  isNotFound = false,
}: RoutePlaceholderViewProps) {
  return (
    <NotFoundPage
      layoutScope={layoutScope}
      pageTitleOverride={isNotFound ? undefined : portalLabel}
    />
  );
}
