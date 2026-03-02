/**
 * Custom Motion Primitives for Tabstack
 * Inspired by motion-primitives.com — built from scratch with Motion (framer-motion)
 * Designed for Tabby's "modern retro" aesthetic (Geist Mono + pixel art)
 */

import { motion, AnimatePresence, useSpring, useMotionValue, useTransform, type Variants } from 'motion/react';
import { useState, useEffect, useRef, useCallback, useMemo, type ReactNode, type CSSProperties } from 'react';

// ─────────────────────────────────────────────
// 1. TextScramble — Scrambles text with random characters before resolving
// ─────────────────────────────────────────────
const SCRAMBLE_CHARS = '!@#$%^&*()_+-=[]{}|;:,.<>?/~`0123456789';

interface TextScrambleProps {
  text: string;
  speed?: number;          // ms per character resolve
  scrambleDuration?: number; // total scramble time in ms
  className?: string;
  style?: CSSProperties;
  trigger?: boolean;       // re-trigger on change
  onComplete?: () => void;
}

export function TextScramble({
  text,
  speed = 30,
  scrambleDuration = 600,
  className,
  style,
  trigger = true,
  onComplete,
}: TextScrambleProps) {
  const [display, setDisplay] = useState(text);
  const frameRef = useRef<number>(0);
  const prevTextRef = useRef(text);

  useEffect(() => {
    if (!trigger) return;
    const chars = text.split('');
    const total = chars.length;
    const resolveDelay = scrambleDuration;
    const start = performance.now();

    const animate = (now: number) => {
      const elapsed = now - start;
      const progress = Math.min(1, elapsed / (resolveDelay + total * speed));
      const resolvedCount = Math.max(0, Math.floor((elapsed - resolveDelay) / speed));

      const result = chars.map((char, i) => {
        if (char === ' ') return ' ';
        if (i < resolvedCount) return char;
        if (progress < 0.05) return prevTextRef.current[i] || char;
        return SCRAMBLE_CHARS[Math.floor(Math.random() * SCRAMBLE_CHARS.length)];
      }).join('');

      setDisplay(result);

      if (resolvedCount < total) {
        frameRef.current = requestAnimationFrame(animate);
      } else {
        setDisplay(text);
        prevTextRef.current = text;
        onComplete?.();
      }
    };

    frameRef.current = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frameRef.current);
  }, [text, speed, scrambleDuration, trigger, onComplete]);

  return <span className={className} style={style}>{display}</span>;
}


// ─────────────────────────────────────────────
// 2. MagneticHover — Element that subtly moves toward cursor on hover
// ─────────────────────────────────────────────
interface MagneticHoverProps {
  children: ReactNode;
  strength?: number;    // pixel displacement (default 6)
  damping?: number;     // spring damping
  stiffness?: number;   // spring stiffness
  className?: string;
  style?: CSSProperties;
  as?: 'div' | 'button';
  onClick?: (e: React.MouseEvent) => void;
  onMouseEnter?: (e: React.MouseEvent) => void;
  onMouseLeave?: (e: React.MouseEvent) => void;
  title?: string;
  disabled?: boolean;
}

export function MagneticHover({
  children,
  strength = 6,
  damping = 20,
  stiffness = 300,
  className,
  style,
  as = 'div',
  onClick,
  onMouseEnter,
  onMouseLeave,
  title,
  disabled,
}: MagneticHoverProps) {
  const ref = useRef<HTMLDivElement>(null);
  const x = useSpring(0, { damping, stiffness });
  const y = useSpring(0, { damping, stiffness });

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    if (!ref.current || disabled) return;
    const rect = ref.current.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    const dx = (e.clientX - centerX) / (rect.width / 2);
    const dy = (e.clientY - centerY) / (rect.height / 2);
    x.set(dx * strength);
    y.set(dy * strength);
  }, [strength, x, y, disabled]);

  const handleMouseLeave = useCallback((e: React.MouseEvent) => {
    x.set(0);
    y.set(0);
    onMouseLeave?.(e);
  }, [x, y, onMouseLeave]);

  const Comp = motion[as] as any;

  return (
    <Comp
      ref={ref}
      className={className}
      style={{ ...style, x, y }}
      onMouseMove={handleMouseMove}
      onMouseEnter={onMouseEnter}
      onMouseLeave={handleMouseLeave}
      onClick={onClick}
      title={title}
      disabled={disabled}
    >
      {children}
    </Comp>
  );
}


// ─────────────────────────────────────────────
// 3. NumberTicker — Animated rolling number counter
// ─────────────────────────────────────────────
interface NumberTickerProps {
  value: number;
  className?: string;
  style?: CSSProperties;
  duration?: number;  // seconds
  delay?: number;     // seconds
}

export function NumberTicker({ value, className, style, duration = 0.6, delay = 0 }: NumberTickerProps) {
  const motionValue = useMotionValue(0);
  const springValue = useSpring(motionValue, { 
    damping: 30, 
    stiffness: 200,
    duration: duration * 1000,
  });
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    const timeout = setTimeout(() => {
      motionValue.set(value);
    }, delay * 1000);
    return () => clearTimeout(timeout);
  }, [value, motionValue, delay]);

  useEffect(() => {
    const unsubscribe = springValue.on('change', (latest) => {
      setDisplay(Math.round(latest));
    });
    return unsubscribe;
  }, [springValue]);

  return <span className={className} style={style}>{display}</span>;
}


// ─────────────────────────────────────────────
// 4. StaggerChildren — Wrapper that staggers child entrance animations
// ─────────────────────────────────────────────
const staggerContainer: Variants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.04,
      delayChildren: 0.02,
    },
  },
  exit: {
    transition: {
      staggerChildren: 0.02,
      staggerDirection: -1,
    },
  },
};

const staggerItem: Variants = {
  hidden: { opacity: 0, y: 8, scale: 0.96 },
  visible: { 
    opacity: 1, 
    y: 0, 
    scale: 1,
    transition: { type: 'spring', stiffness: 400, damping: 25 },
  },
  exit: { 
    opacity: 0, 
    y: -4, 
    scale: 0.96,
    transition: { duration: 0.15 },
  },
};

interface StaggerChildrenProps {
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
}

export function StaggerChildren({ children, className, style }: StaggerChildrenProps) {
  return (
    <motion.div
      variants={staggerContainer}
      initial="hidden"
      animate="visible"
      exit="exit"
      className={className}
      style={style}
    >
      {children}
    </motion.div>
  );
}

export function StaggerItem({ children, className, style }: StaggerChildrenProps) {
  return (
    <motion.div variants={staggerItem} className={className} style={style}>
      {children}
    </motion.div>
  );
}


// ─────────────────────────────────────────────
// 5. SpringPress — Tactile spring-down on press
// ─────────────────────────────────────────────
interface SpringPressProps {
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
  onClick?: (e: React.MouseEvent) => void;
  onMouseEnter?: (e: React.MouseEvent) => void;
  onMouseLeave?: (e: React.MouseEvent) => void;
  scale?: number;       // pressed scale (default 0.92)
  hoverScale?: number;  // hover scale (default 1.04)
  as?: 'div' | 'button';
  title?: string;
  disabled?: boolean;
  'data-panel'?: string;
}

export function SpringPress({
  children,
  className,
  style,
  onClick,
  onMouseEnter,
  onMouseLeave,
  scale = 0.92,
  hoverScale = 1.04,
  as = 'button',
  title,
  disabled,
  ...rest
}: SpringPressProps) {
  const Comp = motion[as] as any;
  return (
    <Comp
      className={className}
      style={style}
      onClick={onClick}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      whileHover={{ scale: hoverScale }}
      whileTap={{ scale }}
      transition={{ type: 'spring', stiffness: 500, damping: 25 }}
      title={title}
      disabled={disabled}
      {...rest}
    >
      {children}
    </Comp>
  );
}


// ─────────────────────────────────────────────
// 6. TextRevealByWord — Words fade in one by one
// ─────────────────────────────────────────────
interface TextRevealByWordProps {
  text: string;
  className?: string;
  style?: CSSProperties;
  staggerDelay?: number;  // seconds between words
  onComplete?: () => void;
}

export function TextRevealByWord({
  text,
  className,
  style,
  staggerDelay = 0.06,
  onComplete,
}: TextRevealByWordProps) {
  const words = text.split(' ');

  return (
    <motion.span
      className={className}
      style={{ display: 'inline', ...style }}
      initial="hidden"
      animate="visible"
      variants={{
        hidden: {},
        visible: {
          transition: {
            staggerChildren: staggerDelay,
          },
        },
      }}
      onAnimationComplete={onComplete}
    >
      {words.map((word, i) => (
        <motion.span
          key={`${word}-${i}`}
          variants={{
            hidden: { opacity: 0, y: 4, filter: 'blur(4px)' },
            visible: { 
              opacity: 1, 
              y: 0, 
              filter: 'blur(0px)',
              transition: { type: 'spring', stiffness: 300, damping: 20 },
            },
          }}
          style={{ display: 'inline-block', whiteSpace: 'pre' }}
        >
          {word}{i < words.length - 1 ? ' ' : ''}
        </motion.span>
      ))}
    </motion.span>
  );
}


// ─────────────────────────────────────────────
// 7. GlowPulse — Soft pulsating glow around an element
// ─────────────────────────────────────────────
interface GlowPulseProps {
  children: ReactNode;
  color: string;
  intensity?: number;   // 0-1
  size?: number;        // blur radius in px
  className?: string;
  style?: CSSProperties;
  active?: boolean;
}

export function GlowPulse({
  children,
  color,
  intensity = 0.4,
  size = 20,
  className,
  style,
  active = true,
}: GlowPulseProps) {
  return (
    <motion.div
      className={className}
      style={{ position: 'relative', ...style }}
    >
      {active && (
        <motion.div
          style={{
            position: 'absolute',
            inset: -size / 2,
            borderRadius: 'inherit',
            background: color,
            filter: `blur(${size}px)`,
            zIndex: -1,
          }}
          animate={{
            opacity: [intensity * 0.5, intensity, intensity * 0.5],
            scale: [0.95, 1.05, 0.95],
          }}
          transition={{
            repeat: Infinity,
            duration: 2.5,
            ease: 'easeInOut',
          }}
        />
      )}
      {children}
    </motion.div>
  );
}


// ─────────────────────────────────────────────
// 8. LetterPullUp — Letters pull up from below with stagger
// ─────────────────────────────────────────────
interface LetterPullUpProps {
  text: string;
  className?: string;
  style?: CSSProperties;
  delay?: number;
}

export function LetterPullUp({ text, className, style, delay = 0 }: LetterPullUpProps) {
  const letters = text.split('');

  return (
    <motion.span
      className={className}
      style={{ display: 'inline-flex', overflow: 'hidden', ...style }}
      initial="hidden"
      animate="visible"
      variants={{
        hidden: {},
        visible: {
          transition: {
            staggerChildren: 0.025,
            delayChildren: delay,
          },
        },
      }}
    >
      {letters.map((letter, i) => (
        <motion.span
          key={`${letter}-${i}`}
          variants={{
            hidden: { y: '100%', opacity: 0 },
            visible: {
              y: '0%',
              opacity: 1,
              transition: { type: 'spring', stiffness: 400, damping: 22 },
            },
          }}
          style={{ display: 'inline-block', whiteSpace: letter === ' ' ? 'pre' : undefined }}
        >
          {letter}
        </motion.span>
      ))}
    </motion.span>
  );
}
