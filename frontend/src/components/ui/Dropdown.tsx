import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { ChevronDown } from 'lucide-react';
import { useEscapeKey, useOutsideClick } from '@/hooks';
import { cn } from '@/utils';

export type DropdownAlign = 'left' | 'right';
export type DropdownTriggerVariant = 'outline' | 'secondary' | 'ghost';

export interface DropdownItem {
  readonly id: string;
  readonly label: string;
  readonly onSelect: () => void;
  readonly icon?: ReactNode;
  readonly destructive?: boolean;
  readonly disabled?: boolean;
  readonly dividerBefore?: boolean;
}

export interface DropdownProps {
  readonly triggerLabel: string;
  readonly triggerVariant?: DropdownTriggerVariant;
  readonly triggerIcon?: ReactNode;
  readonly items: readonly DropdownItem[];
  readonly align?: DropdownAlign;
  readonly className?: string;
}

const TRIGGER_VARIANT_CLASSES: Record<DropdownTriggerVariant, string> = {
  outline:
    'border-border-control bg-surface-card text-ink-primary hover:bg-surface-subtle',
  secondary:
    'border-transparent bg-secondary-700 text-ink-inverse hover:bg-secondary-800',
  ghost:
    'border-transparent bg-transparent text-ink-secondary hover:bg-surface-subtle hover:text-ink-primary',
};

/**
 * Keyboard-navigable WAI-ARIA action dropdown menu with Arrow/Home/End/Escape focus management.
 */
export function Dropdown({
  triggerLabel,
  triggerVariant = 'outline',
  triggerIcon,
  items,
  align = 'left',
  className,
}: DropdownProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);

  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const itemRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const menuId = useId();
  const triggerId = useId();

  const enabledIndices = items.reduce<number[]>((acc, item, index) => {
    if (!item.disabled) {
      acc.push(index);
    }
    return acc;
  }, []);

  useOutsideClick([containerRef], isOpen, () => setIsOpen(false));
  useEscapeKey(isOpen, () => {
    setIsOpen(false);
    triggerRef.current?.focus();
  });

  useEffect(() => {
    if (!isOpen) {
      return;
    }
    const targetButton = itemRefs.current[activeIndex];
    targetButton?.focus();
  }, [isOpen, activeIndex]);

  function openMenuAt(index: number | undefined): void {
    if (index === undefined) {
      return;
    }
    setActiveIndex(index);
    setIsOpen(true);
  }

  function handleTriggerClick(): void {
    if (isOpen) {
      setIsOpen(false);
      return;
    }
    openMenuAt(enabledIndices[0]);
  }

  function handleTriggerKeyDown(event: KeyboardEvent<HTMLButtonElement>): void {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      openMenuAt(enabledIndices[0]);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      openMenuAt(enabledIndices[enabledIndices.length - 1]);
    }
  }

  function handleMenuKeyDown(event: KeyboardEvent<HTMLDivElement>): void {
    if (enabledIndices.length === 0) {
      return;
    }

    const currentEnabledPosition = enabledIndices.indexOf(activeIndex);

    if (event.key === 'ArrowDown') {
      event.preventDefault();
      const nextPosition =
        currentEnabledPosition >= 0
          ? (currentEnabledPosition + 1) % enabledIndices.length
          : 0;
      const nextIndex = enabledIndices[nextPosition];
      if (nextIndex !== undefined) {
        setActiveIndex(nextIndex);
      }
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      const prevPosition =
        currentEnabledPosition >= 0
          ? (currentEnabledPosition - 1 + enabledIndices.length) % enabledIndices.length
          : enabledIndices.length - 1;
      const prevIndex = enabledIndices[prevPosition];
      if (prevIndex !== undefined) {
        setActiveIndex(prevIndex);
      }
    } else if (event.key === 'Home') {
      event.preventDefault();
      const firstIndex = enabledIndices[0];
      if (firstIndex !== undefined) {
        setActiveIndex(firstIndex);
      }
    } else if (event.key === 'End') {
      event.preventDefault();
      const lastIndex = enabledIndices[enabledIndices.length - 1];
      if (lastIndex !== undefined) {
        setActiveIndex(lastIndex);
      }
    } else if (event.key === 'Tab') {
      setIsOpen(false);
    }
  }

  function handleSelectItem(item: DropdownItem): void {
    if (item.disabled) {
      return;
    }
    setIsOpen(false);
    item.onSelect();
    triggerRef.current?.focus();
  }

  return (
    <div ref={containerRef} className={cn('relative inline-block', className)}>
      <button
        ref={triggerRef}
        id={triggerId}
        type="button"
        aria-haspopup="menu"
        aria-expanded={isOpen}
        aria-controls={isOpen ? menuId : undefined}
        onClick={handleTriggerClick}
        onKeyDown={handleTriggerKeyDown}
        className={cn(
          'inline-flex min-h-11 items-center gap-2 rounded-md border px-3.5 py-2 text-sm font-medium transition-colors duration-150',
          TRIGGER_VARIANT_CLASSES[triggerVariant],
        )}
      >
        {triggerIcon && (
          <span className="inline-flex shrink-0 items-center" aria-hidden="true">
            {triggerIcon}
          </span>
        )}
        <span>{triggerLabel}</span>
        <ChevronDown
          className={cn(
            'h-4 w-4 shrink-0 transition-transform duration-150',
            isOpen && 'rotate-180',
          )}
          aria-hidden="true"
        />
      </button>

      {isOpen && (
        <div
          id={menuId}
          role="menu"
          aria-labelledby={triggerId}
          onKeyDown={handleMenuKeyDown}
          className={cn(
            'absolute z-40 mt-1.5 min-w-52 max-w-[calc(100vw-2rem)] rounded-lg border border-border-subtle bg-surface-elevated p-1.5 shadow-dropdown',
            align === 'right' ? 'right-0' : 'left-0',
          )}
        >
          {items.map((item, index) => (
            <div key={item.id}>
              {item.dividerBefore && (
                <div className="my-1 border-t border-border-subtle" role="separator" />
              )}
              <button
                ref={(element) => {
                  itemRefs.current[index] = element;
                }}
                type="button"
                role="menuitem"
                disabled={item.disabled}
                tabIndex={index === activeIndex ? 0 : -1}
                onClick={() => handleSelectItem(item)}
                className={cn(
                  'flex min-h-11 w-full items-center gap-2.5 rounded-md px-3 py-2 text-left text-sm transition-colors duration-150',
                  'disabled:cursor-not-allowed disabled:opacity-50',
                  item.destructive
                    ? 'text-status-danger-text hover:bg-status-danger-bg focus-visible:bg-status-danger-bg'
                    : 'text-ink-primary hover:bg-surface-subtle focus-visible:bg-surface-subtle',
                )}
              >
                {item.icon && (
                  <span className="inline-flex shrink-0 items-center" aria-hidden="true">
                    {item.icon}
                  </span>
                )}
                <span className="truncate">{item.label}</span>
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
