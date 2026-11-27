import type { ReactNode } from 'react';
import { cn } from '@/utils';

export type ContainerSize = 'narrow' | 'default' | 'wide' | 'max';
export type ContainerElement = 'div' | 'section' | 'main' | 'article';

export interface ContainerProps {
  readonly size?: ContainerSize;
  readonly as?: ContainerElement;
  readonly padded?: boolean;
  readonly id?: string;
  readonly className?: string;
  readonly children: ReactNode;
}

const CONTAINER_SIZE_CLASSES: Record<ContainerSize, string> = {
  narrow: 'max-w-content-narrow',
  default: 'max-w-content-default',
  wide: 'max-w-content-wide',
  max: 'max-w-content-max',
};

/**
 * Centered responsive width container constrained by clinical reading and dashboard bounds.
 */
export function Container({
  size = 'default',
  as: Component = 'div',
  padded = true,
  id,
  className,
  children,
}: ContainerProps) {
  return (
    <Component
      id={id}
      className={cn(
        'mx-auto w-full',
        CONTAINER_SIZE_CLASSES[size],
        padded && 'px-4 sm:px-6 lg:px-8',
        className,
      )}
    >
      {children}
    </Component>
  );
}
