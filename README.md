# Tabby Stack — Smart Tab Manager

> A Chrome Extension built for the **Contra × Figma Makeathon 2026**

Tabby Stack is a browser companion that lives on every page as a small animated cat — **Tabby**. It floats on your screen, watches your tabs pile up, and helps you stay organized without breaking your flow. One click organizes all your open tabs into smart groups. Tabby reacts, speaks, and even lets you dress it up.

**Made by [Brian Ho](https://brianhoyc.com) · [@bottlekid](https://github.com/bottlekid)**

---

## How It Was Built

This project started in **Figma Make** as a fully interactive prototype, then was exported and implemented in **Cursor** as a real Chrome Extension using:

- **React + TypeScript** — component architecture and state management
- **Framer Motion** — Tabby's animations and expressions
- **Tailwind CSS** — UI styling
- **Chrome Extension Manifest V3** — tabs, tabGroups, storage, scripting APIs
- **Vite** — multi-entry build pipeline for the side panel, background service worker, and content scripts

---

## Features

- **Tabby floats on every page** — draggable, always on top, never in the way
- **One-click tab organizer** — automatically groups open tabs into: Work, Research, Fun, Social, Shopping, and domain-based groups for everything else
- **Smart "Other" grouping** — tabs that don't fit named categories are clustered by domain, so you never end up with a massive catch-all bucket
- **Tabby reacts** — expresses emotions (alert, dizzy, sparkle, loading) based on what's happening
- **Tabby speaks** — short messages when things get cluttered or tabs are organized
- **Accessories** — dress Tabby with a party hat, crown, cap, heart, leaf, or old hat (or none at all)
- **Themes** — light, dark, and system-aware
- **Side panel** — full tab list with group management
- **Snooze** — remind yourself to revisit a tab later

---

## Screenshots

> *(Coming soon — screenshots and a demo GIF will be added here)*

---

## Install the Extension (Developer Mode)

No Chrome Web Store listing yet — install directly from the build:

1. **[Download tabby-extension.zip](https://github.com/bottlekid/tabby/releases/download/0.2.0/tabby-extension.zip)** and unzip it
2. Open Chrome and go to `chrome://extensions`
3. Toggle **Developer mode** on (top-right corner)
4. Click **"Load unpacked"** and select the unzipped folder
5. Tabby will appear on every page — bottom-right corner by default

---

## Run Locally (Dev Mode)

**Requirements:** Node.js 18+, pnpm

```bash
# Clone the repo
git clone https://github.com/bottlekid/tabby.git
cd tabby

# Install dependencies
pnpm install

# Start the web preview (Figma Make prototype view)
pnpm dev

# Build the Chrome Extension
pnpm build:extension
```

The built extension will be in `dist-extension/`. Load that folder via `chrome://extensions` → "Load unpacked".

---

## Project Structure

```
src/
├── app/
│   └── components/
│       ├── FloatingBuddy.tsx        # Tabby — the floating cat UI, animations, accessories
│       ├── ExtensionView.tsx        # Side panel view
│       ├── ChromeBridge.ts          # Chrome API integration (tabs, groups, storage)
│       ├── ContentBridge.ts         # Content script ↔ background messaging
│       ├── background.extension.ts  # Service worker
│       ├── TabbyThoughts.ts         # Tabby's speech lines
│       └── useChromeTabManager.ts   # Tab state management hook
└── assets/                          # Tabby sprites and accessories
```

---

## Tab Grouping Logic

Tabs are categorized in two passes:

1. **Named categories** — URL regex matching for Work, Research, Fun, Social, Shopping
2. **Domain groups** — remaining tabs are clustered by domain; domains with 2+ tabs get their own group, single-tab domains fall into a shared "Other" group

This keeps groups small and meaningful without needing an endless list of hardcoded rules.

---

## Attributions

- UI components from [shadcn/ui](https://ui.shadcn.com/) — MIT License
- Photos from [Unsplash](https://unsplash.com) — Unsplash License
- Tabby sprites and accessories — original artwork

---

## License

MIT — free to use, modify, and build on. Attribution appreciated.
