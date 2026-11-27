import { useEffect, type RefObject } from 'react';

const FOCUSABLE_SELECTOR = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled]):not([type="hidden"])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(', ');

export interface UseFocusTrapOptions {
  readonly isolateSelector?: string;
}

function getFocusableElements(container: HTMLElement): HTMLElement[] {
  return Array.from(container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)).filter(
    (element) => !element.hasAttribute('disabled') && element.getAttribute('aria-hidden') !== 'true',
  );
}

/**
 * Traps keyboard Tab navigation inside an active container, optionally isolates background
 * content for assistive technologies, and restores focus cleanly when deactivated.
 */
export function useFocusTrap(
  containerRef: RefObject<HTMLElement | null>,
  active: boolean,
  options?: UseFocusTrapOptions,
): void {
  const isolateSelector = options?.isolateSelector;

  useEffect(() => {
    if (!active) {
      return;
    }

    const container = containerRef.current;
    if (!container) {
      return;
    }

    const previouslyFocused =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;

    const backgroundElement = isolateSelector
      ? document.querySelector<HTMLElement>(isolateSelector)
      : null;
    const previousAriaHidden = backgroundElement?.getAttribute('aria-hidden') ?? null;
    const previousInert = backgroundElement?.inert ?? false;

    if (backgroundElement && !backgroundElement.contains(container)) {
      backgroundElement.setAttribute('aria-hidden', 'true');
      backgroundElement.inert = true;
    }

    const initialFocusable = getFocusableElements(container);
    const firstElement = initialFocusable[0];

    if (firstElement) {
      firstElement.focus();
    } else {
      container.focus();
    }

    function handleKeyDown(event: KeyboardEvent): void {
      if (event.key !== 'Tab' || !container) {
        return;
      }

      const focusable = getFocusableElements(container);
      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (!first || !last) {
        event.preventDefault();
        container.focus();
        return;
      }

      if (event.shiftKey) {
        if (document.activeElement === first || !container.contains(document.activeElement)) {
          event.preventDefault();
          last.focus();
        }
      } else if (document.activeElement === last || !container.contains(document.activeElement)) {
        event.preventDefault();
        first.focus();
      }
    }

    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      if (backgroundElement && !backgroundElement.contains(container)) {
        if (previousAriaHidden === null) {
          backgroundElement.removeAttribute('aria-hidden');
        } else {
          backgroundElement.setAttribute('aria-hidden', previousAriaHidden);
        }
        backgroundElement.inert = previousInert;
      }
      if (previouslyFocused && previouslyFocused.isConnected) {
        previouslyFocused.focus();
      }
    };
  }, [containerRef, active, isolateSelector]);
}
