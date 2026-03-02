/**
 * ChromeBridge — Abstraction layer between Tabstack UI and Chrome Extension APIs
 *
 * This module provides two implementations:
 *   1. MockBridge  — uses React state + sampleTabs for development & Figma Make preview
 *   2. ChromeBridge — wraps real chrome.tabs, chrome.storage, chrome.alarms APIs
 *
 * The active bridge is selected at runtime via `createBridge()` which checks
 * whether `chrome.tabs` exists. All tab management flows through this interface
 * so the UI components never import chrome.* directly.
 *
 * ── Chrome Extension Architecture (MV3) ─────────────────────────
 *
 *  manifest.json
 *   ├─ background.js  (service worker — listens to chrome.tabs events, runs alarms)
 *   ├─ sidepanel.html  (Tabby lives here — this React app)
 *   └─ content.js     (optional — scrapes page content for TabbyThoughts)
 *
 *  Data flow:
 *   chrome.tabs.onUpdated / onRemoved / onActivated
 *     → background.js relays via chrome.runtime.sendMessage
 *       → sidepanel receives via chrome.runtime.onMessage
 *         → bridge.onTabsChanged callback fires
 *           → React state updates → UI re-renders
 *
 *  Persistence:
 *   chrome.storage.local  → snoozed tabs, workspaces, buddy config, theme
 *   chrome.storage.sync   → settings that sync across devices (config, theme)
 *   chrome.alarms         → snooze wake-up timers
 */

import type { Tab, TabGroup } from './TabBar';
import type { SnoozedTab, Workspace, BuddyConfig } from './FloatingBuddy';

// ════════════════════════════════════════════════════════════════
// Types
// ════════════════════════════════════════════════════════════════

export interface TabStats {
  total: number;
  pinned: number;
  snoozed: number;
  duplicates: number;
  categories: Record<string, number>;
}

/** Everything the UI needs — one flat state object. */
export interface TabManagerState {
  tabs: Tab[];
  activeTabId: string;
  groups: TabGroup[];
  snoozedTabs: SnoozedTab[];
  workspaces: Workspace[];
  buddyConfig: BuddyConfig;
  theme: 'light' | 'dark' | 'glassmorphism';
}

/** The contract every bridge implementation must satisfy. */
export interface IBridge {
  // ── Queries ──────────────────────────
  getTabs(): Promise<Tab[]>;
  getActiveTab(): Promise<Tab | null>;
  getSnoozedTabs(): Promise<SnoozedTab[]>;
  getWorkspaces(): Promise<Workspace[]>;
  getBuddyConfig(): Promise<BuddyConfig>;
  getTheme(): Promise<'light' | 'dark' | 'glassmorphism'>;

  // ── Tab mutations ────────────────────
  activateTab(id: string): Promise<void>;
  closeTab(id: string): Promise<void>;
  createTab(url?: string): Promise<Tab>;
  moveTab(fromIndex: number, toIndex: number): Promise<void>;
  pinTab(id: string): Promise<void>;
  unpinTab(id: string): Promise<void>;

  // ── Organize ─────────────────────────
  organizeTabs(): Promise<{ tabs: Tab[]; groups: TabGroup[] }>;
  closeDuplicates(): Promise<number>;
  closeAllTabs(): Promise<Tab>; // returns the single new-tab that remains

  // ── Snooze ───────────────────────────
  snoozeTab(id: string): Promise<void>;
  snoozeSuggested(): Promise<number>; // returns count snoozed
  wakeTab(id: string): Promise<Tab>;  // returns restored tab
  wakeAll(): Promise<Tab[]>;

  // ── Workspaces ───────────────────────
  saveWorkspace(name: string): Promise<Workspace>;
  restoreWorkspace(id: string): Promise<Tab[]>;
  deleteWorkspace(id: string): Promise<void>;

  // ── Settings persistence ─────────────
  saveBuddyConfig(config: BuddyConfig): Promise<void>;
  saveTheme(theme: 'light' | 'dark' | 'glassmorphism'): Promise<void>;

  // ── Event subscription ───────────────
  /** Called when external tab changes happen (browser-side, not UI-initiated). */
  onTabsChanged(callback: (tabs: Tab[], activeId: string) => void): () => void;

  // ── Lifecycle ────────────────────────
  init(): Promise<TabManagerState>;
  dispose(): void;
}

// ════════════════════════════════════════════════════════════════
// Utilities
// ════════════════════════════════════════════════════════════════

export function generateId(): string {
  return Math.random().toString(36).substring(2, 11);
}

// Category inference from URL — used by both bridges
const CATEGORY_RULES: [RegExp, string][] = [
  [/mail\.google|outlook|proton/i, 'work'],
  [/docs\.google|keep\.google|notion|figma|slack|linear|jira|asana|trello|calendar\.google/i, 'work'],
  [/github|gitlab|bitbucket|stackoverflow|mdn|developer\./i, 'research'],
  [/chatgpt|claude|gemini\.|bard|perplexity|wikipedia|grok|x\.ai|mistral|copilot\.microsoft|huggingface|openai|cursor\.com|cursor\.sh|phind|you\.com|poe\.com|character\.ai|deepseek|cohere|replicate/i, 'research'],
  [/youtube|netflix|twitch|spotify|soundcloud|disney/i, 'fun'],
  [/reddit|twitter|x\.com|instagram|facebook|linkedin|tiktok/i, 'social'],
  [/amazon|ebay|etsy|shopify|aliexpress/i, 'shopping'],
];

export function inferCategory(url: string): string {
  for (const [re, cat] of CATEGORY_RULES) {
    if (re.test(url)) return cat;
  }
  return 'other';
}

/** Extracts the base domain (strips www, keeps e.g. "nytimes.com"). */
function extractDomain(url: string): string {
  try {
    const hostname = new URL(url).hostname.replace(/^www\./, '');
    const parts = hostname.split('.');
    return parts.length >= 2 ? parts.slice(-2).join('.') : hostname;
  } catch {
    return '';
  }
}

/** Converts "nytimes.com" → "Nytimes" for display as a group label. */
function domainLabel(domain: string): string {
  const name = domain.split('.')[0];
  return name.charAt(0).toUpperCase() + name.slice(1);
}

const NAMED_CATEGORY_LABELS: Record<string, string> = {
  work: 'Work', research: 'Research', fun: 'Fun',
  shopping: 'Shopping', social: 'Social',
};
const NAMED_CATEGORY_COLORS: Record<string, chrome.tabGroups.ColorEnum> = {
  work: 'blue', research: 'purple', fun: 'red',
  social: 'orange', shopping: 'green',
};
/** Colors cycled for domain-based groups. Avoids named-category colors. */
const DOMAIN_GROUP_COLORS: chrome.tabGroups.ColorEnum[] = ['cyan', 'yellow', 'pink', 'grey'];

// ════════════════════════════════════════════════════════════════
// Chrome Bridge — wraps real chrome.* APIs (MV3)
// ════════════════════════════════════════════════════════════════

/**
 * Real Chrome extension bridge.
 *
 * Requires these manifest.json permissions:
 *   "permissions": ["tabs", "storage", "alarms", "sidePanel"]
 *
 * In a shipped extension, this class would be the sole consumer
 * of chrome.* APIs — all React components go through IBridge.
 */
export class RealChromeBridge implements IBridge {
  private listeners: Array<(tabs: Tab[], activeId: string) => void> = [];
  private cleanups: Array<() => void> = [];

  // ── Helper: convert chrome.tabs.Tab → our Tab type ────────
  private chromeTabToTab(ct: chrome.tabs.Tab): Tab {
    return {
      id: String(ct.id ?? generateId()),
      title: ct.title ?? 'Untitled',
      url: ct.url ?? '',
      favicon: ct.favIconUrl,
      pinned: ct.pinned,
      category: inferCategory(ct.url ?? ''),
      lastAccessed: ct.lastAccessed ?? Date.now(),
    };
  }

  // ── Queries ──────────────────────────
  async getTabs(): Promise<Tab[]> {
    const chromeTabs = await chrome.tabs.query({ currentWindow: true });
    return chromeTabs.map(ct => this.chromeTabToTab(ct));
  }

  async getActiveTab(): Promise<Tab | null> {
    const [ct] = await chrome.tabs.query({ active: true, currentWindow: true });
    return ct ? this.chromeTabToTab(ct) : null;
  }

  async getSnoozedTabs(): Promise<SnoozedTab[]> {
    const { snoozedTabs = [] } = await chrome.storage.local.get('snoozedTabs');
    return snoozedTabs;
  }

  async getWorkspaces(): Promise<Workspace[]> {
    const { workspaces = [] } = await chrome.storage.local.get('workspaces');
    return workspaces;
  }

  async getBuddyConfig(): Promise<BuddyConfig> {
    const { buddyConfig } = await chrome.storage.sync.get('buddyConfig');
    const cfg: BuddyConfig = buddyConfig ?? {
      color: '#A78BFA',
      size: 'medium' as const,
      accessory: 'none' as const,
      name: 'Tabby',
      cursor: 'pixel' as const,
      trail: 'pixels' as const,
    };
    const validAccessories = ['none', 'partyhat', 'king', 'cap', 'heart', 'smallleave', 'oldhat'];
    if (!validAccessories.includes(cfg.accessory)) cfg.accessory = 'none';
    return cfg;
  }

  async getTheme(): Promise<'light' | 'dark' | 'glassmorphism'> {
    const { theme = 'light' } = await chrome.storage.sync.get('theme');
    return theme;
  }

  // ── Tab mutations ────────────────────
  async activateTab(id: string): Promise<void> {
    await chrome.tabs.update(Number(id), { active: true });
  }

  async closeTab(id: string): Promise<void> {
    await chrome.tabs.remove(Number(id));
  }

  async createTab(url?: string): Promise<Tab> {
    const ct = await chrome.tabs.create({ url: url ?? 'chrome://newtab' });
    return this.chromeTabToTab(ct);
  }

  async moveTab(fromIndex: number, toIndex: number): Promise<void> {
    const tabs = await this.getTabs();
    const tab = tabs[fromIndex];
    if (tab) {
      await chrome.tabs.move(Number(tab.id), { index: toIndex });
    }
  }

  async pinTab(id: string): Promise<void> {
    await chrome.tabs.update(Number(id), { pinned: true });
  }

  async unpinTab(id: string): Promise<void> {
    await chrome.tabs.update(Number(id), { pinned: false });
  }

  // ── Organize ─────────────────────────
  async organizeTabs(): Promise<{ tabs: Tab[]; groups: TabGroup[] }> {
    const tabs = await this.getTabs();
    const groups: TabGroup[] = [];

    // Pass 1 — named categories (work, research, fun, social, shopping)
    const namedCats = [...new Set(
      tabs.filter(t => !t.pinned && t.category && t.category in NAMED_CATEGORY_LABELS)
          .map(t => t.category!)
    )];
    for (const cat of namedCats) {
      const ids = tabs.filter(t => !t.pinned && t.category === cat).map(t => Number(t.id));
      if (ids.length === 0) continue;
      const gid = await chrome.tabs.group({ tabIds: ids });
      await chrome.tabGroups.update(gid, {
        title: NAMED_CATEGORY_LABELS[cat],
        color: NAMED_CATEGORY_COLORS[cat],
        collapsed: false,
      });
      groups.push({ id: String(gid), name: NAMED_CATEGORY_LABELS[cat], color: cat, collapsed: false });
    }

    // Pass 2 — "other" tabs: sub-group by domain, solo tabs → catch-all
    const otherTabs = tabs.filter(t => !t.pinned && (!t.category || !(t.category in NAMED_CATEGORY_LABELS)));
    const byDomain = new Map<string, Tab[]>();
    for (const tab of otherTabs) {
      const d = extractDomain(tab.url);
      if (!d) continue;
      byDomain.set(d, [...(byDomain.get(d) ?? []), tab]);
    }

    let colorIdx = 0;
    const soloTabs: Tab[] = [];
    for (const [domain, domTabs] of byDomain) {
      if (domTabs.length >= 2) {
        const ids = domTabs.map(t => Number(t.id));
        const gid = await chrome.tabs.group({ tabIds: ids });
        const color = DOMAIN_GROUP_COLORS[colorIdx++ % DOMAIN_GROUP_COLORS.length];
        const label = domainLabel(domain);
        await chrome.tabGroups.update(gid, { title: label, color, collapsed: false });
        groups.push({ id: String(gid), name: label, color: 'other', collapsed: false });
      } else {
        soloTabs.push(...domTabs);
      }
    }

    // Remaining one-off tabs go into a single small "Other" group
    if (soloTabs.length > 0) {
      const ids = soloTabs.map(t => Number(t.id));
      const gid = await chrome.tabs.group({ tabIds: ids });
      await chrome.tabGroups.update(gid, { title: 'Other', color: 'grey', collapsed: false });
      groups.push({ id: String(gid), name: 'Other', color: 'other', collapsed: false });
    }

    const updatedTabs = await this.getTabs();
    return { tabs: updatedTabs, groups };
  }

  async closeDuplicates(): Promise<number> {
    const tabs = await this.getTabs();
    const seen = new Map<string, string>();
    const dupeIds: number[] = [];

    for (const tab of tabs) {
      if (seen.has(tab.url)) {
        dupeIds.push(Number(tab.id));
      } else {
        seen.set(tab.url, tab.id);
      }
    }

    if (dupeIds.length > 0) {
      await chrome.tabs.remove(dupeIds);
    }
    return dupeIds.length;
  }

  async closeAllTabs(): Promise<Tab> {
    const newTab = await chrome.tabs.create({ url: 'chrome://newtab' });
    const allTabs = await chrome.tabs.query({ currentWindow: true });
    const toClose = allTabs.filter(t => t.id !== newTab.id).map(t => t.id!);
    await chrome.tabs.remove(toClose);
    return this.chromeTabToTab(newTab);
  }

  // ── Snooze ───────────────────────────
  async snoozeTab(id: string): Promise<void> {
    const tabs = await this.getTabs();
    const tab = tabs.find(t => t.id === id);
    if (!tab) return;

    const snoozed = await this.getSnoozedTabs();
    snoozed.push({
      id: tab.id,
      title: tab.title,
      url: tab.url,
      snoozedAt: Date.now(),
      category: tab.category,
    });
    await chrome.storage.local.set({ snoozedTabs: snoozed });
    await chrome.tabs.remove(Number(id));

    // Set alarm to badge-notify after 1 hour
    chrome.alarms.create(`snooze-${id}`, { delayInMinutes: 60 });
  }

  async snoozeSuggested(): Promise<number> {
    const tabs = await this.getTabs();
    const active = await this.getActiveTab();

    const candidates = tabs
      .filter(t => !t.pinned && t.id !== active?.id)
      .sort((a, b) => (a.lastAccessed || 0) - (b.lastAccessed || 0))
      .slice(0, 3);

    for (const tab of candidates) {
      await this.snoozeTab(tab.id);
    }
    return candidates.length;
  }

  async wakeTab(id: string): Promise<Tab> {
    const snoozed = await this.getSnoozedTabs();
    const entry = snoozed.find(t => t.id === id);
    if (!entry) throw new Error(`Snoozed tab ${id} not found`);

    const ct = await chrome.tabs.create({ url: entry.url });
    await chrome.storage.local.set({
      snoozedTabs: snoozed.filter(t => t.id !== id),
    });
    chrome.alarms.clear(`snooze-${id}`);
    return this.chromeTabToTab(ct);
  }

  async wakeAll(): Promise<Tab[]> {
    const snoozed = await this.getSnoozedTabs();
    const restored: Tab[] = [];
    for (const entry of snoozed) {
      const ct = await chrome.tabs.create({ url: entry.url });
      restored.push(this.chromeTabToTab(ct));
      chrome.alarms.clear(`snooze-${entry.id}`);
    }
    await chrome.storage.local.set({ snoozedTabs: [] });
    return restored;
  }

  // ── Workspaces ───────────────────────
  async saveWorkspace(name: string): Promise<Workspace> {
    const tabs = await this.getTabs();
    const workspace: Workspace = {
      id: generateId(),
      name,
      tabCount: tabs.length,
      savedAt: Date.now(),
      tabs: tabs.map(t => ({ title: t.title, url: t.url, category: t.category })),
    };
    const existing = await this.getWorkspaces();
    await chrome.storage.local.set({ workspaces: [workspace, ...existing] });
    return workspace;
  }

  async restoreWorkspace(id: string): Promise<Tab[]> {
    const workspaces = await this.getWorkspaces();
    const ws = workspaces.find(w => w.id === id);
    if (!ws) throw new Error(`Workspace ${id} not found`);

    // Close all current tabs, open workspace tabs
    const allTabs = await chrome.tabs.query({ currentWindow: true });
    const restored: Tab[] = [];
    for (const t of ws.tabs) {
      const ct = await chrome.tabs.create({ url: `https://${t.url}` });
      restored.push(this.chromeTabToTab(ct));
    }
    // Close old tabs
    const oldIds = allTabs.map(t => t.id!);
    await chrome.tabs.remove(oldIds);
    return restored;
  }

  async deleteWorkspace(id: string): Promise<void> {
    const workspaces = await this.getWorkspaces();
    await chrome.storage.local.set({
      workspaces: workspaces.filter(w => w.id !== id),
    });
  }

  // ── Settings persistence ─────────────
  async saveBuddyConfig(config: BuddyConfig): Promise<void> {
    await chrome.storage.sync.set({ buddyConfig: config });
  }

  async saveTheme(theme: 'light' | 'dark' | 'glassmorphism'): Promise<void> {
    await chrome.storage.sync.set({ theme });
  }

  // ── Event subscription ───────────────
  onTabsChanged(callback: (tabs: Tab[], activeId: string) => void): () => void {
    this.listeners.push(callback);

    const refresh = async () => {
      const tabs = await this.getTabs();
      const active = await this.getActiveTab();
      callback(tabs, active?.id ?? '');
    };

    // Listen to all relevant tab events
    const onUpdated = () => refresh();
    const onRemoved = () => refresh();
    const onActivated = () => refresh();
    const onMoved = () => refresh();
    const onDetached = () => refresh();
    const onAttached = () => refresh();

    chrome.tabs.onUpdated.addListener(onUpdated);
    chrome.tabs.onRemoved.addListener(onRemoved);
    chrome.tabs.onActivated.addListener(onActivated);
    chrome.tabs.onMoved.addListener(onMoved);
    chrome.tabs.onDetached.addListener(onDetached);
    chrome.tabs.onAttached.addListener(onAttached);

    const cleanup = () => {
      chrome.tabs.onUpdated.removeListener(onUpdated);
      chrome.tabs.onRemoved.removeListener(onRemoved);
      chrome.tabs.onActivated.removeListener(onActivated);
      chrome.tabs.onMoved.removeListener(onMoved);
      chrome.tabs.onDetached.removeListener(onDetached);
      chrome.tabs.onAttached.removeListener(onAttached);
      this.listeners = this.listeners.filter(l => l !== callback);
    };

    this.cleanups.push(cleanup);
    return cleanup;
  }

  // ── Lifecycle ────────────────────────
  async init(): Promise<TabManagerState> {
    const [tabs, activeTab, snoozedTabs, workspaces, buddyConfig, theme] =
      await Promise.all([
        this.getTabs(),
        this.getActiveTab(),
        this.getSnoozedTabs(),
        this.getWorkspaces(),
        this.getBuddyConfig(),
        this.getTheme(),
      ]);

    return {
      tabs,
      activeTabId: activeTab?.id ?? (tabs[0]?.id ?? ''),
      groups: [], // chrome manages its own tab groups
      snoozedTabs,
      workspaces,
      buddyConfig,
      theme,
    };
  }

  dispose(): void {
    this.cleanups.forEach(fn => fn());
    this.cleanups = [];
    this.listeners = [];
  }
}

// ════════════════════════════════════════════════════════════════
// Runtime Detection
// ════════════════════════════════════════════════════════════════

/** Returns true when running inside a Chrome extension context with tabs API. */
export function isChromeExtension(): boolean {
  try {
    return (
      typeof chrome !== 'undefined' &&
      typeof chrome.tabs !== 'undefined' &&
      typeof chrome.tabs.query === 'function'
    );
  } catch {
    return false;
  }
}

/**
 * Factory: creates the correct bridge for the current environment.
 * In Figma Make / development → returns null (App.tsx uses local React state)
 * In Chrome extension → returns a RealChromeBridge instance
 */
export function createBridge(): IBridge | null {
  if (isChromeExtension()) {
    return new RealChromeBridge();
  }
  // In dev/preview, App.tsx manages its own state with sample data.
  // This is intentional — the mock data IS the prototype.
  return null;
}
