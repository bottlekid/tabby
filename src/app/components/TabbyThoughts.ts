/**
 * TabbyThoughts — Context-aware thought engine for Tabby
 *
 * Chrome Extension Reality:
 * - chrome.tabs.onActivated → triggers thought generation
 * - chrome.tabs.Tab.url / .title → used for context matching
 * - chrome.tabs.Tab.audible → detects audio/video playback
 * - Content scripts on YouTube/Spotify → can scrape playing content from DOM
 * - All thoughts are generated client-side, no data leaves the extension
 */

export interface TabContext {
  url: string;
  title: string;
  isAudible?: boolean;         // chrome.tabs.Tab.audible in real ext
  timeOnTab?: number;          // seconds spent on current tab
  tabCount?: number;           // total open tabs
  pinnedCount?: number;        // total pinned tabs
  snoozedCount?: number;       // total snoozed tabs
  timeOfDay?: number;          // 0-23 hour
  isNewTab?: boolean;          // just switched to this tab
}

interface ThoughtRule {
  match: (ctx: TabContext) => boolean;
  thoughts: string[];
  priority: number;            // higher = more likely to be picked
  cooldownMs: number;          // min time before this rule can fire again
  category: 'site' | 'content' | 'productivity' | 'time' | 'general';
}

// ════════════════════════════════════════════════════════════════
// Simulated Content Awareness (demo stand-in for content scripts)
// ════════════════════════════════════════════════════════════════

// In a real extension, content scripts would provide this data.
// For the hackathon demo, we embed it in tab titles.
const SIMULATED_CONTENT: Record<string, { nowPlaying?: string; detail?: string }> = {
  'youtube.com': {
    nowPlaying: 'lofi hip hop radio - beats to relax/study to',
    detail: 'Live stream',
  },
  'spotify.com': {
    nowPlaying: 'Blinding Lights — The Weeknd',
    detail: 'Daily Mix 1',
  },
  'netflix.com': {
    nowPlaying: 'Stranger Things S4',
    detail: 'Episode 7',
  },
};

// ════════════════════════════════════════════════════════════════
// Thought Rules — the brain of Tabby's personality
// ════════════════════════════════════════════════════════════════

const THOUGHT_RULES: ThoughtRule[] = [
  // === SITE-SPECIFIC: YouTube ===
  {
    match: (ctx) => ctx.url.includes('youtube.com'),
    thoughts: [
      "Ooh YouTube! What are we watching?",
      "I love watching videos with you!",
      "One more video... then back to work? Maybe?",
      "YouTube rabbit hole detected... I'm not judging though",
      "This is totally research, right? Right??",
      "I could watch cat videos all day. Wait, I AM a cat.",
    ],
    priority: 8,
    cooldownMs: 45000,
    category: 'site',
  },
  {
    match: (ctx) => ctx.url.includes('youtube.com') && (ctx.isAudible ?? false),
    thoughts: [
      `Vibing to this video~`,
      "The audio is giving... main character energy",
      "I can hear it playing! Good stuff",
    ],
    priority: 9,
    cooldownMs: 60000,
    category: 'content',
  },
  {
    match: (ctx) => ctx.url.includes('youtube.com') && (ctx.timeOnTab ?? 0) > 120,
    thoughts: [
      "We've been here a while... one more video?",
      "YouTube marathon! I respect the dedication",
      "2+ minutes on YouTube... that's basically speed-watching for you",
    ],
    priority: 7,
    cooldownMs: 90000,
    category: 'content',
  },

  // === SITE-SPECIFIC: Spotify ===
  {
    match: (ctx) => ctx.url.includes('spotify.com'),
    thoughts: [
      "Spotify! What's on the playlist today?",
      "Music makes everything better~",
      "DJ Tabby approves of this vibe",
      "I have excellent taste in music. By which I mean YOUR taste.",
    ],
    priority: 8,
    cooldownMs: 45000,
    category: 'site',
  },
  {
    match: (ctx) => ctx.url.includes('spotify.com') && (ctx.isAudible ?? false),
    thoughts: [
      "This song slaps! ...is that what the kids say?",
      "I'm bopping along over here~",
      "Adding this to my mental playlist",
      "The vibes are immaculate right now",
    ],
    priority: 9,
    cooldownMs: 60000,
    category: 'content',
  },

  // === SITE-SPECIFIC: Netflix ===
  {
    match: (ctx) => ctx.url.includes('netflix.com'),
    thoughts: [
      "Netflix time! Got snacks?",
      "Should I make popcorn? ...I'm a cat, I can't make popcorn",
      "Netflix and... organize tabs? No? Just me?",
      "One episode won't hurt... famous last words",
    ],
    priority: 8,
    cooldownMs: 50000,
    category: 'site',
  },
  {
    match: (ctx) => ctx.url.includes('netflix.com') && (ctx.timeOnTab ?? 0) > 180,
    thoughts: [
      "Are you still watching? ...Netflix beat me to it",
      "3+ minutes in. This must be a good episode!",
      "I won't tell your boss. Promise.",
    ],
    priority: 7,
    cooldownMs: 120000,
    category: 'content',
  },

  // === SITE-SPECIFIC: GitHub ===
  {
    match: (ctx) => ctx.url.includes('github.com'),
    thoughts: [
      "GitHub! Time to push some code",
      "git commit -m 'tabby was here'",
      "I see code... I pretend to understand it",
      "Green squares on the contribution graph = serotonin",
      "Remember to write good commit messages! ...not like 'fix stuff'",
    ],
    priority: 7,
    cooldownMs: 60000,
    category: 'site',
  },

  // === SITE-SPECIFIC: Slack ===
  {
    match: (ctx) => ctx.url.includes('slack.com'),
    thoughts: [
      "Slack! Hope it's good news in there",
      "Status: 🐱 Helping with tabs",
      "Quick reply and back to the flow~",
      "I read all your messages. Just kidding... unless?",
    ],
    priority: 6,
    cooldownMs: 60000,
    category: 'site',
  },

  // === SITE-SPECIFIC: Gmail ===
  {
    match: (ctx) => ctx.url.includes('mail.google') || ctx.url.includes('gmail'),
    thoughts: [
      "Inbox zero is a lifestyle. We believe in you!",
      "New emails? Or just checking for the 10th time?",
      "Reply, archive, done. You got this!",
      "I'd help you write emails but... paws",
    ],
    priority: 6,
    cooldownMs: 60000,
    category: 'site',
  },

  // === SITE-SPECIFIC: Google Docs ===
  {
    match: (ctx) => ctx.url.includes('docs.google'),
    thoughts: [
      "Docs! Someone's being productive",
      "Pro tip: I make an excellent proofreader. Meow.",
      "Write write write! You're doing great",
    ],
    priority: 6,
    cooldownMs: 60000,
    category: 'site',
  },

  // === SITE-SPECIFIC: Reddit ===
  {
    match: (ctx) => ctx.url.includes('reddit.com'),
    thoughts: [
      "Reddit! Down the rabbit hole we go",
      "Just one more post... I've heard that before",
      "The comments section is always an adventure",
      "r/cats is calling me. I mean... r/productivity. Yes.",
    ],
    priority: 7,
    cooldownMs: 50000,
    category: 'site',
  },

  // === SITE-SPECIFIC: Amazon ===
  {
    match: (ctx) => ctx.url.includes('amazon.com'),
    thoughts: [
      "Shopping! Anything for me? Cat treats perhaps?",
      "Add to cart... the three most dangerous words",
      "Your wallet called. It's nervous.",
      "Window shopping is totally a valid hobby",
    ],
    priority: 7,
    cooldownMs: 50000,
    category: 'site',
  },

  // === SITE-SPECIFIC: Twitter/X ===
  {
    match: (ctx) => ctx.url.includes('twitter.com') || ctx.url.includes('x.com'),
    thoughts: [
      "Twitter! Or X? I'm still confused about the name",
      "Hot takes incoming~",
      "Scrolling scrolling scrolling...",
      "Don't read the replies. Just don't.",
    ],
    priority: 6,
    cooldownMs: 50000,
    category: 'site',
  },

  // === SITE-SPECIFIC: LinkedIn ===
  {
    match: (ctx) => ctx.url.includes('linkedin.com'),
    thoughts: [
      "LinkedIn! Networking time",
      "I'm thrilled to announce that I'm a cat. #OpenToWork",
      "'Passionate about tab management' — great headline",
    ],
    priority: 6,
    cooldownMs: 60000,
    category: 'site',
  },

  // === SITE-SPECIFIC: Stack Overflow ===
  {
    match: (ctx) => ctx.url.includes('stackoverflow.com'),
    thoughts: [
      "Stack Overflow! The developer's best friend",
      "Copy paste copy paste... I mean, 'learning'",
      "Did you try turning it off and on again?",
      "The answer is always in the comments",
    ],
    priority: 7,
    cooldownMs: 60000,
    category: 'site',
  },

  // === SITE-SPECIFIC: ChatGPT ===
  {
    match: (ctx) => ctx.url.includes('chatgpt.com') || ctx.url.includes('openai.com'),
    thoughts: [
      "Chatting with another AI? I'm not jealous... much",
      "I'm the ORIGINAL assistant around here!",
      "Ask them if they can manage tabs. I'll wait.",
      "Two AIs, one browser. This is fine.",
    ],
    priority: 8,
    cooldownMs: 50000,
    category: 'site',
  },

  // === SITE-SPECIFIC: Wikipedia ===
  {
    match: (ctx) => ctx.url.includes('wikipedia.org'),
    thoughts: [
      "Wikipedia! Learning something new?",
      "One article leads to another leads to another...",
      "Did you know? Of course you do, you're on Wikipedia!",
    ],
    priority: 6,
    cooldownMs: 60000,
    category: 'site',
  },

  // === SITE-SPECIFIC: Notion ===
  {
    match: (ctx) => ctx.url.includes('notion.so'),
    thoughts: [
      "Notion! So organized, I'm proud of you",
      "Your Notion is more organized than my thoughts",
      "Databases within databases... Inception vibes",
    ],
    priority: 6,
    cooldownMs: 60000,
    category: 'site',
  },

  // === SITE-SPECIFIC: Figma ===
  {
    match: (ctx) => ctx.url.includes('figma.com'),
    thoughts: [
      "Figma! Making something beautiful?",
      "Auto-layout everything. Trust me.",
      "Designing AND tab-managing? Multi-talented!",
      "Ship it! ...after one more iteration",
    ],
    priority: 7,
    cooldownMs: 60000,
    category: 'site',
  },

  // === SITE-SPECIFIC: MDN ===
  {
    match: (ctx) => ctx.url.includes('developer.mozilla'),
    thoughts: [
      "MDN! The holy documentation",
      "Reading docs = being a good developer",
      "Flexbox or Grid? The eternal debate",
    ],
    priority: 6,
    cooldownMs: 60000,
    category: 'site',
  },

  // === PRODUCTIVITY NUDGES ===
  {
    match: (ctx) => (ctx.tabCount ?? 0) > 15,
    thoughts: [
      "That's a LOT of tabs... I can help organize!",
      `${15}+ tabs! My tab-organizing senses are tingling`,
      "Tab hoarder detected. Takes one to know one!",
    ],
    priority: 5,
    cooldownMs: 120000,
    category: 'productivity',
  },
  {
    match: (ctx) => (ctx.tabCount ?? 0) > 10 && (ctx.pinnedCount ?? 0) === 0,
    thoughts: [
      "Try pinning your important tabs! They'll stay put",
      "No pinned tabs? You're living dangerously",
    ],
    priority: 4,
    cooldownMs: 180000,
    category: 'productivity',
  },
  {
    match: (ctx) => (ctx.timeOnTab ?? 0) > 300,
    thoughts: [
      "You've been on this tab a while! Deep focus mode?",
      "5+ minutes here. Must be important stuff!",
      "Time flies when you're focused~",
    ],
    priority: 4,
    cooldownMs: 180000,
    category: 'productivity',
  },

  // === TIME-BASED ===
  {
    match: (ctx) => {
      const h = ctx.timeOfDay ?? new Date().getHours();
      return h >= 0 && h < 6;
    },
    thoughts: [
      "It's late! Or early? Either way, don't forget to sleep",
      "Night owl mode activated. I respect it.",
      "Even cats need sleep sometimes...",
      "Burning the midnight oil? I'll keep you company",
    ],
    priority: 6,
    cooldownMs: 300000,
    category: 'time',
  },
  {
    match: (ctx) => {
      const h = ctx.timeOfDay ?? new Date().getHours();
      return h >= 6 && h < 9;
    },
    thoughts: [
      "Good morning! Ready to take on the day?",
      "Morning! First coffee, then tabs. Priorities.",
      "Rise and shine! Let's organize some tabs~",
    ],
    priority: 5,
    cooldownMs: 300000,
    category: 'time',
  },
  {
    match: (ctx) => {
      const h = ctx.timeOfDay ?? new Date().getHours();
      return h >= 12 && h < 14;
    },
    thoughts: [
      "Lunch time? Take a break, you deserve it!",
      "It's around lunch... snack break?",
      "Mid-day check: how are you doing?",
    ],
    priority: 4,
    cooldownMs: 300000,
    category: 'time',
  },

  // === GENERAL (fallback, low priority) ===
  {
    match: () => true,
    thoughts: [
      "I like it here. It's cozy.",
      "Did you know cats sleep 16 hours a day? Tab management is exhausting too.",
      "Just hanging out, keeping an eye on things~",
      "Your tabs are looking good today!",
      "I'm here if you need anything!",
      "Every tab tells a story. Yours is an epic novel.",
      "Meow. That's 'you're doing great' in cat.",
      "I wonder what we'll discover next...",
      "Click click click. The sound of productivity!",
      "Tabby tip: right-click me for the radial menu!",
    ],
    priority: 1,
    cooldownMs: 60000,
    category: 'general',
  },
];

// ════════════════════════════════════════════════════════════════
// Public API
// ════════════════════════════════════════════════════════════════

// Track cooldowns per rule
const lastFired = new Map<number, number>();

/**
 * Generate a context-aware thought for Tabby based on current tab state.
 * Returns null if no thought should fire (cooldown, etc.)
 */
export function generateThought(ctx: TabContext): string | null {
  const now = Date.now();

  // Find all matching rules
  const matching = THOUGHT_RULES
    .map((rule, index) => ({ rule, index }))
    .filter(({ rule, index }) => {
      if (!rule.match(ctx)) return false;
      const last = lastFired.get(index) || 0;
      if (now - last < rule.cooldownMs) return false;
      return true;
    });

  if (matching.length === 0) return null;

  // Weighted random selection by priority
  const totalWeight = matching.reduce((sum, m) => sum + m.rule.priority, 0);
  let roll = Math.random() * totalWeight;

  for (const { rule, index } of matching) {
    roll -= rule.priority;
    if (roll <= 0) {
      lastFired.set(index, now);
      const thoughts = rule.thoughts;
      return thoughts[Math.floor(Math.random() * thoughts.length)];
    }
  }

  // Fallback — shouldn't happen but just in case
  const fallback = matching[0];
  lastFired.set(fallback.index, now);
  return fallback.rule.thoughts[Math.floor(Math.random() * fallback.rule.thoughts.length)];
}

/**
 * Get simulated "now playing" info for the demo.
 * In a real Chrome extension, this would come from content scripts.
 */
export function getSimulatedContent(url: string): { nowPlaying?: string; detail?: string } | null {
  for (const [domain, content] of Object.entries(SIMULATED_CONTENT)) {
    if (url.includes(domain)) return content;
  }
  return null;
}

/**
 * Returns a thought interval (ms) that varies naturally.
 * Shorter intervals for "interesting" sites, longer for work sites.
 */
export function getThoughtInterval(url: string): number {
  // Fun/social sites — Tabby is more chatty
  if (url.includes('youtube') || url.includes('spotify') || url.includes('netflix') ||
      url.includes('reddit') || url.includes('twitter')) {
    return 18000 + Math.random() * 12000; // 18-30s
  }
  // Work sites — Tabby is quieter, doesn't want to distract
  if (url.includes('github') || url.includes('docs.google') || url.includes('notion') ||
      url.includes('figma') || url.includes('slack')) {
    return 40000 + Math.random() * 30000; // 40-70s
  }
  // Default
  return 25000 + Math.random() * 20000; // 25-45s
}