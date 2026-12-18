import React from 'react';
import ReactDOM from 'react-dom/client';
import '@arcgis/core/assets/esri/themes/light/main.css';
import App from './App';
import './index.css';
import { useFieldStore } from './store/useFieldStore';

// Hydrate persisted offline state from IndexedDB before rendering interactive controls
void useFieldStore.getState().hydrateFromIdb();

// Register lightweight service worker for supported offline PWA caching
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => {
      // Service worker registration skipped in restricted embedded contexts
    });
  });
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
