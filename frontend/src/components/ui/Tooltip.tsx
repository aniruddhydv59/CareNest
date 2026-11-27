import { cloneElement, isValidElement, useId, useState, type ReactNode } from 'react';
import { useEscapeKey } from '@/hooks';
import { cn } from '@/utils';

export type TooltipPlacement = 'top' | 'bottom' | 'left' | 'right';

export interface TooltipProps {
  readonly content: string;
  readonly placement?: TooltipPlacement;
  readonly className?: string;
  readonly children: ReactNode;
}

interface TooltipTriggerProps {
  readonly 'aria-describedby'?: string;
}

const PLACEMENT_CLASSES: Record<TooltipPlacement, string> = {
  top: 'bottom-full left-1/2 mb-2 -translate-x-1/2',
  bottom: 'top-full left-1/2 mt-2 -translate-x-1/2',
  left: 'top-1/2 right-full mr-2 -translate-y-1/2',
  right: 'top-1/2 left-full ml-2 -translate-y-1/2',
};

/**
 * Accessible tooltip opening on hover or keyboard focus and attaching aria-describedby directly to its trigger.
 */
export function Tooltip({
  content,
  placement = 'top',
  className,
  children,
}: TooltipProps) {
  const [isOpen, setIsOpen] = useState(false);
  const tooltipId = useId();

  useEscapeKey(isOpen, () => setIsOpen(false));

  const validTrigger = isValidElement<TooltipTriggerProps>(children);
  const existingDescribedBy = validTrigger ? children.props['aria-describedby'] : undefined;
  const mergedDescribedBy = isOpen
    ? [existingDescribedBy, tooltipId].filter(Boolean).join(' ')
    : existingDescribedBy;

  const triggerNode = validTrigger ? (
    cloneElement(children, { 'aria-describedby': mergedDescribedBy })
  ) : (
    <span aria-describedby={mergedDescribedBy} className="inline-flex">
      {children}
    </span>
  );

  return (
    <span
      className={cn('relative inline-flex items-center', className)}
      onMouseEnter={() => setIsOpen(true)}
      onMouseLeave={() => setIsOpen(false)}
      onFocus={() => setIsOpen(true)}
      onBlur={() => setIsOpen(false)}
    >
      {triggerNode}

      {isOpen && (
        <span
          id={tooltipId}
          role="tooltip"
          className={cn(
            'pointer-events-none absolute z-40 w-max max-w-56 rounded-md bg-ink-primary px-2.5 py-1.5 text-xs leading-snug font-medium text-ink-inverse shadow-dropdown',
            PLACEMENT_CLASSES[placement],
          )}
        >
          {content}
        </span>
      )}
    </span>
  );
}
