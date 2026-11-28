import { RouterProvider } from 'react-router';
import { appRouter } from '@/app/router/router';
import { ErrorBoundary } from '@/components';
import {
  AdminSessionProvider,
  CitizenSessionProvider,
  LanguageProvider,
} from '@/context';

/**
 * Composes application-wide error boundary, language context, isolated Citizen & Admin
 * session contexts, and router provider.
 */
export function AppProviders() {
  return (
    <ErrorBoundary>
      <LanguageProvider>
        <CitizenSessionProvider>
          <AdminSessionProvider>
            <RouterProvider router={appRouter} />
          </AdminSessionProvider>
        </CitizenSessionProvider>
      </LanguageProvider>
    </ErrorBoundary>
  );
}
