/**
 * ContentApp — Root component for the floating content-script overlay
 *
 * Rendered directly into document.body on every page after onboarding completes.
 * FloatingBuddy positions itself with position:fixed, so it floats over the page.
 * All tab operations route through ContentBridge → chrome.runtime.sendMessage
 * → background service worker → chrome.tabs.* APIs.
 */

import { useState, useCallback, useEffect, useRef } from 'react';
import { FloatingBuddy, type BuddyConfig, type SnoozedTab, type Workspace } from './FloatingBuddy';
import { type Tab, type TabGroup } from './TabBar';
import { generateThought, getThoughtInterval, type TabContext } from './TabbyThoughts';
import { ContentBridge } from './ContentBridge';

export function ContentApp() {
  // ── Bridge ────────────────────────────────────────────────
  const bridgeRef = useRef<ContentBridge | null>(null);
  const [ready, setReady] = useState(false);

  // ── Tab State ─────────────────────────────────────────────
  const [tabs, setTabs] = useState<Tab[]>([]);
  const [activeTabId, setActiveTabId] = useState('');
  const [groups, setGroups] = useState<TabGroup[]>([]);
  const [snoozedTabs, setSnoozedTabs] = useState<SnoozedTab[]>([]);
  const [workspaces, setWorkspaces] = useState<Workspace[]>([]);
  const [buddyConfig, setBuddyConfigRaw] = useState<BuddyConfig>({
    color: '#A78BFA', size: 'medium', accessory: 'none',
    name: 'Tabby', cursor: 'pixel', trail: 'pixels',
  });
  const [theme, setThemeRaw] = useState<'light' | 'dark' | 'glassmorphism'>('light');

  // ── UI State ──────────────────────────────────────────────
  const [buddyMessage, setBuddyMessage] = useState('');
  const [showConfetti, setShowConfetti] = useState(false);
  const [tabbyLoading, setTabbyLoading] = useState(false);
  const [tabbyAlerting, setTabbyAlerting] = useState(false);
  const pendingThemeRef = useRef<'light' | 'dark' | 'glassmorphism' | null>(null);
  const lastActionMsgRef = useRef(0);


  // ── Init bridge ───────────────────────────────────────────
  useEffect(() => {
    const bridge = new ContentBridge();
    bridgeRef.current = bridge;

    bridge.init().then(state => {
      setTabs(state.tabs);
      setActiveTabId(state.activeTabId);
      setSnoozedTabs(state.snoozedTabs);
      setWorkspaces(state.workspaces);
      setBuddyConfigRaw(state.buddyConfig);
      setThemeRaw(state.theme);
      setReady(true);
    }).catch(() => {
      // Still show Tabby even if init fails
      setReady(true);
    });

    const unsub = bridge.onTabsChanged((newTabs, newActiveId) => {
      setTabs(newTabs);
      if (newActiveId) setActiveTabId(newActiveId);
    });

    return () => {
      unsub();
      bridge.dispose();
      bridgeRef.current = null;
    };
  }, []);

  const currentTab = tabs.find(t => t.id === activeTabId);

  const setActionMessage = useCallback((msg: string) => {
    lastActionMsgRef.current = Date.now();
    setBuddyMessage(msg);
  }, []);

  // ── TabbyThoughts ─────────────────────────────────────────
  const tabSwitchTimeRef = useRef(Date.now());
  const thoughtTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    tabSwitchTimeRef.current = Date.now();
    const t = setTimeout(() => {
      if (Date.now() - lastActionMsgRef.current < 5000 || !currentTab) return;
      const ctx: TabContext = {
        url: currentTab.url, title: currentTab.title,
        isAudible: /youtube|spotify|netflix/.test(currentTab.url),
        timeOnTab: 0, tabCount: tabs.length,
        pinnedCount: tabs.filter(t => t.pinned).length,
        snoozedCount: snoozedTabs.length,
        timeOfDay: new Date().getHours(), isNewTab: true,
      };
      const thought = generateThought(ctx);
      if (thought) setBuddyMessage(thought);
    }, 3000);
    return () => clearTimeout(t);
  }, [activeTabId]);

  useEffect(() => {
    if (!currentTab) return;
    const scheduleThought = () => {
      const interval = getThoughtInterval(currentTab.url);
      thoughtTimerRef.current = setTimeout(() => {
        if (Date.now() - lastActionMsgRef.current < 5000) { scheduleThought(); return; }
        const timeOnTab = Math.floor((Date.now() - tabSwitchTimeRef.current) / 1000);
        const ctx: TabContext = {
          url: currentTab.url, title: currentTab.title,
          isAudible: /youtube|spotify|netflix/.test(currentTab.url),
          timeOnTab, tabCount: tabs.length,
          pinnedCount: tabs.filter(t => t.pinned).length,
          snoozedCount: snoozedTabs.length,
          timeOfDay: new Date().getHours(), isNewTab: false,
        };
        const thought = generateThought(ctx);
        if (thought) setBuddyMessage(thought);
        scheduleThought();
      }, interval);
    };
    const startDelay = setTimeout(() => scheduleThought(), 8000);
    return () => {
      clearTimeout(startDelay);
      if (thoughtTimerRef.current) clearTimeout(thoughtTimerRef.current);
    };
  }, [activeTabId, currentTab?.url]);

  // ── Clutter detection ─────────────────────────────────────
  useEffect(() => {
    const ungrouped = tabs.filter(t => !t.groupId).length;
    if (ungrouped > 8 && groups.length === 0) {
      const t = setTimeout(() => {
        setTabbyAlerting(true);
        setActionMessage("Things are getting cluttered! Want me to organize?");
      }, 2000);
      return () => clearTimeout(t);
    }
    setTabbyAlerting(false);
  }, [tabs, groups.length]);

  // ── Handlers ──────────────────────────────────────────────
  const handleTabClick = useCallback((id: string) => {
    setActiveTabId(id);
    bridgeRef.current?.activateTab(id);
  }, []);

  const handleNewTab = useCallback(async () => {
    await bridgeRef.current?.createTab();
  }, []);

  const handleOrganize = useCallback(async () => {
    const result = await bridgeRef.current?.organizeTabs();
    if (result) { setTabs(result.tabs); setGroups(result.groups); }
    setActionMessage("All tidy! Tabs are grouped");
    setShowConfetti(true);
    setTimeout(() => setShowConfetti(false), 1500);
  }, []);

  const handleCloseDuplicates = useCallback(async () => {
    const count = await bridgeRef.current?.closeDuplicates() ?? 0;
    if (count === 0) { setActionMessage("No duplicates found!"); return; }
    setActionMessage(`Closed ${count} duplicate${count > 1 ? 's' : ''}!`);
    setShowConfetti(true);
    setTimeout(() => setShowConfetti(false), 1200);
  }, []);

  const handleCloseAll = useCallback(async () => {
    const newTab = await bridgeRef.current?.closeAllTabs();
    if (newTab) { setTabs([newTab]); setGroups([]); setActiveTabId(newTab.id); }
    setActionMessage("Fresh start!");
    setShowConfetti(true);
    setTimeout(() => setShowConfetti(false), 1200);
  }, []);

  const handleThemeChange = useCallback((newTheme: 'light' | 'dark' | 'glassmorphism') => {
    pendingThemeRef.current = newTheme;
    setTabbyLoading(true);
    // Theme is applied in handleLoadingComplete so the animation plays first,
    // then Tabby "reveals" the new look — the original intended sequence.
    // (No lag now that page-CSS theming is removed — setThemeRaw is instant.)
  }, []);

  const handleLoadingComplete = useCallback(() => {
    const newTheme = pendingThemeRef.current;
    if (newTheme) {
      // Reveal the new theme after the loading animation finishes
      setThemeRaw(newTheme);
      bridgeRef.current?.saveTheme(newTheme);

      const msgs: Record<string, string> = {
        light: "Looking fresh in Light mode!",
        dark: "Dark mode on — cosy!",
        glassmorphism: "Ooh, Glass mode — fancy!",
      };
      setActionMessage(msgs[newTheme]);
      pendingThemeRef.current = null;
    }
    setTabbyLoading(false);
  }, []);

  const handlePinTab = useCallback(async (id: string) => {
    await bridgeRef.current?.pinTab(id);
    const tab = tabs.find(t => t.id === id);
    setActionMessage(`Pinned "${tab?.title || 'tab'}"!`);
  }, [tabs]);

  const handleUnpinTab = useCallback(async (id: string) => {
    await bridgeRef.current?.unpinTab(id);
  }, []);

  const handleSnoozeTab = useCallback(async (id: string) => {
    const tab = tabs.find(t => t.id === id);
    if (!tab) return;
    await bridgeRef.current?.snoozeTab(id);
    setSnoozedTabs(await bridgeRef.current?.getSnoozedTabs() ?? []);
    setActionMessage(`Snoozed "${tab.title}" — sweet dreams!`);
  }, [tabs]);

  const handleSnoozeSuggested = useCallback(async () => {
    const count = await bridgeRef.current?.snoozeSuggested() ?? 0;
    if (count === 0) { setActionMessage("Nothing to snooze!"); return; }
    setSnoozedTabs(await bridgeRef.current?.getSnoozedTabs() ?? []);
    setActionMessage(`Snoozed ${count} inactive tabs!`);
    setShowConfetti(true);
    setTimeout(() => setShowConfetti(false), 1200);
  }, []);

  const handleWakeTab = useCallback(async (id: string) => {
    const snoozed = snoozedTabs.find(t => t.id === id);
    if (!snoozed) return;
    const newTab = await bridgeRef.current?.wakeTab(id);
    if (newTab) {
      setTabs(prev => [...prev, newTab]);
      setSnoozedTabs(prev => prev.filter(t => t.id !== id));
      setActiveTabId(newTab.id);
    }
    setActionMessage(`"${snoozed.title}" is back!`);
  }, [snoozedTabs]);

  const handleWakeAll = useCallback(async () => {
    if (snoozedTabs.length === 0) return;
    const newTabs = await bridgeRef.current?.wakeAll() ?? [];
    setTabs(prev => [...prev, ...newTabs]);
    setSnoozedTabs([]);
    setActionMessage(`Woke up ${newTabs.length} tabs!`);
    setShowConfetti(true);
    setTimeout(() => setShowConfetti(false), 1200);
  }, [snoozedTabs]);

  const handleSaveWorkspace = useCallback(async (name: string) => {
    const workspace = await bridgeRef.current?.saveWorkspace(name);
    if (workspace) setWorkspaces(prev => [workspace, ...prev]);
    setActionMessage(`Saved "${name}"!`);
    setShowConfetti(true);
    setTimeout(() => setShowConfetti(false), 1200);
  }, []);

  const handleRestoreWorkspace = useCallback(async (id: string) => {
    const workspace = workspaces.find(w => w.id === id);
    if (!workspace) return;
    const restoredTabs = await bridgeRef.current?.restoreWorkspace(id) ?? [];
    setTabs(restoredTabs);
    setGroups([]);
    if (restoredTabs.length > 0) setActiveTabId(restoredTabs[0].id);
    setActionMessage(`Restored "${workspace.name}"!`);
    setShowConfetti(true);
    setTimeout(() => setShowConfetti(false), 1500);
  }, [workspaces]);

  const handleDeleteWorkspace = useCallback(async (id: string) => {
    await bridgeRef.current?.deleteWorkspace(id);
    setWorkspaces(prev => prev.filter(w => w.id !== id));
    setActionMessage("Workspace deleted");
  }, []);

  const handleBuddyConfigChange: React.Dispatch<React.SetStateAction<BuddyConfig>> = useCallback(
    (action) => {
      setBuddyConfigRaw(prev => {
        const next = typeof action === 'function' ? action(prev) : action;
        bridgeRef.current?.saveBuddyConfig(next);
        return next;
      });
    }, []
  );

  // ── Render ────────────────────────────────────────────────
  if (!ready) return null;

  // data-buddy-container is a zero-size anchor element used by FloatingBuddy
  // to resolve the viewport rect via getBoundingClientRect(). It must NOT cover
  // the screen — the sprite itself is position:fixed and needs no wrapper.
  return (
    <div
      data-buddy-container
      style={{
        position: 'fixed',
        right: 0,
        bottom: 0,
        width: 0,
        height: 0,
        pointerEvents: 'none',
        zIndex: 2147483646,
        overflow: 'visible',
      }}
    >
      <FloatingBuddy
        config={buddyConfig}
        onChange={handleBuddyConfigChange}
        message={buddyMessage}
        showConfetti={showConfetti}
        onOrganize={handleOrganize}
        tabCount={tabs.length}
        onNewTab={handleNewTab}
        onCloseDuplicates={handleCloseDuplicates}
        onCloseAll={handleCloseAll}
        currentTheme={theme}
        onThemeChange={handleThemeChange}
        isLoading={tabbyLoading}
        onLoadingComplete={handleLoadingComplete}
        isAlerting={tabbyAlerting}
        tabs={tabs}
        activeTabId={activeTabId}
        onTabClick={handleTabClick}
        onPinTab={handlePinTab}
        onUnpinTab={handleUnpinTab}
        onSnoozeTab={handleSnoozeTab}
        onSnoozeSuggested={handleSnoozeSuggested}
        snoozedTabs={snoozedTabs}
        onWakeTab={handleWakeTab}
        onWakeAll={handleWakeAll}
        workspaces={workspaces}
        onSaveWorkspace={handleSaveWorkspace}
        onRestoreWorkspace={handleRestoreWorkspace}
        onDeleteWorkspace={handleDeleteWorkspace}
      />
    </div>
  );
}
