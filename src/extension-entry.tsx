/**
 * extension-entry.tsx — Chrome Extension entry point
 *
 * Unlike the dev App.tsx which uses React Router with / and /demo routes,
 * the extension side panel always renders ExtensionView directly.
 * No router needed — there's only one "page" in a side panel.
 */

import React from 'react';
import ReactDOM from 'react-dom/client';
import './styles/index.css';
import { ExtensionView } from './app/components/ExtensionView';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <ExtensionView />
  </React.StrictMode>
);