import { useId, type ReactNode } from 'react';
import { cn } from '@/utils';

export type SectionSpacing = 'none' | 'sm' | 'md' | 'lg';
export type SectionSurface = 'transparent' | 'canvas' | 'card' | 'subtle';
export type SectionHeadingLevel = 'h1' | 'h2' | 'h3';

export interface SectionProps {
  readonly title?: string;
  readonly eyebrow?: string;
  readonly description?: string;
  readonly actions?: ReactNode;
  readonly headingLevel?: SectionHeadingLevel;
  readonly spacing?: SectionSpacing;
  readonly surface?: SectionSurface;
  readonly id?: string;
  readonly className?: string;
  readonly children: ReactNode;
}

const FLOW_SPACING_CLASSES: Record<SectionSpacing, string> = {
  none: 'py-0',
  sm: 'py-4',
  md: 'py-6 sm:py-8',
  lg: 'py-8 sm:py-12',
};

const PANEL_SPACING_CLASSES: Record<SectionSpacing, string> = {
  none: 'p-4 sm:p-5',
  sm: 'p-4 sm:p-5',
  md: 'p-4 sm:p-6',
  lg: 'p-5 sm:p-8',
};

const SURFACE_CLASSES: Record<SectionSurface, string> = {
  transparent: '',
  canvas: 'bg-surface-canvas',
  card: 'rounded-lg border border-border-subtle bg-surface-card shadow-card',
  subtle: 'rounded-lg border border-border-subtle bg-surface-subtle',
};

/**
 * Semantic page or panel section with automatic heading landmark association and surface framing.
 */
export function Section({
  title,
  eyebrow,
  description,
  actions,
  headingLevel = 'h2',
  spacing = 'md',
  surface = 'transparent',
  id,
  className,
  children,
}: SectionProps) {
  const generatedHeadingId = useId();
  const headingId = id ? `${id}-heading` : generatedHeadingId;
  const Heading = headingLevel;
  const isPanelSurface = surface === 'card' || surface === 'subtle';

  return (
    <section
      id={id}
      aria-labelledby={title ? headingId : undefined}
      className={cn(
        SURFACE_CLASSES[surface],
        headingLevel === 'h1' &&
          surface === 'card' &&
          'border-border-strong border-t-4 border-t-brand-700 bg-gradient-to-r from-surface-card via-surface-card to-brand-50/35',
        isPanelSurface ? PANEL_SPACING_CLASSES[spacing] : FLOW_SPACING_CLASSES[spacing],
        className,
      )}
    >
      {(title || eyebrow || description || actions) && (
        <div className="mb-4 flex flex-col gap-3 sm:mb-5 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0 flex-1 space-y-1">
            {eyebrow && (
              <p className="text-xs font-semibold tracking-wide text-brand-700 uppercase">
                {eyebrow}
              </p>
            )}
            {title && (
              <Heading
                id={headingId}
                className={cn(
                  'tracking-tight text-ink-primary',
                  headingLevel === 'h1'
                    ? 'text-xl font-bold sm:text-2xl'
                    : headingLevel === 'h2'
                      ? 'text-lg font-semibold sm:text-xl'
                      : 'text-base font-semibold sm:text-lg',
                )}
              >
                {title}
              </Heading>
            )}
            {description && (
              <p className="max-w-3xl text-sm leading-relaxed text-ink-secondary">
                {description}
              </p>
            )}
          </div>
          {actions && <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>}
        </div>
      )}
      {children}
    </section>
  );
}
