import { useId, useState, type KeyboardEvent, type ReactNode } from 'react';
import { cn } from '@/utils';
import { TabsContext, useTabsContext } from './tabsContext';

export interface TabsProps {
  readonly defaultValue?: string;
  readonly value?: string;
  readonly onValueChange?: (value: string) => void;
  readonly className?: string;
  readonly children: ReactNode;
}

/**
 * Controlled or uncontrolled WAI-ARIA tab group container.
 */
export function Tabs({
  defaultValue = '',
  value,
  onValueChange,
  className,
  children,
}: TabsProps) {
  const [internalValue, setInternalValue] = useState(defaultValue);
  const baseId = useId();
  const activeValue = value ?? internalValue;

  function handleSelect(nextValue: string): void {
    if (value === undefined) {
      setInternalValue(nextValue);
    }
    onValueChange?.(nextValue);
  }

  return (
    <TabsContext.Provider value={{ activeValue, onSelect: handleSelect, baseId }}>
      <div className={cn('space-y-4', className)}>{children}</div>
    </TabsContext.Provider>
  );
}

export interface TabListProps {
  readonly ariaLabel: string;
  readonly className?: string;
  readonly children: ReactNode;
}

/**
 * Horizontally scrollable tablist supporting ArrowLeft, ArrowRight, Home, and End navigation.
 */
export function TabList({ ariaLabel, className, children }: TabListProps) {
  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>): void {
    const tabs = Array.from(
      event.currentTarget.querySelectorAll<HTMLButtonElement>('[role="tab"]:not([disabled])'),
    );
    if (tabs.length === 0) {
      return;
    }

    const activeElement = document.activeElement;
    const currentIndex =
      activeElement instanceof HTMLButtonElement ? tabs.indexOf(activeElement) : -1;

    let targetIndex: number | undefined;

    if (event.key === 'ArrowRight') {
      event.preventDefault();
      targetIndex = currentIndex >= 0 ? (currentIndex + 1) % tabs.length : 0;
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      targetIndex = currentIndex >= 0 ? (currentIndex - 1 + tabs.length) % tabs.length : tabs.length - 1;
    } else if (event.key === 'Home') {
      event.preventDefault();
      targetIndex = 0;
    } else if (event.key === 'End') {
      event.preventDefault();
      targetIndex = tabs.length - 1;
    }

    if (targetIndex === undefined) {
      return;
    }

    const targetTab = tabs[targetIndex];
    if (targetTab) {
      targetTab.focus();
      targetTab.click();
    }
  }

  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      onKeyDown={handleKeyDown}
      className={cn(
        'flex items-center gap-1 overflow-x-auto border-b border-border-subtle',
        className,
      )}
    >
      {children}
    </div>
  );
}

export interface TabProps {
  readonly value: string;
  readonly disabled?: boolean;
  readonly icon?: ReactNode;
  readonly className?: string;
  readonly children: ReactNode;
}

export function Tab({ value, disabled = false, icon, className, children }: TabProps) {
  const { activeValue, onSelect, baseId } = useTabsContext();
  const isSelected = activeValue === value;

  return (
    <button
      type="button"
      role="tab"
      id={`${baseId}-tab-${value}`}
      aria-selected={isSelected}
      aria-controls={`${baseId}-panel-${value}`}
      tabIndex={isSelected ? 0 : -1}
      disabled={disabled}
      onClick={() => onSelect(value)}
      className={cn(
        'inline-flex min-h-11 shrink-0 items-center gap-2 border-b-2 px-3.5 py-2 text-sm font-medium whitespace-nowrap transition-colors duration-150',
        'disabled:cursor-not-allowed disabled:opacity-50',
        isSelected
          ? 'border-brand-700 text-brand-700'
          : 'border-transparent text-ink-muted hover:border-border-strong hover:text-ink-primary',
        className,
      )}
    >
      {icon && (
        <span className="inline-flex shrink-0 items-center" aria-hidden="true">
          {icon}
        </span>
      )}
      <span>{children}</span>
    </button>
  );
}

export interface TabPanelProps {
  readonly value: string;
  readonly className?: string;
  readonly children: ReactNode;
}

export function TabPanel({ value, className, children }: TabPanelProps) {
  const { activeValue, baseId } = useTabsContext();
  const isSelected = activeValue === value;

  return (
    <div
      role="tabpanel"
      id={`${baseId}-panel-${value}`}
      aria-labelledby={`${baseId}-tab-${value}`}
      tabIndex={0}
      hidden={!isSelected}
      className={cn('rounded-lg focus-visible:outline-2 focus-visible:outline-focus-ring', className)}
    >
      {children}
    </div>
  );
}
