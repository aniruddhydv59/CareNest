import { cn } from '@/utils';

export type DividerOrientation = 'horizontal' | 'vertical';

export interface DividerProps {
  readonly orientation?: DividerOrientation;
  readonly label?: string;
  readonly className?: string;
}

/**
 * Hairline visual and semantic separator for dividing sections or action groups.
 */
export function Divider({
  orientation = 'horizontal',
  label,
  className,
}: DividerProps) {
  if (orientation === 'vertical') {
    return (
      <div
        role="separator"
        aria-orientation="vertical"
        className={cn('w-px shrink-0 self-stretch bg-border-subtle', className)}
      />
    );
  }

  if (label) {
    return (
      <div
        role="separator"
        aria-orientation="horizontal"
        className={cn('flex items-center gap-3', className)}
      >
        <span className="h-px flex-1 bg-border-subtle" aria-hidden="true" />
        <span className="text-xs font-medium tracking-wide text-ink-muted uppercase">
          {label}
        </span>
        <span className="h-px flex-1 bg-border-subtle" aria-hidden="true" />
      </div>
    );
  }

  return <hr className={cn('border-0 border-t border-border-subtle', className)} />;
}
