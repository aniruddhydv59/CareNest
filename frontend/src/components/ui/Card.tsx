import type { ReactNode } from 'react';
import { cn } from '@/utils';

export type CardVariant = 'default' | 'subtle' | 'outlined';
export type CardPadding = 'none' | 'sm' | 'md' | 'lg';
export type CardElement = 'div' | 'article' | 'section';

export interface CardProps {
  readonly variant?: CardVariant;
  readonly padding?: CardPadding;
  readonly as?: CardElement;
  readonly className?: string;
  readonly children: ReactNode;
}

const VARIANT_CLASSES: Record<CardVariant, string> = {
  default: 'border-border-subtle bg-surface-card shadow-card',
  subtle: 'border-border-subtle bg-surface-subtle',
  outlined: 'border-border-strong bg-surface-card',
};

const PADDING_CLASSES: Record<CardPadding, string> = {
  none: 'p-0',
  sm: 'p-4',
  md: 'p-4 sm:p-6',
  lg: 'p-5 sm:p-8',
};

/**
 * Clinical surface container with restrained hairline border and subtle elevation.
 */
export function Card({
  variant = 'default',
  padding = 'md',
  as: Component = 'div',
  className,
  children,
}: CardProps) {
  return (
    <Component
      className={cn(
        'rounded-lg border',
        VARIANT_CLASSES[variant],
        PADDING_CLASSES[padding],
        className,
      )}
    >
      {children}
    </Component>
  );
}

export interface CardSectionProps {
  readonly className?: string;
  readonly children: ReactNode;
}

export function CardHeader({ className, children }: CardSectionProps) {
  return <div className={cn('space-y-1', className)}>{children}</div>;
}

export interface CardTitleProps {
  readonly as?: 'h2' | 'h3' | 'h4';
  readonly className?: string;
  readonly children: ReactNode;
}

export function CardTitle({ as: Heading = 'h3', className, children }: CardTitleProps) {
  return (
    <Heading className={cn('text-base font-semibold tracking-tight text-ink-primary', className)}>
      {children}
    </Heading>
  );
}

export function CardDescription({ className, children }: CardSectionProps) {
  return <p className={cn('text-sm leading-relaxed text-ink-secondary', className)}>{children}</p>;
}

export function CardContent({ className, children }: CardSectionProps) {
  return <div className={cn('mt-4', className)}>{children}</div>;
}

export function CardFooter({ className, children }: CardSectionProps) {
  return (
    <div
      className={cn(
        'mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-border-subtle pt-4',
        className,
      )}
    >
      {children}
    </div>
  );
}
