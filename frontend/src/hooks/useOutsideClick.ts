import { useEffect, useRef, type RefObject } from 'react';

/**
 * Invokes a handler when a pointer interaction occurs outside all tracked container refs.
 */
export function useOutsideClick(
  refs: readonly RefObject<HTMLElement | null>[],
  enabled: boolean,
  onOutsideClick: () => void,
): void {
  const refsRef = useRef(refs);
  const onOutsideClickRef = useRef(onOutsideClick);

  useEffect(() => {
    refsRef.current = refs;
  }, [refs]);

  useEffect(() => {
    onOutsideClickRef.current = onOutsideClick;
  }, [onOutsideClick]);

  useEffect(() => {
    if (!enabled) {
      return;
    }

    function handlePointerDown(event: PointerEvent): void {
      const target = event.target;
      if (!(target instanceof Node)) {
        return;
      }

      const isInside = refsRef.current.some((ref) => {
        const element = ref.current;
        return element !== null && element.contains(target);
      });

      if (!isInside) {
        onOutsideClickRef.current();
      }
    }

    document.addEventListener('pointerdown', handlePointerDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
    };
  }, [enabled]);
}
