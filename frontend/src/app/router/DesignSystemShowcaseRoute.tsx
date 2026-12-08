import { lazy, Suspense } from 'react';
import { LoadingState } from '@/components';

const LazyDesignSystemShowcaseView = lazy(() =>
  import('./DesignSystemShowcaseView').then((module) => ({
    default: module.DesignSystemShowcaseView,
  })),
);

/**
 * Code-split route boundary for the internal Phase 1 Design System showcase.
 */
export function DesignSystemShowcaseRoute() {
  return (
    <Suspense
      fallback={
        <LoadingState
          variant="skeleton"
          title="Loading UI Foundation Preview"
          description="Preparing Swasth Bharat Yojna design tokens and interactive component showcase..."
        />
      }
    >
      <LazyDesignSystemShowcaseView />
    </Suspense>
  );
}
