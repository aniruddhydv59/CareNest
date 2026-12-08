import { useEffect } from 'react';

const PLATFORM_TITLE_SUFFIX = 'Swasth Bharat Yojna';

/**
 * Synchronizes the browser document title for accessibility and route context.
 */
export function useDocumentTitle(pageTitle: string): void {
  useEffect(() => {
    const trimmed = pageTitle.trim();
    document.title = trimmed.length > 0 ? `${trimmed} | ${PLATFORM_TITLE_SUFFIX}` : PLATFORM_TITLE_SUFFIX;
  }, [pageTitle]);
}
