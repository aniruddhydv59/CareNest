import { cn } from '@/utils';

export interface BrandMarkProps {
  readonly className?: string;
}

/**
 * Swasth Bharat Yojna healthcare shield & cross emblem.
 * Independent healthcare platform mark — contains no government insignia.
 */
export function BrandMark({ className }: BrandMarkProps) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        'inline-flex shrink-0 items-center justify-center rounded-md border border-brand-800 bg-brand-700 text-ink-inverse shadow-xs',
        className,
      )}
    >
      <svg
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="h-3/4 w-3/4"
      >
        <path
          d="M16 4L26 8.2V16.4C26 22.8 21.7 28.2 16 29.8C10.3 28.2 6 22.8 6 16.4V8.2L16 4Z"
          fill="currentColor"
          fillOpacity="0.14"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinejoin="round"
        />
        <path
          d="M16 11V21M11 16H21"
          stroke="currentColor"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
      </svg>
    </span>
  );
}
