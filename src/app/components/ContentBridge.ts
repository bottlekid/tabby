/**
 * ContentBridge — IBridge implementation for content scripts
 *
 * Content scripts cannot call chrome.tabs.* directly (no access to the tabs API).
 * This bridge routes all tab mutations through chrome.runtime.sendMessage to the
 * background service worker, which has full chrome.* access.
 *
 * Storage operations (buddyConfig, theme, snoozedTabs, workspaces) are accessed
 * directly via chrome.storage.* since content scripts DO have storage access.
 */

import type { IBridge, TabManagerState } from './ChromeBridge';
import type { Tab, TabGroup } from './TabBar';
import type { BuddyConfig, SnoozedTab, Workspace } from './FloatingBuddy';

type BgMsg = { type: string; [key: string]: unknown };

function send<T>(msg: BgMsg): Promise<T> {
  return chrome.runtime.sendMessage(msg);
}

const DEFAULT_BUDDY: BuddyConfig = {
  color: '#A78BFA',
  size: 'medium',
  accessory: 'none',
  name: 'Tabby',
  cursor: 'pixel',
  trail: 'pixels',
};

export class ContentBridge implements IBridge {
  private cleanups: Array<() => void> = [];

  // ── Queries (storage — direct access) ────────────────────
  async getTabs(): Promise<Tab[]> {
    return send({ type: 'BRIDGE_GET_TABS' });
  }

  async getActiveTab(): Promise<Tab | null> {
    return send({ type: 'BRIDGE_GET_ACTIVE_TAB' });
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
    const cfg: BuddyConfig = buddyConfig ?? DEFAULT_BUDDY;
    const validAccessories = ['none', 'partyhat', 'king', 'cap', 'heart', 'smallleave', 'oldhat'];
    if (!validAccessories.includes(cfg.accessory)) cfg.accessory = 'none';
    return cfg;
  }

  async getTheme(): Promise<'light' | 'dark' | 'glassmorphism'> {
    const { theme = 'light' } = await chrome.storage.sync.get('theme');
    return theme;
  }

  // ── Tab mutations (routed through background) ─────────────
  async activateTab(id: string): Promise<void> {
    return send({ type: 'BRIDGE_ACTIVATE_TAB', id });
  }

  async closeTab(id: string): Promise<void> {
    return send({ type: 'BRIDGE_CLOSE_TAB', id });
  }

  async createTab(url?: string): Promise<Tab> {
    return send({ type: 'BRIDGE_CREATE_TAB', url });
  }

  async moveTab(from: number, to: number): Promise<void> {
    return send({ type: 'BRIDGE_MOVE_TAB', from, to });
  }

  async pinTab(id: string): Promise<void> {
    return send({ type: 'BRIDGE_PIN_TAB', id });
  }

  async unpinTab(id: string): Promise<void> {
    return send({ type: 'BRIDGE_UNPIN_TAB', id });
  }

  // ── Organize ──────────────────────────────────────────────
  async organizeTabs(): Promise<{ tabs: Tab[]; groups: TabGroup[] }> {
    return send({ type: 'BRIDGE_ORGANIZE_TABS' });
  }

  async closeDuplicates(): Promise<number> {
    return send({ type: 'BRIDGE_CLOSE_DUPLICATES' });
  }

  async closeAllTabs(): Promise<Tab> {
    return send({ type: 'BRIDGE_CLOSE_ALL' });
  }

  // ── Snooze ────────────────────────────────────────────────
  async snoozeTab(id: string): Promise<void> {
    return send({ type: 'BRIDGE_SNOOZE_TAB', id });
  }

  async snoozeSuggested(): Promise<number> {
    return send({ type: 'BRIDGE_SNOOZE_SUGGESTED' });
  }

  async wakeTab(id: string): Promise<Tab> {
    return send({ type: 'BRIDGE_WAKE_TAB', id });
  }

  async wakeAll(): Promise<Tab[]> {
    return send({ type: 'BRIDGE_WAKE_ALL' });
  }

  // ── Workspaces ────────────────────────────────────────────
  async saveWorkspace(name: string): Promise<Workspace> {
    return send({ type: 'BRIDGE_SAVE_WORKSPACE', name });
  }

  async restoreWorkspace(id: string): Promise<Tab[]> {
    return send({ type: 'BRIDGE_RESTORE_WORKSPACE', id });
  }

  async deleteWorkspace(id: string): Promise<void> {
    return send({ type: 'BRIDGE_DELETE_WORKSPACE', id });
  }

  // ── Settings (direct storage access) ─────────────────────
  async saveBuddyConfig(config: BuddyConfig): Promise<void> {
    await chrome.storage.sync.set({ buddyConfig: config });
  }

  async saveTheme(theme: 'light' | 'dark' | 'glassmorphism'): Promise<void> {
    await chrome.storage.sync.set({ theme });
  }

  // ── Tab change subscription ───────────────────────────────
  // Background sends TABS_UPDATED messages to all content scripts
  // whenever chrome.tabs events fire.
  onTabsChanged(callback: (tabs: Tab[], activeId: string) => void): () => void {
    const listener = (msg: unknown) => {
      const m = msg as { type?: string; tabs?: Tab[]; activeId?: string };
      if (m?.type === 'TABS_UPDATED' && m.tabs) {
        callback(m.tabs, m.activeId ?? '');
      }
    };
    chrome.runtime.onMessage.addListener(listener);
    const cleanup = () => chrome.runtime.onMessage.removeListener(listener);
    this.cleanups.push(cleanup);
    return cleanup;
  }

  // ── Lifecycle ─────────────────────────────────────────────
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
      activeTabId: activeTab?.id ?? tabs[0]?.id ?? '',
      groups: [],
      snoozedTabs,
      workspaces,
      buddyConfig,
      theme,
    };
  }

  dispose(): void {
    this.cleanups.forEach(fn => fn());
    this.cleanups = [];
  }
}
