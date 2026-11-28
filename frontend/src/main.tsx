import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './styles/globals.css';
import { App } from './App';

window.addEventListener('vite:preloadError', (event) => {
  event.preventDefault();
  try {
    const last = Number(sessionStorage.getItem('carenest_chunk_reload_ts') || '0');
    if (Date.now() - last > 10000) {
      sessionStorage.setItem('carenest_chunk_reload_ts', String(Date.now()));
      window.location.reload();
    }
  } catch {
    window.location.reload();
  }
});

const rootElement = document.getElementById('root');

if (!rootElement) {
  throw new Error('Root mount element (#root) was not found in index.html.');
}

createRoot(rootElement).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
