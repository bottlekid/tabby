import React, { useState, useRef, useCallback, forwardRef } from 'react';
import { X, Plus, ChevronRight, Pin } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useDrag, useDrop } from 'react-dnd';
import { TabFavicon } from './TabFavicon';

// ════════════════════════════════════════════════════════════════
// Types
// ════════════════════════════════════════════════════════════════

export interface Tab {
  id: string;
  title: string;
  url: string;
  favicon?: string;
  category?: string;
  groupId?: string;
  pinned?: boolean;
  snoozedAt?: number;
  lastAccessed?: number;
}

export interface TabGroup {
  id: string;
  name: string;
  color: string;
  collapsed: boolean;
}

interface TabBarProps {
  tabs: Tab[];
  groups: TabGroup[];
  activeTabId: string;
  onTabClick: (id: string) => void;
  onTabClose: (id: string) => void;
  onTabMove: (dragIndex: number, hoverIndex: number) => void;
  onNewTab: () => void;
  onToggleGroup: (groupId: string) => void;
  theme?: 'light' | 'dark' | 'glassmorphism';
}

// ════════════════════════════════════════════════════════════════
// Group Color Palette
// ════════════════════════════════════════════════════════════════

// Color mapping for groups
const groupColorMap: Record<string, { bg: string; border: string; label: string; tabBg: string; tabActive: string }> = {
  work: {
    bg: 'bg-blue-500',
    border: 'border-blue-300/40',
    label: 'text-white',
    tabBg: 'bg-blue-50',
    tabActive: 'bg-blue-100',
  },
  research: {
    bg: 'bg-purple-500',
    border: 'border-purple-300/40',
    label: 'text-white',
    tabBg: 'bg-purple-50',
    tabActive: 'bg-purple-100',
  },
  fun: {
    bg: 'bg-pink-500',
    border: 'border-pink-300/40',
    label: 'text-white',
    tabBg: 'bg-pink-50',
    tabActive: 'bg-pink-100',
  },
  shopping: {
    bg: 'bg-emerald-500',
    border: 'border-emerald-300/40',
    label: 'text-white',
    tabBg: 'bg-emerald-50',
    tabActive: 'bg-emerald-100',
  },
  social: {
    bg: 'bg-orange-500',
    border: 'border-orange-300/40',
    label: 'text-white',
    tabBg: 'bg-orange-50',
    tabActive: 'bg-orange-100',
  },
};

const defaultGroupColor = {
  bg: 'bg-gray-500',
  border: 'border-gray-300/40',
  label: 'text-white',
  tabBg: 'bg-gray-50',
  tabActive: 'bg-gray-100',
};

// ════════════════════════════════════════════════════════════════
// Sub-Components
// ════════════════════════════════════════════════════════════════

const TabItem = forwardRef<HTMLDivElement, {
  tab: Tab;
  index: number;
  isActive: boolean;
  onClick: () => void;
  onClose: () => void;
  onMove: (dragIndex: number, hoverIndex: number) => void;
  isCompact: boolean;
  groupColor?: typeof defaultGroupColor;
  theme?: 'light' | 'dark' | 'glassmorphism';
}>(function TabItem({
  tab,
  index,
  isActive,
  onClick,
  onClose,
  onMove,
  isCompact,
  groupColor,
  theme = 'light',
}, forwardedRef) {
  const [showPreview, setShowPreview] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  const [{ isDragging }, drag] = useDrag({
    type: 'TAB',
    item: { index },
    collect: (monitor) => ({
      isDragging: monitor.isDragging(),
    }),
  });

  const [, drop] = useDrop({
    accept: 'TAB',
    hover: (item: { index: number }) => {
      if (item.index !== index) {
        onMove(item.index, index);
        item.index = index;
      }
    },
  });

  drag(drop(ref));

  const bgClass = groupColor
    ? isActive
      ? groupColor.tabActive
      : `${groupColor.tabBg} hover:${groupColor.tabActive}`
    : theme === 'dark'
      ? isActive
        ? 'bg-gray-700'
        : 'bg-gray-800 hover:bg-gray-700'
      : theme === 'glassmorphism'
        ? isActive
          ? 'bg-white/70 backdrop-blur'
          : 'bg-white/30 backdrop-blur hover:bg-white/50'
        : isActive
          ? 'bg-white'
          : 'bg-gray-100 hover:bg-gray-50';

  const textClass = theme === 'dark' ? 'text-gray-200' : 'text-inherit';
  const borderClass = theme === 'dark' ? 'border-gray-600/60' : theme === 'glassmorphism' ? 'border-white/20' : 'border-gray-200/60';
  const closeHoverClass = theme === 'dark' ? 'hover:bg-white/10' : 'hover:bg-black/5';

  return (
    <>
      <div ref={(node) => {
        (ref as React.MutableRefObject<HTMLDivElement | null>).current = node;
        if (typeof forwardedRef === 'function') forwardedRef(node);
        else if (forwardedRef) (forwardedRef as React.MutableRefObject<HTMLDivElement | null>).current = node;
      }} style={{ opacity: isDragging ? 0.5 : 1 }}>
        <motion.div
          className={`group relative flex items-center gap-2 px-3 py-1.5 border-r ${borderClass} cursor-pointer transition-all ${bgClass} ${tab.pinned ? 'max-w-[60px] px-2' : isCompact ? 'max-w-[120px]' : 'max-w-[200px]'}`}
          onClick={onClick}
          onMouseEnter={() => setShowPreview(true)}
          onMouseLeave={() => setShowPreview(false)}
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.9, width: 0 }}
          whileHover={{ y: -1 }}
        >
          <TabFavicon url={tab.url} title={tab.title} />
          {!tab.pinned && <span className={`text-xs truncate flex-1 ${textClass}`}>{tab.title}</span>}
          {tab.pinned && (
            <Pin className={`w-2.5 h-2.5 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-400'} -ml-1`} style={{ transform: 'rotate(45deg)' }} />
          )}
          {!tab.pinned && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onClose();
              }}
              className={`flex-shrink-0 opacity-0 group-hover:opacity-100 ${closeHoverClass} rounded p-0.5 transition-opacity`}
            >
              <X className={`w-3 h-3 ${theme === 'dark' ? 'text-gray-300' : ''}`} />
            </button>
          )}
        </motion.div>
      </div>

      {showPreview && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className={`fixed z-[100] rounded-lg shadow-2xl p-3 border ${
            theme === 'dark'
              ? 'bg-gray-800 border-gray-600 text-gray-200'
              : theme === 'glassmorphism'
                ? 'bg-white/80 backdrop-blur-xl border-white/40'
                : 'bg-white border-gray-200'
          }`}
          style={{
            top: '50px',
            left: `${Math.min(ref.current?.getBoundingClientRect().left || 0, window.innerWidth - 300)}px`,
            width: '280px',
          }}
        >
          <div className={`w-full h-40 rounded-lg mb-2 flex items-center justify-center ${
            theme === 'dark'
              ? 'bg-gradient-to-br from-gray-700 to-gray-800'
              : 'bg-gradient-to-br from-gray-100 to-gray-200'
          }`}>
            <div className="text-6xl opacity-20">{tab.title.charAt(0)}</div>
          </div>
          <div className="font-medium text-sm truncate">{tab.title}</div>
          <div className={`text-xs truncate ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>{tab.url}</div>
        </motion.div>
      )}
    </>
  );
});
TabItem.displayName = 'TabItem';

const GroupLabel = React.forwardRef<HTMLButtonElement, {
  group: TabGroup;
  tabCount: number;
  onToggle: () => void;
}>(({
  group,
  tabCount,
  onToggle,
}, ref) => {
  const colors = groupColorMap[group.color] || defaultGroupColor;

  return (
    <motion.button
      ref={ref}
      onClick={onToggle}
      className={`flex items-center gap-1 px-2 py-1 mx-0.5 rounded-t-md ${colors.bg} cursor-pointer hover:opacity-90 transition-opacity flex-shrink-0`}
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      layout
      title={`${group.name} (${tabCount} tabs) — click to ${group.collapsed ? 'expand' : 'collapse'}`}
    >
      <motion.div
        animate={{ rotate: group.collapsed ? 0 : 90 }}
        transition={{ duration: 0.15 }}
      >
        <ChevronRight className={`w-3 h-3 ${colors.label}`} />
      </motion.div>
      <span className={`text-[11px] ${colors.label} whitespace-nowrap`}>
        {group.name}
      </span>
      {group.collapsed && (
        <span className={`text-[10px] ${colors.label} opacity-70`}>
          {tabCount}
        </span>
      )}
    </motion.button>
  );
});
GroupLabel.displayName = 'GroupLabel';

// ════════════════════════════════════════════════════════════════
// Main Component
// ════════════════════════════════════════════════════════════════

export function TabBar({
  tabs,
  groups,
  activeTabId,
  onTabClick,
  onTabClose,
  onTabMove,
  onNewTab,
  onToggleGroup,
  theme,
}: TabBarProps) {
  // Build render order: group labels + their tabs interleaved with ungrouped tabs
  const totalVisibleTabs = tabs.filter((t) => {
    if (!t.groupId) return true;
    const group = groups.find((g) => g.id === t.groupId);
    return !group?.collapsed;
  }).length;
  const isCompact = totalVisibleTabs > 8;

  // Group tabs by groupId, preserving order — pinned tabs always first
  const renderedGroupIds = new Set<string>();
  const elements: React.ReactNode[] = [];
  const pinnedElements: React.ReactNode[] = [];

  tabs.forEach((tab, index) => {
    const targetArray = tab.pinned ? pinnedElements : elements;

    if (tab.pinned) {
      // Pinned tabs render as compact favicon-only, no group association shown
      targetArray.push(
        <TabItem
          key={tab.id}
          tab={tab}
          index={index}
          isActive={tab.id === activeTabId}
          onClick={() => onTabClick(tab.id)}
          onClose={() => onTabClose(tab.id)}
          onMove={onTabMove}
          isCompact={true}
          theme={theme}
        />
      );
      return;
    }

    if (tab.groupId) {
      const group = groups.find((g) => g.id === tab.groupId);
      if (!group) {
        // Orphaned group ref — render as normal tab
        elements.push(
          <TabItem
            key={tab.id}
            tab={tab}
            index={index}
            isActive={tab.id === activeTabId}
            onClick={() => onTabClick(tab.id)}
            onClose={() => onTabClose(tab.id)}
            onMove={onTabMove}
            isCompact={isCompact}
            theme={theme}
          />
        );
        return;
      }

      // Render group label once
      if (!renderedGroupIds.has(group.id)) {
        renderedGroupIds.add(group.id);
        const groupTabs = tabs.filter((t) => t.groupId === group.id);
        elements.push(
          <GroupLabel
            key={`group-${group.id}`}
            group={group}
            tabCount={groupTabs.length}
            onToggle={() => onToggleGroup(group.id)}
          />
        );
      }

      // Only render tab if group is not collapsed
      if (!group.collapsed) {
        const colors = groupColorMap[group.color] || defaultGroupColor;
        elements.push(
          <TabItem
            key={tab.id}
            tab={tab}
            index={index}
            isActive={tab.id === activeTabId}
            onClick={() => onTabClick(tab.id)}
            onClose={() => onTabClose(tab.id)}
            onMove={onTabMove}
            isCompact={isCompact}
            groupColor={colors}
            theme={theme}
          />
        );
      }
    } else {
      elements.push(
        <TabItem
          key={tab.id}
          tab={tab}
          index={index}
          isActive={tab.id === activeTabId}
          onClick={() => onTabClick(tab.id)}
          onClose={() => onTabClose(tab.id)}
          onMove={onTabMove}
          isCompact={isCompact}
          theme={theme}
        />
      );
    }
  });

  const tabBarBg = theme === 'dark'
    ? 'bg-gray-800 border-b border-gray-600'
    : theme === 'glassmorphism'
      ? 'bg-white/20 backdrop-blur border-b border-white/20'
      : 'bg-gray-100 border-b border-gray-300';

  const newTabBtnClass = theme === 'dark'
    ? 'hover:bg-gray-700 border-l border-gray-600'
    : theme === 'glassmorphism'
      ? 'hover:bg-white/30 border-l border-white/20'
      : 'hover:bg-gray-200 border-l border-gray-300';

  const plusColor = theme === 'dark' ? 'text-gray-300' : 'text-gray-600';

  return (
    <div className={`flex items-end h-8 ${tabBarBg}`}>
      <div className="flex flex-1 items-end overflow-x-auto scrollbar-hide">
        <AnimatePresence mode="popLayout">
          {pinnedElements}
          {elements}
        </AnimatePresence>
      </div>
      <button
        onClick={onNewTab}
        className={`flex-shrink-0 w-8 h-full flex items-center justify-center transition-colors ${newTabBtnClass}`}
      >
        <Plus className={`w-4 h-4 ${plusColor}`} />
      </button>
    </div>
  );
}