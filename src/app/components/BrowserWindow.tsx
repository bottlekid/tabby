import { motion } from 'motion/react';
import { useState, useCallback, useRef } from 'react';
import { Resizable } from 're-resizable';
import { Search, RotateCw, Share2, Grid3x3, ChevronLeft, ChevronRight, X, Minus, Maximize2, Square } from 'lucide-react';

// ════════════════════════════════════════════════════════════════
// Theme Styles
// ════════════════════════════════════════════════════════════════

interface BrowserWindowProps {
  theme: 'light' | 'dark' | 'glassmorphism';
  children: React.ReactNode;
  url?: string;
}

const themeStyles = {
  light: {
    bar: 'bg-gradient-to-b from-gray-200 to-gray-300 border-gray-400',
    bg: 'bg-gray-50',
    addressBar: 'bg-white/90 text-gray-700',
    text: 'text-gray-600',
    navBtn: 'bg-white/80 hover:bg-white',
    navBtnDisabled: 'bg-white/50 hover:bg-white/80',
  },
  dark: {
    bar: 'bg-gradient-to-b from-gray-800 to-gray-900 border-gray-700',
    bg: 'bg-gray-800',
    addressBar: 'bg-gray-700/90 text-gray-200',
    text: 'text-gray-300',
    navBtn: 'bg-gray-700/80 hover:bg-gray-600',
    navBtnDisabled: 'bg-gray-700/50 hover:bg-gray-700/80',
  },
  glassmorphism: {
    bar: 'bg-white/30 backdrop-blur-xl border-white/20',
    bg: 'bg-gradient-to-br from-blue-50/80 via-purple-50/80 to-pink-50/80 backdrop-blur-xl',
    addressBar: 'bg-white/60 backdrop-blur text-gray-700',
    text: 'text-gray-600',
    navBtn: 'bg-white/50 hover:bg-white/70',
    navBtnDisabled: 'bg-white/30 hover:bg-white/50',
  },
};

const MIN_WIDTH = 480;
const MIN_HEIGHT = 320;

// ════════════════════════════════════════════════════════════════
// Main Component
// ════════════════════════════════════════════════════════════════

/** Resizable macOS-style browser chrome wrapper with theme-aware styling. */
export function BrowserWindow({ theme, children, url = 'tabstack.app' }: BrowserWindowProps) {
  const styles = themeStyles[theme];
  const [isMaximized, setIsMaximized] = useState(false);
  const [windowSize, setWindowSize] = useState<{ width: number | string; height: number | string }>({
    width: '100%',
    height: '100%',
  });
  const containerRef = useRef<HTMLDivElement>(null);

  const handleMaximizeToggle = useCallback(() => {
    setIsMaximized((prev) => {
      if (!prev) {
        // Going maximized — remember we want full
        setWindowSize({ width: '100%', height: '100%' });
      }
      return !prev;
    });
  }, []);

  const handleMinimize = useCallback(() => {
    if (isMaximized) {
      // Restore to 80% of viewport
      setWindowSize({
        width: Math.max(MIN_WIDTH, window.innerWidth * 0.75),
        height: Math.max(MIN_HEIGHT, window.innerHeight * 0.75),
      });
      setIsMaximized(false);
    }
  }, [isMaximized]);

  // Custom resize handle styles — subtle edge grips like real OS windows
  const handleStyles: Record<string, React.CSSProperties> = {
    right: { width: 6, right: -3, cursor: 'ew-resize' },
    bottom: { height: 6, bottom: -3, cursor: 'ns-resize' },
    left: { width: 6, left: -3, cursor: 'ew-resize' },
    top: { height: 6, top: -3, cursor: 'ns-resize' },
    topRight: { width: 12, height: 12, top: -4, right: -4, cursor: 'nesw-resize' },
    topLeft: { width: 12, height: 12, top: -4, left: -4, cursor: 'nwse-resize' },
    bottomRight: { width: 12, height: 12, bottom: -4, right: -4, cursor: 'nwse-resize' },
    bottomLeft: { width: 12, height: 12, bottom: -4, left: -4, cursor: 'nesw-resize' },
  };

  const outerBg = theme === 'dark'
    ? 'bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900'
    : theme === 'glassmorphism'
      ? 'bg-gradient-to-br from-purple-100 via-pink-100 to-blue-100'
      : 'bg-gradient-to-br from-gray-100 via-gray-200 to-gray-300';

  return (
    <div
      ref={containerRef}
      className={`w-full h-screen flex items-center justify-center overflow-hidden transition-colors duration-500 ${outerBg}`}
      style={{ padding: isMaximized ? 0 : 'clamp(12px, 2.5vw, 40px)' }}
    >
      <Resizable
        size={isMaximized ? { width: '100%', height: '100%' } : windowSize}
        onResizeStop={(_e, _dir, ref, _d) => {
          if (!isMaximized) {
            setWindowSize({
              width: ref.offsetWidth,
              height: ref.offsetHeight,
            });
          }
        }}
        minWidth={MIN_WIDTH}
        minHeight={MIN_HEIGHT}
        maxWidth="100%"
        maxHeight="100%"
        enable={isMaximized ? {} : {
          top: true,
          right: true,
          bottom: true,
          left: true,
          topRight: true,
          bottomRight: true,
          bottomLeft: true,
          topLeft: true,
        }}
        handleStyles={handleStyles}
        style={{
          display: 'flex',
          flexDirection: 'column',
          borderRadius: isMaximized ? 0 : 12,
          overflow: 'hidden',
          border: '1px solid',
          borderColor: theme === 'dark' ? '#374151' : '#d1d5db',
          boxShadow: '0 25px 50px -12px rgba(0,0,0,0.25), 0 0 0 1px rgba(0,0,0,0.05)',
        }}
      >
        <motion.div
          className="flex flex-col w-full h-full"
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ type: 'spring', stiffness: 300, damping: 30 }}
        >
          {/* Top Bar */}
          <div className={`h-10 shrink-0 ${styles.bar} border-b flex items-center px-4 gap-3`}>
            {/* Traffic Lights */}
            <div className="flex gap-2">
              <div className="w-3 h-3 rounded-full bg-red-500 border border-red-600 hover:bg-red-600 cursor-pointer group relative"
                title="Close"
              >
                <span className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100">
                  <X className="w-2 h-2 text-red-900" strokeWidth={3} />
                </span>
              </div>
              <div
                className="w-3 h-3 rounded-full bg-yellow-500 border border-yellow-600 hover:bg-yellow-600 cursor-pointer group relative"
                onClick={handleMinimize}
                title="Minimize"
              >
                <span className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100">
                  <Minus className="w-2 h-2 text-yellow-900" strokeWidth={3} />
                </span>
              </div>
              <div
                className="w-3 h-3 rounded-full bg-green-500 border border-green-600 hover:bg-green-600 cursor-pointer group relative"
                onClick={handleMaximizeToggle}
                title={isMaximized ? 'Restore' : 'Maximize'}
              >
                <span className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100">
                  {isMaximized ? (
                    <Square className="w-1.5 h-1.5 text-green-900" strokeWidth={3} />
                  ) : (
                    <Maximize2 className="w-1.5 h-1.5 text-green-900" strokeWidth={3} />
                  )}
                </span>
              </div>
            </div>

            {/* Navigation Buttons */}
            <div className="hidden sm:flex gap-1">
              <button className={`w-8 h-7 rounded ${styles.navBtn} shadow-sm flex items-center justify-center`}>
                <ChevronLeft className={`w-4 h-4 ${styles.text}`} />
              </button>
              <button className={`w-8 h-7 rounded ${styles.navBtnDisabled} shadow-sm flex items-center justify-center opacity-50`}>
                <ChevronRight className={`w-4 h-4 ${styles.text}`} />
              </button>
            </div>

            {/* Address Bar */}
            <div className="flex-1 min-w-0 max-w-2xl mx-auto">
              <div className={`h-7 ${styles.addressBar} backdrop-blur rounded-md shadow-sm flex items-center px-3 gap-2`}>
                <Search className={`w-3.5 h-3.5 shrink-0 ${styles.text} opacity-60`} />
                <input
                  type="text"
                  value={url}
                  readOnly
                  className={`flex-1 min-w-0 bg-transparent text-xs ${styles.text} outline-none truncate`}
                />
                <RotateCw className={`w-3.5 h-3.5 shrink-0 ${styles.text} opacity-60 hover:opacity-100 cursor-pointer`} />
              </div>
            </div>

            {/* Right Buttons */}
            <div className="hidden md:flex gap-1">
              <button className={`w-8 h-7 rounded ${styles.navBtn} shadow-sm flex items-center justify-center`}>
                <Share2 className={`w-3.5 h-3.5 ${styles.text}`} />
              </button>
              <button className={`w-8 h-7 rounded ${styles.navBtn} shadow-sm flex items-center justify-center`}>
                <Grid3x3 className={`w-3.5 h-3.5 ${styles.text}`} />
              </button>
            </div>
          </div>

          {/* Content Area */}
          <div className={`flex-1 min-h-0 ${styles.bg} relative`}>
            {children}
          </div>
        </motion.div>
      </Resizable>
    </div>
  );
}