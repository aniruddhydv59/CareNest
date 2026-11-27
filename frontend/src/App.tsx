import { AppProviders } from '@/app/providers/AppProviders';

/**
 * Root React component delegating to the top-level provider and router tree.
 */
export function App() {
  return <AppProviders />;
}

export default App;
