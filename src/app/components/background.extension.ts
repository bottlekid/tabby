/**
 * background.extension.ts — Chrome Extension Service Worker (MV3)
 *
 * ── Responsibilities ────────────────────────────────────────────
 * 1. Sends OPEN_TABBY to active tab when toolbar icon is clicked
 * 2. Handles BRIDGE_* messages from content scripts (tab operations)
 * 3. Forwards tab change events to content scripts (TABS_UPDATED)
 * 4. Handles snooze alarm wake-ups → badge notification
 * 5. Manages badge text for tab count awareness
 */

// ── Types (inlined — background compiles separately, no React imports) ──
interface Tab {
  id: string;
  title: string;
  url: string;
  favicon?: string;
  pinned: boolean;
  category: string;
  groupId?: string;
  lastAccessed?: number;
}

interface SnoozedTab {
  id: string;
  title: string;
  url: string;
  snoozedAt: number;
  category: string;
}

interface Workspace {
  id: string;
  name: string;
  tabCount: number;
  savedAt: number;
  tabs: Array<{ title: string; url: string; category: string }>;
}

// ── Helpers ────────────────────────────────────────────────────
function generateId(): string {
  return Math.random().toString(36).substring(2, 11);
}

const CATEGORY_RULES: [RegExp, string][] = [
  [/mail\.google|outlook|proton/i, 'work'],
  [/docs\.google|keep\.google|notion|figma|slack|linear|jira|asana|trello|calendar\.google/i, 'work'],
  [/github|gitlab|bitbucket|stackoverflow|mdn|developer\./i, 'research'],
  [/chatgpt|claude|gemini\.|bard|perplexity|wikipedia|grok|x\.ai|mistral|copilot\.microsoft|huggingface|openai|cursor\.com|cursor\.sh|phind|you\.com|poe\.com|character\.ai|deepseek|cohere|replicate/i, 'research'],
  [/youtube|netflix|twitch|spotify|soundcloud|disney/i, 'fun'],
  [/reddit|twitter|x\.com|instagram|facebook|linkedin|tiktok/i, 'social'],
  [/amazon|ebay|etsy|shopify|aliexpress/i, 'shopping'],
];

function inferCategory(url: string): string {
  for (const [re, cat] of CATEGORY_RULES) {
    if (re.test(url)) return cat;
  }
  return 'other';
}

function extractDomain(url: string): string {
  try {
    const hostname = new URL(url).hostname.replace(/^www\./, '');
    const parts = hostname.split('.');
    return parts.length >= 2 ? parts.slice(-2).join('.') : hostname;
  } catch {
    return '';
  }
}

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
const DOMAIN_GROUP_COLORS: chrome.tabGroups.ColorEnum[] = ['cyan', 'yellow', 'pink', 'grey'];

function chromeTabToTab(ct: chrome.tabs.Tab): Tab {
  return {
    id: String(ct.id ?? generateId()),
    title: ct.title ?? 'Untitled',
    url: ct.url ?? '',
    favicon: ct.favIconUrl,
    pinned: ct.pinned ?? false,
    category: inferCategory(ct.url ?? ''),
    lastAccessed: ct.lastAccessed ?? Date.now(),
  };
}

// ── Tab Count Badge ─────────────────────────────────────────────
async function updateBadge() {
  const tabs = await chrome.tabs.query({ currentWindow: true });
  const count = tabs.length;
  if (count > 10) {
    chrome.action.setBadgeText({ text: String(count) });
    chrome.action.setBadgeBackgroundColor({ color: '#A78BFA' });
  } else {
    chrome.action.setBadgeText({ text: '' });
  }
}

// ── Notify content scripts of tab changes ──────────────────────
async function notifyContentScripts() {
  try {
    const [chromeTabs, activeArr] = await Promise.all([
      chrome.tabs.query({ currentWindow: true }),
      chrome.tabs.query({ active: true, currentWindow: true }),
    ]);
    const tabs = chromeTabs.map(chromeTabToTab);
    const activeId = String(activeArr[0]?.id ?? '');
    const msg = { type: 'TABS_UPDATED', tabs, activeId };

    // Send to all tabs in window — ignore errors for tabs without content script
    for (const t of chromeTabs) {
      if (t.id) {
        chrome.tabs.sendMessage(t.id, msg).catch(() => {});
      }
    }
  } catch { /* service worker context may not have currentWindow */ }
}

// ── Toolbar Icon Click ──────────────────────────────────────────
// If onboarding hasn't been completed, open it. Otherwise send OPEN_TABBY
// to the active tab so Tabby's menu opens.
chrome.action.onClicked.addListener(async (tab) => {
  const { 'tabstack-onboarded': onboarded } = await chrome.storage.local.get('tabstack-onboarded');
  if (!onboarded) {
    chrome.tabs.create({ url: chrome.runtime.getURL('onboarding.html') });
    return;
  }
  if (tab.id) {
    chrome.tabs.sendMessage(tab.id, { type: 'OPEN_TABBY' }).catch(() => {});
  }
});

// ── Programmatic injection ──────────────────────────────────────
// Chrome only auto-injects content scripts into pages navigated to AFTER
// the extension loads. This injects Tabby into any tab that's missing it.
async function ensureTabbyInjected(tabId: number, url: string) {
  if (!url.startsWith('http://') && !url.startsWith('https://')) return;

  try {
    // Check if already injected
    const [result] = await chrome.scripting.executeScript({
      target: { tabId },
      func: () => !!document.getElementById('tabstack-floater'),
    });
    if (result?.result) return; // already there

    await chrome.scripting.insertCSS({ target: { tabId }, files: ['content-ui.css'] });
    await chrome.scripting.executeScript({ target: { tabId }, files: ['content-ui.js'] });
  } catch {
    // Tab may not allow injection (chrome:// pages, etc.)
  }
}

// ── Tab Event Listeners ─────────────────────────────────────────
chrome.tabs.onCreated.addListener(() => { updateBadge(); notifyContentScripts(); });
chrome.tabs.onRemoved.addListener(() => { updateBadge(); notifyContentScripts(); });
chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
  updateBadge();
  notifyContentScripts();
  // Inject when a page finishes loading (covers navigations in existing tabs)
  if (changeInfo.status === 'complete' && tab.url) {
    ensureTabbyInjected(tabId, tab.url);
  }
});
chrome.tabs.onActivated.addListener(async (activeInfo) => {
  notifyContentScripts();
  // Inject when user switches to a tab that doesn't have Tabby yet
  const tab = await chrome.tabs.get(activeInfo.tabId).catch(() => null);
  if (tab?.url) ensureTabbyInjected(activeInfo.tabId, tab.url);
});
chrome.tabs.onMoved.addListener(() => { notifyContentScripts(); });

// ── Snooze Alarm Handler ────────────────────────────────────────
chrome.alarms.onAlarm.addListener(async (alarm) => {
  if (!alarm.name.startsWith('snooze-')) return;

  const tabId = alarm.name.replace('snooze-', '');
  const { snoozedTabs = [] } = await chrome.storage.local.get('snoozedTabs');
  const tab = snoozedTabs.find((t: SnoozedTab) => t.id === tabId);

  if (tab) {
    chrome.action.setBadgeText({ text: '!' });
    chrome.action.setBadgeBackgroundColor({ color: '#fbbf24' });

    chrome.notifications?.create(`wake-${tabId}`, {
      type: 'basic',
      iconUrl: 'icons/tabby-128.png',
      title: 'Tabby says: Time to wake up!',
      message: `"${tab.title}" has been snoozed for a while. Want to bring it back?`,
    });

    // Notify content scripts so Tabby can show the wake alert
    notifyContentScripts();
  }
});

// ── BRIDGE_* Message Handlers ───────────────────────────────────
// Handles all tab operation requests from content scripts
// (content scripts cannot access chrome.tabs.* directly)
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {

  // ── Page theme broadcast ──
  // When user changes theme in Tabby, apply it to ALL open tabs
  if (message.type === 'APPLY_PAGE_THEME') {
    chrome.tabs.query({ url: ['http://*/*', 'https://*/*'] }).then(tabs => {
      tabs.forEach(tab => {
        if (tab.id && tab.id !== sender.tab?.id) {
          chrome.tabs.sendMessage(tab.id, {
            type: 'PAGE_THEME_CHANGED',
            theme: message.theme,
          }).catch(() => {});
        }
      });
    });
    sendResponse({ ok: true });
    return false;
  }

  // ── Media awareness from content.js ──
  if (message.type === 'NOW_PLAYING') {
    chrome.storage.session.set({
      [`nowPlaying:${sender.tab?.id}`]: {
        title: message.title,
        artist: message.artist,
        source: sender.tab?.url,
        timestamp: Date.now(),
      },
    });
    sendResponse({ ok: true });
    return false;
  }

  // ── Get tabs ──
  if (message.type === 'BRIDGE_GET_TABS') {
    chrome.tabs.query({ currentWindow: true })
      .then(tabs => sendResponse(tabs.map(chromeTabToTab)))
      .catch(err => sendResponse({ error: String(err) }));
    return true;
  }

  if (message.type === 'BRIDGE_GET_ACTIVE_TAB') {
    chrome.tabs.query({ active: true, currentWindow: true })
      .then(([ct]) => sendResponse(ct ? chromeTabToTab(ct) : null))
      .catch(() => sendResponse(null));
    return true;
  }

  // ── Tab mutations ──
  if (message.type === 'BRIDGE_ACTIVATE_TAB') {
    chrome.tabs.update(Number(message.id), { active: true })
      .then(() => sendResponse({ ok: true }))
      .catch(err => sendResponse({ error: String(err) }));
    return true;
  }

  if (message.type === 'BRIDGE_CLOSE_TAB') {
    chrome.tabs.remove(Number(message.id))
      .then(() => sendResponse({ ok: true }))
      .catch(err => sendResponse({ error: String(err) }));
    return true;
  }

  if (message.type === 'BRIDGE_CREATE_TAB') {
    chrome.tabs.create({ url: (message.url as string) ?? 'chrome://newtab' })
      .then(ct => sendResponse(chromeTabToTab(ct)))
      .catch(err => sendResponse({ error: String(err) }));
    return true;
  }

  if (message.type === 'BRIDGE_MOVE_TAB') {
    chrome.tabs.query({ currentWindow: true }).then(tabs => {
      const tab = tabs[message.from as number];
      if (!tab?.id) return sendResponse({ ok: false });
      return chrome.tabs.move(tab.id, { index: message.to as number })
        .then(() => sendResponse({ ok: true }));
    }).catch(err => sendResponse({ error: String(err) }));
    return true;
  }

  if (message.type === 'BRIDGE_PIN_TAB') {
    chrome.tabs.update(Number(message.id), { pinned: true })
      .then(() => sendResponse({ ok: true }))
      .catch(err => sendResponse({ error: String(err) }));
    return true;
  }

  if (message.type === 'BRIDGE_UNPIN_TAB') {
    chrome.tabs.update(Number(message.id), { pinned: false })
      .then(() => sendResponse({ ok: true }))
      .catch(err => sendResponse({ error: String(err) }));
    return true;
  }

  // ── Organize ──
  if (message.type === 'BRIDGE_ORGANIZE_TABS') {
    (async () => {
      const chromeTabs = await chrome.tabs.query({ currentWindow: true });
      const tabs = chromeTabs.map(chromeTabToTab);
      const groups: { id: string; name: string; color: string; collapsed: boolean }[] = [];

      // Pass 1 — named categories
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

      // Pass 2 — "other" tabs: sub-group by domain
      const otherTabs = tabs.filter(t => !t.pinned && (!t.category || !(t.category in NAMED_CATEGORY_LABELS)));
      const byDomain = new Map<string, typeof tabs>();
      for (const tab of otherTabs) {
        const d = extractDomain(tab.url);
        if (!d) continue;
        byDomain.set(d, [...(byDomain.get(d) ?? []), tab]);
      }

      let colorIdx = 0;
      const soloTabs: typeof tabs = [];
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

      if (soloTabs.length > 0) {
        const ids = soloTabs.map(t => Number(t.id));
        const gid = await chrome.tabs.group({ tabIds: ids });
        await chrome.tabGroups.update(gid, { title: 'Other', color: 'grey', collapsed: false });
        groups.push({ id: String(gid), name: 'Other', color: 'other', collapsed: false });
      }

      const updatedTabs = (await chrome.tabs.query({ currentWindow: true })).map(chromeTabToTab);
      sendResponse({ tabs: updatedTabs, groups });
    })().catch(err => sendResponse({ error: String(err) }));
    return true;
  }

  if (message.type === 'BRIDGE_CLOSE_DUPLICATES') {
    chrome.tabs.query({ currentWindow: true }).then(chromeTabs => {
      const seen = new Map<string, number>();
      const dupes: number[] = [];
      for (const t of chromeTabs) {
        const url = t.url ?? '';
        if (seen.has(url)) {
          dupes.push(t.id!);
        } else {
          seen.set(url, t.id!);
        }
      }
      if (dupes.length > 0) {
        return chrome.tabs.remove(dupes).then(() => sendResponse(dupes.length));
      }
      sendResponse(0);
    }).catch(err => sendResponse({ error: String(err) }));
    return true;
  }

  if (message.type === 'BRIDGE_CLOSE_ALL') {
    (async () => {
      const newTab = await chrome.tabs.create({ url: 'chrome://newtab' });
      const allTabs = await chrome.tabs.query({ currentWindow: true });
      const toClose = allTabs.filter(t => t.id !== newTab.id).map(t => t.id!);
      await chrome.tabs.remove(toClose);
      sendResponse(chromeTabToTab(newTab));
    })().catch(err => sendResponse({ error: String(err) }));
    return true;
  }

  // ── Snooze ──
  if (message.type === 'BRIDGE_SNOOZE_TAB') {
    (async () => {
      const chromeTabs = await chrome.tabs.query({ currentWindow: true });
      const ct = chromeTabs.find(t => String(t.id) === String(message.id));
      if (!ct) return sendResponse({ ok: false });

      const { snoozedTabs = [] } = await chrome.storage.local.get('snoozedTabs');
      snoozedTabs.push({
        id: String(ct.id), title: ct.title ?? 'Untitled',
        url: ct.url ?? '', snoozedAt: Date.now(),
        category: inferCategory(ct.url ?? ''),
      });
      await chrome.storage.local.set({ snoozedTabs });
      await chrome.tabs.remove(ct.id!);
      chrome.alarms.create(`snooze-${ct.id}`, { delayInMinutes: 60 });
      sendResponse({ ok: true });
    })().catch(err => sendResponse({ error: String(err) }));
    return true;
  }

  if (message.type === 'BRIDGE_SNOOZE_SUGGESTED') {
    (async () => {
      const chromeTabs = await chrome.tabs.query({ currentWindow: true });
      const [active] = await chrome.tabs.query({ active: true, currentWindow: true });
      const candidates = chromeTabs
        .filter(t => !t.pinned && t.id !== active?.id)
        .sort((a, b) => (a.lastAccessed ?? 0) - (b.lastAccessed ?? 0))
        .slice(0, 3);

      const { snoozedTabs = [] } = await chrome.storage.local.get('snoozedTabs');
      for (const ct of candidates) {
        snoozedTabs.push({
          id: String(ct.id), title: ct.title ?? 'Untitled',
          url: ct.url ?? '', snoozedAt: Date.now(),
          category: inferCategory(ct.url ?? ''),
        });
        await chrome.tabs.remove(ct.id!);
        chrome.alarms.create(`snooze-${ct.id}`, { delayInMinutes: 60 });
      }
      await chrome.storage.local.set({ snoozedTabs });
      sendResponse(candidates.length);
    })().catch(err => sendResponse({ error: String(err) }));
    return true;
  }

  if (message.type === 'BRIDGE_WAKE_TAB') {
    (async () => {
      const { snoozedTabs = [] } = await chrome.storage.local.get('snoozedTabs');
      const entry = snoozedTabs.find((t: SnoozedTab) => t.id === message.id);
      if (!entry) return sendResponse({ error: 'Not found' });
      const ct = await chrome.tabs.create({ url: entry.url });
      await chrome.storage.local.set({
        snoozedTabs: snoozedTabs.filter((t: SnoozedTab) => t.id !== message.id),
      });
      chrome.alarms.clear(`snooze-${message.id}`);
      sendResponse(chromeTabToTab(ct));
    })().catch(err => sendResponse({ error: String(err) }));
    return true;
  }

  if (message.type === 'BRIDGE_WAKE_ALL') {
    (async () => {
      const { snoozedTabs = [] } = await chrome.storage.local.get('snoozedTabs');
      const restored = [];
      for (const entry of snoozedTabs as SnoozedTab[]) {
        const ct = await chrome.tabs.create({ url: entry.url });
        restored.push(chromeTabToTab(ct));
        chrome.alarms.clear(`snooze-${entry.id}`);
      }
      await chrome.storage.local.set({ snoozedTabs: [] });
      sendResponse(restored);
    })().catch(err => sendResponse({ error: String(err) }));
    return true;
  }

  // ── Workspaces ──
  if (message.type === 'BRIDGE_SAVE_WORKSPACE') {
    (async () => {
      const chromeTabs = await chrome.tabs.query({ currentWindow: true });
      const tabs = chromeTabs.map(chromeTabToTab);
      const workspace: Workspace = {
        id: generateId(),
        name: message.name as string,
        tabCount: tabs.length,
        savedAt: Date.now(),
        tabs: tabs.map(t => ({ title: t.title, url: t.url, category: t.category })),
      };
      const { workspaces = [] } = await chrome.storage.local.get('workspaces');
      await chrome.storage.local.set({ workspaces: [workspace, ...workspaces] });
      sendResponse(workspace);
    })().catch(err => sendResponse({ error: String(err) }));
    return true;
  }

  if (message.type === 'BRIDGE_RESTORE_WORKSPACE') {
    (async () => {
      const { workspaces = [] } = await chrome.storage.local.get('workspaces');
      const ws = (workspaces as Workspace[]).find(w => w.id === message.id);
      if (!ws) return sendResponse({ error: 'Not found' });
      const allTabs = await chrome.tabs.query({ currentWindow: true });
      const restored = [];
      for (const t of ws.tabs) {
        const ct = await chrome.tabs.create({ url: t.url.startsWith('http') ? t.url : `https://${t.url}` });
        restored.push(chromeTabToTab(ct));
      }
      await chrome.tabs.remove(allTabs.map(t => t.id!));
      sendResponse(restored);
    })().catch(err => sendResponse({ error: String(err) }));
    return true;
  }

  if (message.type === 'BRIDGE_DELETE_WORKSPACE') {
    chrome.storage.local.get('workspaces').then(({ workspaces = [] }) => {
      return chrome.storage.local.set({
        workspaces: (workspaces as Workspace[]).filter(w => w.id !== message.id),
      });
    }).then(() => sendResponse({ ok: true }))
      .catch(err => sendResponse({ error: String(err) }));
    return true;
  }

  return false;
});

// ── Install / Update ────────────────────────────────────────────
chrome.runtime.onInstalled.addListener((details) => {
  if (details.reason === 'install') {
    // Set default settings
    chrome.storage.sync.set({
      theme: 'light',
      buddyConfig: {
        color: '#A78BFA', size: 'medium', accessory: 'none',
        name: 'Tabby', cursor: 'pixel', trail: 'pixels',
      },
    });

    // Open the onboarding page in a new tab
    chrome.tabs.create({ url: chrome.runtime.getURL('onboarding.html') });
  }

  // On both install and update: inject into all already-open tabs
  chrome.tabs.query({ url: ['http://*/*', 'https://*/*'] }).then(tabs => {
    tabs.forEach(tab => { if (tab.id && tab.url) ensureTabbyInjected(tab.id, tab.url); });
  });

  updateBadge();
});

export {};
