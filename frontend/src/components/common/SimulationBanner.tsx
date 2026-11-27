import { Info } from 'lucide-react';
import { useLanguage } from '@/context';
import { PUBLIC_SITE_COPY } from '@/data';
import { cn } from '@/utils';

export interface SimulationBannerProps {
  readonly className?: string;
}

/**
 * Displays an explicit bilingual frontend-only simulation and independent-platform notice.
 */
export function SimulationBanner({ className }: SimulationBannerProps) {
  const { language } = useLanguage();
  const copy = PUBLIC_SITE_COPY[language].simulationBanner;

  return (
    <aside
      aria-label={copy.ariaLabel}
      className={cn(
        'rounded-lg border border-status-info-border bg-status-info-bg px-4 py-3 text-status-info-text',
        className,
      )}
    >
      <div className="flex items-start gap-3">
        <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
        <div className="space-y-1 text-xs sm:text-sm">
          <p className="font-semibold">{copy.modeLabel}</p>
          <p className="leading-relaxed">{copy.disclaimerText}</p>
        </div>
      </div>
    </aside>
  );
}
