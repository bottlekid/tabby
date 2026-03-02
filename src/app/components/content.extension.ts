/**
 * content.extension.ts — Content script for media-aware TabbyThoughts
 *
 * Injected into YouTube, Spotify, and Netflix pages (see manifest.json).
 * Scrapes "now playing" info from the DOM and relays it to the background
 * service worker, which stores it for the side panel's TabbyThoughts engine.
 *
 * This replaces the SIMULATED_CONTENT map in TabbyThoughts.ts with real data.
 *
 * Build step: compile separately as `content.js`
 */

function getNowPlaying(): { title?: string; artist?: string } | null {
  const host = location.hostname;

  // ── YouTube ─────────────────────────────────────────────────
  if (host.includes('youtube.com')) {
    const titleEl = document.querySelector(
      'h1.ytd-watch-metadata yt-formatted-string, #title h1 yt-formatted-string'
    );
    const channelEl = document.querySelector(
      '#channel-name yt-formatted-string a, ytd-channel-name yt-formatted-string a'
    );
    if (titleEl?.textContent) {
      return {
        title: titleEl.textContent.trim(),
        artist: channelEl?.textContent?.trim(),
      };
    }
  }

  // ── Spotify (Web Player) ────────────────────────────────────
  if (host.includes('spotify.com')) {
    const titleEl = document.querySelector(
      '[data-testid="context-item-info-title"], .now-playing .track-info__name a'
    );
    const artistEl = document.querySelector(
      '[data-testid="context-item-info-artist"], .now-playing .track-info__artists a'
    );
    if (titleEl?.textContent) {
      return {
        title: titleEl.textContent.trim(),
        artist: artistEl?.textContent?.trim(),
      };
    }
  }

  // ── Netflix ─────────────────────────────────────────────────
  if (host.includes('netflix.com')) {
    const titleEl = document.querySelector(
      '[data-uia="video-title"], .ellipsize-text'
    );
    if (titleEl?.textContent) {
      return { title: titleEl.textContent.trim() };
    }
  }

  return null;
}

// ── Poll and relay ────────────────────────────────────────────
let lastSent = '';

function checkAndSend() {
  const info = getNowPlaying();
  if (!info?.title) return;

  const key = `${info.title}|${info.artist ?? ''}`;
  if (key === lastSent) return; // debounce same content
  lastSent = key;

  chrome.runtime.sendMessage({
    type: 'NOW_PLAYING',
    title: info.title,
    artist: info.artist,
  });
}

// Initial check after page settles
setTimeout(checkAndSend, 3000);

// Re-check periodically (media changes, new video starts)
setInterval(checkAndSend, 10000);

// Also check on visibility change (user switches back to this tab)
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible') {
    setTimeout(checkAndSend, 1000);
  }
});

export {}; // module boundary
