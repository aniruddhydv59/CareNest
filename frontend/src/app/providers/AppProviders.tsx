import { RouterProvider } from 'react-router';
import { appRouter } from '@/app/router/router';
import { ErrorBoundary } from '@/components';
import {
  AdminSessionProvider,
  CitizenSessionProvider,
  LanguageProvider,
  SimulationProvider,
} from '@/context';

/**
 * Composes application-wide error boundary, language context, isolated Citizen & Admin demo
 * session contexts, simulation metadata context, and router provider.
 */
export function AppProviders() {
  return (
    <ErrorBoundary>
      <LanguageProvider>
        <CitizenSessionProvider>
          <AdminSessionProvider>
            <SimulationProvider>
              <RouterProvider router={appRouter} />
            </SimulationProvider>
          </AdminSessionProvider>
        </CitizenSessionProvider>
      </LanguageProvider>
    </ErrorBoundary>
  );
}
