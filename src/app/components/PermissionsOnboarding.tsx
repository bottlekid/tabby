import { useState, useCallback, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Layers, Database, Clock, PanelRight, FolderOpen,
  Shield, ChevronRight, Check, Eye,
} from 'lucide-react';
import tabbySprite from "../../assets/tabby_main_animation.png";
import { ScrambleText } from '../../imports/scramble-text-1';
// Pure CSS spinner — replaces ldrs/react Quantum to avoid
// customElements.define() failures in content script contexts.
function Quantum({ size = '18', color = '#787774' }: { size?: string; color?: string }) {
  return (
    <span style={{
      display: 'inline-block',
      width: `${size}px`, height: `${size}px`,
      border: `2px solid ${color}30`,
      borderTopColor: color,
      borderRadius: '50%',
      animation: 'tabstack-spin 0.9s linear infinite',
    }} />
  );
}

const FONT = "'Geist Mono', monospace";

// ── Shared glassy button base style ────────────────────────
const GLASS_BTN: React.CSSProperties = {
  fontFamily: FONT,
  fontSize: '13px',
  padding: '8px 16px',
  background: 'rgba(55,53,47,0.04)',
  color: '#37352f',
  border: '1px solid rgba(55,53,47,0.12)',
  borderRadius: '6px',
  cursor: 'inherit',
  display: 'inline-flex',
  alignItems: 'center',
  gap: '6px',
  backdropFilter: 'blur(8px)',
  transition: 'background 200ms, border-color 200ms, box-shadow 200ms',
};

const glassHover = (e: React.MouseEvent<HTMLButtonElement>) => {
  e.currentTarget.style.background = 'rgba(55,53,47,0.08)';
  e.currentTarget.style.borderColor = 'rgba(55,53,47,0.2)';
  e.currentTarget.style.boxShadow = '0 1px 4px rgba(0,0,0,0.04)';
};
const glassLeave = (e: React.MouseEvent<HTMLButtonElement>) => {
  e.currentTarget.style.background = 'rgba(55,53,47,0.04)';
  e.currentTarget.style.borderColor = 'rgba(55,53,47,0.12)';
  e.currentTarget.style.boxShadow = 'none';
};

// Idle sprite: 12 frames horizontal strip, 6 fps — matches FloatingBuddy's SPRITE_STATES.idle
const IDLE_FRAMES = 12;
const IDLE_FPS = 6;
const WELCOME_SPRITE_SIZE = 96; // display size in px

// ── Welcome animation timing (seconds) ─────────────────────
const TITLE_DELAY = 0.8;       // after sprite springs in
const TITLE_DURATION = 1.2;
const DESC_DELAY = 1.4;        // overlaps slightly with title tail
const DESC_DURATION = 2.0;
const BUTTON_APPEAR_DELAY = (DESC_DELAY + DESC_DURATION + 0.3) * 1000; // ms — after desc finishes

interface Permission {
  id: string;
  name: string;
  chromeKey: string;
  icon: React.ReactNode;
  description: string;
  detail: string;
  required: boolean;
}

// All permissions (including host access) are required and auto-granted at install.
// We display them here as informational items so the user understands what Tabby uses.
const REQUIRED_PERMISSIONS: Permission[] = [
  {
    id: 'tabs',
    name: 'Tabs',
    chromeKey: 'tabs',
    icon: <Layers size={18} strokeWidth={1.5} />,
    description: 'Read & manage your tabs',
    detail: 'Lets Tabby see your open tabs to organize, pin, snooze, and detect duplicates. Tabby never sends your browsing data anywhere — everything stays local on your device.',
    required: true,
  },
  {
    id: 'storage',
    name: 'Storage',
    chromeKey: 'storage',
    icon: <Database size={18} strokeWidth={1.5} />,
    description: 'Save your theme, config & workspaces',
    detail: 'Stores your Tabby theme (light, dark, glassmorphism), buddy config, snoozed tabs, and saved workspaces locally in Chrome.',
    required: true,
  },
  {
    id: 'alarms',
    name: 'Alarms',
    chromeKey: 'alarms',
    icon: <Clock size={18} strokeWidth={1.5} />,
    description: 'Snooze wake-up timers',
    detail: 'Powers the snooze feature — when you snooze a tab, Tabby sets a timer and wakes it back up when you\'re ready.',
    required: true,
  },
  {
    id: 'tabGroups',
    name: 'Tab Groups',
    chromeKey: 'tabGroups',
    icon: <FolderOpen size={18} strokeWidth={1.5} />,
    description: 'Create & manage tab groups',
    detail: 'When you organize tabs, Tabby creates real Chrome tab groups with color-coded labels — the same groups you see in your tab bar.',
    required: true,
  },
  {
    id: 'scripting',
    name: 'Scripting',
    chromeKey: 'scripting',
    icon: <PanelRight size={18} strokeWidth={1.5} />,
    description: 'Float Tabby on every page',
    detail: 'Injects Tabby as a floating overlay on every webpage you visit, so your tab companion is always accessible without interrupting your browsing.',
    required: true,
  },
  {
    id: 'host',
    name: 'Site Access',
    chromeKey: 'host_permissions',
    icon: <Eye size={18} strokeWidth={1.5} />,
    description: 'Float on all websites you visit',
    detail: 'Lets Tabby appear on every http and https page. Without this, Tabby cannot inject itself as a floating overlay. Your browsing data never leaves your device.',
    required: true,
  },
];

const OPTIONAL_PERMISSIONS: Permission[] = [
  {
    id: 'contentScripts',
    name: 'Media Awareness',
    chromeKey: 'content_scripts',
    icon: <Eye size={18} strokeWidth={1.5} />,
    description: 'Context-aware reactions on YouTube, Spotify, Netflix',
    detail: 'Reads "now playing" info from media sites so Tabby can react to what you\'re watching or listening to. Only runs on these 3 sites, never collects or sends data.',
    required: false,
  },
];

interface PermissionsOnboardingProps {
  onComplete: () => void;
}

export function PermissionsOnboarding({ onComplete }: PermissionsOnboardingProps) {
  const [step, setStep] = useState<'welcome' | 'permissions' | 'granting' | 'done'>('welcome');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [granted, setGranted] = useState<Set<string>>(new Set());
  const [optionalEnabled, setOptionalEnabled] = useState(true);

  // ── Welcome sprite animation (idle: 12 frames @ 6fps) ────
  const [spriteFrame, setSpriteFrame] = useState(0);
  useEffect(() => {
    if (step !== 'welcome') return;
    const interval = setInterval(() => {
      setSpriteFrame(prev => (prev + 1) % IDLE_FRAMES);
    }, 1000 / IDLE_FPS);
    return () => clearInterval(interval);
  }, [step]);

  // ── Delayed button reveal (after scramble animations finish) ──
  const [showCta, setShowCta] = useState(false);
  useEffect(() => {
    if (step !== 'welcome') return;
    const timer = setTimeout(() => setShowCta(true), BUTTON_APPEAR_DELAY);
    return () => clearTimeout(timer);
  }, [step]);

  const handleGrant = useCallback(async () => {
    setStep('granting');

    // All required permissions (including host access) are auto-granted at
    // install — animate them in with a short stagger, then move to done.
    const ids = REQUIRED_PERMISSIONS.map(p => p.id);
    for (const id of ids) {
      await new Promise(r => setTimeout(r, 120));
      setGranted(prev => new Set([...prev, id]));
    }

    // Optional: media-site awareness
    if (optionalEnabled) {
      await new Promise(r => setTimeout(r, 120));
      setGranted(prev => new Set([...prev, 'contentScripts']));
    }

    await new Promise(r => setTimeout(r, 300));
    setStep('done');
  }, [optionalEnabled]);

  return (
    <div style={{
      position: 'fixed', inset: 0,
      background: '#fafaf9',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      fontFamily: FONT,
      zIndex: 9999,
    }}>
      {/* Scramble text temp chars — soulwire-style low opacity noise */}
      <style>{`
        .scramble-temp { opacity: 0.25; }
        @keyframes tabstack-spin { to { transform: rotate(360deg); } }
      `}</style>

      <AnimatePresence mode="wait">
        {/* ── Step 1: Welcome ──────────────────────────────────── */}
        {step === 'welcome' && (
          <motion.div
            key="welcome"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.4 }}
            style={{
              maxWidth: 420, width: '100%', padding: '48px 32px',
              textAlign: 'center',
            }}
          >
            <motion.div
              initial={{ scale: 0, rotate: -10 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: 'spring', stiffness: 300, damping: 18, delay: 0.2 }}
              style={{
                width: 96, height: 96, margin: '0 auto 24px',
                position: 'relative',
              }}
            >
              {/* Soft ambient glow behind Tabby */}
              <motion.div
                animate={{
                  scale: [1, 1.15, 1],
                  opacity: [0.3, 0.5, 0.3],
                }}
                transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
                style={{
                  position: 'absolute',
                  inset: -12,
                  borderRadius: '50%',
                  background: 'radial-gradient(circle, rgba(167,139,250,0.2) 0%, transparent 70%)',
                }}
              />
              {/* Animated idle sprite — 12-frame horizontal strip, same as FloatingBuddy */}
              <motion.div
                animate={{ y: [0, -6, 0] }}
                transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut' }}
                style={{
                  width: WELCOME_SPRITE_SIZE,
                  height: WELCOME_SPRITE_SIZE,
                  position: 'relative',
                  backgroundImage: `url(${tabbySprite})`,
                  backgroundSize: `${WELCOME_SPRITE_SIZE * IDLE_FRAMES}px ${WELCOME_SPRITE_SIZE}px`,
                  backgroundPosition: `${-(spriteFrame * WELCOME_SPRITE_SIZE)}px 0`,
                  backgroundRepeat: 'no-repeat',
                  imageRendering: 'pixelated',
                  filter: 'drop-shadow(0 4px 12px rgba(167,139,250,0.25))',
                }}
              />
            </motion.div>

            <h1 style={{ fontSize: '22px', color: '#37352f', marginBottom: '8px' }}>
              <ScrambleText
                text="Meet Tabby"
                duration={TITLE_DURATION}
                delay={TITLE_DELAY}
              />
            </h1>
            <p style={{ fontSize: '13px', color: '#787774', lineHeight: '1.6', marginBottom: '32px' }}>
              <ScrambleText
                text="Your smart tab companion that organizes, snoozes, and manages your browser tabs — all from a cute floating buddy in your sidebar."
                duration={DESC_DURATION}
                delay={DESC_DELAY}
              />
            </p>

            <AnimatePresence>
              {showCta && (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 1.6, ease: 'easeOut' }}
                  style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}
                >
                  <button
                    onClick={() => setStep('permissions')}
                    style={GLASS_BTN}
                    onMouseEnter={glassHover}
                    onMouseLeave={glassLeave}
                  >
                    Get Started <ChevronRight size={14} />
                  </button>

                  <p style={{ fontSize: '11px', color: '#9b9a97', marginTop: '16px' }}>
                    We'll ask for a few permissions first
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        )}

        {/* ── Step 2: Permissions ──────────────────────────────── */}
        {(step === 'permissions' || step === 'granting') && (
          <motion.div
            key="permissions"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.4 }}
            style={{ maxWidth: 480, width: '100%', padding: '36px 28px' }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '4px' }}>
              <Shield size={18} strokeWidth={1.5} style={{ color: '#37352f' }} />
              <h2 style={{ fontSize: '17px', color: '#37352f' }}>Permissions</h2>
            </div>
            <p style={{ fontSize: '12px', color: '#787774', marginBottom: '20px', lineHeight: '1.5' }}>
              Tabby needs these to work. All data stays on your device — nothing is ever sent to a server.
            </p>

            {/* Required — auto-granted at install */}
            <div style={{ fontSize: '10px', color: '#9b9a97', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
              Auto-granted at install
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '2px', marginBottom: '16px' }}>
              {REQUIRED_PERMISSIONS.map(perm => (
                <PermissionRow
                  key={perm.id}
                  perm={perm}
                  expanded={expandedId === perm.id}
                  onToggle={() => setExpandedId(expandedId === perm.id ? null : perm.id)}
                  granted={granted.has(perm.id)}
                  granting={step === 'granting'}
                />
              ))}
            </div>

            {/* Optional */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
              <span style={{ fontSize: '10px', color: '#9b9a97', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                Optional
              </span>
              {step === 'permissions' && (
                <button
                  onClick={() => setOptionalEnabled(!optionalEnabled)}
                  style={{
                    fontFamily: FONT, fontSize: '10px',
                    color: optionalEnabled ? '#37352f' : '#9b9a97',
                    background: 'none',
                    border: `1px solid ${optionalEnabled ? 'rgba(55,53,47,0.16)' : 'rgba(55,53,47,0.09)'}`,
                    borderRadius: '4px', padding: '2px 8px', cursor: 'inherit',
                  }}
                >
                  {optionalEnabled ? 'Enabled' : 'Disabled'}
                </button>
              )}
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '2px', marginBottom: '24px', opacity: optionalEnabled ? 1 : 0.4 }}>
              {OPTIONAL_PERMISSIONS.map(perm => (
                <PermissionRow
                  key={perm.id}
                  perm={perm}
                  expanded={expandedId === perm.id}
                  onToggle={() => setExpandedId(expandedId === perm.id ? null : perm.id)}
                  granted={granted.has(perm.id)}
                  granting={step === 'granting'}
                />
              ))}
            </div>

            {/* Info note */}
            <div style={{
              fontSize: '11px', color: '#787774', background: 'rgba(55,53,47,0.04)',
              borderRadius: '6px', padding: '10px 12px', marginBottom: '16px',
              display: 'flex', gap: '8px', alignItems: 'flex-start',
              border: '1px solid rgba(55,53,47,0.08)',
            }}>
              <Shield size={14} strokeWidth={1.5} style={{ flexShrink: 0, marginTop: '1px', color: '#9b9a97' }} />
              <span>
                All permissions are granted automatically when you install Tabstack. Nothing is sent to any server — everything stays on your device.
              </span>
            </div>

            {step === 'permissions' && (
              <button
                onClick={handleGrant}
                style={{ ...GLASS_BTN, justifyContent: 'center', width: '100%' }}
                onMouseEnter={glassHover}
                onMouseLeave={glassLeave}
              >
                <Shield size={14} /> Grant Access
              </button>
            )}

            {step === 'granting' && (
              <div style={{
                fontSize: '12px', color: '#787774', textAlign: 'center',
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px',
              }}>
                <Quantum size="18" color="#787774" />
                Requesting permissions…
              </div>
            )}
          </motion.div>
        )}

        {/* ── Step 3: Done ─────────────────────────────────────── */}
        {step === 'done' && (
          <motion.div
            key="done"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.4 }}
            style={{
              maxWidth: 420, width: '100%', padding: '48px 32px',
              textAlign: 'center',
            }}
          >
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', stiffness: 400, damping: 18, delay: 0.1 }}
              style={{
                width: 64, height: 64, margin: '0 auto 20px',
                background: 'rgba(52,211,153,0.1)',
                borderRadius: '50%',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}
            >
              <Check size={28} strokeWidth={2} style={{ color: '#34d399' }} />
            </motion.div>

            <h2 style={{ fontSize: '18px', color: '#37352f', marginBottom: '8px' }}>
              All set!
            </h2>
            <p style={{ fontSize: '13px', color: '#787774', lineHeight: '1.6', marginBottom: '28px' }}>
              Tabby is ready to help manage your tabs. Click the icon in your toolbar or look for the floating buddy in your sidebar.
            </p>

            <button
              onClick={onComplete}
              style={GLASS_BTN}
              onMouseEnter={glassHover}
              onMouseLeave={glassLeave}
            >
              Launch Tabby
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ── Permission Row ─────────────────────────────────────────────

function PermissionRow({
  perm, expanded, onToggle, granted, granting,
}: {
  perm: Permission;
  expanded: boolean;
  onToggle: () => void;
  granted: boolean;
  granting: boolean;
}) {
  return (
    <div style={{
      borderRadius: '6px',
      border: '1px solid rgba(55,53,47,0.06)',
      overflow: 'hidden',
      transition: 'border-color 200ms',
      ...(granted ? { borderColor: 'rgba(52,211,153,0.3)' } : {}),
    }}>
      <button
        onClick={granting ? undefined : onToggle}
        style={{
          fontFamily: FONT,
          width: '100%',
          padding: '10px 12px',
          background: granted ? 'rgba(52,211,153,0.04)' : 'transparent',
          border: 'none',
          cursor: granting ? 'default' : 'inherit',
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          textAlign: 'left',
          transition: 'background 200ms',
        }}
      >
        <span style={{
          color: granted ? '#34d399' : '#787774',
          flexShrink: 0,
          display: 'flex',
          transition: 'color 300ms',
        }}>
          {granted ? <Check size={18} strokeWidth={2} /> : perm.icon}
        </span>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: '12px', color: '#37352f' }}>{perm.name}</div>
          <div style={{ fontSize: '10px', color: '#9b9a97' }}>{perm.description}</div>
        </div>
        {!granting && (
          <ChevronRight
            size={14}
            style={{
              color: '#9b9a97',
              transform: expanded ? 'rotate(90deg)' : 'rotate(0deg)',
              transition: 'transform 200ms',
              flexShrink: 0,
            }}
          />
        )}
        {granting && !granted && (
          <motion.div
            animate={{ opacity: [0.3, 1, 0.3] }}
            transition={{ duration: 1.2, repeat: Infinity }}
            style={{ width: 6, height: 6, borderRadius: '50%', background: '#9b9a97', flexShrink: 0 }}
          />
        )}
      </button>

      <AnimatePresence>
        {expanded && !granting && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            style={{ overflow: 'hidden' }}
          >
            <div style={{
              padding: '0 12px 10px 42px',
              fontSize: '11px',
              color: '#787774',
              lineHeight: '1.55',
            }}>
              {perm.detail}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}