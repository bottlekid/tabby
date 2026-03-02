/**
 * content-ui.tsx — Content script UI entry
 *
 * Injected on every page (<all_urls>) and also programmatically by background.js.
 * Mounts FloatingBuddy directly into document.body — no shadow DOM needed since
 * FloatingBuddy uses 100% inline styles.
 */

import React from 'react';
import ReactDOM from 'react-dom/client';
import { ContentApp } from './app/components/ContentApp';

// ── Tailwind polyfill ──────────────────────────────────────────
// FloatingBuddy uses Tailwind utility classes that don't exist in a content
// script context. ALL selectors are scoped to #tabstack-floater (main mount)
// or [data-panel] (portalled panels: menu, speech, sub) so they never leak
// into the host page.
//
// Portal roots carry data-panel on themselves (e.g. data-panel="menu"), so
// we need both compound selectors:
//   [data-panel].foo  — class is on the portal root element itself
//   [data-panel] .foo — class is on a descendant inside the portal
const TABSTACK_STYLES = `
  /* ── Container pass-through — must come first ───────────────── */
  /* Force all Tabby overlay containers to pass clicks through to the page.
     Using !important + high-specificity selectors beats any page CSS reset
     (e.g. * { pointer-events: auto !important }) that might override inline styles. */
  #tabstack-floater,
  #tabstack-portal-root,
  [data-buddy-container] { pointer-events: none !important; }

  /* ── Pointer events ─────────────────────────────────────────── */
  #tabstack-floater .pointer-events-none,
  [data-panel].pointer-events-none,
  [data-panel] .pointer-events-none { pointer-events: none !important; }

  #tabstack-floater .pointer-events-auto,
  [data-panel].pointer-events-auto,
  [data-panel] .pointer-events-auto  { pointer-events: auto !important; }

  /* ── Dimensions ──────────────────────────────────────────────── */
  #tabstack-floater .w-full, [data-panel] .w-full { width:  100% !important; }
  #tabstack-floater .h-full, [data-panel] .h-full { height: 100% !important; }
  #tabstack-floater .w-2,    [data-panel] .w-2    { width:  0.5rem   !important; }
  #tabstack-floater .h-2,    [data-panel] .h-2    { height: 0.5rem   !important; }
  #tabstack-floater .w-2\\.5,[data-panel] .w-2\\.5 { width:  0.625rem !important; }
  #tabstack-floater .h-2\\.5,[data-panel] .h-2\\.5 { height: 0.625rem !important; }
  #tabstack-floater .w-3,    [data-panel] .w-3    { width:  0.75rem  !important; }
  #tabstack-floater .h-3,    [data-panel] .h-3    { height: 0.75rem  !important; }
  #tabstack-floater .min-w-0,[data-panel] .min-w-0 { min-width: 0 !important; }

  /* ── Position ────────────────────────────────────────────────── */
  #tabstack-floater .fixed,    [data-panel].fixed,    [data-panel] .fixed    { position: fixed    !important; }
  #tabstack-floater .absolute, [data-panel].absolute, [data-panel] .absolute { position: absolute !important; }
  #tabstack-floater .relative, [data-panel].relative, [data-panel] .relative { position: relative !important; }
  #tabstack-floater .inset-0,  [data-panel].inset-0,  [data-panel] .inset-0  {
    top: 0 !important; right: 0 !important; bottom: 0 !important; left: 0 !important;
  }
  #tabstack-floater .-bottom-5,  [data-panel] .-bottom-5  { bottom: -1.25rem !important; }
  #tabstack-floater .top-1\\/2,  [data-panel] .top-1\\/2  { top:  50% !important; }
  #tabstack-floater .left-1\\/2, [data-panel] .left-1\\/2 { left: 50% !important; }
  #tabstack-floater .-translate-x-1\\/2, [data-panel] .-translate-x-1\\/2 {
    transform: translateX(-50%) !important;
  }
  #tabstack-floater .z-50, [data-panel] .z-50 { z-index: 50 !important; }

  /* ── Typography ──────────────────────────────────────────────── */
  #tabstack-floater .whitespace-nowrap, [data-panel] .whitespace-nowrap { white-space: nowrap !important; }
  #tabstack-floater .text-left,         [data-panel] .text-left         { text-align: left !important; }
  #tabstack-floater .select-none,       [data-panel] .select-none       {
    -webkit-user-select: none !important; user-select: none !important;
  }

  /* ── Flexbox ─────────────────────────────────────────────────── */
  #tabstack-floater .flex,         [data-panel] .flex         { display: flex !important; }
  #tabstack-floater .items-center, [data-panel] .items-center { align-items: center !important; }
  #tabstack-floater .flex-1,       [data-panel] .flex-1       { flex: 1 1 0% !important; }
  #tabstack-floater .gap-2\\.5,    [data-panel] .gap-2\\.5    { gap: 0.625rem !important; }
  #tabstack-floater .gap-0\\.5,    [data-panel] .gap-0\\.5    { gap: 0.125rem !important; }

  /* ── Spacing ─────────────────────────────────────────────────── */
  #tabstack-floater .px-2,           [data-panel] .px-2           {
    padding-left: 0.5rem !important; padding-right: 0.5rem !important;
  }
  #tabstack-floater .py-\\[7px\\],   [data-panel] .py-\\[7px\\]   {
    padding-top: 7px !important; padding-bottom: 7px !important;
  }

  /* ── Borders / Shape ─────────────────────────────────────────── */
  #tabstack-floater .rounded,      [data-panel] .rounded      { border-radius: 0.25rem !important; }
  #tabstack-floater .rounded-full, [data-panel] .rounded-full { border-radius: 9999px  !important; }

  /* ── Transitions ─────────────────────────────────────────────── */
  #tabstack-floater .transition-colors,  [data-panel] .transition-colors  {
    transition: color 150ms, background-color 150ms, border-color 150ms !important;
  }
  #tabstack-floater .transition-opacity, [data-panel] .transition-opacity {
    transition: opacity 150ms !important;
  }
  #tabstack-floater .opacity-0, [data-panel] .opacity-0 { opacity: 0 !important; }
  #tabstack-floater .group:hover .group-hover\\:opacity-100,
  [data-panel] .group:hover .group-hover\\:opacity-100    { opacity: 1 !important; }

  /* ── Colors ──────────────────────────────────────────────────── */
  #tabstack-floater .text-pink-500,   [data-panel] .text-pink-500   { color: #ec4899 !important; }
  #tabstack-floater .fill-pink-500,   [data-panel] .fill-pink-500   { fill:  #ec4899 !important; }
  #tabstack-floater .text-yellow-400, [data-panel] .text-yellow-400 { color: #facc15 !important; }
  #tabstack-floater .text-yellow-500, [data-panel] .text-yellow-500 { color: #eab308 !important; }
  #tabstack-floater .fill-yellow-500, [data-panel] .fill-yellow-500 { fill:  #eab308 !important; }
  #tabstack-floater .text-blue-500,   [data-panel] .text-blue-500   { color: #3b82f6 !important; }
  #tabstack-floater .fill-blue-500,   [data-panel] .fill-blue-500   { fill:  #3b82f6 !important; }

  /* ── Gradient ─────────────────────────────────────────────────── */
  #tabstack-floater .bg-gradient-to-r, [data-panel] .bg-gradient-to-r {
    background-image: linear-gradient(to right, var(--tw-from, transparent), var(--tw-to, transparent)) !important;
  }
  #tabstack-floater .from-violet-500, [data-panel] .from-violet-500 { --tw-from: #8b5cf6; }
  #tabstack-floater .to-pink-500,     [data-panel] .to-pink-500     { --tw-to:   #ec4899; }

  /* ── Button reset ────────────────────────────────────────────── */
  /* Removes the browser's default button chrome (raised 3-D box).
     Rules WITHOUT !important are intentionally weak so that inline styles
     (e.g. background: someColor, border: 2px solid …) applied directly by
     FloatingBuddy's settings/color-picker buttons always win.
     -webkit-appearance / appearance use !important because they describe the
     native button widget shape, which inline styles cannot override. */
  #tabstack-floater button,
  [data-panel] button {
    -webkit-appearance: none !important;
    appearance:         none !important;
    background: transparent;
    border:     none;
    outline:    none;
    box-shadow: none;
    padding: 0;
    margin:  0;
    cursor:  pointer;
    font:    inherit;
    color:   inherit;
  }
`;

// ── Page theme ─────────────────────────────────────────────────
// Switches the page between light, dark, and glassmorphism.
//
// We use the browser-native `colorScheme` property rather than CSS filter
// inversion. Setting colorScheme = 'dark' activates the site's own dark-mode
// styles (prefers-color-scheme media queries), keeps images/videos intact,
// and doesn't create filter stacking-context issues that would hide Tabby.
//
// Tabby's own appearance is driven purely by its theme tokens — no page-level
// filter or counter-inversion is needed.
export function applyPageTheme(theme: 'light' | 'dark' | 'glassmorphism') {
  document.documentElement.setAttribute('data-tabstack-theme', theme);

  if (theme === 'dark' || theme === 'glassmorphism') {
    document.documentElement.style.colorScheme = 'dark';
  } else {
    document.documentElement.style.colorScheme = 'light';
  }

  // Clean up any old filter-based style element from previous versions
  const old = document.getElementById('tabstack-page-theme');
  if (old) old.textContent = '';
}

// ── Cleanup ────────────────────────────────────────────────────
// Removes every trace Tabby ever injected into the page.
// Called when the background port disconnects (extension uninstalled/disabled).
function removeTabby() {
  // Unmount React and remove the main host element
  document.getElementById('tabstack-floater')?.remove();

  // Remove injected style elements
  document.getElementById('tabstack-styles')?.remove();
  document.getElementById('tabstack-page-theme')?.remove();

  // Remove all portalled panels (radial menu, speech bubble, sub-panels)
  // FloatingBuddy renders these directly into document.body with data-panel attr
  document.querySelectorAll('[data-panel]').forEach(el => el.remove());

  // Remove the portal root div (pointer-events-none fixed overlay)
  // It has no id but is a direct child of body added by the portal
  // Removing #tabstack-floater via React unmount handles the React tree;
  // the portal nodes are cleaned up by React when the root unmounts.

  // Reset any page-level theme changes
  document.documentElement.removeAttribute('data-tabstack-theme');
  document.documentElement.style.colorScheme = '';
}

// ── Mount ──────────────────────────────────────────────────────
function injectTabby() {
  if (document.getElementById('tabstack-floater')) return;

  // Inject Tailwind polyfill once
  if (!document.getElementById('tabstack-styles')) {
    const styleEl = document.createElement('style');
    styleEl.id = 'tabstack-styles';
    styleEl.textContent = TABSTACK_STYLES;
    document.head.appendChild(styleEl);
  }

  const host = document.createElement('div');
  host.id = 'tabstack-floater';
  host.style.pointerEvents = 'none';
  document.body.appendChild(host);

  ReactDOM.createRoot(host).render(
    <React.StrictMode>
      <ContentApp />
    </React.StrictMode>
  );
}

function mount() {
  // Skip Chrome internal and extension pages
  const proto = location.protocol;
  if (proto === 'chrome:' || proto === 'chrome-extension:' || proto === 'devtools:') return;

  // Avoid double-mounting
  if (document.getElementById('tabstack-floater')) return;

  // ── Uninstall watcher ────────────────────────────────────────
  // Opens a port to the background service worker. When the extension is
  // uninstalled/disabled the runtime context is invalidated → chrome.runtime.id
  // becomes undefined → we tear down Tabby.
  //
  // IMPORTANT: In MV3, the service worker also suspends after ~30 s of
  // inactivity, which disconnects the port WITHOUT uninstalling the extension.
  // We distinguish the two cases:
  //   • runtime.id still a string  →  service worker just went idle, reconnect
  //   • runtime.id missing / throws →  extension removed, remove Tabby
  const watchUninstall = () => {
    try {
      const port = chrome.runtime.connect({ name: 'tabstack-keepalive' });
      port.onDisconnect.addListener(() => {
        try {
          if (typeof chrome?.runtime?.id === 'string') {
            // Service worker suspended, not uninstalled — reconnect shortly
            setTimeout(watchUninstall, 250);
          } else {
            removeTabby();
          }
        } catch {
          // Accessing runtime threw — extension context invalidated
          removeTabby();
        }
      });
    } catch {
      // connect() itself threw — runtime already gone, clean up
      removeTabby();
    }
  };
  watchUninstall();

  // Clean up any colorScheme override left by a previous version
  document.documentElement.style.colorScheme = '';
  document.documentElement.removeAttribute('data-tabstack-theme');

  // Always inject — onboarding is a separate page experience
  injectTabby();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', mount, { once: true });
} else {
  mount();
}

export {};
