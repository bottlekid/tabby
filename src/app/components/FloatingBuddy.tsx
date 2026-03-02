import { motion, AnimatePresence } from 'motion/react';
import { useState, useRef, useEffect, useCallback, useMemo, createContext, useContext } from 'react';
import { createPortal } from 'react-dom';
import {
  Sparkles, Heart, Star, Sun, Moon, Layers,
  FolderOpen, Plus, Copy, Trash2,
  Palette, Circle, Glasses, Crown, Ribbon,
  Ban, Pencil, Move,
  Search, Pin, PinOff, Clock, AlarmClock,
  BarChart3, Settings, RotateCcw,
  Save, Folder,
  MousePointer, Crosshair, Hand, Zap,
  CircleDot, Grid3X3, Sword, WandSparkles, Gamepad2,
} from 'lucide-react';
import { TabFavicon } from './TabFavicon';
import { TextScramble, NumberTicker, StaggerChildren, StaggerItem, SpringPress, TextRevealByWord, GlowPulse, LetterPullUp } from './motion-primitives';
import tabbySprite from "../../assets/tabby_main_animation.png";
import tabbyLoadingSprite from "../../assets/tabby_loading.png";
import tabbyLoadingStartSprite from "../../assets/tabby_loading_ start.png";
import tabbyLoadingEndSprite from "../../assets/tabby_loading_ end.png";
import tabbyAlertSprite from "../../assets/tabby_alert.png";
import tabbyDizzySprite from "../../assets/tabby_ticklish.png";
import tabbyDraggingSprite from "../../assets/tabby_dragging.png";
import accPartyHat   from "../../assets/tabby_acc_partyhat.png";
import accKing       from "../../assets/tabby_acc_king.png";
import accCap        from "../../assets/tabby_acc_cap.png";
import accHeart      from "../../assets/tabby_acc_heart.png";
import accSmallLeave from "../../assets/tabby_acc_smallleave.png";
import accOldHat     from "../../assets/tabby_acc_oldhat.png";

// ════════════════════════════════════════════════════════════════
// 1. DESIGN TOKENS & THEMING
// ════════════════════════════════════════════════════════════════

const FONT = "'Geist Mono', monospace";

/** Light theme base palette — extended per-theme by getThemeTokens(). */
const LIGHT_TOKENS = {
  text: '#37352f',
  textSec: '#787774',
  textMuted: '#9b9a97',
  bg: '#ffffff',
  bgHover: 'rgba(55,53,47,0.04)',
  bgActive: 'rgba(55,53,47,0.06)',
  border: 'rgba(55,53,47,0.09)',
  borderStrong: 'rgba(55,53,47,0.16)',
  accent: '#2eaadc',
  accentBg: 'rgba(46,170,220,0.08)',
  red: '#e03e3e',
  redBg: 'rgba(224,62,62,0.06)',
  orange: '#d9730d',
  orangeBg: 'rgba(217,115,13,0.06)',
  blue: '#2eaadc',
  blueBg: 'rgba(46,170,220,0.08)',
  purple: '#6940a5',
  purpleBg: 'rgba(105,64,165,0.06)',
  green: '#0f7b6c',
  greenBg: 'rgba(15,123,108,0.06)',
  yellow: '#dfab01',
  yellowBg: 'rgba(223,171,1,0.06)',
};

// Theme-aware token system
type ThemeTokens = typeof LIGHT_TOKENS & {
  segFill: string;
  segHover: string;
  segActive: string;
  segStroke: string;
  segStrokeActive: string;
  panelBackdrop: string;
  labelBg: string;
  btnBg: string;
  btnColor: string;
  inputBg: string;
};

function getThemeTokens(theme: 'light' | 'dark' | 'glassmorphism'): ThemeTokens {
  if (theme === 'dark') {
    // Dark theme — Tailwind 400-level for semantic colors (good contrast on dark bg)
    return {
      text: '#e0e0e0', textSec: '#a0a0a0', textMuted: '#707070',
      bg: '#1e1e1e', bgHover: 'rgba(255,255,255,0.06)', bgActive: 'rgba(255,255,255,0.1)',
      border: 'rgba(255,255,255,0.1)', borderStrong: 'rgba(255,255,255,0.2)',
      accent: '#38bdf8', accentBg: 'rgba(56,189,248,0.12)',  // sky-400
      red: '#f87171', redBg: 'rgba(248,113,113,0.12)',       // red-400
      orange: '#fb923c', orangeBg: 'rgba(251,146,60,0.12)',   // orange-400
      blue: '#38bdf8', blueBg: 'rgba(56,189,248,0.12)',       // sky-400
      purple: '#a78bfa', purpleBg: 'rgba(167,139,250,0.12)',  // violet-400
      green: '#34d399', greenBg: 'rgba(52,211,153,0.12)',     // emerald-400
      yellow: '#fbbf24', yellowBg: 'rgba(251,191,36,0.12)',   // amber-400
      segFill: 'rgba(30,30,30,0.95)', segHover: 'rgba(50,50,50,0.95)', segActive: 'rgba(70,70,70,0.95)',
      segStroke: 'rgba(255,255,255,0.1)', segStrokeActive: 'rgba(255,255,255,0.2)',
      panelBackdrop: 'none', labelBg: 'rgba(30,30,30,0.95)',
      btnBg: 'rgba(255,255,255,0.1)', btnColor: '#e0e0e0',
      inputBg: 'rgba(255,255,255,0.06)',
    };
  }
  if (theme === 'glassmorphism') {
    // Smoked-glass: dark translucent fills so arcs/panels are visible on any background.
    // SVG <path> can't use backdrop-filter, so segments need enough opacity to read.
    // Tailwind 200–300 level for semantic colors (high contrast on translucent dark glass).
    return {
      text: '#f0f0f0', textSec: 'rgba(240,240,240,0.78)', textMuted: 'rgba(220,220,220,0.6)',
      bg: 'rgba(18,18,24,0.62)', bgHover: 'rgba(255,255,255,0.08)', bgActive: 'rgba(255,255,255,0.14)',
      border: 'rgba(255,255,255,0.18)', borderStrong: 'rgba(255,255,255,0.32)',
      accent: '#7dd3fc', accentBg: 'rgba(125,211,252,0.18)',  // sky-300
      red: '#fca5a5', redBg: 'rgba(252,165,165,0.18)',        // red-300
      orange: '#fdba74', orangeBg: 'rgba(253,186,116,0.18)',   // orange-300
      blue: '#7dd3fc', blueBg: 'rgba(125,211,252,0.18)',       // sky-300
      purple: '#c4b5fd', purpleBg: 'rgba(196,181,253,0.18)',   // violet-300
      green: '#6ee7b7', greenBg: 'rgba(110,231,183,0.18)',     // emerald-300
      yellow: '#fde68a', yellowBg: 'rgba(253,230,138,0.18)',   // amber-200
      segFill: 'rgba(18,18,28,0.55)', segHover: 'rgba(30,30,45,0.68)', segActive: 'rgba(45,45,65,0.75)',
      segStroke: 'rgba(255,255,255,0.22)', segStrokeActive: 'rgba(255,255,255,0.4)',
      panelBackdrop: 'blur(20px) saturate(1.5)', labelBg: 'rgba(18,18,24,0.55)',
      btnBg: 'rgba(255,255,255,0.12)', btnColor: '#f0f0f0',
      inputBg: 'rgba(255,255,255,0.08)',
    };
  }
  // Light — frosted glass hover (opaque white, not transparent)
  return {
    ...LIGHT_TOKENS,
    segFill: 'rgba(255,255,255,0.97)', segHover: 'rgba(245,245,244,0.95)', segActive: 'rgba(235,235,233,0.97)',
    segStroke: LIGHT_TOKENS.border, segStrokeActive: LIGHT_TOKENS.borderStrong,
    panelBackdrop: 'blur(12px)', labelBg: 'rgba(255,255,255,0.95)',
    btnBg: 'rgba(55,53,47,0.06)', btnColor: LIGHT_TOKENS.text,
    inputBg: LIGHT_TOKENS.bgHover,
  };
}

const ThemeTokensContext = createContext<ThemeTokens>(getThemeTokens('light'));

// ════════════════════════════════════════════════════════════════
// 2. SPRITE STATE MACHINE
// ════════════════════════════════════════════════════════════════
const SPRITE_STATES = {
  idle:           { sheet: tabbySprite,             frames: 12, fps: 6,  loop: true },
  'loading-start': { sheet: tabbyLoadingStartSprite, frames: 5,  fps: 8,  loop: false },
  loading:        { sheet: tabbyLoadingSprite,       frames: 10, fps: 8,  loop: true },
  'loading-end':   { sheet: tabbyLoadingEndSprite,   frames: 5,  fps: 8,  loop: false },
  alert:          { sheet: tabbyAlertSprite,         frames: 12, fps: 10, loop: false },
  dizzy:          { sheet: tabbyDizzySprite,         frames: 12, fps: 10, loop: false },
  dragging:       { sheet: tabbyDraggingSprite,      frames: 24, fps: 12, loop: true },
} as const;

type SpriteState = keyof typeof SPRITE_STATES;

// ════════════════════════════════════════════════════════════════
// 3. TYPES & INTERFACES
// ════════════════════════════════════════════════════════════════

export type CursorStyle = 'pixel' | 'default' | 'retro' | 'crosshair' | 'wand' | 'sword' | 'heart' | 'bolt';
export type TrailStyle = 'none' | 'pixels' | 'dots' | 'sparkle';

// ── Custom Pixel Cursor Data URIs ───────────────────────────
// Hand-crafted pixel art cursors encoded as inline SVG data URIs.
// Sized to match native system cursors (~16–20 px). Uses image-rendering:
// pixelated for crisp retro look at all DPIs.

/** Generates a pixel art cursor SVG data URI from a grid of hex color values.
 *  Width & height are derived from grid dimensions × scale so cursors land
 *  at ~15–20 px — the same ballpark as default OS cursors. */
function pixelCursorSVG(pixels: (string | null)[][], scale = 1.25): string {
  const cols = pixels[0].length;
  const rows = pixels.length;
  const w = Math.round(cols * scale);
  const h = Math.round(rows * scale);
  const rects = pixels.flatMap((row, y) =>
    row.map((c, x) => c ? `<rect x="${x}" y="${y}" width="1" height="1" fill="${c}"/>` : '')
  ).filter(Boolean).join('');
  return `url("data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns='http://www.w3.org/2000/svg' width='${w}' height='${h}' viewBox='0 0 ${cols} ${rows}' style='image-rendering:pixelated'>${rects}</svg>`
  )}")`;
}

const _ = null; // shorthand for transparent
const B = '#111'; // black outline
const W = '#fff'; // white fill
const G = '#aaa'; // gray shadow

// Pixel Arrow — classic 16-row pixel cursor (hotspot 0,0)
const PIXEL_ARROW = pixelCursorSVG([
  [B,_,_,_,_,_,_,_,_,_,_,_],
  [B,B,_,_,_,_,_,_,_,_,_,_],
  [B,W,B,_,_,_,_,_,_,_,_,_],
  [B,W,W,B,_,_,_,_,_,_,_,_],
  [B,W,W,W,B,_,_,_,_,_,_,_],
  [B,W,W,W,W,B,_,_,_,_,_,_],
  [B,W,W,W,W,W,B,_,_,_,_,_],
  [B,W,W,W,W,W,W,B,_,_,_,_],
  [B,W,W,W,W,W,W,W,B,_,_,_],
  [B,W,W,W,W,W,W,W,W,B,_,_],
  [B,W,W,W,W,W,B,B,B,B,B,_],
  [B,W,W,B,W,W,B,_,_,_,_,_],
  [B,W,B,_,B,W,W,B,_,_,_,_],
  [B,B,_,_,B,W,W,B,_,_,_,_],
  [B,_,_,_,_,B,W,W,B,_,_,_],
  [_,_,_,_,_,B,B,B,_,_,_,_],
]);

// Retro Hand — pixel art pointing hand (hotspot ~6,0)
const P = '#f5d0a9'; // skin tone — peach (Tailwind orange-200)
const D = '#d4a574'; // darker skin shadow
const PIXEL_HAND = pixelCursorSVG([
  [_,_,_,_,_,_,B,B,_,_,_,_,_],
  [_,_,_,_,_,B,P,P,B,_,_,_,_],
  [_,_,_,_,_,B,P,P,B,_,_,_,_],
  [_,_,_,_,_,B,P,P,B,_,_,_,_],
  [_,_,B,B,_,B,P,P,B,B,B,_,_],
  [_,B,P,P,B,B,P,P,B,P,P,B,_],
  [_,B,P,P,B,P,P,P,B,P,P,B,_],
  [B,P,D,P,B,P,P,P,B,P,P,B,_],
  [B,P,P,P,P,P,P,P,P,P,P,B,_],
  [B,P,P,P,P,P,P,P,P,P,B,_,_],
  [_,B,P,P,P,P,P,P,P,P,B,_,_],
  [_,B,P,P,P,P,P,P,P,B,_,_,_],
  [_,_,B,P,P,P,P,P,P,B,_,_,_],
  [_,_,B,P,P,P,P,P,B,_,_,_,_],
  [_,_,_,B,P,P,P,P,B,_,_,_,_],
  [_,_,_,B,B,B,B,B,_,_,_,_,_],
]);

// Magic Wand — sparkly pixel wand (hotspot ~1,1)
const Y = '#fbbf24'; // amber-400 star
const V = '#a855f7'; // purple-500 handle
const L = '#c084fc'; // purple-400 highlight
const PIXEL_WAND = pixelCursorSVG([
  [_,Y,_,_,Y,_,_,_,_,_,_,_],
  [_,_,Y,Y,_,_,_,_,_,_,_,_],
  [_,Y,Y,Y,Y,_,_,_,_,_,_,_],
  [_,_,Y,Y,_,_,_,_,_,_,_,_],
  [_,Y,_,B,Y,_,_,_,_,_,_,_],
  [_,_,_,_,B,W,_,_,_,_,_,_],
  [_,_,_,_,_,B,W,_,_,_,_,_],
  [_,_,_,_,_,_,B,L,_,_,_,_],
  [_,_,_,_,_,_,_,B,V,_,_,_],
  [_,_,_,_,_,_,_,_,B,V,_,_],
  [_,_,_,_,_,_,_,_,_,B,V,_],
  [_,_,_,_,_,_,_,_,_,_,B,B],
]);

// Pixel Sword — tiny game-style sword (hotspot ~1,1)
const S = '#94a3b8'; // slate-400 blade
const H = '#78716c'; // stone-500 guard
const R = '#92400e'; // amber-800 handle
const PIXEL_SWORD = pixelCursorSVG([
  [_,_,_,_,_,_,_,_,_,_,B,W],
  [_,_,_,_,_,_,_,_,_,B,S,B],
  [_,_,_,_,_,_,_,_,B,S,B,_],
  [_,_,_,_,_,_,_,B,S,B,_,_],
  [_,_,_,_,_,_,B,S,B,_,_,_],
  [_,_,_,_,_,B,S,B,_,_,_,_],
  [_,_,B,_,B,S,B,_,_,_,_,_],
  [_,_,_,B,S,B,_,_,_,_,_,_],
  [_,_,B,H,B,_,_,_,_,_,_,_],
  [_,B,R,B,H,B,_,_,_,_,_,_],
  [_,_,B,R,B,_,_,_,_,_,_,_],
  [_,_,_,B,_,_,_,_,_,_,_,_],
]);

// Pixel Heart — cute heart cursor (hotspot center ~7,4)
const K = '#f43f5e'; // rose-500 fill
const J = '#fb7185'; // rose-400 highlight
const PIXEL_HEART = pixelCursorSVG([
  [_,_,B,B,_,_,_,B,B,_,_,_],
  [_,B,J,K,B,_,B,K,K,B,_,_],
  [B,J,K,K,K,B,K,K,K,K,B,_],
  [B,K,K,K,K,K,K,K,K,K,B,_],
  [B,K,K,K,K,K,K,K,K,K,B,_],
  [_,B,K,K,K,K,K,K,K,B,_,_],
  [_,_,B,K,K,K,K,K,B,_,_,_],
  [_,_,_,B,K,K,K,B,_,_,_,_],
  [_,_,_,_,B,K,B,_,_,_,_,_],
  [_,_,_,_,_,B,_,_,_,_,_,_],
]);

// Pixel Bolt — lightning cursor (hotspot top ~3,0)
const E = '#facc15'; // yellow-400 bolt
const F = '#eab308'; // yellow-500 shadow
const PIXEL_BOLT = pixelCursorSVG([
  [_,_,_,_,B,B,_,_],
  [_,_,_,B,E,B,_,_],
  [_,_,B,E,E,B,_,_],
  [_,B,E,E,B,_,_,_],
  [B,E,E,E,E,B,_,_],
  [_,B,B,E,E,B,_,_],
  [_,_,_,B,E,B,_,_],
  [_,_,B,F,B,_,_,_],
  [_,B,F,B,_,_,_,_],
  [_,B,B,_,_,_,_,_],
]);

/** Resolves a CursorStyle to a CSS cursor value (including data URIs for custom cursors). */
function resolveCursor(style: CursorStyle, dragging = false): string {
  if (dragging) {
    // Custom pixel cursors keep their shape while dragging
    if (style === 'pixel') return `${PIXEL_ARROW} 0 0, auto`;
    if (style === 'retro') return `${PIXEL_HAND} 8 0, pointer`;
    if (style === 'wand') return `${PIXEL_WAND} 2 0, auto`;
    if (style === 'sword') return `${PIXEL_SWORD} 13 0, auto`;
    if (style === 'heart') return `${PIXEL_HEART} 7 4, auto`;
    if (style === 'bolt') return `${PIXEL_BOLT} 3 0, auto`;
    return style;
  }
  switch (style) {
    case 'pixel':   return `${PIXEL_ARROW} 0 0, auto`;
    case 'retro':   return `${PIXEL_HAND} 8 0, pointer`;
    case 'wand':    return `${PIXEL_WAND} 2 0, auto`;
    case 'sword':   return `${PIXEL_SWORD} 13 0, auto`;
    case 'heart':   return `${PIXEL_HEART} 7 4, auto`;
    case 'bolt':    return `${PIXEL_BOLT} 3 0, auto`;
    case 'default': return '';
    default:        return style; // 'crosshair'
  }
}

/** Tabby's appearance and behavior configuration (persisted by parent). */
export interface BuddyConfig {
  color: string;
  size: 'tiny' | 'medium' | 'large';
  accessory: 'none' | 'partyhat' | 'king' | 'cap' | 'heart' | 'smallleave' | 'oldhat';
  name: string;
  cursor: CursorStyle;
  trail: TrailStyle;
}

/** Trail particle spawned behind Tabby during drag. */
interface DragParticle {
  id: number;
  x: number;
  y: number;
  size: number;
  opacity: number;
  color: string;
  born: number;
  vx: number;
  vy: number;
}

export interface SnoozedTab {
  id: string;
  title: string;
  url: string;
  snoozedAt: number;
  category?: string;
}

export interface Workspace {
  id: string;
  name: string;
  tabCount: number;
  savedAt: number;
  tabs: { title: string; url: string; category?: string }[];
}

interface TabInfo {
  id: string;
  title: string;
  url: string;
  pinned?: boolean;
  category?: string;
  groupId?: string;
  lastAccessed?: number;
}

/** Props for the main FloatingBuddy component — all callbacks are optional. */
interface FloatingBuddyProps {
  config: BuddyConfig;
  onChange: (config: BuddyConfig) => void;
  message?: string;
  showConfetti?: boolean;
  isLoading?: boolean;
  onLoadingComplete?: () => void;
  isAlerting?: boolean;
  onOrganize?: () => void;
  tabCount?: number;
  onNewTab?: () => void;
  onCloseDuplicates?: () => void;
  onCloseAll?: () => void;
  currentTheme?: 'light' | 'dark' | 'glassmorphism';
  onThemeChange?: (theme: 'light' | 'dark' | 'glassmorphism') => void;
  tabs?: TabInfo[];
  activeTabId?: string;
  onTabClick?: (id: string) => void;
  onPinTab?: (id: string) => void;
  onUnpinTab?: (id: string) => void;
  onSnoozeTab?: (id: string) => void;
  onSnoozeSuggested?: () => void;
  snoozedTabs?: SnoozedTab[];
  onWakeTab?: (id: string) => void;
  onWakeAll?: () => void;
  workspaces?: Workspace[];
  onSaveWorkspace?: (name: string) => void;
  onRestoreWorkspace?: (id: string) => void;
  onDeleteWorkspace?: (id: string) => void;
}

// ════════════════════════════════════════════════════════════════
// 4. CONSTANTS & GEOMETRY HELPERS
// ════════════════════════════════════════════════════════════════

const sizeMap = { tiny: 48, medium: 64, large: 80 };

/** Each accessory image is the same canvas size as Tabby's sprite.
 *  Render it at top:0 left:0 width:size height:size so it overlays perfectly. */
const ACCESSORIES: Record<string, { src: string; label: string } | null> = {
  none:       null,
  partyhat:   { src: accPartyHat,   label: 'Party Hat' },
  king:       { src: accKing,       label: 'Crown'     },
  cap:        { src: accCap,        label: 'Cap'       },
  heart:      { src: accHeart,      label: 'Heart'     },
  smallleave: { src: accSmallLeave, label: 'Leaf'      },
  oldhat:     { src: accOldHat,     label: 'Old Hat'   },
};

const menuScaleMap = {
  tiny:   { innerR: 36, outerR: 64,  iconSize: 13, subOffset: 44, labelSize: 9.5 },
  medium: { innerR: 46, outerR: 82,  iconSize: 15, subOffset: 50, labelSize: 11 },
  large:  { innerR: 58, outerR: 104, iconSize: 18, subOffset: 60, labelSize: 12.5 },
};

const SEGMENT_GAP = 3.5; // degrees between pie segments

/**
 * Generates an SVG path for a donut-ring segment with Q-bezier rounded corners.
 * Used by the 7-option radial menu to draw each pie slice.
 */
function arcSegmentPath(
  cx: number, cy: number, iR: number, oR: number,
  startDeg: number, endDeg: number, cornerR: number = 7,
): string {
  const toRad = (d: number) => (d * Math.PI) / 180;
  const ringThickness = oR - iR;
  const cr = Math.min(cornerR, ringThickness / 3);
  const iAng = cr / iR; // angular offset on inner arc (radians)
  const oAng = cr / oR; // angular offset on outer arc (radians)
  const sr = toRad(startDeg);
  const er = toRad(endDeg);

  // Sharp corner points (Q bezier control points)
  const iS = { x: cx + iR * Math.cos(sr), y: cy + iR * Math.sin(sr) };
  const iE = { x: cx + iR * Math.cos(er), y: cy + iR * Math.sin(er) };
  const oS = { x: cx + oR * Math.cos(sr), y: cy + oR * Math.sin(sr) };
  const oE = { x: cx + oR * Math.cos(er), y: cy + oR * Math.sin(er) };

  // Pulled-back arc points (inner)
  const iSa = { x: cx + iR * Math.cos(sr + iAng), y: cy + iR * Math.sin(sr + iAng) };
  const iEa = { x: cx + iR * Math.cos(er - iAng), y: cy + iR * Math.sin(er - iAng) };
  // Pulled-back radial line points (inner side)
  const iSr = { x: cx + (iR + cr) * Math.cos(sr), y: cy + (iR + cr) * Math.sin(sr) };
  const iEr = { x: cx + (iR + cr) * Math.cos(er), y: cy + (iR + cr) * Math.sin(er) };

  // Pulled-back arc points (outer)
  const oSa = { x: cx + oR * Math.cos(sr + oAng), y: cy + oR * Math.sin(sr + oAng) };
  const oEa = { x: cx + oR * Math.cos(er - oAng), y: cy + oR * Math.sin(er - oAng) };
  // Pulled-back radial line points (outer side)
  const oSr = { x: cx + (oR - cr) * Math.cos(sr), y: cy + (oR - cr) * Math.sin(sr) };
  const oEr = { x: cx + (oR - cr) * Math.cos(er), y: cy + (oR - cr) * Math.sin(er) };

  const large = Math.abs(endDeg - startDeg) > 180 ? 1 : 0;

  return [
    `M ${iSr.x} ${iSr.y}`,
    `Q ${iS.x} ${iS.y} ${iSa.x} ${iSa.y}`,
    `A ${iR} ${iR} 0 ${large} 1 ${iEa.x} ${iEa.y}`,
    `Q ${iE.x} ${iE.y} ${iEr.x} ${iEr.y}`,
    `L ${oEr.x} ${oEr.y}`,
    `Q ${oE.x} ${oE.y} ${oEa.x} ${oEa.y}`,
    `A ${oR} ${oR} 0 ${large} 0 ${oSa.x} ${oSa.y}`,
    `Q ${oS.x} ${oS.y} ${oSr.x} ${oSr.y}`,
    `Z`,
  ].join(' ');
}

const EDGE_MARGIN = 52;

// Tailwind 400-level glow palette — intentional mid-saturation for
// drop-shadow readability across all three themes (light / dark / glass).
const colorOptions = [
  '#A78BFA', // violet-400
  '#60A5FA', // blue-400
  '#F472B6', // pink-400
  '#4ADE80', // green-400
  '#FB923C', // orange-400
  '#F87171', // red-400
  '#FBBF24', // amber-400
  '#2DD4BF', // teal-400
];

/** Lighten (positive) or darken (negative) a hex color by `amount`. */
function adjustColor(color: string, amount: number): string {
  const num = parseInt(color.replace('#', ''), 16);
  const r = Math.max(0, Math.min(255, (num >> 16) + amount));
  const g = Math.max(0, Math.min(255, ((num >> 8) & 0x00ff) + amount));
  const b = Math.max(0, Math.min(255, (num & 0x0000ff) + amount));
  return `#${((r << 16) | (g << 8) | b).toString(16).padStart(6, '0')}`;
}

const SUB_PANEL_W = 264; // content 232px + 16px padding on each side
const SUB_PANEL_H_DEFAULT = 200;

type PanelId = 'none' | 'organize' | 'search' | 'pin' | 'snooze' | 'workspaces' | 'stats' | 'settings';

const panelHeightMap: Record<string, number> = {
  organize: 260,
  search: 320,
  pin: 200,
  snooze: 280,
  workspaces: 300,
  stats: 280,
  settings: 400,
};

const BUBBLE_W = 260;
const BUBBLE_H = 70;
const BUBBLE_H_WITH_BTN = 110;

// ════════════════════════════════════════════════════════════════
// 5. SHARED SUB-COMPONENTS
// ════════════════════════════════════════════════════════════════

/** Uppercase muted label used as a panel section header (e.g. "SEARCH", "SETTINGS"). */
function SectionLabel({ children }: { children: React.ReactNode }) {
  const T = useContext(ThemeTokensContext);
  return (
    <div style={{
      fontFamily: FONT,
      fontSize: '10px',
      fontWeight: 500,
      color: T.textMuted,
      letterSpacing: '0.08em',
      textTransform: 'uppercase',
      padding: '0 2px',
      marginBottom: '8px',
    }}>
      {children}
    </div>
  );
}

/** Small field label used inside the Settings panel before each control. */
function FieldLabel({ icon, children }: { icon: React.ReactNode; children: React.ReactNode }) {
  const T = useContext(ThemeTokensContext);
  return (
    <div style={{
      fontFamily: FONT,
      fontSize: '10px',
      color: T.textMuted,
      display: 'flex',
      alignItems: 'center',
      gap: '4px',
      marginBottom: '5px',
    }}>
      {icon}{children}
    </div>
  );
}

/** Clickable row with icon, label, and optional description — used in sub-panel menus. */
function MenuRow({ icon, label, desc, onClick, color, danger }: {
  icon: React.ReactNode;
  label: string;
  desc?: string;
  onClick: () => void;
  color?: string;
  danger?: boolean;
}) {
  const T = useContext(ThemeTokensContext);
  return (
    <SpringPress
      as="button"
      onClick={onClick}
      scale={0.96}
      hoverScale={1.01}
      style={{ fontFamily: FONT, width: '100%' }}
      className="flex items-center gap-2.5 px-2 py-[7px] rounded transition-colors text-left group"
      onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.backgroundColor = T.bgHover; }}
      onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.backgroundColor = 'transparent'; }}
    >
      <span style={{ color: danger ? T.red : color || T.textSec, flexShrink: 0, display: 'flex' }}>{icon}</span>
      <div className="flex-1 min-w-0">
        <div style={{ fontSize: '12px', color: danger ? T.red : T.text, lineHeight: '1.4' }}>{label}</div>
        {desc && <div style={{ fontSize: '10px', color: T.textMuted, lineHeight: '1.3' }}>{desc}</div>}
      </div>
    </SpringPress>
  );
}

// ════════════════════════════════════════════════════════════════
// 6. MAIN COMPONENT — FloatingBuddy
// ════════════════════════════════════════════════════════════════

/**
 * Tabby — a draggable floating companion with a radial menu, sprite
 * state machine, trail particles, and context-aware thought engine.
 *
 * Renders via a portal so it floats above all page content (important
 * for Chrome extension use where Tabby is injected into host pages).
 */
export function FloatingBuddy({
  config, onChange, message, showConfetti, isLoading,
  onLoadingComplete,
  isAlerting,
  onOrganize,
  tabCount = 0, onNewTab, onCloseDuplicates, onCloseAll,
  currentTheme = 'light', onThemeChange,
  tabs = [], activeTabId, onTabClick,
  onPinTab, onUnpinTab,
  onSnoozeTab, onSnoozeSuggested,
  snoozedTabs = [], onWakeTab, onWakeAll,
  workspaces = [], onSaveWorkspace, onRestoreWorkspace, onDeleteWorkspace,
}: FloatingBuddyProps) {
  // ── Theme ──────────────────────────────────────────────────
  const T = useMemo(() => getThemeTokens(currentTheme), [currentTheme]);

  // ── UI State ──────────────────────────────────────────────
  const [position, setPosition] = useState<{ x: number; y: number } | null>(null);
  const [containerSize, setContainerSize] = useState<{ w: number; h: number }>({ w: 0, h: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [showMessage, setShowMessage] = useState(false);
  const [dizzyMessage, setDizzyMessage] = useState<string | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [activePanel, setActivePanel] = useState<PanelId>('none');
  const [expression, setExpression] = useState<'normal' | 'happy' | 'wink' | 'sparkle'>('normal');
  const [hoveredSegment, setHoveredSegment] = useState<string | null>(null);
  // ── Refs ───────────────────────────────────────────────────
  const dragRef = useRef<HTMLDivElement>(null);       // Tabby's draggable wrapper
  const portalRef = useRef<HTMLDivElement>(null);      // Portal container (click-outside detection)
  const subPanelRef = useRef<HTMLDivElement>(null);    // Active sub-panel element
  const containerRef = useRef<HTMLElement | null>(null); // Closest [data-buddy-container] ancestor
  const clickStart = useRef<{ x: number; y: number; time: number } | null>(null); // Click-vs-drag detection
  const hasInitialized = useRef(false);                // Guards one-time position init
  const prevSizeRef = useRef(config.size);             // Tracks size changes for position adjustment
  const wasOpenBeforeDrag = useRef(false);             // Re-open menu after drag if it was open
  const [subPanelPos, setSubPanelPos] = useState<{ left: number; top: number; maxH: number } | null>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [workspaceName, setWorkspaceName] = useState('');

  // ── Drag Trail Particles ───────────────────────────────────
  const [dragParticles, setDragParticles] = useState<DragParticle[]>([]);
  const particleIdRef = useRef(0);
  const lastParticlePos = useRef<{ x: number; y: number } | null>(null);
  const trailAnimRef = useRef<number>(0);

  const size = sizeMap[config.size];

  // ── Sprite Animation ───────────────────────────────────────
  const [spriteFrame, setSpriteFrame] = useState(0);
  const [spriteState, setSpriteState] = useState<SpriteState>('idle');
  // spriteStateRef mirrors spriteState for closure-safe reads in mouse handlers
  const spriteStateRef = useRef<SpriteState>(spriteState);
  spriteStateRef.current = spriteState;
  const isLoadingRef = useRef(isLoading);
  isLoadingRef.current = isLoading;
  const loadingLoopCount = useRef(0);
  const onLoadingCompleteRef = useRef(onLoadingComplete);
  onLoadingCompleteRef.current = onLoadingComplete;

  // ── Rapid-Click → Dizzy (tickle easter egg) ────────────────
  const clickTimestamps = useRef<number[]>([]);
  const DIZZY_CLICK_COUNT = 5;     // clicks needed to trigger dizzy
  const DIZZY_CLICK_WINDOW = 1500; // …within this ms window

  const LOADING_LOOPS = 2;

  useEffect(() => {
    if (isLoading && spriteState === 'idle') {
      loadingLoopCount.current = 0;
      setSpriteState('loading-start');
      setSpriteFrame(0);
    } else if (isAlerting && spriteState === 'idle') {
      setSpriteState('alert');
      setSpriteFrame(0);
    } else if (!isAlerting && spriteState === 'alert') {
      setSpriteState('idle');
      setSpriteFrame(0);
    }
  }, [isLoading, isAlerting, spriteState]);

  useEffect(() => {
    const stateConfig = SPRITE_STATES[spriteState];
    const interval = setInterval(() => {
      setSpriteFrame(prev => {
        const next = prev + 1;
        if (spriteState === 'loading') {
          if (next >= stateConfig.frames) {
            loadingLoopCount.current += 1;
            if (loadingLoopCount.current >= LOADING_LOOPS) {
              setTimeout(() => {
                onLoadingCompleteRef.current?.();
                setSpriteState('loading-end');
              }, 0);
              return 0;
            }
            return 0;
          }
          return next;
        }
        if (stateConfig.loop) {
          return next % stateConfig.frames;
        }
        if (next >= stateConfig.frames) {
          if (spriteState === 'loading-start') {
            setTimeout(() => setSpriteState('loading'), 0);
            return 0;
          }
          if (spriteState === 'loading-end') {
            setTimeout(() => setSpriteState('idle'), 0);
            return 0;
          }
          if (spriteState === 'alert') {
            return stateConfig.frames - 1;
          }
          if (spriteState === 'dizzy') {
            setTimeout(() => {
              setSpriteState('idle');
              setTimeout(() => {
                setDizzyMessage(null);
                setShowMessage(false);
              }, 1500);
            }, 0);
            return stateConfig.frames - 1;
          }
          return stateConfig.frames - 1;
        }
        return next;
      });
    }, 1000 / stateConfig.fps);
    return () => clearInterval(interval);
  }, [spriteState]);

  // ── Positioning & Layout Effects ────────────────────────────
  const clampPosition = useCallback((x: number, y: number, buddySize: number, cw: number, ch: number) => ({
    x: Math.max(EDGE_MARGIN, Math.min(cw - buddySize - EDGE_MARGIN - 10, x)),
    y: Math.max(EDGE_MARGIN, Math.min(ch - buddySize - EDGE_MARGIN - 10, y)),
  }), []);

  // ── Global Cursor ──────────────────────────────────────────
  // Applied on document.body so it works across the entire viewport
  // (essential for Chrome extension where Tabby is injected into host pages).
  useEffect(() => {
    const prev = document.body.style.cursor;
    document.body.style.cursor = resolveCursor(config.cursor, isDragging);
    return () => { document.body.style.cursor = prev; };
  }, [config.cursor, isDragging]);

  useEffect(() => {
    if (hasInitialized.current) return;
    // Use window dimensions directly — sprite is position:fixed so no wrapper needed.
    const cw = window.innerWidth;
    const ch = window.innerHeight;
    if (cw > 0 && ch > 0) {
      // Stash the container ref for sub-panel / menu geometry helpers that still use it
      if (dragRef.current) {
        containerRef.current = dragRef.current.closest('[data-buddy-container]') as HTMLElement;
      }
      setContainerSize({ w: cw, h: ch });
      setPosition(clampPosition(
        cw - size - EDGE_MARGIN - 10,
        ch - size - EDGE_MARGIN - 10,
        size, cw, ch,
      ));
      hasInitialized.current = true;
    }
  }, [size, clampPosition]);

  useEffect(() => {
    if (!hasInitialized.current || !position) return;
    if (prevSizeRef.current === config.size) return;
    const oldSize = sizeMap[prevSizeRef.current];
    const newSize = sizeMap[config.size];
    const sizeDiff = (oldSize - newSize) / 2;
    const cw = containerSize.w || window.innerWidth;
    const ch = containerSize.h || window.innerHeight;
    setPosition(clampPosition(position.x + sizeDiff, position.y + sizeDiff, newSize, cw, ch));
    prevSizeRef.current = config.size;
  }, [config.size, position, containerSize, clampPosition]);

  useEffect(() => {
    const handleResize = () => {
      const newW = window.innerWidth;
      const newH = window.innerHeight;
      setContainerSize((prevSize) => {
        const oldW = prevSize.w;
        const oldH = prevSize.h;
        if (oldW > 0 && oldH > 0) {
          setPosition((prev) => {
            if (!prev) return prev;
            const centerXRatio = (prev.x + size / 2) / oldW;
            const centerYRatio = (prev.y + size / 2) / oldH;
            const newX = centerXRatio * newW - size / 2;
            const newY = centerYRatio * newH - size / 2;
            return clampPosition(newX, newY, size, newW, newH);
          });
        }
        return { w: newW, h: newH };
      });
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [size, clampPosition]);

  useEffect(() => {
    if (message && !isOpen) {
      setShowMessage(true);
      const timer = setTimeout(() => setShowMessage(false), 4000);
      return () => clearTimeout(timer);
    }
    if (isOpen) setShowMessage(false);
  }, [message, isOpen]);

  const triggerExpression = useCallback((expr: 'happy' | 'wink' | 'sparkle') => {
    setExpression(expr);
    setTimeout(() => setExpression('normal'), 1500);
  }, []);

  // Spawn a trail particle at container-relative position
  const spawnParticle = useCallback((cx: number, cy: number) => {
    const trail = config.trail;
    if (trail === 'none') return;
    const id = particleIdRef.current++;
    const spread = trail === 'sparkle' ? 8 : 4;
    const pSize = trail === 'pixels' ? (3 + Math.random() * 3) : trail === 'dots' ? (2 + Math.random() * 2) : (2 + Math.random() * 4);
    // Sparkle trail uses Tailwind amber ramp (300→600) for golden particle glow
    const color = trail === 'sparkle'
      ? ['#fbbf24', '#f59e0b', '#d97706', '#fcd34d'][Math.floor(Math.random() * 4)] // amber-400, 500, 600, 300
      : config.color + (trail === 'pixels' ? '90' : '70');
    const p: DragParticle = {
      id, x: cx + (Math.random() - 0.5) * spread, y: cy + (Math.random() - 0.5) * spread,
      size: pSize, opacity: trail === 'sparkle' ? 0.9 : 0.7, color, born: Date.now(),
      vx: (Math.random() - 0.5) * 1.2, vy: (Math.random() - 0.5) * 1.2 + 0.3,
    };
    setDragParticles(prev => [...prev.slice(-40), p]);
  }, [config.trail, config.color]);

  // Particle decay loop
  useEffect(() => {
    if (dragParticles.length === 0) return;
    const lifetime = config.trail === 'sparkle' ? 600 : 400;
    const tick = () => {
      const now = Date.now();
      setDragParticles(prev => {
        const next = prev
          .filter(p => now - p.born < lifetime)
          .map(p => ({
            ...p,
            x: p.x + p.vx,
            y: p.y + p.vy,
            opacity: Math.max(0, p.opacity * 0.92),
          }));
        return next;
      });
      trailAnimRef.current = requestAnimationFrame(tick);
    };
    trailAnimRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(trailAnimRef.current);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dragParticles.length > 0, config.trail]);

  // ── Drag + Click Handling ───────────────────────────────────
  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    if ((e.target as HTMLElement).closest('[data-panel]')) return;
    clickStart.current = { x: e.clientX, y: e.clientY, time: Date.now() };
    lastParticlePos.current = null;
    wasOpenBeforeDrag.current = isOpen;
    if (isOpen) { setIsOpen(false); setActivePanel('none'); }

    // Track rapid clicks for dizzy trigger on mousedown (more reliable than mouseup)
    const now = Date.now();
    clickTimestamps.current.push(now);
    clickTimestamps.current = clickTimestamps.current.filter(t => now - t < DIZZY_CLICK_WINDOW);
    if (clickTimestamps.current.length >= DIZZY_CLICK_COUNT) {
      clickTimestamps.current = [];
      setSpriteState('dizzy');
      spriteStateRef.current = 'dizzy';
      setSpriteFrame(0);
      const dizzyQuotes = [
        'oh it tickles',
        'hehehhehe!',
        'stooop! \u{1F92D}',
        'I\'m seeing stars... \u2728',
        'the world is spinning~',
        'okay okay I\'m dizzy!',
        'too many clicks!!',
        'wheee~ \u{1F300}',
      ];
      setDizzyMessage(dizzyQuotes[Math.floor(Math.random() * dizzyQuotes.length)]);
      setShowMessage(true);
      return;
    }

    setIsDragging(true);
    setSpriteState('dragging');
    spriteStateRef.current = 'dragging';
    setSpriteFrame(0);
    // Set drag cursor immediately (before React re-renders)
    document.body.style.cursor = resolveCursor(config.cursor, true);

    // Sprite is position:fixed — bounds are always the viewport.
    const cw = window.innerWidth;
    const ch = window.innerHeight;
    const cLeft = 0;
    const cTop = 0;

    const startX = e.clientX - (position?.x || 0);
    const startY = e.clientY - (position?.y || 0);

    const handleMouseMove = (e: MouseEvent) => {
      const newX = e.clientX - startX;
      const newY = e.clientY - startY;
      setPosition(clampPosition(newX, newY, size, cw, ch));

      // Emit trail particles (throttled by distance)
      const buddyCx = newX + size / 2;
      const buddyCy = newY + size / 2;
      const last = lastParticlePos.current;
      if (!last || Math.hypot(buddyCx - last.x, buddyCy - last.y) > 6) {
        // Convert to page-absolute coords for portal rendering
        spawnParticle(cLeft + buddyCx, cTop + buddyCy);
        lastParticlePos.current = { x: buddyCx, y: buddyCy };
      }
    };

    const handleMouseUp = (e: MouseEvent) => {
      setIsDragging(false);
      // Restore non-drag cursor immediately
      document.body.style.cursor = resolveCursor(config.cursor, false);
      // Revert to idle from dragging (unless dizzy just triggered below)
      lastParticlePos.current = null;
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
      if (clickStart.current) {
        const dx = Math.abs(e.clientX - clickStart.current.x);
        const dy = Math.abs(e.clientY - clickStart.current.y);
        const dt = Date.now() - clickStart.current.time;
        const isClick = dx < 8 && dy < 8 && dt < 400;
        if (isClick) {
          // Toggle menu on click (invert the pre-drag state)
          setIsOpen(!wasOpenBeforeDrag.current);
          setActivePanel('none');
          setSearchQuery('');
        } else if (wasOpenBeforeDrag.current) {
          // Real drag finished — reopen the menu
          setIsOpen(true);
        }
        clickStart.current = null;
      }
      // Revert to idle from dragging only if dizzy wasn't triggered
      if (spriteStateRef.current === 'dragging') {
        setSpriteState('idle');
        spriteStateRef.current = 'idle';
        setSpriteFrame(0);
      }
    };

    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);
  }, [position, size, clampPosition, spawnParticle, isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handler = (e: MouseEvent) => {
      const target = e.target as Node;
      const inBuddy = dragRef.current?.contains(target);
      const inPortal = portalRef.current?.contains(target);
      if (!inBuddy && !inPortal) {
        setIsOpen(false);
        setActivePanel('none');
        setSearchQuery('');
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [isOpen]);

  // ── Radial Menu Geometry ────────────────────────────────────
  /** Base angle: radial menu opens toward the center of the container. */
  const baseAngle = useMemo(() => {
    if (!position || containerSize.w === 0) return 180;
    const buddyCenterX = position.x + size / 2;
    const buddyCenterY = position.y + size / 2;
    const angle = Math.atan2(
      containerSize.h / 2 - buddyCenterY,
      containerSize.w / 2 - buddyCenterX,
    );
    return (angle * 180) / Math.PI;
  }, [position, containerSize, size]);

  const { innerR, outerR, iconSize, labelSize } = menuScaleMap[config.size];
  const ringRadius = (innerR + outerR) / 2; // midpoint for sub-panel positioning
  const halfBtnSize = (outerR - innerR) / 2; // half-thickness for sub-panel clearance

  const menuItemDefs = [
    { id: 'organize' as const, IconComp: Layers, hint: 'Organize' },
    { id: 'search' as const, IconComp: Search, hint: 'Search' },
    { id: 'pin' as const, IconComp: Pin, hint: 'Pin' },
    { id: 'snooze' as const, IconComp: Clock, hint: 'Snooze' },
    { id: 'workspaces' as const, IconComp: Folder, hint: 'Workspaces' },
    { id: 'stats' as const, IconComp: BarChart3, hint: 'Stats' },
    { id: 'settings' as const, IconComp: Settings, hint: 'Settings' },
  ];

  const pos = position || { x: EDGE_MARGIN, y: EDGE_MARGIN };

  // Adaptive arc: full circle in open space, narrower near edges/corners
  const adaptiveArcSpan = useMemo(() => {
    if (!position || containerSize.w === 0) return 340;
    const cx = position.x + size / 2;
    const cy = position.y + size / 2;
    const needed = outerR + 16;

    const openLeft = Math.min(1, cx / needed);
    const openRight = Math.min(1, (containerSize.w - cx) / needed);
    const openTop = Math.min(1, cy / needed);
    const openBottom = Math.min(1, (containerSize.h - cy) / needed);

    const factors = [openLeft, openRight, openTop, openBottom];
    const minFactor = Math.min(...factors);
    const restrictedCount = factors.filter(f => f < 1).length;

    if (restrictedCount === 0) return 340;
    if (restrictedCount === 1) return Math.max(270, 270 + minFactor * 40);
    return Math.max(240, 240 + minFactor * 40);
  }, [position, containerSize, size, outerR]);

  const getScreenCenter = useCallback(() => {
    // Sprite is position:fixed so pos.x/y are already viewport coordinates.
    return { x: pos.x + size / 2, y: pos.y + size / 2 };
  }, [pos, size]);

  const getContainerScreenRect = useCallback(() => {
    // All floating elements use position:fixed, so the viewport is always
    // the correct bounding box. Querying [data-buddy-container] from the host
    // page DOM can return wrong rects when injected as a content script.
    return { left: 0, top: 0, right: window.innerWidth, bottom: window.innerHeight };
  }, []);

  const clampToContainer = useCallback((x: number, y: number, w: number, h: number) => {
    const bounds = getContainerScreenRect();
    const pad = 8;
    let cx = x;
    let cy = y;
    if (cx < bounds.left + pad) cx = bounds.left + pad;
    if (cy < bounds.top + pad) cy = bounds.top + pad;
    if (cx + w > bounds.right - pad) cx = bounds.right - w - pad;
    if (cy + h > bounds.bottom - pad) cy = bounds.bottom - h - pad;
    return { left: cx, top: cy };
  }, [getContainerScreenRect]);

  // ── Sub-Panel Positioning ───────────────────────────────────
  /** Finds best position (right/left/below/above) for a sub-panel, avoiding overlap with the radial menu. */
  const getSubPanelFixedStyle = useCallback((itemId: string) => {
    const panelH = panelHeightMap[itemId] || SUB_PANEL_H_DEFAULT;
    const center = getScreenCenter();
    const bounds = getContainerScreenRect();
    const gap = 12;
    const exclusionR = ringRadius + halfBtnSize + gap;

    // Prefer placing the panel toward the center of the container so it
    // doesn't get clamped off-screen. When Tabby is in the right half, try
    // left first; when in the left half, try right first.
    const cw = bounds.right - bounds.left;
    const onRightHalf = center.x - bounds.left > cw / 2;
    const tryOrder = onRightHalf
      ? (['left', 'right', 'below', 'above'] as const)
      : (['right', 'left', 'below', 'above'] as const);

    for (const side of tryOrder) {
      let left: number, top: number;
      if (side === 'right') {
        left = center.x + exclusionR;
        top  = center.y - panelH / 2;
      } else if (side === 'left') {
        left = center.x - exclusionR - SUB_PANEL_W;
        top  = center.y - panelH / 2;
      } else if (side === 'below') {
        left = center.x - SUB_PANEL_W / 2;
        top  = center.y + exclusionR;
      } else {
        left = center.x - SUB_PANEL_W / 2;
        top  = center.y - exclusionR - panelH;
      }
      const clamped = clampToContainer(left, top, SUB_PANEL_W, panelH);
      // Accept this candidate if horizontal clamping is small (< 55% of panel width).
      if (Math.abs(clamped.left - left) < SUB_PANEL_W * 0.55) {
        const maxH = bounds.bottom - clamped.top - 12;
        return { left: clamped.left, top: clamped.top, maxHeight: Math.max(60, maxH) };
      }
    }

    // Fallback: use preferred horizontal side, fully clamped.
    const fallbackLeft = onRightHalf
      ? center.x - exclusionR - SUB_PANEL_W
      : center.x + exclusionR;
    const clamped = clampToContainer(fallbackLeft, center.y - panelH / 2, SUB_PANEL_W, panelH);
    const maxH = bounds.bottom - clamped.top - 12;
    return { left: clamped.left, top: clamped.top, maxHeight: Math.max(60, maxH) };
  }, [ringRadius, halfBtnSize, getScreenCenter, getContainerScreenRect, clampToContainer]);

  const getSpeechBubbleStyle = useCallback(() => {
    const center = getScreenCenter();
    const bounds = getContainerScreenRect();
    const showBtn = onOrganize && tabCount > 3;
    const bH = showBtn ? BUBBLE_H_WITH_BTN : BUBBLE_H;
    const gap = 14;

    const spaceAbove = center.y - size / 2 - bounds.top;
    const spaceBelow = bounds.bottom - center.y - size / 2;

    let top: number;
    if (spaceAbove >= bH + gap) {
      top = center.y - size / 2 - gap - bH;
    } else if (spaceBelow >= bH + gap) {
      top = center.y + size / 2 + gap;
    } else {
      top = spaceAbove > spaceBelow
        ? center.y - size / 2 - gap - bH
        : center.y + size / 2 + gap;
    }

    let left = center.x - BUBBLE_W / 2;
    const clamped = clampToContainer(left, top, BUBBLE_W, bH);
    return clamped;
  }, [getScreenCenter, getContainerScreenRect, clampToContainer, size, onOrganize, tabCount]);

  // ── Computed Data ──────────────────────────────────────────
  const filteredTabs = useMemo(() => {
    if (!searchQuery.trim()) return tabs;
    const q = searchQuery.toLowerCase();
    return tabs.filter(t => t.title.toLowerCase().includes(q) || t.url.toLowerCase().includes(q));
  }, [tabs, searchQuery]);

  const pinnedTabs = useMemo(() => tabs.filter(t => t.pinned), [tabs]);
  const unpinnedTabs = useMemo(() => tabs.filter(t => !t.pinned), [tabs]);
  const activeTab = useMemo(() => tabs.find(t => t.id === activeTabId), [tabs, activeTabId]);

  const stats = useMemo(() => {
    const categories: Record<string, number> = {};
    tabs.forEach(t => {
      const cat = t.category || 'other';
      categories[cat] = (categories[cat] || 0) + 1;
    });
    const pinned = tabs.filter(t => t.pinned).length;
    const duplicates = tabs.length - new Set(tabs.map(t => t.url)).size;
    return { categories, pinned, duplicates, total: tabs.length, snoozed: snoozedTabs.length };
  }, [tabs, snoozedTabs]);

  // Category chart colors — all sourced from theme tokens so they
  // adapt correctly across light / dark / glass themes.
  const catDotColors: Record<string, string> = {
    work: T.blue,
    research: T.purple,
    fun: T.red,
    social: T.orange,
    shopping: T.green,
    other: T.textMuted,
  };

  // Panel container style (theme-aware)
  const panelStyle: React.CSSProperties = {
    fontFamily: FONT,
    background: T.bg,
    border: `1px solid ${T.border}`,
    borderRadius: '8px',
    boxShadow: currentTheme !== 'light'
      ? '0 4px 24px rgba(0,0,0,0.3), 0 1px 3px rgba(0,0,0,0.2)'
      : '0 4px 24px rgba(0,0,0,0.08), 0 1px 3px rgba(0,0,0,0.04)',
    backdropFilter: T.panelBackdrop,
    WebkitBackdropFilter: T.panelBackdrop,
    padding: '16px',
    width: '232px',      // content width — total rendered = 232 + 32 padding = 264px = SUB_PANEL_W
  };

  // ── Portal Rendering ───────────────────────────────────────
  // Everything below renders via createPortal into document.body
  // so Tabby floats above all page content regardless of stacking context.
  const overlayPortal = createPortal(
    <ThemeTokensContext.Provider value={T}>
    <div id="tabstack-portal-root" ref={portalRef} className="pointer-events-none" style={{ position: 'fixed', inset: 0, zIndex: 9999, fontFamily: FONT, pointerEvents: 'none' }}>
      {/* Speech bubble moved to draggable wrapper — see below */}

      {/* Radial menu — segmented wheel with fluid motion */}
      <AnimatePresence>
        {isOpen && (() => {
          const center = getScreenCenter();
          const count = menuItemDefs.length;
          const isFullCircle = adaptiveArcSpan >= 330;
          const totalArc = isFullCircle ? 360 : adaptiveArcSpan;
          const gapCount = isFullCircle ? count : count - 1;
          const segmentArc = (totalArc - gapCount * SEGMENT_GAP) / count;
          const svgPad = 10;
          const svgR = outerR + svgPad;
          const svgSize = svgR * 2;
          const svgCenter = svgR;
          const iconR = (innerR + outerR) / 2;

          const segments = menuItemDefs.map((item, i) => {
            const arcStart = isFullCircle
              ? baseAngle + i * (segmentArc + SEGMENT_GAP)
              : (baseAngle - adaptiveArcSpan / 2) + i * (segmentArc + SEGMENT_GAP);
            const arcEnd = arcStart + segmentArc;
            const midAngle = (arcStart + arcEnd) / 2;
            return { ...item, startAngle: arcStart, endAngle: arcEnd, midAngle };
          });

          // Always center the wheel on Tabby — adaptive arc handles edge avoidance
          const wheelLeft = center.x - svgR;
          const wheelTop = center.y - svgR;

          return (
            <motion.div
              key="wheel-menu"
              data-panel="menu"
              initial={{ opacity: 0, scale: 0.15 }}
              animate={{
                opacity: 1,
                scale: 1,
                left: wheelLeft,
                top: wheelTop,
              }}
              exit={{ opacity: 0, scale: 0.15 }}
              transition={{ type: 'spring', stiffness: 350, damping: 22, mass: 0.8 }}
              className="fixed"
              style={{
                left: wheelLeft,
                top: wheelTop,
                width: svgSize,
                height: svgSize,
                zIndex: 10,
                pointerEvents: 'none',
              }}
            >
              <svg
                width={svgSize}
                height={svgSize}
                style={{ overflow: 'visible', filter: currentTheme !== 'light' ? 'drop-shadow(0 2px 16px rgba(0,0,0,0.35))' : 'drop-shadow(0 2px 12px rgba(0,0,0,0.06))' }}
              >
                {/* Animated segments — staggered spring entry */}
                {segments.map((seg, i) => {
                  const isActive = activePanel === seg.id;
                  const isHovered = hoveredSegment === seg.id;
                  const midRad = (seg.midAngle * Math.PI) / 180;
                  // Direction vector from center for the spring-out effect
                  const dx = Math.cos(midRad) * 8;
                  const dy = Math.sin(midRad) * 8;
                  return (
                    <motion.path
                      key={seg.id}
                      d={arcSegmentPath(svgCenter, svgCenter, innerR, outerR, seg.startAngle, seg.endAngle)}
                      fill={isActive ? T.segActive : isHovered ? T.segHover : T.segFill}
                      stroke={isActive ? T.segStrokeActive : T.segStroke}
                      strokeWidth={1}
                      initial={{ opacity: 0, translateX: -dx, translateY: -dy, scale: 0.85 }}
                      animate={{
                        opacity: 1, translateX: 0, translateY: 0, scale: 1,
                        fill: isActive ? T.segActive : isHovered ? T.segHover : T.segFill,
                      }}
                      exit={{ opacity: 0, translateX: -dx * 0.5, translateY: -dy * 0.5, scale: 0.85 }}
                      transition={{
                        delay: i * 0.035,
                        type: 'spring',
                        stiffness: 420,
                        damping: 20,
                        mass: 0.7,
                        fill: { duration: 0.12 },
                      }}
                      whileHover={{ scale: 1.04 }}
                      style={{
                        cursor: 'inherit',
                        pointerEvents: 'auto',
                        transformOrigin: `${svgCenter}px ${svgCenter}px`,
                      }}
                      onMouseEnter={() => setHoveredSegment(seg.id)}
                      onMouseLeave={() => setHoveredSegment(null)}
                      onClick={(e) => {
                        e.stopPropagation();
                        const wasActive = activePanel === seg.id;
                        setActivePanel(wasActive ? 'none' : seg.id);
                        if (seg.id !== 'search') setSearchQuery('');
                        setHoveredSegment(null);
                      }}
                    />
                  );
                })}
              </svg>

              {/* Icon overlays — staggered spring with SpringPress for click feedback */}
              {segments.map((seg, i) => {
                const rad = (seg.midAngle * Math.PI) / 180;
                const ix = svgCenter + Math.cos(rad) * iconR;
                const iy = svgCenter + Math.sin(rad) * iconR;
                const isActive = activePanel === seg.id;
                const isHovered = hoveredSegment === seg.id;
                return (
                  <motion.div
                    key={`icon-${seg.id}`}
                    initial={{ opacity: 0, scale: 0 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0 }}
                    transition={{
                      delay: i * 0.04 + 0.06,
                      type: 'spring',
                      stiffness: 500,
                      damping: 22,
                    }}
                    style={{
                      position: 'absolute',
                      left: ix - (iconSize + 8) / 2,
                      top: iy - (iconSize + 8) / 2,
                      width: iconSize + 8,
                      height: iconSize + 8,
                      pointerEvents: 'auto',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                    onMouseEnter={() => setHoveredSegment(seg.id)}
                    onMouseLeave={() => setHoveredSegment(null)}
                    onClick={(e) => {
                      e.stopPropagation();
                      const wasActive = activePanel === seg.id;
                      setActivePanel(wasActive ? 'none' : seg.id);
                      if (seg.id !== 'search') setSearchQuery('');
                      setHoveredSegment(null);
                    }}
                  >
                    <SpringPress
                      scale={0.82}
                      hoverScale={1.0}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: isActive ? T.text : isHovered ? T.text : T.textSec,
                        transition: 'color 100ms',
                        cursor: 'inherit',
                        pointerEvents: 'none',
                      }}
                    >
                      <seg.IconComp size={iconSize} strokeWidth={1.8} />
                    </SpringPress>
                  </motion.div>
                );
              })}

              {/* Edge-aware label — bottom when full arc, left/right when near edges */}
              <AnimatePresence mode="wait">
                {(() => {
                  const activeSeg = hoveredSegment || activePanel;
                  if (!activeSeg) return null;
                  const hint = menuItemDefs.find(m => m.id === activeSeg)?.hint || '';
                  const isActive = activePanel === activeSeg;

                  const labelOffset = outerR + 10;
                  let lx = svgCenter;
                  let ly = svgCenter + labelOffset;
                  let tx = '-50%';
                  let ty = '0%';

                  if (!isFullCircle && position && containerSize.w > 0) {
                    const cx = position.x + size / 2;
                    const cy = position.y + size / 2;
                    const needed = outerR + 16;
                    const oL = cx / needed;
                    const oR = (containerSize.w - cx) / needed;
                    const oB = (containerSize.h - cy) / needed;

                    // Horizontal edges take priority — corners always get left/right labels
                    if (oL < 1) {
                      // Near left edge or left corner → label on the RIGHT
                      lx = svgCenter + labelOffset; ly = svgCenter;
                      tx = '0%'; ty = '-50%';
                    } else if (oR < 1) {
                      // Near right edge or right corner → label on the LEFT
                      lx = svgCenter - labelOffset; ly = svgCenter;
                      tx = '-100%'; ty = '-50%';
                    } else if (oB < 1) {
                      // Near bottom edge only → label ABOVE
                      ly = svgCenter - labelOffset; ty = '-100%';
                    }
                    // Near top only or default → label below (already set)
                  }

                  return (
                    <motion.div
                      key={`label-${activeSeg}`}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.1, ease: 'easeOut' }}
                      style={{
                        position: 'absolute',
                        left: lx,
                        top: ly,
                        transform: `translate(${tx}, ${ty})`,
                        pointerEvents: 'none',
                        whiteSpace: 'nowrap',
                        textAlign: 'center',
                        background: T.labelBg,
                        borderRadius: '6px',
                        padding: '3px 10px',
                        boxShadow: currentTheme !== 'light' ? '0 1px 4px rgba(0,0,0,0.3)' : '0 1px 4px rgba(0,0,0,0.08)',
                        border: `1px solid ${T.border}`,
                        backdropFilter: T.panelBackdrop,
                        WebkitBackdropFilter: T.panelBackdrop,
                      }}
                    >
                      <span style={{
                        fontFamily: FONT,
                        fontSize: `${labelSize}px`,
                        color: isActive ? T.text : T.textSec,
                        letterSpacing: '0.03em',
                      }}>
                        {hint}
                      </span>
                    </motion.div>
                  );
                })()}
              </AnimatePresence>
            </motion.div>
          );
        })()}
      </AnimatePresence>

      {/* Sub-panels */}
      <AnimatePresence>
        {isOpen && activePanel !== 'none' && (() => {
          const ps = getSubPanelFixedStyle(activePanel);
          const { maxHeight, ...posStyle } = ps;
          return (
          <motion.div
            key={activePanel}
            data-panel="sub"
            ref={subPanelRef}
            initial={{ opacity: 0, scale: 0.92, y: 4 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.92, y: 4 }}
            transition={{ type: 'spring', stiffness: 500, damping: 28 }}
            className="fixed pointer-events-auto"
            style={{ ...posStyle, zIndex: 20 }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ ...panelStyle, maxHeight, overflowY: 'auto', overflowX: 'hidden' }}>

              {/* ===== ORGANIZE ===== */}
              {activePanel === 'organize' && (
                <div>
                  <SectionLabel>Organize</SectionLabel>
                  <div style={{ fontFamily: FONT, fontSize: '11px', color: T.textSec, padding: '4px 8px 6px', display: 'flex', alignItems: 'center', gap: '6px', background: T.bgHover, borderRadius: '4px', marginBottom: '4px' }}>
                    <FolderOpen size={13} />{tabCount} tabs open
                  </div>
                  {onOrganize && (
                    <MenuRow icon={<Layers size={14} />} label="Auto-Organize" desc="Group tabs by category" color={T.textSec}
                      onClick={() => { onOrganize(); triggerExpression('happy'); setIsOpen(false); setActivePanel('none'); }} />
                  )}
                  {onNewTab && (
                    <MenuRow icon={<Plus size={14} />} label="New Tab" desc="Open a random tab" color={T.textSec}
                      onClick={() => { onNewTab(); triggerExpression('wink'); }} />
                  )}
                  {onCloseDuplicates && (
                    <MenuRow icon={<Copy size={14} />} label="Close Duplicates" desc="Remove repeat tabs" color={T.textSec}
                      onClick={() => { onCloseDuplicates(); triggerExpression('sparkle'); }} />
                  )}
                  {onCloseAll && (
                    <MenuRow icon={<Trash2 size={14} />} label="Close All" desc="Start fresh" danger
                      onClick={() => { onCloseAll(); triggerExpression('happy'); setIsOpen(false); setActivePanel('none'); }} />
                  )}
                </div>
              )}

              {/* ===== SEARCH ===== */}
              {activePanel === 'search' && (
                <div>
                  <SectionLabel>Search</SectionLabel>
                  <div style={{ position: 'relative', marginBottom: '6px' }}>
                    <Search size={13} style={{ position: 'absolute', left: '8px', top: '50%', transform: 'translateY(-50%)', color: T.textMuted }} />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search tabs..."
                      autoFocus
                      style={{
                        fontFamily: FONT,
                        width: '100%',
                        boxSizing: 'border-box',
                        paddingLeft: '28px',
                        paddingRight: '8px',
                        paddingTop: '7px',
                        paddingBottom: '7px',
                        fontSize: '11px',
                        color: T.text,
                        background: T.inputBg,
                        border: `1px solid ${T.border}`,
                        borderRadius: '4px',
                        outline: 'none',
                      }}
                      onFocus={(e) => { e.target.style.borderColor = T.borderStrong; }}
                      onBlur={(e) => { e.target.style.borderColor = T.border; }}
                    />
                  </div>
                  <div style={{ maxHeight: '220px', overflowY: 'auto' }}>
                    {filteredTabs.length === 0 ? (
                      <p style={{ fontSize: '10px', color: T.textMuted, textAlign: 'center', padding: '16px 0', fontFamily: FONT }}>No tabs found</p>
                    ) : (
                      <StaggerChildren>
                      {filteredTabs.map(tab => (
                        <StaggerItem key={tab.id}>
                        <button
                          onClick={() => { onTabClick?.(tab.id); triggerExpression('wink'); setIsOpen(false); setActivePanel('none'); setSearchQuery(''); }}
                          style={{
                            fontFamily: FONT,
                            width: '100%',
                            boxSizing: 'border-box',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '8px',
                            padding: '6px 8px',
                            borderRadius: '4px',
                            textAlign: 'left',
                            border: 'none',
                            cursor: 'inherit',
                            background: tab.id === activeTabId ? T.bgActive : 'transparent',
                          }}
                          onMouseEnter={(e) => { if (tab.id !== activeTabId) e.currentTarget.style.background = T.bgHover; }}
                          onMouseLeave={(e) => { if (tab.id !== activeTabId) e.currentTarget.style.background = 'transparent'; }}
                        >
                          <TabFavicon url={tab.url} title={tab.title} />
                          <div style={{ flex: 1, minWidth: 0 }}>
                            <div style={{ fontSize: '11px', color: T.text, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{tab.title}</div>
                            <div style={{ fontSize: '10px', color: T.textMuted, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{tab.url}</div>
                          </div>
                          {tab.pinned && <Pin size={11} style={{ color: T.textMuted, transform: 'rotate(45deg)', flexShrink: 0 }} />}
                        </button>
                        </StaggerItem>
                      ))}
                      </StaggerChildren>
                    )}
                  </div>
                </div>
              )}

              {/* ===== PIN ===== */}
              {activePanel === 'pin' && (
                <div>
                  <SectionLabel>Pins</SectionLabel>
                  {activeTab && (
                    <MenuRow
                      icon={activeTab.pinned ? <PinOff size={14} /> : <Pin size={14} />}
                      label={activeTab.pinned ? 'Unpin' : 'Pin This Tab'}
                      desc={activeTab.title}
                      color={T.textSec}
                      onClick={() => {
                        if (activeTab.pinned) { onUnpinTab?.(activeTab.id); triggerExpression('wink'); }
                        else { onPinTab?.(activeTab.id); triggerExpression('sparkle'); }
                      }}
                    />
                  )}
                  {pinnedTabs.length > 0 && (
                    <>
                      <div style={{ borderTop: `1px solid ${T.border}`, margin: '6px 0' }} />
                      <SectionLabel>Pinned ({pinnedTabs.length})</SectionLabel>
                      <div style={{ maxHeight: '120px', overflowY: 'auto' }}>
                        {pinnedTabs.map(tab => (
                          <div key={tab.id} className="group" style={{
                            display: 'flex', alignItems: 'center', gap: '8px', padding: '4px 6px', borderRadius: '4px',
                          }}
                            onMouseEnter={(e) => { e.currentTarget.style.background = T.bgHover; }}
                            onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; }}
                          >
                            <TabFavicon url={tab.url} title={tab.title} />
                            <span style={{ fontSize: '11px', color: T.text, flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{tab.title}</span>
                            <button onClick={() => { onUnpinTab?.(tab.id); }} className="opacity-0 group-hover:opacity-100 transition-opacity" style={{ border: 'none', background: 'none', cursor: 'inherit', padding: '2px' }}>
                              <PinOff size={12} style={{ color: T.textMuted }} />
                            </button>
                          </div>
                        ))}
                      </div>
                    </>
                  )}
                  {pinnedTabs.length === 0 && !activeTab && (
                    <p style={{ fontSize: '10px', color: T.textMuted, textAlign: 'center', padding: '12px 0', fontFamily: FONT }}>No pinned tabs yet</p>
                  )}
                </div>
              )}

              {/* ===== SNOOZE ===== */}
              {activePanel === 'snooze' && (
                <div>
                  <SectionLabel>Snooze</SectionLabel>
                  {activeTab && !activeTab.pinned && (
                    <MenuRow icon={<Clock size={14} />} label="Snooze This Tab" desc={activeTab.title} color={T.textSec}
                      onClick={() => { onSnoozeTab?.(activeTab.id); triggerExpression('happy'); }} />
                  )}
                  {onSnoozeSuggested && unpinnedTabs.length > 3 && (
                    <MenuRow icon={<AlarmClock size={14} />} label="Smart Snooze" desc="Snooze least-used tabs" color={T.textSec}
                      onClick={() => { onSnoozeSuggested(); triggerExpression('sparkle'); }} />
                  )}
                  {snoozedTabs.length > 0 && (
                    <>
                      <div style={{ borderTop: `1px solid ${T.border}`, margin: '6px 0' }} />
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0 2px', marginBottom: '4px' }}>
                        <SectionLabel>Snoozed ({snoozedTabs.length})</SectionLabel>
                        {onWakeAll && (
                          <button onClick={() => { onWakeAll(); triggerExpression('happy'); }}
                            style={{ fontFamily: FONT, fontSize: '10px', color: T.textSec, background: 'none', border: 'none', cursor: 'inherit' }}>
                            Wake All
                          </button>
                        )}
                      </div>
                      <div style={{ maxHeight: '130px', overflowY: 'auto' }}>
                        {snoozedTabs.map(tab => (
                          <div key={tab.id} className="group" style={{
                            display: 'flex', alignItems: 'center', gap: '8px', padding: '4px 6px', borderRadius: '4px',
                          }}
                            onMouseEnter={(e) => { e.currentTarget.style.background = T.bgHover; }}
                            onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; }}
                          >
                            <TabFavicon url={tab.url} title={tab.title} />
                            <div style={{ flex: 1, minWidth: 0 }}>
                              <div style={{ fontSize: '11px', color: T.text, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{tab.title}</div>
                              <div style={{ fontSize: '10px', color: T.textMuted }}>{formatTimeAgo(tab.snoozedAt)}</div>
                            </div>
                            <button onClick={() => { onWakeTab?.(tab.id); triggerExpression('wink'); }} className="opacity-0 group-hover:opacity-100 transition-opacity" style={{ border: 'none', background: 'none', cursor: 'inherit', padding: '2px' }}>
                              <RotateCcw size={12} style={{ color: T.textSec }} />
                            </button>
                          </div>
                        ))}
                      </div>
                    </>
                  )}
                  {snoozedTabs.length === 0 && (
                    <p style={{ fontSize: '10px', color: T.textMuted, textAlign: 'center', padding: '8px 0', fontFamily: FONT }}>No snoozed tabs</p>
                  )}
                </div>
              )}

              {/* ===== WORKSPACES ===== */}
              {activePanel === 'workspaces' && (
                <div>
                  <SectionLabel>Workspaces</SectionLabel>
                  <div style={{ display: 'flex', gap: '6px', marginBottom: '6px' }}>
                    <input
                      type="text"
                      value={workspaceName}
                      onChange={(e) => setWorkspaceName(e.target.value)}
                      placeholder="Workspace name..."
                      style={{
                        fontFamily: FONT,
                        flex: 1,
                        padding: '6px 8px',
                        fontSize: '11px',
                        color: T.text,
                        background: T.inputBg,
                        border: `1px solid ${T.border}`,
                        borderRadius: '4px',
                        outline: 'none',
                      }}
                      onFocus={(e) => { e.target.style.borderColor = T.borderStrong; }}
                      onBlur={(e) => { e.target.style.borderColor = T.border; }}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && workspaceName.trim()) {
                          onSaveWorkspace?.(workspaceName.trim()); setWorkspaceName(''); triggerExpression('sparkle');
                        }
                      }}
                    />
                    <button
                      onClick={() => { if (workspaceName.trim()) { onSaveWorkspace?.(workspaceName.trim()); setWorkspaceName(''); triggerExpression('sparkle'); } }}
                      style={{
                        fontFamily: FONT,
                        padding: '6px 8px',
                        background: T.btnBg,
                        color: T.btnColor,
                        borderRadius: '6px',
                        border: `1px solid ${T.border}`,
                        cursor: 'inherit',
                        display: 'flex',
                        alignItems: 'center',
                        transition: 'background 200ms, border-color 200ms',
                      }}
                    >
                      <Save size={13} />
                    </button>
                  </div>
                  {workspaces.length > 0 ? (
                    <div style={{ maxHeight: '200px', overflowY: 'auto' }}>
                      {workspaces.map(ws => (
                        <div key={ws.id} className="group" style={{
                          display: 'flex', alignItems: 'center', gap: '8px', padding: '6px',
                          borderRadius: '4px',
                        }}
                          onMouseEnter={(e) => { e.currentTarget.style.background = T.bgHover; }}
                          onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; }}
                        >
                          <Folder size={14} style={{ color: T.textSec, flexShrink: 0 }} />
                          <div style={{ flex: 1, minWidth: 0 }}>
                            <div style={{ fontSize: '11px', color: T.text, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{ws.name}</div>
                            <div style={{ fontSize: '10px', color: T.textMuted }}>{ws.tabCount} tabs &middot; {formatTimeAgo(ws.savedAt)}</div>
                          </div>
                          <div className="flex gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
                            <button onClick={() => { onRestoreWorkspace?.(ws.id); triggerExpression('happy'); setIsOpen(false); setActivePanel('none'); }}
                              style={{ border: 'none', background: 'none', cursor: 'inherit', padding: '3px', borderRadius: '3px' }}
                              onMouseEnter={(e) => { e.currentTarget.style.background = T.bgHover; }}
                              onMouseLeave={(e) => { e.currentTarget.style.background = 'none'; }}
                              title="Restore">
                              <RotateCcw size={12} style={{ color: T.textSec }} />
                            </button>
                            <button onClick={() => { onDeleteWorkspace?.(ws.id); }}
                              style={{ border: 'none', background: 'none', cursor: 'inherit', padding: '3px', borderRadius: '3px' }}
                              onMouseEnter={(e) => { e.currentTarget.style.background = T.bgHover; }}
                              onMouseLeave={(e) => { e.currentTarget.style.background = 'none'; }}
                              title="Delete">
                              <Trash2 size={12} style={{ color: T.textMuted }} />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p style={{ fontSize: '10px', color: T.textMuted, textAlign: 'center', padding: '12px 0', fontFamily: FONT }}>No saved workspaces yet</p>
                  )}
                </div>
              )}

              {/* ===== STATS ===== */}
              {activePanel === 'stats' && (
                <div>
                  <SectionLabel>Stats</SectionLabel>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '6px', marginBottom: '8px' }}>
                    {[
                      { n: stats.total, label: 'Open', color: T.text },
                      { n: stats.pinned, label: 'Pinned', color: T.textSec },
                      { n: stats.snoozed, label: 'Snoozed', color: T.textSec },
                    ].map(s => (
                      <div key={s.label} style={{
                        background: T.bgHover,
                        borderRadius: '6px',
                        padding: '8px 4px',
                        textAlign: 'center',
                      }}>
                        <div style={{ fontSize: '18px', fontWeight: 600, color: s.color, fontFamily: FONT, lineHeight: '1.2' }}>
                          <NumberTicker value={s.n} duration={0.5} />
                        </div>
                        <div style={{ fontSize: '9px', color: T.textMuted, fontFamily: FONT, textTransform: 'uppercase', letterSpacing: '0.05em' }}>{s.label}</div>
                      </div>
                    ))}
                  </div>
                  {stats.duplicates > 0 && (
                    <div style={{
                      display: 'flex', alignItems: 'center', gap: '6px', padding: '6px 8px',
                      background: T.bgHover, borderRadius: '4px', marginBottom: '8px',
                    }}>
                      <Copy size={13} style={{ color: T.textSec }} />
                      <span style={{ fontSize: '11px', color: T.textSec, fontFamily: FONT, flex: 1 }}>
                        {stats.duplicates} duplicate{stats.duplicates > 1 ? 's' : ''}
                      </span>
                      {onCloseDuplicates && (
                        <button onClick={() => { onCloseDuplicates(); triggerExpression('sparkle'); }}
                          style={{ fontFamily: FONT, fontSize: '10px', color: T.text, background: 'none', border: 'none', cursor: 'inherit', textDecoration: 'underline' }}>
                          Fix
                        </button>
                      )}
                    </div>
                  )}
                  <SectionLabel>By Category</SectionLabel>
                  {Object.entries(stats.categories).map(([cat, count]) => (
                    <div key={cat} style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '3px 4px' }}>
                      <div style={{ width: '7px', height: '7px', borderRadius: '2px', background: catDotColors[cat] || T.textMuted, flexShrink: 0 }} />
                      <span style={{ fontSize: '11px', color: T.text, flex: 1, textTransform: 'capitalize', fontFamily: FONT }}>{cat}</span>
                      <span style={{ fontSize: '11px', color: T.textMuted, fontFamily: FONT, minWidth: '16px', textAlign: 'right' }}>{count}</span>
                      <div style={{ width: '48px', height: '4px', background: T.bgActive, borderRadius: '2px', overflow: 'hidden' }}>
                        <div style={{ height: '100%', borderRadius: '2px', background: catDotColors[cat] || T.textMuted, width: `${(count / stats.total) * 100}%`, transition: 'width 300ms' }} />
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* ===== SETTINGS ===== */}
              {activePanel === 'settings' && (
                <div>
                  <SectionLabel>Settings</SectionLabel>

                  {/* Name */}
                  <div style={{ marginBottom: '10px' }}>
                    <FieldLabel icon={<Pencil size={10} />}>Name</FieldLabel>
                    <input type="text" value={config.name} onChange={(e) => onChange({ ...config, name: e.target.value })}
                      placeholder="Name me..." maxLength={15}
                      style={{
                        fontFamily: FONT, width: '100%', boxSizing: 'border-box',
                        padding: '6px 8px', fontSize: '11px',
                        color: T.text, background: T.inputBg, border: `1px solid ${T.border}`,
                        borderRadius: '4px', outline: 'none', textAlign: 'center',
                        transition: 'border-color 150ms, background 150ms',
                      }}
                      onMouseEnter={(e) => { e.target.style.borderColor = T.borderStrong; }}
                      onMouseLeave={(e) => { if (document.activeElement !== e.target) e.target.style.borderColor = T.border; }}
                      onFocus={(e) => { e.target.style.borderColor = T.borderStrong; }}
                      onBlur={(e) => { e.target.style.borderColor = T.border; }}
                    />
                  </div>

                  {/* Color */}
                  <div style={{ marginBottom: '10px' }}>
                    <FieldLabel icon={<Palette size={10} />}>Glow</FieldLabel>
                    <div style={{ display: 'flex', gap: '6px', justifyContent: 'center', flexWrap: 'wrap' }}>
                      {colorOptions.map((c) => (
                        <button key={c} onClick={() => { onChange({ ...config, color: c }); triggerExpression('happy'); }}
                          onMouseEnter={(e) => { if (config.color !== c) e.currentTarget.style.transform = 'scale(1.15)'; e.currentTarget.style.borderColor = T.borderStrong; }}
                          onMouseLeave={(e) => { e.currentTarget.style.transform = config.color === c ? 'scale(1.15)' : 'scale(1)'; e.currentTarget.style.borderColor = config.color === c ? T.text : T.border; }}
                          style={{
                            width: '20px', height: '20px', borderRadius: '4px',
                            background: c, border: config.color === c ? `2px solid ${T.text}` : `1px solid ${T.border}`,
                            cursor: 'inherit', transition: 'transform 100ms, border-color 100ms',
                            transform: config.color === c ? 'scale(1.15)' : 'scale(1)',
                          }} />
                      ))}
                    </div>
                  </div>

                  {/* Size */}
                  <div style={{ marginBottom: '10px' }}>
                    <FieldLabel icon={<Move size={10} />}>Size</FieldLabel>
                    <div style={{
                      display: 'flex',
                      borderRadius: '6px',
                      border: `1px solid ${T.border}`,
                      overflow: 'hidden',
                    }}>
                      {([
                        { s: 'tiny' as const, label: 'S' },
                        { s: 'medium' as const, label: 'M' },
                        { s: 'large' as const, label: 'L' },
                      ]).map(({ s, label }, i) => (
                        <button key={s} onClick={() => onChange({ ...config, size: s })}
                          onMouseEnter={(e) => { if (config.size !== s) { e.currentTarget.style.background = T.bgHover; e.currentTarget.style.color = T.text; } }}
                          onMouseLeave={(e) => { if (config.size !== s) { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = T.textMuted; } }}
                          style={{
                            flex: 1,
                            padding: '5px 0',
                            fontFamily: FONT,
                            fontSize: '10px',
                            color: config.size === s ? T.text : T.textMuted,
                            background: config.size === s ? T.bgActive : 'transparent',
                            border: 'none',
                            borderRight: i < 2 ? `1px solid ${T.border}` : 'none',
                            cursor: 'inherit',
                            transition: 'background 150ms, color 150ms',
                          }}
                        >{label}</button>
                      ))}
                    </div>
                  </div>

                  {/* Cursor */}
                  <div style={{ marginBottom: '10px' }}>
                    <FieldLabel icon={<MousePointer size={10} />}>Cursor</FieldLabel>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr', gap: '4px' }}>
                      {([
                        { id: 'pixel' as CursorStyle, Icon: Gamepad2, label: 'Pixel', desc: 'Retro pixel arrow' },
                        { id: 'default' as CursorStyle, Icon: MousePointer, label: 'System', desc: 'Default system cursor' },
                        { id: 'retro' as CursorStyle, Icon: Hand, label: 'Retro', desc: 'Pixel hand pointer' },
                        { id: 'wand' as CursorStyle, Icon: WandSparkles, label: 'Wand', desc: 'Magic pixel wand' },
                        { id: 'sword' as CursorStyle, Icon: Sword, label: 'Sword', desc: 'Pixel blade' },
                        { id: 'crosshair' as CursorStyle, Icon: Crosshair, label: 'Cross', desc: 'Precision crosshair' },
                        { id: 'heart' as CursorStyle, Icon: Heart, label: 'Heart', desc: 'Cute pixel heart' },
                        { id: 'bolt' as CursorStyle, Icon: Zap, label: 'Bolt', desc: 'Lightning bolt' },
                      ]).map(({ id, Icon, label, desc }) => (
                        <button key={id} onClick={() => { onChange({ ...config, cursor: id }); }}
                          title={desc}
                          onMouseEnter={(e) => { if (config.cursor !== id) { e.currentTarget.style.background = T.bgHover; e.currentTarget.style.borderColor = T.borderStrong; } }}
                          onMouseLeave={(e) => { if (config.cursor !== id) { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.borderColor = T.border; } }}
                          style={{
                            fontFamily: FONT, padding: '6px 2px', borderRadius: '4px',
                            display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '2px',
                            cursor: 'inherit',
                            background: config.cursor === id ? T.bgActive : 'transparent',
                            border: `1px solid ${config.cursor === id ? T.borderStrong : T.border}`,
                            transition: 'background 150ms, border-color 150ms',
                          }}>
                          <Icon size={13} style={{ color: config.cursor === id ? T.text : T.textMuted }} />
                          <span style={{ fontSize: '9px', color: config.cursor === id ? T.text : T.textMuted }}>{label}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Trail */}
                  <div style={{ marginBottom: '10px' }}>
                    <FieldLabel icon={<Sparkles size={10} />}>Trail</FieldLabel>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr', gap: '4px' }}>
                      {([
                        { id: 'none' as TrailStyle, Icon: Ban, label: 'None' },
                        { id: 'pixels' as TrailStyle, Icon: Grid3X3, label: 'Pixels' },
                        { id: 'dots' as TrailStyle, Icon: CircleDot, label: 'Dots' },
                        { id: 'sparkle' as TrailStyle, Icon: Sparkles, label: 'Sparkle' },
                      ]).map(({ id, Icon, label }) => (
                        <button key={id} onClick={() => { onChange({ ...config, trail: id }); if (id !== 'none') triggerExpression('sparkle'); }}
                          onMouseEnter={(e) => { if (config.trail !== id) { e.currentTarget.style.background = T.bgHover; e.currentTarget.style.borderColor = T.borderStrong; } }}
                          onMouseLeave={(e) => { if (config.trail !== id) { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.borderColor = T.border; } }}
                          style={{
                            fontFamily: FONT, padding: '6px 2px', borderRadius: '4px',
                            display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '2px',
                            cursor: 'inherit',
                            background: config.trail === id ? T.bgActive : 'transparent',
                            border: `1px solid ${config.trail === id ? T.borderStrong : T.border}`,
                            transition: 'background 150ms, border-color 150ms',
                          }}>
                          <Icon size={13} style={{ color: config.trail === id ? T.text : T.textMuted }} />
                          <span style={{ fontSize: '9px', color: config.trail === id ? T.text : T.textMuted }}>{label}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Accessory */}
                  <div style={{ marginBottom: '10px' }}>
                    <FieldLabel icon={<Sparkles size={10} />}>Accessory</FieldLabel>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '4px' }}>
                      {(Object.keys(ACCESSORIES) as BuddyConfig['accessory'][]).map((id) => { const acc = ACCESSORIES[id]; return (
                        <button key={id} onClick={() => { onChange({ ...config, accessory: id }); triggerExpression('sparkle'); }}
                          onMouseEnter={(e) => { if (config.accessory !== id) { e.currentTarget.style.background = T.bgHover; e.currentTarget.style.borderColor = T.borderStrong; } }}
                          onMouseLeave={(e) => { if (config.accessory !== id) { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.borderColor = T.border; } }}
                          style={{
                            fontFamily: FONT, padding: '5px 4px', borderRadius: '4px',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            cursor: 'inherit',
                            background: config.accessory === id ? T.bgActive : 'transparent',
                            border: `1px solid ${config.accessory === id ? T.borderStrong : T.border}`,
                            transition: 'background 150ms, border-color 150ms',
                          }}>
                          <span style={{ fontSize: '9px', color: config.accessory === id ? T.text : T.textMuted }}>
                            {acc === null ? 'None' : acc.label}
                          </span>
                        </button>
                      ); })}
                    </div>
                  </div>

                  {/* Theme */}
                  <div>
                    <FieldLabel icon={<Sun size={10} />}>Theme</FieldLabel>
                    <div style={{
                      display: 'flex',
                      borderRadius: '6px',
                      border: `1px solid ${T.border}`,
                      overflow: 'hidden',
                    }}>
                      {([
                        { id: 'light' as const, Icon: Sun, label: 'Light' },
                        { id: 'dark' as const, Icon: Moon, label: 'Dark' },
                        { id: 'glassmorphism' as const, Icon: Glasses, label: 'Glass' },
                      ]).map((t, i) => (
                        <button key={t.id} onClick={() => { onThemeChange?.(t.id); triggerExpression(t.id === 'glassmorphism' ? 'sparkle' : 'happy'); }}
                          title={t.label}
                          onMouseEnter={(e) => { if (currentTheme !== t.id) { e.currentTarget.style.background = T.bgHover; e.currentTarget.style.color = T.text; } }}
                          onMouseLeave={(e) => { if (currentTheme !== t.id) { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = T.textMuted; } }}
                          style={{
                            flex: 1,
                            padding: '6px 0',
                            fontFamily: FONT,
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            color: currentTheme === t.id ? T.text : T.textMuted,
                            background: currentTheme === t.id ? T.bgActive : 'transparent',
                            border: 'none',
                            borderRight: i < 2 ? `1px solid ${T.border}` : 'none',
                            cursor: 'inherit',
                            transition: 'background 150ms, color 150ms',
                          }}>
                          <t.Icon size={13} strokeWidth={1.5} />
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </motion.div>
          );
        })()}
      </AnimatePresence>
    </div>
    </ThemeTokensContext.Provider>,
    document.body,
  );

  return (
    <>
      {overlayPortal}

      {/* Drag trail particles — rendered via portal for crisp positioning */}
      {dragParticles.length > 0 && createPortal(
        <div style={{ position: 'fixed', inset: 0, pointerEvents: 'none', zIndex: 9998 }}>
          {dragParticles.map(p => (
            <div
              key={p.id}
              style={{
                position: 'absolute',
                left: p.x,
                top: p.y,
                width: p.size,
                height: p.size,
                opacity: p.opacity,
                background: p.color,
                borderRadius: config.trail === 'dots' ? '50%' : config.trail === 'sparkle' ? '1px' : '0px',
                imageRendering: 'pixelated' as const,
                transform: config.trail === 'sparkle' ? `rotate(${(p.id * 45) % 360}deg)` : undefined,
                boxShadow: config.trail === 'sparkle' ? `0 0 3px ${p.color}` : undefined,
              }}
            />
          ))}
        </div>,
        document.body,
      )}

      <motion.div
        ref={dragRef}
        style={{
          left: pos.x, top: pos.y, position: 'fixed',
          cursor: resolveCursor(config.cursor, isDragging) || 'default',
          pointerEvents: 'auto',
          zIndex: 2147483646,
        }}
        className="select-none"
        onMouseDown={handleMouseDown}
      >
        {/* The Buddy */}
        <motion.div
          className="relative"
          style={{ width: size, height: size }}
          animate={{
            y: isDragging ? [0, -3, 0, 2, 0] : spriteState === 'dizzy' ? [0, -6, 2, -4, 0] : [0, -4, 0],
            x: isDragging ? [0, -1.5, 0, 1.5, 0] : spriteState === 'dizzy' ? [0, -5, 4, -3, 5, -2, 0] : 0,
            scale: isDragging ? [1.05, 1.08, 1.05] : spriteState === 'dizzy' ? [1, 1.06, 0.96, 1.04, 1] : 1,
            rotate: isDragging ? [0, -2, 0, 2, 0] : spriteState === 'dizzy' ? [0, -8, 10, -12, 8, -6, 0] : expression === 'happy' ? [0, -5, 5, 0] : 0,
          }}
          transition={{
            y: isDragging
              ? { repeat: Infinity, duration: 1.2, ease: [0.45, 0, 0.55, 1] }
              : spriteState === 'dizzy'
              ? { repeat: Infinity, duration: 0.6, ease: 'easeInOut' }
              : { repeat: Infinity, duration: 2.5, ease: 'easeInOut' },
            x: isDragging
              ? { repeat: Infinity, duration: 1.6, ease: [0.45, 0, 0.55, 1] }
              : spriteState === 'dizzy'
              ? { repeat: Infinity, duration: 0.5, ease: 'easeInOut' }
              : { duration: 0.3 },
            scale: isDragging
              ? { repeat: Infinity, duration: 1.8, ease: [0.45, 0, 0.55, 1] }
              : spriteState === 'dizzy'
              ? { repeat: Infinity, duration: 0.7, ease: 'easeInOut' }
              : { type: 'spring', stiffness: 300, damping: 20 },
            rotate: isDragging
              ? { repeat: Infinity, duration: 1.4, ease: [0.45, 0, 0.55, 1] }
              : spriteState === 'dizzy'
              ? { repeat: Infinity, duration: 0.45, ease: 'easeInOut' }
              : { duration: 0.4 },
          }}
        >
          {isOpen && (
            <GlowPulse 
              color={config.color + '30'} 
              intensity={0.35} 
              size={24} 
              active={true}
              className="absolute inset-0 rounded-full"
            >
              <div style={{ width: '100%', height: '100%' }} />
            </GlowPulse>
          )}

          <AnimatePresence>
            {expression === 'sparkle' && (
              <>
                {[...Array(6)].map((_, i) => (
                  <motion.div key={`sparkle-${i}`} className="absolute"
                    initial={{ scale: 0, opacity: 1 }}
                    animate={{
                      scale: [0, 1.2, 0], opacity: [1, 1, 0],
                      x: Math.cos((i / 6) * Math.PI * 2) * (size * 0.6) + size / 2 - 4,
                      y: Math.sin((i / 6) * Math.PI * 2) * (size * 0.6) + size / 2 - 4,
                    }}
                    exit={{ opacity: 0 }} transition={{ duration: 0.6, delay: i * 0.05 }}>
                    <Sparkles className="w-2 h-2 text-yellow-400" />
                  </motion.div>
                ))}
              </>
            )}
          </AnimatePresence>

          {/* Pixel art Tabby spritesheet animation */}
          <div
            className="w-full h-full select-none pointer-events-none"
            style={{
              backgroundImage: `url(${SPRITE_STATES[spriteState].sheet})`,
              backgroundSize: `${size * SPRITE_STATES[spriteState].frames}px ${size}px`,
              backgroundPosition: `${-(spriteFrame * size)}px 0`,
              backgroundRepeat: 'no-repeat',
              imageRendering: 'pixelated',
              filter: isOpen
                ? `drop-shadow(0 0 12px ${config.color}60) drop-shadow(0 4px 8px rgba(0,0,0,0.15))`
                : `drop-shadow(0 3px 6px ${config.color}40) drop-shadow(0 2px 4px rgba(0,0,0,0.1))`,
            }}
          />

          {/* Accessory overlay — same canvas as sprite, sits on top */}
          {config.accessory !== 'none' && ACCESSORIES[config.accessory] && (
            <img
              src={ACCESSORIES[config.accessory].src}
              alt={ACCESSORIES[config.accessory].label}
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                width: size,
                height: size,
                imageRendering: 'pixelated',
                pointerEvents: 'none',
                userSelect: 'none',
              }}
            />
          )}
        </motion.div>

        {/* Name tag — monospace */}
        {config.name && !isOpen && !showMessage && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
            className="absolute -bottom-5 left-1/2 -translate-x-1/2 whitespace-nowrap"
            style={{ fontFamily: FONT, fontSize: '10px', color: T.textMuted }}>
            <TextScramble text={config.name} speed={25} scrambleDuration={300} />
          </motion.div>
        )}

        <AnimatePresence>
          {showConfetti && (
            <>
              {[...Array(12)].map((_, i) => (
                <motion.div key={i} className="absolute top-1/2 left-1/2"
                  initial={{ scale: 0, x: 0, y: 0, opacity: 1 }}
                  animate={{ scale: [0, 1, 0], x: Math.cos((i / 12) * Math.PI * 2) * 50, y: Math.sin((i / 12) * Math.PI * 2) * 50, opacity: [1, 1, 0] }}
                  transition={{ duration: 0.8, ease: 'easeOut' }}>
                  {i % 4 === 0 ? <Heart className="w-2.5 h-2.5 text-pink-500 fill-pink-500" />
                    : i % 4 === 1 ? <Star className="w-2.5 h-2.5 text-yellow-500 fill-yellow-500" />
                    : i % 4 === 2 ? <Sparkles className="w-2.5 h-2.5 text-blue-500 fill-blue-500" />
                    : <div className="w-2 h-2 rounded-full bg-gradient-to-r from-violet-500 to-pink-500" />}
                </motion.div>
              ))}
            </>
          )}
        </AnimatePresence>

        {/* Speech bubble — absolutely anchored to Tabby so it always follows him */}
        <AnimatePresence>
          {showMessage && (dizzyMessage || message) && !isOpen && (() => {
            const showAbove = pos.y + size > window.innerHeight * 0.55;
            const bubbleLeft = Math.max(
              -pos.x + 8,
              Math.min(window.innerWidth - pos.x - BUBBLE_W - 8, size / 2 - BUBBLE_W / 2),
            );
            return (
              <motion.div
                key="speech-bubble"
                data-panel="speech"
                initial={{ opacity: 0, y: showAbove ? -6 : 6, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: showAbove ? -6 : 6, scale: 0.95 }}
                transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                className="absolute pointer-events-auto"
                style={{
                  width: BUBBLE_W,
                  left: bubbleLeft,
                  ...(showAbove ? { bottom: size + 12 } : { top: size + 12 }),
                  zIndex: 30,
                }}
              >
                <div style={{
                  fontFamily: FONT,
                  background: T.bg,
                  border: `1px solid ${T.border}`,
                  borderRadius: '8px',
                  boxShadow: currentTheme !== 'light'
                    ? '0 4px 16px rgba(0,0,0,0.3), 0 1px 2px rgba(0,0,0,0.15)'
                    : '0 4px 16px rgba(0,0,0,0.06), 0 1px 2px rgba(0,0,0,0.04)',
                  backdropFilter: T.panelBackdrop,
                  WebkitBackdropFilter: T.panelBackdrop,
                  padding: '16px',
                }}>
                  <p style={{ fontSize: '11px', color: T.text, lineHeight: '1.5', margin: 0 }}>
                    <TextRevealByWord text={dizzyMessage || message || ''} staggerDelay={0.04} />
                  </p>
                  {onOrganize && tabCount > 3 && (
                    <button
                      onClick={(e) => { e.stopPropagation(); onOrganize(); triggerExpression('happy'); }}
                      style={{
                        fontFamily: FONT,
                        marginTop: '8px',
                        padding: '8px 16px',
                        background: T.btnBg,
                        color: T.btnColor,
                        fontSize: '11px',
                        borderRadius: '6px',
                        border: `1px solid ${T.border}`,
                        cursor: 'inherit',
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '4px',
                        transition: 'background 200ms, border-color 200ms',
                      }}
                    >
                      <Layers className="w-3 h-3" /> Organize Now
                    </button>
                  )}
                </div>
              </motion.div>
            );
          })()}
        </AnimatePresence>
      </motion.div>
    </>
  );
}

// ════════════════════════════════════════════════════════════════
// 7. UTILITIES
// ════════════════════════════════════════════════════════════════

function formatTimeAgo(timestamp: number): string {
  const diff = Date.now() - timestamp;
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return `${days}d ago`;
}
