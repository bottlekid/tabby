/**
 * onboarding.tsx — Entry point for the Tabstack onboarding page
 *
 * Opened automatically when the extension is first installed
 * (background.extension.ts calls chrome.tabs.create on 'install').
 *
 * This is a full Chrome extension page — has complete access to chrome.* APIs.
 * After the user completes setup, it stores 'tabstack-onboarded: true' in
 * chrome.storage.local, then navigates to Google so Tabby starts floating.
 */

import React from 'react';
import ReactDOM from 'react-dom/client';
import { PermissionsOnboarding } from './app/components/PermissionsOnboarding';

function App() {
  const handleComplete = async () => {
    // Mark onboarding done — content scripts on all pages will now show Tabby
    await chrome.storage.local.set({ 'tabstack-onboarded': true });
    // Navigate to a real page so Tabby can float immediately
    window.location.href = 'https://www.google.com';
  };

  return <PermissionsOnboarding onComplete={handleComplete} />;
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
