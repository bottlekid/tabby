import { useState, useCallback, useEffect, useRef } from 'react';
import { DndProvider } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';
import { motion, AnimatePresence } from 'motion/react';
import { BrowserWindow } from './BrowserWindow';
import { TabBar, type Tab, type TabGroup } from './TabBar';
import { FloatingBuddy, type BuddyConfig, type SnoozedTab, type Workspace } from './FloatingBuddy';
import { TabContent } from './TabContent';
import { generateThought, getThoughtInterval, type TabContext } from './TabbyThoughts';

// ════════════════════════════════════════════════════════════════
// Demo View — Full Browser Prototype (preserved)
// ════════════════════════════════════════════════════════════════
//
// This is the original full demo with BrowserWindow, TabBar,
// TabContent, and FloatingBuddy all together. Access via /demo.
// ════════════════════════════════════════════════════════════════

const FONT = "'Geist Mono', monospace";

const sampleTabs: Omit<Tab, 'id'>[] = [
  { title: 'Gmail - Inbox', url: 'mail.google.com', category: 'work' },
  { title: 'Google Docs', url: 'docs.google.com', category: 'work' },
  { title: 'Slack', url: 'slack.com', category: 'work' },
  { title: 'GitHub', url: 'github.com', category: 'work' },
  { title: 'Notion', url: 'notion.so', category: 'work' },
  { title: 'LinkedIn', url: 'linkedin.com', category: 'social' },
  { title: 'Wikipedia', url: 'wikipedia.org', category: 'research' },
  { title: 'Stack Overflow', url: 'stackoverflow.com', category: 'research' },
  { title: 'MDN Web Docs', url: 'developer.mozilla.org', category: 'research' },
  { title: 'ChatGPT', url: 'chatgpt.com', category: 'research' },
  { title: 'YouTube', url: 'youtube.com', category: 'fun' },
  { title: 'Netflix', url: 'netflix.com', category: 'fun' },
  { title: 'Spotify', url: 'spotify.com', category: 'fun' },
  { title: 'Reddit', url: 'reddit.com', category: 'social' },
  { title: 'Amazon', url: 'amazon.com', category: 'shopping' },
  { title: 'Twitter', url: 'twitter.com', category: 'social' },
  { title: 'Figma', url: 'figma.com', category: 'work' },
];

function generateId() {
  return Math.random().toString(36).substring(2, 11);
}

export function DemoView() {
  // ── State ───────────────────────────────────────────────────
  const [tabs, setTabs] = useState<Tab[]>(() => {
    const initialIndices = [0, 1, 2, 3, 4, 7, 9, 10, 12, 13, 14, 16];
    return initialIndices.map((i) => ({
      id: generateId(),
      ...sampleTabs[i],
      lastAccessed: Date.now() - Math.random() * 3600000,
    }));
  });
  const [activeTabId, setActiveTabId] = useState('');
  const [groups, setGroups] = useState<TabGroup[]>([]);
  const [theme, setTheme] = useState<'light' | 'dark' | 'glassmorphism'>('light');
  const [buddyMessage, setBuddyMessage] = useState('');
  const [showConfetti, setShowConfetti] = useState(false);
  const [tabbyLoading, setTabbyLoading] = useState(false);
  const pendingThemeRef = useRef<'light' | 'dark' | 'glassmorphism' | null>(null);
  const [tabbyAlerting, setTabbyAlerting] = useState(false);

  const [snoozedTabs, setSnoozedTabs] = useState<SnoozedTab[]>([]);
  const [workspaces, setWorkspaces] = useState<Workspace[]>([]);

  useEffect(() => {
    if (tabs.length > 0 && !activeTabId) {
      setActiveTabId(tabs[0].id);
    }
  }, [tabs, activeTabId]);

  const [buddyConfig, setBuddyConfig] = useState<BuddyConfig>({
    color: '#A78BFA',
    size: 'medium',
    accessory: 'none',
    name: 'Tabby',
    cursor: 'pixel',
    trail: 'pixels',
  });

  const currentTab = tabs.find((t) => t.id === activeTabId);

  const handleTabClick = useCallback((id: string) => {
    setActiveTabId(id);
    setTabs(prev => prev.map(t => t.id === id ? { ...t, lastAccessed: Date.now() } : t));
  }, []);

  // ── Tabby Context-Aware Thoughts ──────────────────────────
  const tabSwitchTimeRef = useRef(Date.now());
  const thoughtTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastActionMessageRef = useRef(0);

  useEffect(() => {
    tabSwitchTimeRef.current = Date.now();
    const arrivalTimer = setTimeout(() => {
      if (Date.now() - lastActionMessageRef.current < 5000) return;
      if (!currentTab) return;
      const ctx: TabContext = {
        url: currentTab.url, title: currentTab.title,
        isAudible: currentTab.url.includes('youtube') || currentTab.url.includes('spotify') || currentTab.url.includes('netflix'),
        timeOnTab: 0, tabCount: tabs.length,
        pinnedCount: tabs.filter(t => t.pinned).length,
        snoozedCount: snoozedTabs.length,
        timeOfDay: new Date().getHours(), isNewTab: true,
      };
      const thought = generateThought(ctx);
      if (thought) setBuddyMessage(thought);
    }, 3000);
    return () => clearTimeout(arrivalTimer);
  }, [activeTabId]);

  useEffect(() => {
    if (!currentTab) return;
    const scheduleThought = () => {
      const interval = getThoughtInterval(currentTab.url);
      thoughtTimerRef.current = setTimeout(() => {
        if (Date.now() - lastActionMessageRef.current < 5000) { scheduleThought(); return; }
        const timeOnTab = Math.floor((Date.now() - tabSwitchTimeRef.current) / 1000);
        const ctx: TabContext = {
          url: currentTab.url, title: currentTab.title,
          isAudible: currentTab.url.includes('youtube') || currentTab.url.includes('spotify') || currentTab.url.includes('netflix'),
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
    return () => { clearTimeout(startDelay); if (thoughtTimerRef.current) clearTimeout(thoughtTimerRef.current); };
  }, [activeTabId, currentTab?.url]);

  const setActionMessage = useCallback((msg: string) => {
    lastActionMessageRef.current = Date.now();
    setBuddyMessage(msg);
  }, []);

  // ── Tab Clutter Detection ─────────────────────────────────
  useEffect(() => {
    const ungroupedCount = tabs.filter((t) => !t.groupId).length;
    if (ungroupedCount > 8 && groups.length === 0) {
      const timer = setTimeout(() => {
        setTabbyAlerting(true);
        setActionMessage("Things are getting cluttered! Want me to organize?");
      }, 2000);
      return () => clearTimeout(timer);
    } else { setTabbyAlerting(false); }
  }, [tabs, groups.length]);

  // ── Tab Management Handlers ───────────────────────────────
  const handleNewTab = useCallback(() => {
    const randomTab = sampleTabs[Math.floor(Math.random() * sampleTabs.length)];
    const newTab: Tab = { id: generateId(), ...randomTab, lastAccessed: Date.now() };
    setTabs((prev) => [...prev, newTab]);
    setActiveTabId(newTab.id);
  }, []);

  const handleTabClose = useCallback((id: string) => {
    setTabs((prev) => {
      const newTabs = prev.filter((tab) => tab.id !== id);
      if (activeTabId === id && newTabs.length > 0) setActiveTabId(newTabs[0].id);
      return newTabs;
    });
    setGroups((prev) => {
      const remainingTabs = tabs.filter((t) => t.id !== id);
      return prev.filter((group) => remainingTabs.some((t) => t.groupId === group.id));
    });
  }, [activeTabId, tabs]);

  const handleTabMove = useCallback((dragIndex: number, hoverIndex: number) => {
    setTabs((prev) => {
      const newTabs = [...prev];
      const [removed] = newTabs.splice(dragIndex, 1);
      newTabs.splice(hoverIndex, 0, removed);
      return newTabs;
    });
  }, []);

  const handleOrganize = useCallback(() => {
    const categoryNames: Record<string, string> = {
      work: 'Work', research: 'Research', fun: 'Fun', shopping: 'Shopping', social: 'Social',
    };
    const categoriesPresent = new Set(tabs.map((t) => t.category).filter(Boolean));
    const newGroups: TabGroup[] = [];
    const groupIdMap: Record<string, string> = {};
    categoriesPresent.forEach((cat) => {
      if (!cat) return;
      const gid = generateId();
      groupIdMap[cat] = gid;
      newGroups.push({ id: gid, name: categoryNames[cat] || cat, color: cat, collapsed: false });
    });
    const updatedTabs = tabs.map((tab) => ({ ...tab, groupId: tab.category ? groupIdMap[tab.category] : undefined }));
    const categoryOrder = ['work', 'research', 'fun', 'social', 'shopping'];
    updatedTabs.sort((a, b) => {
      if (a.pinned && !b.pinned) return -1;
      if (!a.pinned && b.pinned) return 1;
      return (a.category ? categoryOrder.indexOf(a.category) : 999) - (b.category ? categoryOrder.indexOf(b.category) : 999);
    });
    setGroups(newGroups);
    setTabs(updatedTabs);
    setActionMessage("All tidy! Tabs are grouped \u2014 click labels to collapse");
    setShowConfetti(true);
    setTimeout(() => setShowConfetti(false), 1500);
  }, [tabs]);

  const handleToggleGroup = useCallback((groupId: string) => {
    setGroups((prev) => prev.map((group) => group.id === groupId ? { ...group, collapsed: !group.collapsed } : group));
  }, []);

  const handleCloseDuplicates = useCallback(() => {
    const seen = new Map<string, string>();
    const duplicateIds: string[] = [];
    tabs.forEach((tab) => { if (seen.has(tab.url)) duplicateIds.push(tab.id); else seen.set(tab.url, tab.id); });
    if (duplicateIds.length === 0) { setActionMessage("No duplicates found! Already tidy"); return; }
    setTabs((prev) => prev.filter((tab) => !duplicateIds.includes(tab.id)));
    if (duplicateIds.includes(activeTabId)) {
      const remaining = tabs.filter((tab) => !duplicateIds.includes(tab.id));
      if (remaining.length > 0) setActiveTabId(remaining[0].id);
    }
    setActionMessage(`Closed ${duplicateIds.length} duplicate${duplicateIds.length > 1 ? 's' : ''}!`);
    setShowConfetti(true);
    setTimeout(() => setShowConfetti(false), 1200);
  }, [tabs, activeTabId]);

  const handleCloseAll = useCallback(() => {
    const newTab: Tab = { id: generateId(), title: 'New Tab', url: 'tabstack.app', category: 'work', lastAccessed: Date.now() };
    setTabs([newTab]);
    setGroups([]);
    setActiveTabId(newTab.id);
    setActionMessage("Fresh start! Ready for a new adventure");
    setShowConfetti(true);
    setTimeout(() => setShowConfetti(false), 1200);
  }, []);

  const handleThemeChange = useCallback((newTheme: 'light' | 'dark' | 'glassmorphism') => {
    pendingThemeRef.current = newTheme;
    setTabbyLoading(true);
  }, []);

  const handleLoadingComplete = useCallback(() => {
    const newTheme = pendingThemeRef.current;
    if (newTheme) {
      setTheme(newTheme);
      const themeMessages: Record<string, string> = { light: "Switched to Light mode!", dark: "Dark mode activated!", glassmorphism: "Ooh, Glass mode! So pretty" };
      setActionMessage(themeMessages[newTheme]);
      pendingThemeRef.current = null;
    }
    setTabbyLoading(false);
  }, []);

  // ── Pin Handlers ──────────────────────────────────────────
  const handlePinTab = useCallback((id: string) => {
    setTabs(prev => {
      const updated = prev.map(t => t.id === id ? { ...t, pinned: true, groupId: undefined } : t);
      const pinned = updated.filter(t => t.pinned);
      const unpinned = updated.filter(t => !t.pinned);
      return [...pinned, ...unpinned];
    });
    const tab = tabs.find(t => t.id === id);
    setActionMessage(`Pinned "${tab?.title || 'tab'}" \u2014 locked to the left!`);
  }, [tabs]);

  const handleUnpinTab = useCallback((id: string) => {
    setTabs(prev => prev.map(t => t.id === id ? { ...t, pinned: false } : t));
    const tab = tabs.find(t => t.id === id);
    setActionMessage(`Unpinned "${tab?.title || 'tab'}"`);
  }, [tabs]);

  // ── Snooze Handlers ───────────────────────────────────────
  const handleSnoozeTab = useCallback((id: string) => {
    const tab = tabs.find(t => t.id === id);
    if (!tab) return;
    setSnoozedTabs(prev => [...prev, { id: tab.id, title: tab.title, url: tab.url, snoozedAt: Date.now(), category: tab.category }]);
    setTabs(prev => {
      const newTabs = prev.filter(t => t.id !== id);
      if (activeTabId === id && newTabs.length > 0) setActiveTabId(newTabs[0].id);
      return newTabs;
    });
    setActionMessage(`Snoozed "${tab.title}" \u2014 sweet dreams!`);
  }, [tabs, activeTabId]);

  const handleSnoozeSuggested = useCallback(() => {
    const candidates = tabs.filter(t => !t.pinned && t.id !== activeTabId)
      .sort((a, b) => (a.lastAccessed || 0) - (b.lastAccessed || 0)).slice(0, 3);
    if (candidates.length === 0) { setActionMessage("All tabs look active! Nothing to snooze"); return; }
    const snoozedIds = candidates.map(t => t.id);
    setSnoozedTabs(prev => [...prev, ...candidates.map(t => ({ id: t.id, title: t.title, url: t.url, snoozedAt: Date.now(), category: t.category }))]);
    setTabs(prev => prev.filter(t => !snoozedIds.includes(t.id)));
    setActionMessage(`Snoozed ${candidates.length} inactive tabs! Much cleaner`);
    setShowConfetti(true);
    setTimeout(() => setShowConfetti(false), 1200);
  }, [tabs, activeTabId]);

  const handleWakeTab = useCallback((id: string) => {
    const snoozed = snoozedTabs.find(t => t.id === id);
    if (!snoozed) return;
    const newTab: Tab = { id: generateId(), title: snoozed.title, url: snoozed.url, category: snoozed.category, lastAccessed: Date.now() };
    setTabs(prev => [...prev, newTab]);
    setSnoozedTabs(prev => prev.filter(t => t.id !== id));
    setActiveTabId(newTab.id);
    setActionMessage(`"${snoozed.title}" is back!`);
  }, [snoozedTabs]);

  const handleWakeAll = useCallback(() => {
    if (snoozedTabs.length === 0) return;
    const newTabs = snoozedTabs.map(s => ({ id: generateId(), title: s.title, url: s.url, category: s.category, lastAccessed: Date.now() }));
    setTabs(prev => [...prev, ...newTabs]);
    setSnoozedTabs([]);
    setActionMessage(`Woke up ${newTabs.length} tabs! Rise and shine`);
    setShowConfetti(true);
    setTimeout(() => setShowConfetti(false), 1200);
  }, [snoozedTabs]);

  // ── Workspace Handlers ────────────────────────────────────
  const handleSaveWorkspace = useCallback((name: string) => {
    const workspace: Workspace = { id: generateId(), name, tabCount: tabs.length, savedAt: Date.now(), tabs: tabs.map(t => ({ title: t.title, url: t.url, category: t.category })) };
    setWorkspaces(prev => [workspace, ...prev]);
    setActionMessage(`Saved "${name}" with ${tabs.length} tabs!`);
    setShowConfetti(true);
    setTimeout(() => setShowConfetti(false), 1200);
  }, [tabs]);

  const handleRestoreWorkspace = useCallback((id: string) => {
    const workspace = workspaces.find(w => w.id === id);
    if (!workspace) return;
    const restoredTabs = workspace.tabs.map(t => ({ id: generateId(), title: t.title, url: t.url, category: t.category, lastAccessed: Date.now() }));
    setTabs(restoredTabs);
    setGroups([]);
    if (restoredTabs.length > 0) setActiveTabId(restoredTabs[0].id);
    setActionMessage(`Restored "${workspace.name}" \u2014 ${restoredTabs.length} tabs loaded!`);
    setShowConfetti(true);
    setTimeout(() => setShowConfetti(false), 1500);
  }, [workspaces]);

  const handleDeleteWorkspace = useCallback((id: string) => {
    setWorkspaces(prev => prev.filter(w => w.id !== id));
    setActionMessage("Workspace deleted");
  }, []);

  const currentUrl = currentTab?.url || 'tabstack.app';

  return (
    <DndProvider backend={HTML5Backend}>
      <div className="w-full h-screen overflow-hidden relative">
        {/* Back to extension view */}
        <a
          href="/"
          style={{
            position: 'absolute',
            top: 8, left: 12,
            fontFamily: FONT,
            fontSize: '10px',
            color: '#9b9a97',
            textDecoration: 'none',
            cursor: 'inherit',
            zIndex: 9999,
            padding: '2px 8px',
            borderRadius: '4px',
            background: 'rgba(255,255,255,0.8)',
            border: '1px solid rgba(55,53,47,0.06)',
          }}
        >
          ← Extension View
        </a>

        <BrowserWindow theme={theme} url={currentUrl}>
          <div className="flex flex-col h-full relative">
            <TabBar
              tabs={tabs}
              groups={groups}
              activeTabId={activeTabId}
              onTabClick={handleTabClick}
              onTabClose={handleTabClose}
              onTabMove={handleTabMove}
              onNewTab={handleNewTab}
              onToggleGroup={handleToggleGroup}
              theme={theme}
            />

            <div className="flex-1 relative" data-buddy-container>
              <div className="absolute inset-0 overflow-hidden">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeTabId}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.15 }}
                    className="absolute inset-0"
                  >
                    {currentTab ? (
                      <TabContent url={currentTab.url} title={currentTab.title} theme={theme} />
                    ) : (
                      <div className="h-full flex items-center justify-center bg-gray-50">
                        <p className="text-gray-400 text-sm">No tab selected</p>
                      </div>
                    )}
                  </motion.div>
                </AnimatePresence>
              </div>

              <FloatingBuddy
                config={buddyConfig}
                onChange={setBuddyConfig}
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
          </div>
        </BrowserWindow>
      </div>
    </DndProvider>
  );
}
