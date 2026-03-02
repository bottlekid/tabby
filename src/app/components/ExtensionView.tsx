import { useState, useCallback, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { FloatingBuddy, type BuddyConfig, type SnoozedTab, type Workspace } from './FloatingBuddy';
import { type Tab, type TabGroup } from './TabBar';
import { generateThought, getThoughtInterval, type TabContext } from './TabbyThoughts';
import { PermissionsOnboarding } from './PermissionsOnboarding';
import { isChromeExtension, RealChromeBridge } from './ChromeBridge';

// ════════════════════════════════════════════════════════════════
// Extension View — Chrome Side Panel Experience
// ════════════════════════════════════════════════════════════════
//
// This is what the real Chrome extension would look like:
// - No browser window chrome (the real browser IS the chrome)
// - No tab bar (chrome.tabs manages real tabs)
// - Just Tabby floating on a clean canvas
// - Permissions onboarding on first launch
//
// In a real extension, tab data comes from chrome.tabs API.
// Here we simulate it with the same sample data for preview.
// ════════════════════════════════════════════════════════════════

const FONT = "'Geist Mono', monospace";

function generateId() {
  return Math.random().toString(36).substring(2, 11);
}

// Simulated chrome.tabs data — in the real extension, this comes from
// chrome.tabs.query({ currentWindow: true })
const SIMULATED_TABS: Omit<Tab, 'id'>[] = [
  { title: 'Gmail - Inbox', url: 'mail.google.com', category: 'work' },
  { title: 'Google Docs', url: 'docs.google.com', category: 'work' },
  { title: 'Slack', url: 'slack.com', category: 'work' },
  { title: 'GitHub', url: 'github.com', category: 'work' },
  { title: 'Notion', url: 'notion.so', category: 'work' },
  { title: 'Wikipedia', url: 'wikipedia.org', category: 'research' },
  { title: 'Stack Overflow', url: 'stackoverflow.com', category: 'research' },
  { title: 'ChatGPT', url: 'chatgpt.com', category: 'research' },
  { title: 'YouTube', url: 'youtube.com', category: 'fun' },
  { title: 'Spotify', url: 'spotify.com', category: 'fun' },
  { title: 'Reddit', url: 'reddit.com', category: 'social' },
  { title: 'Amazon', url: 'amazon.com', category: 'shopping' },
  { title: 'Twitter', url: 'twitter.com', category: 'social' },
  { title: 'Figma', url: 'figma.com', category: 'work' },
];

export function ExtensionView() {
  // ── Permissions State ─────────────────────────────────────
  const [permissionsGranted, setPermissionsGranted] = useState(() => {
    try {
      return localStorage.getItem('tabstack-permissions') === 'granted';
    } catch {
      return false;
    }
  });

  const handlePermissionsComplete = useCallback(() => {
    setPermissionsGranted(true);
    try {
      localStorage.setItem('tabstack-permissions', 'granted');
    } catch {}
  }, []);

  // ── Chrome Bridge (extension mode only) ───────────────────
  const [isExtension] = useState(() => isChromeExtension());
  const bridgeRef = useRef<RealChromeBridge | null>(null);

  // ── Tab State ─────────────────────────────────────────────
  // Dev/preview: uses SIMULATED_TABS. Extension: overwritten by bridge.init()
  const [tabs, setTabs] = useState<Tab[]>(() =>
    SIMULATED_TABS.map(t => ({
      id: generateId(),
      ...t,
      lastAccessed: Date.now() - Math.random() * 3600000,
    }))
  );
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

  const [buddyConfig, setBuddyConfig] = useState<BuddyConfig>({
    color: '#A78BFA',
    size: 'medium',
    accessory: 'none',
    name: 'Tabby',
    cursor: 'pixel',
    trail: 'pixels',
  });

  useEffect(() => {
    if (tabs.length > 0 && !activeTabId) setActiveTabId(tabs[0].id);
  }, [tabs, activeTabId]);

  // ── Bridge Init (extension mode only) ─────────────────────
  useEffect(() => {
    if (!isExtension) return;

    const bridge = new RealChromeBridge();
    bridgeRef.current = bridge;

    // Load real tab data from Chrome
    bridge.init().then(state => {
      setTabs(state.tabs);
      setActiveTabId(state.activeTabId);
      setSnoozedTabs(state.snoozedTabs);
      setWorkspaces(state.workspaces);
      setBuddyConfig(state.buddyConfig);
      setTheme(state.theme);
    }).catch(console.error);

    // Live-sync when user opens/closes/moves tabs outside our UI
    const unsub = bridge.onTabsChanged((newTabs, newActiveId) => {
      setTabs(newTabs);
      if (newActiveId) setActiveTabId(newActiveId);
    });

    return () => {
      unsub();
      bridge.dispose();
      bridgeRef.current = null;
    };
  }, [isExtension]);

  const currentTab = tabs.find(t => t.id === activeTabId);

  const handleTabClick = useCallback((id: string) => {
    setActiveTabId(id);
    if (bridgeRef.current) {
      bridgeRef.current.activateTab(id); // switch active tab in Chrome
    } else {
      setTabs(prev => prev.map(t => t.id === id ? { ...t, lastAccessed: Date.now() } : t));
    }
  }, []);

  // ── Tabby Thoughts ────────────────────────────────────────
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
        isAudible: /youtube|spotify|netflix/.test(currentTab.url),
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
    return () => { clearTimeout(startDelay); if (thoughtTimerRef.current) clearTimeout(thoughtTimerRef.current); };
  }, [activeTabId, currentTab?.url]);

  const setActionMessage = useCallback((msg: string) => {
    lastActionMessageRef.current = Date.now();
    setBuddyMessage(msg);
  }, []);

  // ── Clutter Detection ─────────────────────────────────────
  useEffect(() => {
    const ungroupedCount = tabs.filter(t => !t.groupId).length;
    if (ungroupedCount > 8 && groups.length === 0) {
      const timer = setTimeout(() => {
        setTabbyAlerting(true);
        setActionMessage("Things are getting cluttered! Want me to organize?");
      }, 2000);
      return () => clearTimeout(timer);
    } else { setTabbyAlerting(false); }
  }, [tabs, groups.length]);

  // ── Handlers ──────────────────────────────────────────────
  const handleNewTab = useCallback(async () => {
    if (bridgeRef.current) {
      await bridgeRef.current.createTab(); // tabs update via onTabsChanged listener
    } else {
      const randomTab = SIMULATED_TABS[Math.floor(Math.random() * SIMULATED_TABS.length)];
      const newTab: Tab = { id: generateId(), ...randomTab, lastAccessed: Date.now() };
      setTabs(prev => [...prev, newTab]);
      setActiveTabId(newTab.id);
    }
  }, []);

  const handleOrganize = useCallback(async () => {
    if (bridgeRef.current) {
      const result = await bridgeRef.current.organizeTabs(); // creates real Chrome tab groups
      setTabs(result.tabs);
      setGroups(result.groups);
    } else {
      const NAMED_LABELS: Record<string, string> = {
        work: 'Work', research: 'Research', fun: 'Fun', shopping: 'Shopping', social: 'Social',
      };
      const categoryOrder = ['work', 'research', 'fun', 'social', 'shopping'];
      const newGroups: TabGroup[] = [];
      const groupIdMap: Record<string, string> = {};

      // Named categories
      const namedCats = [...new Set(tabs.filter(t => !t.pinned && t.category && t.category in NAMED_LABELS).map(t => t.category!))];
      namedCats.forEach(cat => {
        const gid = generateId();
        groupIdMap[cat] = gid;
        newGroups.push({ id: gid, name: NAMED_LABELS[cat], color: cat, collapsed: false });
      });

      // Domain sub-grouping for "other" tabs
      const extractDomain = (url: string) => {
        try {
          const h = new URL(url).hostname.replace(/^www\./, '');
          const p = h.split('.');
          return p.length >= 2 ? p.slice(-2).join('.') : h;
        } catch { return ''; }
      };
      const otherTabs = tabs.filter(t => !t.pinned && (!t.category || !(t.category in NAMED_LABELS)));
      const byDomain = new Map<string, typeof tabs>();
      otherTabs.forEach(tab => {
        const d = extractDomain(tab.url);
        if (!d) return;
        byDomain.set(d, [...(byDomain.get(d) ?? []), tab]);
      });
      const soloTabIds = new Set<string>();
      byDomain.forEach((domTabs, domain) => {
        if (domTabs.length >= 2) {
          const gid = generateId();
          const label = domain.split('.')[0];
          const name = label.charAt(0).toUpperCase() + label.slice(1);
          groupIdMap[domain] = gid;
          newGroups.push({ id: gid, name, color: 'other', collapsed: false });
        } else {
          domTabs.forEach(t => soloTabIds.add(t.id));
        }
      });
      if (soloTabIds.size > 0) {
        const gid = generateId();
        groupIdMap['__solo__'] = gid;
        newGroups.push({ id: gid, name: 'Other', color: 'other', collapsed: false });
      }

      const updatedTabs = tabs.map(tab => {
        if (tab.pinned) return tab;
        if (tab.category && tab.category in NAMED_LABELS) return { ...tab, groupId: groupIdMap[tab.category] };
        const d = extractDomain(tab.url);
        if (d && groupIdMap[d]) return { ...tab, groupId: groupIdMap[d] };
        if (soloTabIds.has(tab.id)) return { ...tab, groupId: groupIdMap['__solo__'] };
        return tab;
      });
      updatedTabs.sort((a, b) => {
        if (a.pinned && !b.pinned) return -1;
        if (!a.pinned && b.pinned) return 1;
        const ai = a.category ? categoryOrder.indexOf(a.category) : 999;
        const bi = b.category ? categoryOrder.indexOf(b.category) : 999;
        return ai - bi;
      });
      setGroups(newGroups);
      setTabs(updatedTabs);
    }
    setActionMessage("All tidy! Tabs are grouped \u2014 click labels to collapse");
    setShowConfetti(true);
    setTimeout(() => setShowConfetti(false), 1500);
  }, [tabs]);

  const handleCloseDuplicates = useCallback(async () => {
    if (bridgeRef.current) {
      const count = await bridgeRef.current.closeDuplicates();
      if (count === 0) { setActionMessage("No duplicates found! Already tidy"); return; }
      setActionMessage(`Closed ${count} duplicate${count > 1 ? 's' : ''}!`);
    } else {
      const seen = new Map<string, string>();
      const dupeIds: string[] = [];
      tabs.forEach(tab => { if (seen.has(tab.url)) dupeIds.push(tab.id); else seen.set(tab.url, tab.id); });
      if (dupeIds.length === 0) { setActionMessage("No duplicates found! Already tidy"); return; }
      setTabs(prev => prev.filter(tab => !dupeIds.includes(tab.id)));
      if (dupeIds.includes(activeTabId)) {
        const remaining = tabs.filter(tab => !dupeIds.includes(tab.id));
        if (remaining.length > 0) setActiveTabId(remaining[0].id);
      }
      setActionMessage(`Closed ${dupeIds.length} duplicate${dupeIds.length > 1 ? 's' : ''}!`);
    }
    setShowConfetti(true);
    setTimeout(() => setShowConfetti(false), 1200);
  }, [tabs, activeTabId]);

  const handleCloseAll = useCallback(async () => {
    if (bridgeRef.current) {
      const newTab = await bridgeRef.current.closeAllTabs(); // opens chrome://newtab, closes rest
      setTabs([newTab]);
      setGroups([]);
      setActiveTabId(newTab.id);
    } else {
      const newTab: Tab = { id: generateId(), title: 'New Tab', url: 'tabstack.app', category: 'work', lastAccessed: Date.now() };
      setTabs([newTab]);
      setGroups([]);
      setActiveTabId(newTab.id);
    }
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
      bridgeRef.current?.saveTheme(newTheme); // persist in chrome.storage.sync
      const msgs: Record<string, string> = { light: "Switched to Light mode!", dark: "Dark mode activated!", glassmorphism: "Ooh, Glass mode! So pretty" };
      setActionMessage(msgs[newTheme]);
      pendingThemeRef.current = null;
    }
    setTabbyLoading(false);
  }, []);

  const handlePinTab = useCallback(async (id: string) => {
    const tab = tabs.find(t => t.id === id);
    if (bridgeRef.current) {
      await bridgeRef.current.pinTab(id); // chrome.tabs.update pinned:true
    } else {
      setTabs(prev => {
        const updated = prev.map(t => t.id === id ? { ...t, pinned: true, groupId: undefined } : t);
        return [...updated.filter(t => t.pinned), ...updated.filter(t => !t.pinned)];
      });
    }
    setActionMessage(`Pinned "${tab?.title || 'tab'}" \u2014 locked to the left!`);
  }, [tabs]);

  const handleUnpinTab = useCallback(async (id: string) => {
    const tab = tabs.find(t => t.id === id);
    if (bridgeRef.current) {
      await bridgeRef.current.unpinTab(id); // chrome.tabs.update pinned:false
    } else {
      setTabs(prev => prev.map(t => t.id === id ? { ...t, pinned: false } : t));
    }
    setActionMessage(`Unpinned "${tab?.title || 'tab'}"`);
  }, [tabs]);

  const handleSnoozeTab = useCallback(async (id: string) => {
    const tab = tabs.find(t => t.id === id);
    if (!tab) return;
    if (bridgeRef.current) {
      await bridgeRef.current.snoozeTab(id); // saves to chrome.storage, removes tab, sets alarm
      setSnoozedTabs(await bridgeRef.current.getSnoozedTabs());
    } else {
      setSnoozedTabs(prev => [...prev, { id: tab.id, title: tab.title, url: tab.url, snoozedAt: Date.now(), category: tab.category }]);
      setTabs(prev => {
        const newTabs = prev.filter(t => t.id !== id);
        if (activeTabId === id && newTabs.length > 0) setActiveTabId(newTabs[0].id);
        return newTabs;
      });
    }
    setActionMessage(`Snoozed "${tab.title}" \u2014 sweet dreams!`);
  }, [tabs, activeTabId]);

  const handleSnoozeSuggested = useCallback(async () => {
    if (bridgeRef.current) {
      const count = await bridgeRef.current.snoozeSuggested();
      if (count === 0) { setActionMessage("All tabs look active! Nothing to snooze"); return; }
      setSnoozedTabs(await bridgeRef.current.getSnoozedTabs());
      setActionMessage(`Snoozed ${count} inactive tabs! Much cleaner`);
    } else {
      const candidates = tabs.filter(t => !t.pinned && t.id !== activeTabId)
        .sort((a, b) => (a.lastAccessed || 0) - (b.lastAccessed || 0)).slice(0, 3);
      if (candidates.length === 0) { setActionMessage("All tabs look active! Nothing to snooze"); return; }
      const snoozedIds = candidates.map(t => t.id);
      setSnoozedTabs(prev => [...prev, ...candidates.map(t => ({ id: t.id, title: t.title, url: t.url, snoozedAt: Date.now(), category: t.category }))]);
      setTabs(prev => prev.filter(t => !snoozedIds.includes(t.id)));
      setActionMessage(`Snoozed ${candidates.length} inactive tabs! Much cleaner`);
    }
    setShowConfetti(true);
    setTimeout(() => setShowConfetti(false), 1200);
  }, [tabs, activeTabId]);

  const handleWakeTab = useCallback(async (id: string) => {
    const snoozed = snoozedTabs.find(t => t.id === id);
    if (!snoozed) return;
    if (bridgeRef.current) {
      const newTab = await bridgeRef.current.wakeTab(id); // opens tab in Chrome, removes from storage
      setTabs(prev => [...prev, newTab]);
      setSnoozedTabs(prev => prev.filter(t => t.id !== id));
      setActiveTabId(newTab.id);
    } else {
      const newTab: Tab = { id: generateId(), title: snoozed.title, url: snoozed.url, category: snoozed.category, lastAccessed: Date.now() };
      setTabs(prev => [...prev, newTab]);
      setSnoozedTabs(prev => prev.filter(t => t.id !== id));
      setActiveTabId(newTab.id);
    }
    setActionMessage(`"${snoozed.title}" is back!`);
  }, [snoozedTabs]);

  const handleWakeAll = useCallback(async () => {
    if (snoozedTabs.length === 0) return;
    if (bridgeRef.current) {
      const newTabs = await bridgeRef.current.wakeAll(); // opens all snoozed tabs in Chrome
      setTabs(prev => [...prev, ...newTabs]);
      setSnoozedTabs([]);
      setActionMessage(`Woke up ${newTabs.length} tabs! Rise and shine`);
    } else {
      const newTabs = snoozedTabs.map(s => ({ id: generateId(), title: s.title, url: s.url, category: s.category, lastAccessed: Date.now() }));
      setTabs(prev => [...prev, ...newTabs]);
      setSnoozedTabs([]);
      setActionMessage(`Woke up ${newTabs.length} tabs! Rise and shine`);
    }
    setShowConfetti(true);
    setTimeout(() => setShowConfetti(false), 1200);
  }, [snoozedTabs]);

  const handleSaveWorkspace = useCallback(async (name: string) => {
    if (bridgeRef.current) {
      const workspace = await bridgeRef.current.saveWorkspace(name); // saves to chrome.storage.local
      setWorkspaces(prev => [workspace, ...prev]);
      setActionMessage(`Saved "${name}" with ${tabs.length} tabs!`);
    } else {
      const workspace: Workspace = { id: generateId(), name, tabCount: tabs.length, savedAt: Date.now(), tabs: tabs.map(t => ({ title: t.title, url: t.url, category: t.category })) };
      setWorkspaces(prev => [workspace, ...prev]);
      setActionMessage(`Saved "${name}" with ${tabs.length} tabs!`);
    }
    setShowConfetti(true);
    setTimeout(() => setShowConfetti(false), 1200);
  }, [tabs]);

  const handleRestoreWorkspace = useCallback(async (id: string) => {
    const workspace = workspaces.find(w => w.id === id);
    if (!workspace) return;
    if (bridgeRef.current) {
      const restoredTabs = await bridgeRef.current.restoreWorkspace(id); // opens tabs in Chrome
      setTabs(restoredTabs);
      setGroups([]);
      if (restoredTabs.length > 0) setActiveTabId(restoredTabs[0].id);
    } else {
      const restoredTabs = workspace.tabs.map(t => ({ id: generateId(), title: t.title, url: t.url, category: t.category, lastAccessed: Date.now() }));
      setTabs(restoredTabs);
      setGroups([]);
      if (restoredTabs.length > 0) setActiveTabId(restoredTabs[0].id);
    }
    setActionMessage(`Restored "${workspace.name}" \u2014 ${workspace.tabCount} tabs loaded!`);
    setShowConfetti(true);
    setTimeout(() => setShowConfetti(false), 1500);
  }, [workspaces]);

  const handleDeleteWorkspace = useCallback(async (id: string) => {
    if (bridgeRef.current) {
      await bridgeRef.current.deleteWorkspace(id); // removes from chrome.storage.local
    }
    setWorkspaces(prev => prev.filter(w => w.id !== id));
    setActionMessage("Workspace deleted");
  }, []);

  // ── Theme backgrounds ─────────────────────────────────────
  const bgMap: Record<string, string> = {
    light: '#fafaf9',
    dark: '#1a1a1a',
    glassmorphism: '#0f0f17',
  };

  // ── Render ────────────────────────────────────────────────
  if (!permissionsGranted) {
    return <PermissionsOnboarding onComplete={handlePermissionsComplete} />;
  }

  return (
    <div data-buddy-container style={{
      width: '100%', height: '100vh',
      background: bgMap[theme] || bgMap.light,
      position: 'relative',
      overflow: 'hidden',
      transition: 'background 400ms ease',
    }}>
      {/* Subtle grid pattern */}
      <div style={{
        position: 'absolute', inset: 0,
        backgroundImage: theme === 'light'
          ? 'radial-gradient(circle, rgba(55,53,47,0.04) 1px, transparent 1px)'
          : 'radial-gradient(circle, rgba(255,255,255,0.03) 1px, transparent 1px)',
        backgroundSize: '24px 24px',
        pointerEvents: 'none',
      }} />

      {/* Status bar */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        style={{
          position: 'absolute',
          top: 16, left: '50%', transform: 'translateX(-50%)',
          fontFamily: FONT,
          fontSize: '11px',
          color: theme === 'light' ? '#9b9a97' : 'rgba(255,255,255,0.35)',
          display: 'flex',
          alignItems: 'center',
          gap: '6px',
          zIndex: 10,
          pointerEvents: 'none',
          userSelect: 'none',
        }}
      >
        <span style={{
          width: 6, height: 6, borderRadius: '50%',
          background: '#34d399',
          boxShadow: '0 0 6px rgba(52,211,153,0.4)',
        }} />
        Tabstack Extension Preview
      </motion.div>

      {/* Demo link */}
      <motion.a
        href="/demo"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.6 }}
        style={{
          position: 'absolute',
          bottom: 16, left: '50%', transform: 'translateX(-50%)',
          fontFamily: FONT,
          fontSize: '10px',
          color: theme === 'light' ? '#9b9a97' : 'rgba(255,255,255,0.3)',
          textDecoration: 'none',
          cursor: 'inherit',
          zIndex: 10,
          padding: '4px 12px',
          borderRadius: '4px',
          border: `1px solid ${theme === 'light' ? 'rgba(55,53,47,0.06)' : 'rgba(255,255,255,0.06)'}`,
          transition: 'border-color 200ms',
        }}
        onMouseEnter={(e) => { e.currentTarget.style.borderColor = theme === 'light' ? 'rgba(55,53,47,0.16)' : 'rgba(255,255,255,0.15)'; }}
        onMouseLeave={(e) => { e.currentTarget.style.borderColor = theme === 'light' ? 'rgba(55,53,47,0.06)' : 'rgba(255,255,255,0.06)'; }}
      >
        View Full Browser Demo →
      </motion.a>

      {/* Reset permissions link */}
      <motion.button
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.8 }}
        onClick={() => {
          try { localStorage.removeItem('tabstack-permissions'); } catch {}
          setPermissionsGranted(false);
        }}
        style={{
          position: 'absolute',
          bottom: 16, right: 16,
          fontFamily: FONT,
          fontSize: '10px',
          color: theme === 'light' ? '#9b9a97' : 'rgba(255,255,255,0.25)',
          background: 'none',
          border: 'none',
          cursor: 'inherit',
          zIndex: 10,
        }}
      >
        Reset Permissions
      </motion.button>

      {/* Floating Buddy — the star of the show */}
      <FloatingBuddy
        config={buddyConfig}
        onChange={(action) => {
          setBuddyConfig(prev => {
            const next = typeof action === 'function' ? action(prev) : action;
            bridgeRef.current?.saveBuddyConfig(next); // persist in chrome.storage.sync
            return next;
          });
        }}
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