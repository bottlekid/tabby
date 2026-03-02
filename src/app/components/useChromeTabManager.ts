/**
 * useChromeTabManager — React hook that bridges UI state with ChromeBridge
 *
 * When running as a Chrome extension (`bridge !== null`), all mutations
 * go through chrome.* APIs and the hook listens for external tab changes.
 *
 * When running in dev/preview (`bridge === null`), falls back to the
 * local React state that App.tsx already manages — this hook is a no-op.
 *
 * ── Why a hook instead of moving everything? ────────────────────
 * The existing App.tsx sample-data flow is the hackathon demo itself.
 * This hook wraps it so the *same* App.tsx works in both modes.
 * When you ship the extension, you swap `useMockState` → `useChromeState`.
 */

import { useState, useCallback, useEffect, useRef } from 'react';
import type { Tab, TabGroup } from './TabBar';
import type { SnoozedTab, Workspace, BuddyConfig } from './FloatingBuddy';
import { type IBridge, createBridge, isChromeExtension } from './ChromeBridge';

export interface TabManagerAPI {
  // State
  tabs: Tab[];
  activeTabId: string;
  groups: TabGroup[];
  snoozedTabs: SnoozedTab[];
  workspaces: Workspace[];
  buddyConfig: BuddyConfig;
  theme: 'light' | 'dark' | 'glassmorphism';

  // Actions (same signatures App.tsx already uses)
  setTabs: React.Dispatch<React.SetStateAction<Tab[]>>;
  setActiveTabId: (id: string) => void;
  setGroups: React.Dispatch<React.SetStateAction<TabGroup[]>>;
  setSnoozedTabs: React.Dispatch<React.SetStateAction<SnoozedTab[]>>;
  setWorkspaces: React.Dispatch<React.SetStateAction<Workspace[]>>;
  setBuddyConfig: React.Dispatch<React.SetStateAction<BuddyConfig>>;
  setTheme: (t: 'light' | 'dark' | 'glassmorphism') => void;

  // Meta
  isExtension: boolean;
  bridge: IBridge | null;
}

/**
 * Primary export. Use this in App.tsx:
 *
 *   const mgr = useChromeTabManager();
 *   // mgr.tabs, mgr.activeTabId, etc.
 *   // In extension mode, mutations auto-sync to chrome.* APIs.
 *   // In dev mode, it's plain React state with sample data.
 */
export function useChromeTabManager(): TabManagerAPI {
  const bridgeRef = useRef<IBridge | null>(null);
  const [isExtension] = useState(() => isChromeExtension());

  // ── Initialize bridge once ──────────────────────────────────
  useEffect(() => {
    if (isExtension && !bridgeRef.current) {
      bridgeRef.current = createBridge();
    }
    return () => {
      bridgeRef.current?.dispose();
      bridgeRef.current = null;
    };
  }, [isExtension]);

  // ── State ───────────────────────────────────────────────────
  // These are initialized with empty/default values.
  // In extension mode, init() populates them from chrome.storage.
  // In dev mode, App.tsx overrides these with its own sample state.
  const [tabs, setTabs] = useState<Tab[]>([]);
  const [activeTabId, setActiveTabIdRaw] = useState('');
  const [groups, setGroups] = useState<TabGroup[]>([]);
  const [snoozedTabs, setSnoozedTabs] = useState<SnoozedTab[]>([]);
  const [workspaces, setWorkspaces] = useState<Workspace[]>([]);
  const [buddyConfig, setBuddyConfig] = useState<BuddyConfig>({
    color: '#A78BFA',
    size: 'medium',
    accessory: 'none',
    name: 'Tabby',
    cursor: 'pixel',
    trail: 'pixels',
  });
  const [theme, setThemeRaw] = useState<'light' | 'dark' | 'glassmorphism'>('light');

  // ── Extension-aware setters ─────────────────────────────────
  const setActiveTabId = useCallback((id: string) => {
    setActiveTabIdRaw(id);
    bridgeRef.current?.activateTab(id);
  }, []);

  const setTheme = useCallback((t: 'light' | 'dark' | 'glassmorphism') => {
    setThemeRaw(t);
    bridgeRef.current?.saveTheme(t);
  }, []);

  // Persist buddy config changes
  const setBuddyConfigWrapped: React.Dispatch<React.SetStateAction<BuddyConfig>> = useCallback(
    (action) => {
      setBuddyConfig(prev => {
        const next = typeof action === 'function' ? action(prev) : action;
        bridgeRef.current?.saveBuddyConfig(next);
        return next;
      });
    },
    []
  );

  // ── Extension init: load real data from chrome.* ────────────
  useEffect(() => {
    if (!isExtension) return;

    const bridge = bridgeRef.current;
    if (!bridge) return;

    let cancelled = false;

    bridge.init().then(state => {
      if (cancelled) return;
      setTabs(state.tabs);
      setActiveTabIdRaw(state.activeTabId);
      setGroups(state.groups);
      setSnoozedTabs(state.snoozedTabs);
      setWorkspaces(state.workspaces);
      setBuddyConfig(state.buddyConfig);
      setThemeRaw(state.theme);
    });

    // Listen for external tab changes (user opens/closes tabs outside our UI)
    const unsub = bridge.onTabsChanged((newTabs, activeId) => {
      if (cancelled) return;
      setTabs(newTabs);
      setActiveTabIdRaw(activeId);
    });

    return () => {
      cancelled = true;
      unsub();
    };
  }, [isExtension]);

  return {
    tabs,
    activeTabId,
    groups,
    snoozedTabs,
    workspaces,
    buddyConfig,
    theme,
    setTabs,
    setActiveTabId,
    setGroups,
    setSnoozedTabs,
    setWorkspaces,
    setBuddyConfig: setBuddyConfigWrapped,
    setTheme,
    isExtension,
    bridge: bridgeRef.current,
  };
}
