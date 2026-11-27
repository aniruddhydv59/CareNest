import { createContext, useContext } from 'react';

export interface TabsContextValue {
  readonly activeValue: string;
  readonly onSelect: (value: string) => void;
  readonly baseId: string;
}

export const TabsContext = createContext<TabsContextValue | null>(null);

/**
 * Reads active tab state from the surrounding Tabs container.
 */
export function useTabsContext(): TabsContextValue {
  const context = useContext(TabsContext);
  if (!context) {
    throw new Error('Tab, TabList, and TabPanel must be rendered inside <Tabs>.');
  }
  return context;
}
