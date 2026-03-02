import { motion } from 'motion/react';
import {
  Mail, Star, Archive, Trash2, MoreHorizontal, Search,
  FileText, Bold, Italic, Underline, AlignLeft, List,
  MessageSquare, Hash, ChevronDown, Send, Plus, Bell,
  Github, GitBranch, GitPullRequest, Eye, Code, Circle,
  BookOpen, Globe, ExternalLink,
  Youtube, ThumbsUp, Share2, Clock, Play,
  Tv, Info,
  Music, SkipBack, SkipForward, Pause, Shuffle, Repeat, Volume2, Heart,
  ShoppingCart, Filter, ChevronRight,
  Twitter, MessageCircle, Repeat2, BarChart3, Bookmark,
  Inbox, Users, Settings, AtSign,
  Folder, File, Home, BadgeCheck, Bot, Figma,
} from 'lucide-react';
import { ImageWithFallback } from './figma/ImageWithFallback';

// ════════════════════════════════════════════════════════════════
// Theme Helpers
// ════════════════════════════════════════════════════════════════

interface TabContentProps {
  url: string;
  title: string;
  theme?: 'light' | 'dark' | 'glassmorphism';
}

// Sites that already have dark backgrounds — no inversion needed
const DARK_NATIVE_SITES = [
  'github', 'youtube', 'netflix', 'spotify', 'twitter',
  'reddit', 'figma', 'chatgpt', 'openai',
];

function isDarkNative(url: string) {
  return DARK_NATIVE_SITES.some(s => url.includes(s));
}

// ════════════════════════════════════════════════════════════════
// Main Component — Route-based content renderer
// ════════════════════════════════════════════════════════════════

export function TabContent({ url, title, theme = 'light' }: TabContentProps) {
  const content = (() => {
    if (url.includes('mail.google')) return <GmailContent />;
    if (url.includes('docs.google')) return <GoogleDocsContent />;
    if (url.includes('slack')) return <SlackContent />;
    if (url.includes('github')) return <GitHubContent />;
    if (url.includes('wikipedia')) return <WikipediaContent />;
    if (url.includes('stackoverflow')) return <StackOverflowContent />;
    if (url.includes('developer.mozilla') || url.includes('mdn')) return <MDNContent />;
    if (url.includes('youtube')) return <YouTubeContent />;
    if (url.includes('netflix')) return <NetflixContent />;
    if (url.includes('spotify')) return <SpotifyContent />;
    if (url.includes('amazon')) return <AmazonContent />;
    if (url.includes('twitter')) return <TwitterContent />;
    if (url.includes('reddit')) return <RedditContent />;
    if (url.includes('figma')) return <FigmaContent />;
    if (url.includes('notion')) return <NotionContent />;
    if (url.includes('chatgpt') || url.includes('openai')) return <ChatGPTContent />;
    if (url.includes('linkedin')) return <LinkedInContent />;
    return <DefaultContent title={title} url={url} />;
  })();

  const darkNative = isDarkNative(url);

  // Dark mode: CSS filter inversion on light sites (how real extensions like Dark Reader work)
  const needsInvert = theme === 'dark' && !darkNative;
  // Glassmorphism: subtle frost overlay on light sites
  const needsGlass = theme === 'glassmorphism' && !darkNative;

  return (
    <div className="h-full w-full relative overflow-hidden">
      <div
        className="h-full w-full"
        style={{
          filter: needsInvert ? 'invert(0.88) hue-rotate(180deg)' : undefined,
          transition: 'filter 0.4s ease',
        }}
      >
        {/* Cancel out inversion on images so they look normal */}
        {needsInvert && (
          <style>{`
            [data-tab-content] img,
            [data-tab-content] video {
              filter: invert(1) hue-rotate(180deg);
            }
          `}</style>
        )}
        <div data-tab-content className="h-full w-full">
          {content}
        </div>
      </div>
      {/* Glass frost overlay for glassmorphism theme */}
      {needsGlass && (
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background: 'linear-gradient(135deg, rgba(139,92,246,0.06) 0%, rgba(236,72,153,0.04) 50%, rgba(59,130,246,0.06) 100%)',
            backdropFilter: 'saturate(1.1)',
            transition: 'opacity 0.4s ease',
          }}
        />
      )}
    </div>
  );
}

// ════════════════════════════════════════════════════════════════
// Simulated Site Content Components
// ════════════════════════════════════════════════════════════════

/* ─── Gmail ─── */
function GmailContent() {
  const emails = [
    { from: 'Sarah Chen', subject: 'Re: Q4 Design Review - Updated Mockups', snippet: 'Hey! I just pushed the latest iterations to Figma. Let me know what you think about the...', time: '10:42 AM', unread: true, starred: true },
    { from: 'GitHub', subject: '[figma/tabstack] PR #247: Implement tab grouping', snippet: 'mergify[bot] commented on this pull request. Looks good, auto-merging once CI passes...', time: '9:15 AM', unread: true, starred: false },
    { from: 'Notion', subject: 'Weekly digest: 12 pages updated', snippet: 'Here is your weekly summary of activity in your Notion workspace. Sprint Planning...', time: '8:00 AM', unread: false, starred: false },
    { from: 'Alex Rivera', subject: 'Lunch tomorrow?', snippet: 'Want to check out that new ramen place on 5th? I heard their tonkotsu is amazing...', time: 'Yesterday', unread: false, starred: false },
    { from: 'Stripe', subject: 'Your invoice for February 2026', snippet: 'Your monthly invoice is ready. Total charges: $49.00. View your invoice details...', time: 'Yesterday', unread: false, starred: false },
    { from: 'Linear', subject: 'TAB-142 moved to In Review', snippet: 'The issue "Implement drag-to-reorder tabs" has been moved to In Review by you.', time: 'Feb 23', unread: false, starred: true },
    { from: 'Vercel', subject: 'Deployment successful - tabstack-app', snippet: 'Your project tabstack-app was successfully deployed to production. Preview: https://...', time: 'Feb 23', unread: false, starred: false },
  ];

  return (
    <div className="flex h-full bg-white">
      {/* Sidebar */}
      <div className="w-52 border-r border-gray-200 p-3 flex-shrink-0">
        <button className="w-full flex items-center gap-3 px-4 py-2.5 bg-blue-100 text-blue-700 rounded-2xl mb-4 hover:shadow-md transition-shadow">
          <Plus className="w-4 h-4" />
          <span className="text-sm">Compose</span>
        </button>
        <nav className="space-y-0.5">
          {[
            { icon: Inbox, label: 'Inbox', count: 2, active: true },
            { icon: Star, label: 'Starred', count: 3, active: false },
            { icon: Clock, label: 'Snoozed', count: 0, active: false },
            { icon: Send, label: 'Sent', count: 0, active: false },
            { icon: Archive, label: 'Archive', count: 0, active: false },
            { icon: Trash2, label: 'Trash', count: 0, active: false },
          ].map((item) => (
            <div
              key={item.label}
              className={`flex items-center gap-3 px-3 py-1.5 rounded-lg cursor-pointer text-sm ${
                item.active ? 'bg-blue-50 text-blue-700' : 'text-gray-700 hover:bg-gray-100'
              }`}
            >
              <item.icon className="w-4 h-4" />
              <span className="flex-1">{item.label}</span>
              {item.count > 0 && <span className="text-xs">{item.count}</span>}
            </div>
          ))}
        </nav>
      </div>

      {/* Email List */}
      <div className="flex-1 overflow-auto">
        <div className="flex items-center gap-2 px-4 py-2 border-b border-gray-200">
          <input type="checkbox" className="rounded" />
          <Archive className="w-4 h-4 text-gray-500 cursor-pointer hover:text-gray-700" />
          <Trash2 className="w-4 h-4 text-gray-500 cursor-pointer hover:text-gray-700" />
          <MoreHorizontal className="w-4 h-4 text-gray-500 cursor-pointer hover:text-gray-700" />
        </div>
        {emails.map((email, i) => (
          <div
            key={i}
            className={`flex items-center gap-3 px-4 py-2.5 border-b border-gray-100 cursor-pointer hover:shadow-sm transition-shadow ${
              email.unread ? 'bg-white' : 'bg-gray-50/50'
            }`}
          >
            <input type="checkbox" className="rounded flex-shrink-0" />
            <Star className={`w-4 h-4 flex-shrink-0 cursor-pointer ${email.starred ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'}`} />
            <div className={`w-24 truncate text-sm flex-shrink-0 ${email.unread ? 'font-semibold text-gray-900' : 'text-gray-600'}`}>{email.from}</div>
            <div className="flex-1 min-w-0 flex items-baseline gap-1">
              <span className={`text-sm truncate ${email.unread ? 'font-semibold text-gray-900' : 'text-gray-700'}`}>{email.subject}</span>
              <span className="text-sm text-gray-400 truncate"> - {email.snippet}</span>
            </div>
            <span className="text-xs text-gray-500 flex-shrink-0">{email.time}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ─── Google Docs ─── */
function GoogleDocsContent() {
  return (
    <div className="flex flex-col h-full bg-[#f9fbfd]">
      {/* Toolbar */}
      <div className="flex items-center gap-1 px-3 py-1.5 border-b border-gray-200 bg-white">
        {[Bold, Italic, Underline].map((Icon, i) => (
          <button key={i} className="p-1.5 hover:bg-gray-100 rounded"><Icon className="w-4 h-4 text-gray-600" /></button>
        ))}
        <div className="w-px h-5 bg-gray-300 mx-1" />
        <button className="p-1.5 hover:bg-gray-100 rounded"><AlignLeft className="w-4 h-4 text-gray-600" /></button>
        <button className="p-1.5 hover:bg-gray-100 rounded"><List className="w-4 h-4 text-gray-600" /></button>
        <div className="w-px h-5 bg-gray-300 mx-1" />
        <select className="text-xs border border-gray-300 rounded px-2 py-1 bg-white">
          <option>Normal text</option>
          <option>Heading 1</option>
          <option>Heading 2</option>
        </select>
        <select className="text-xs border border-gray-300 rounded px-2 py-1 bg-white ml-1">
          <option>Inter</option>
          <option>Roboto</option>
        </select>
      </div>
      {/* Document */}
      <div className="flex-1 overflow-auto flex justify-center py-6">
        <div className="w-[650px] bg-white shadow-sm border border-gray-200 rounded-sm p-16 min-h-[800px]">
          <h1 className="text-3xl mb-4 text-gray-900">Tabstack - Product Requirements</h1>
          <p className="text-gray-400 text-xs mb-6">Last edited 2 hours ago by Sarah Chen</p>
          <h2 className="text-xl text-gray-800 mb-3">Overview</h2>
          <p className="text-gray-700 text-sm mb-4 leading-relaxed">
            Tabstack is a smart browser tab manager designed to help users organize, group, and manage their browsing sessions efficiently. The core experience revolves around an intelligent companion ("Tabby") that proactively suggests tab organization.
          </p>
          <h2 className="text-xl text-gray-800 mb-3">Key Features</h2>
          <ul className="list-disc pl-6 space-y-2 text-sm text-gray-700">
            <li>Auto-grouping tabs by topic (Work, Research, Fun, Shopping, Social)</li>
            <li>Drag-to-reorder with smooth animations</li>
            <li>Customizable floating companion buddy</li>
            <li>Theme switching (Light, Dark, Glassmorphism)</li>
            <li>Tab hover previews with rich content</li>
          </ul>
          <h2 className="text-xl text-gray-800 mt-6 mb-3">Timeline</h2>
          <table className="w-full text-sm border-collapse">
            <thead><tr className="border-b border-gray-200">
              <th className="text-left py-2 text-gray-600">Phase</th><th className="text-left py-2 text-gray-600">Date</th><th className="text-left py-2 text-gray-600">Status</th>
            </tr></thead>
            <tbody>
              <tr className="border-b border-gray-100"><td className="py-2">Design</td><td className="py-2">Feb 10</td><td className="py-2"><span className="px-2 py-0.5 bg-green-100 text-green-700 rounded-full text-xs">Done</span></td></tr>
              <tr className="border-b border-gray-100"><td className="py-2">Prototype</td><td className="py-2">Feb 20</td><td className="py-2"><span className="px-2 py-0.5 bg-blue-100 text-blue-700 rounded-full text-xs">In Progress</span></td></tr>
              <tr><td className="py-2">Launch</td><td className="py-2">Mar 1</td><td className="py-2"><span className="px-2 py-0.5 bg-gray-100 text-gray-600 rounded-full text-xs">Planned</span></td></tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

/* ─── Slack ─── */
function SlackContent() {
  const channels = [
    { name: 'general', unread: false },
    { name: 'design-system', unread: true },
    { name: 'engineering', unread: true },
    { name: 'random', unread: false },
    { name: 'figma-makeathon', unread: true },
    { name: 'ship-it', unread: false },
  ];
  const messages = [
    { user: 'Maya Patel', avatar: 'MP', color: 'bg-purple-500', time: '10:32 AM', text: "Just pushed the new tab grouping feature! Check it out on staging" },
    { user: 'Jordan Kim', avatar: 'JK', color: 'bg-blue-500', time: '10:34 AM', text: "Nice! The animation is super smooth. One thing - can we make the buddy a bit more responsive to the grouping action?" },
    { user: 'Maya Patel', avatar: 'MP', color: 'bg-purple-500', time: '10:35 AM', text: "Good call. I'll add a confetti burst when tabs get organized" },
    { user: 'Alex Chen', avatar: 'AC', color: 'bg-green-500', time: '10:40 AM', text: "Love the glassmorphism theme btw. The backdrop blur looks gorgeous on the sidebar" },
    { user: 'Bot', avatar: '🤖', color: 'bg-gray-400', time: '10:41 AM', text: "Deploy #482 to production succeeded. tabstack.app is live!" },
  ];

  return (
    <div className="flex h-full">
      {/* Channel List */}
      <div className="w-56 bg-[#3F0E40] text-white flex-shrink-0 flex flex-col">
        <div className="px-4 py-3 border-b border-white/10 flex items-center justify-between">
          <span className="text-sm font-semibold">Tabstack HQ</span>
          <ChevronDown className="w-4 h-4 opacity-60" />
        </div>
        <div className="px-3 py-2">
          <div className="text-xs text-white/50 uppercase tracking-wider mb-2 px-2">Channels</div>
          {channels.map((ch) => (
            <div key={ch.name} className={`flex items-center gap-2 px-2 py-1 rounded cursor-pointer text-sm ${ch.name === 'figma-makeathon' ? 'bg-[#1264A3] text-white' : 'text-white/70 hover:bg-white/10'}`}>
              <Hash className="w-3.5 h-3.5" />
              <span className={ch.unread ? 'text-white font-medium' : ''}>{ch.name}</span>
              {ch.unread && <div className="w-2 h-2 rounded-full bg-white ml-auto" />}
            </div>
          ))}
          <div className="text-xs text-white/50 uppercase tracking-wider mt-4 mb-2 px-2">Direct Messages</div>
          {['Maya Patel', 'Jordan Kim'].map((name) => (
            <div key={name} className="flex items-center gap-2 px-2 py-1 rounded cursor-pointer text-sm text-white/70 hover:bg-white/10">
              <Circle className="w-2.5 h-2.5 fill-green-400 text-green-400" />
              <span>{name}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Chat Area */}
      <div className="flex-1 flex flex-col bg-white">
        <div className="px-4 py-2.5 border-b border-gray-200 flex items-center gap-2">
          <Hash className="w-4 h-4 text-gray-500" />
          <span className="font-semibold text-sm">figma-makeathon</span>
          <span className="text-xs text-gray-400 ml-2">Building the future of tab management</span>
          <div className="ml-auto flex items-center gap-2">
            <Users className="w-4 h-4 text-gray-400" />
            <span className="text-xs text-gray-400">5</span>
          </div>
        </div>
        <div className="flex-1 overflow-auto px-4 py-3 space-y-4">
          {messages.map((msg, i) => (
            <div key={i} className="flex gap-3 group hover:bg-gray-50 -mx-2 px-2 py-1 rounded">
              <div className={`w-8 h-8 ${msg.color} rounded-lg flex items-center justify-center text-white text-xs font-semibold flex-shrink-0`}>
                {msg.avatar}
              </div>
              <div>
                <div className="flex items-baseline gap-2">
                  <span className="text-sm font-semibold">{msg.user}</span>
                  <span className="text-xs text-gray-400">{msg.time}</span>
                </div>
                <p className="text-sm text-gray-700">{msg.text}</p>
              </div>
            </div>
          ))}
        </div>
        <div className="px-4 py-3 border-t border-gray-200">
          <div className="border border-gray-300 rounded-lg px-3 py-2 flex items-center gap-2">
            <Plus className="w-4 h-4 text-gray-400" />
            <input placeholder="Message #figma-makeathon" className="flex-1 text-sm outline-none bg-transparent" />
            <AtSign className="w-4 h-4 text-gray-400" />
            <Send className="w-4 h-4 text-gray-400" />
          </div>
        </div>
      </div>
    </div>
  );
}

/* ─── GitHub ─── */
function GitHubContent() {
  const files = [
    { name: 'src', type: 'dir', updated: '2 hours ago' },
    { name: 'public', type: 'dir', updated: '3 days ago' },
    { name: '.gitignore', type: 'file', updated: '2 weeks ago' },
    { name: 'package.json', type: 'file', updated: '2 hours ago' },
    { name: 'README.md', type: 'file', updated: '5 days ago' },
    { name: 'tsconfig.json', type: 'file', updated: '2 weeks ago' },
    { name: 'vite.config.ts', type: 'file', updated: '1 week ago' },
  ];

  return (
    <div className="h-full bg-[#0d1117] text-gray-200 overflow-auto">
      <div className="max-w-4xl mx-auto px-6 py-4">
        {/* Repo Header */}
        <div className="flex items-center gap-2 mb-4">
          <Github className="w-5 h-5" />
          <span className="text-blue-400 text-sm hover:underline cursor-pointer">tabstack</span>
          <span className="text-gray-500">/</span>
          <span className="text-blue-400 text-sm font-semibold hover:underline cursor-pointer">tabstack-app</span>
          <span className="px-2 py-0.5 border border-gray-600 rounded-full text-xs text-gray-400 ml-2">Public</span>
        </div>

        {/* Stats */}
        <div className="flex items-center gap-4 mb-4 text-sm">
          <div className="flex items-center gap-1 cursor-pointer hover:text-blue-400"><Star className="w-4 h-4" /> <span>847</span></div>
          <div className="flex items-center gap-1 cursor-pointer hover:text-blue-400"><GitBranch className="w-4 h-4" /> <span>23</span></div>
          <div className="flex items-center gap-1 cursor-pointer hover:text-blue-400"><Eye className="w-4 h-4" /> <span>42</span></div>
          <div className="flex items-center gap-1 cursor-pointer hover:text-blue-400"><GitPullRequest className="w-4 h-4" /> <span>5 PRs</span></div>
        </div>

        {/* File Tree */}
        <div className="border border-gray-700 rounded-lg overflow-hidden">
          <div className="bg-[#161b22] px-4 py-2.5 border-b border-gray-700 flex items-center gap-2 text-sm">
            <div className="w-6 h-6 rounded-full bg-purple-500 flex items-center justify-center text-xs text-white">M</div>
            <span className="font-medium">maya-patel</span>
            <span className="text-gray-400 flex-1 truncate">feat: implement smart tab grouping with auto-categorization</span>
            <span className="text-gray-500 text-xs">2 hours ago</span>
          </div>
          {files.map((file, i) => (
            <div key={i} className="flex items-center gap-3 px-4 py-2 border-b border-gray-800 hover:bg-[#161b22] cursor-pointer text-sm">
              {file.type === 'dir' ? (
                <Folder className="w-4 h-4 text-blue-400 fill-blue-400" />
              ) : (
                <File className="w-4 h-4 text-gray-500" />
              )}
              <span className={file.type === 'dir' ? 'text-blue-400' : 'text-gray-300'}>{file.name}</span>
              <span className="ml-auto text-xs text-gray-500">{file.updated}</span>
            </div>
          ))}
        </div>

        {/* README */}
        <div className="border border-gray-700 rounded-lg mt-4 overflow-hidden">
          <div className="bg-[#161b22] px-4 py-2 border-b border-gray-700 flex items-center gap-2 text-sm">
            <BookOpen className="w-4 h-4" />
            <span>README.md</span>
          </div>
          <div className="p-6 text-sm">
            <h1 className="text-2xl mb-2">Tabstack</h1>
            <p className="text-gray-400 mb-4">A smart browser tab manager with an AI-powered companion buddy. Built for the Contra Figma Makeathon 2026.</p>
            <div className="flex gap-2 mb-4">
              <span className="px-2 py-0.5 bg-blue-900/50 text-blue-300 rounded-full text-xs">React</span>
              <span className="px-2 py-0.5 bg-blue-900/50 text-blue-300 rounded-full text-xs">TypeScript</span>
              <span className="px-2 py-0.5 bg-blue-900/50 text-blue-300 rounded-full text-xs">Tailwind</span>
              <span className="px-2 py-0.5 bg-blue-900/50 text-blue-300 rounded-full text-xs">Motion</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ─── Wikipedia ─── */
function WikipediaContent() {
  return (
    <div className="h-full bg-white overflow-auto">
      <div className="max-w-3xl mx-auto px-6 py-4">
        <div className="flex items-center gap-4 mb-4 border-b border-gray-300 pb-2">
          <BookOpen className="w-6 h-6 text-gray-700" />
          <span className="text-2xl text-gray-800">Wikipedia</span>
          <div className="ml-auto flex items-center gap-2 border border-gray-300 rounded px-3 py-1">
            <Search className="w-4 h-4 text-gray-400" />
            <input placeholder="Search Wikipedia" className="text-sm outline-none bg-transparent w-40" />
          </div>
        </div>
        <div className="flex gap-1 text-sm border-b border-gray-200 mb-4">
          {['Article', 'Talk', 'Read', 'Edit', 'History'].map((tab) => (
            <button key={tab} className={`px-3 py-1.5 border-b-2 ${tab === 'Article' ? 'border-blue-500 text-blue-700' : 'border-transparent text-gray-500 hover:text-gray-700'}`}>{tab}</button>
          ))}
        </div>
        <h1 className="text-3xl text-gray-900 border-b border-gray-200 pb-2 mb-3">Tab (interface element)</h1>
        <p className="text-sm text-gray-600 italic mb-4">From Wikipedia, the free encyclopedia</p>
        <p className="text-sm text-gray-800 leading-relaxed mb-3">
          In interface design, a <strong>tab</strong> is a graphical user interface element that allows multiple documents or panels to be contained within a single window, using tabs as a navigational widget for switching between sets of documents. It is an interface metaphor based on traditional card tabs inserted in paper files or card indexes.
        </p>
        <div className="float-right ml-4 mb-4 w-56 border border-gray-300 rounded overflow-hidden bg-gray-50 p-3 text-xs">
          <div className="font-semibold text-center border-b border-gray-200 pb-2 mb-2">Tab (computing)</div>
          <div className="flex justify-between py-1"><span className="text-gray-500">Type</span><span>GUI widget</span></div>
          <div className="flex justify-between py-1"><span className="text-gray-500">First used</span><span>1988</span></div>
          <div className="flex justify-between py-1"><span className="text-gray-500">Related</span><span>MDI, Ribbon</span></div>
        </div>
        <h2 className="text-xl text-gray-900 border-b border-gray-200 pb-1 mb-3 mt-6">History</h2>
        <p className="text-sm text-gray-800 leading-relaxed mb-3">
          Tabbed interfaces first appeared in the late 1980s. The metaphor draws from divider tabs used in filing cabinets and three-ring binders, providing a familiar physical analogy for organizing digital content.
        </p>
        <h2 className="text-xl text-gray-900 border-b border-gray-200 pb-1 mb-3">Web browsers</h2>
        <p className="text-sm text-gray-800 leading-relaxed">
          Modern web browsers extensively use tabbed interfaces, allowing users to have multiple web pages open simultaneously. Features like tab grouping, tab search, and vertical tabs have been introduced by various browsers to improve tab management at scale.
        </p>
      </div>
    </div>
  );
}

/* ─── Stack Overflow ─── */
function StackOverflowContent() {
  return (
    <div className="h-full bg-white overflow-auto">
      <div className="bg-[#F48024]/10 border-b border-[#F48024]/20 px-6 py-2 flex items-center gap-3">
        <div className="flex items-center gap-2">
          <Code className="w-5 h-5 text-[#F48024]" />
          <span className="font-semibold text-gray-800 text-sm">Stack Overflow</span>
        </div>
        <div className="ml-auto flex items-center gap-2 bg-white border border-gray-300 rounded px-3 py-1">
          <Search className="w-3.5 h-3.5 text-gray-400" />
          <input placeholder="Search..." className="text-sm outline-none bg-transparent w-40" />
        </div>
      </div>
      <div className="max-w-3xl mx-auto px-6 py-4">
        <h1 className="text-xl text-[#0077CC] mb-1 cursor-pointer hover:text-[#0055AA]">How to implement drag-and-drop tab reordering in React?</h1>
        <div className="flex items-center gap-4 text-xs text-gray-500 mb-4">
          <span>Asked today</span>
          <span>Modified 2 hours ago</span>
          <span>Viewed 1,247 times</span>
        </div>
        <div className="flex gap-4">
          {/* Votes */}
          <div className="flex flex-col items-center gap-1 text-gray-400">
            <button className="hover:text-[#F48024]">▲</button>
            <span className="text-xl text-gray-800">24</span>
            <button className="hover:text-[#F48024]">▼</button>
            <Bookmark className="w-4 h-4 mt-2 cursor-pointer hover:text-[#F48024]" />
          </div>
          {/* Question */}
          <div className="flex-1 text-sm text-gray-800 leading-relaxed">
            <p className="mb-3">I'm building a browser tab manager and need to implement drag-and-drop reordering for tabs. I'm using React and want smooth animations during the drag operation.</p>
            <div className="bg-gray-100 rounded-lg p-4 text-xs font-mono mb-3 overflow-x-auto">
              <code className="text-gray-800">
                {`import { useDrag, useDrop } from 'react-dnd';\n\nfunction DraggableTab({ tab, index, onMove }) {\n  const [{ isDragging }, drag] = useDrag({\n    type: 'TAB',\n    item: { index },\n  });\n  // ...\n}`}
              </code>
            </div>
            <div className="flex gap-2 mb-4">
              <span className="px-2 py-0.5 bg-blue-100 text-blue-700 rounded text-xs">reactjs</span>
              <span className="px-2 py-0.5 bg-blue-100 text-blue-700 rounded text-xs">react-dnd</span>
              <span className="px-2 py-0.5 bg-blue-100 text-blue-700 rounded text-xs">drag-and-drop</span>
            </div>
            {/* Answer */}
            <div className="border-t border-gray-200 pt-4 mt-4">
              <div className="flex items-center gap-2 text-xs text-gray-500 mb-2">
                <span className="px-1.5 py-0.5 bg-green-100 text-green-700 rounded">Accepted Answer</span>
                <span>answered 1 hour ago</span>
              </div>
              <p>Use <code className="bg-gray-100 px-1 rounded">react-dnd</code> with the HTML5 backend. The key is to update the item index during hover for smooth reordering...</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ─── MDN ─── */
function MDNContent() {
  return (
    <div className="h-full bg-white overflow-auto">
      <div className="bg-[#1B1B1B] text-white px-6 py-3 flex items-center gap-4">
        <span className="text-lg font-bold">mdn<span className="text-blue-400">_</span></span>
        <nav className="flex gap-4 text-sm text-gray-300">
          {['References', 'Guides', 'Plus', 'Blog'].map((item) => (
            <span key={item} className="hover:text-white cursor-pointer">{item}</span>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-2 bg-white/10 rounded-md px-3 py-1">
          <Search className="w-3.5 h-3.5" />
          <input placeholder="Search MDN" className="text-sm outline-none bg-transparent w-32 text-white placeholder-gray-400" />
        </div>
      </div>
      <div className="max-w-3xl mx-auto px-6 py-6">
        <div className="text-xs text-gray-400 mb-2 flex items-center gap-1">
          <span>References</span><ChevronRight className="w-3 h-3" /><span>JavaScript</span><ChevronRight className="w-3 h-3" /><span>Array</span>
        </div>
        <h1 className="text-3xl text-gray-900 mb-2">Array.prototype.map()</h1>
        <p className="text-sm text-gray-600 leading-relaxed mb-4">
          The <code className="bg-gray-100 px-1 rounded text-sm">map()</code> method of Array instances creates a new array populated with the results of calling a provided function on every element in the calling array.
        </p>
        <div className="bg-[#1B1B1B] rounded-lg p-4 mb-4 text-sm font-mono">
          <div className="text-green-400">// Syntax</div>
          <div className="text-blue-300">map<span className="text-white">(</span><span className="text-orange-300">callbackFn</span><span className="text-white">)</span></div>
          <div className="text-blue-300">map<span className="text-white">(</span><span className="text-orange-300">callbackFn</span><span className="text-white">,</span> <span className="text-orange-300">thisArg</span><span className="text-white">)</span></div>
        </div>
        <h2 className="text-xl text-gray-900 mb-2">Parameters</h2>
        <div className="text-sm mb-4">
          <p><code className="bg-gray-100 px-1 rounded">callbackFn</code> - A function to execute for each element in the array.</p>
        </div>
        <h2 className="text-xl text-gray-900 mb-2">Examples</h2>
        <div className="bg-[#1B1B1B] rounded-lg p-4 text-sm font-mono">
          <div className="text-blue-300">const</div>
          <div><span className="text-purple-300">numbers</span> <span className="text-white">= [</span><span className="text-orange-300">1, 4, 9, 16</span><span className="text-white">];</span></div>
          <div><span className="text-blue-300">const</span> <span className="text-purple-300">doubled</span> <span className="text-white">= numbers.</span><span className="text-yellow-300">map</span><span className="text-white">(</span><span className="text-orange-300">x</span> <span className="text-blue-300">=&gt;</span> <span className="text-orange-300">x</span> <span className="text-white">*</span> <span className="text-orange-300">2</span><span className="text-white">);</span></div>
          <div className="text-green-400 mt-1">// doubled = [2, 8, 18, 32]</div>
        </div>
      </div>
    </div>
  );
}

/* ─── YouTube ─── */
function YouTubeContent() {
  const videos = [
    { title: 'Building a Smart Tab Manager in React', channel: 'Tabstack Dev', views: '12K views', time: '2 days ago', duration: '24:15' },
    { title: 'Figma Makeathon 2026 - Top 10 Projects', channel: 'Design Weekly', views: '45K views', time: '1 day ago', duration: '18:32' },
    { title: 'Advanced React DnD Tutorial', channel: 'Code With Maya', views: '89K views', time: '3 weeks ago', duration: '42:10' },
    { title: 'Glassmorphism UI Design Tutorial', channel: 'UI Academy', views: '234K views', time: '1 month ago', duration: '15:45' },
    { title: 'Motion (Framer Motion) - Complete Guide', channel: 'React Masters', views: '67K views', time: '2 weeks ago', duration: '1:02:33' },
    { title: 'Building Micro-Interactions That Delight', channel: 'UX Collective', views: '156K views', time: '5 days ago', duration: '28:17' },
  ];

  return (
    <div className="h-full bg-[#0f0f0f] text-white overflow-auto">
      <div className="px-6 py-4">
        <div className="flex items-center gap-4 mb-6">
          <Youtube className="w-8 h-8 text-red-600" />
          <div className="flex-1 flex items-center gap-2 bg-[#222] border border-[#333] rounded-full px-4 py-2">
            <input placeholder="Search" className="flex-1 text-sm outline-none bg-transparent text-white" />
            <Search className="w-4 h-4 text-gray-400" />
          </div>
        </div>
        <div className="flex gap-2 mb-6 overflow-x-auto pb-1">
          {['All', 'React', 'UI Design', 'JavaScript', 'Live', 'Figma', 'CSS'].map((tag) => (
            <span key={tag} className={`px-3 py-1 rounded-lg text-sm whitespace-nowrap cursor-pointer ${tag === 'All' ? 'bg-white text-black' : 'bg-[#222] text-white hover:bg-[#333]'}`}>{tag}</span>
          ))}
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {videos.map((video, i) => (
            <div key={i} className="cursor-pointer group">
              <div className="aspect-video bg-gradient-to-br from-gray-800 to-gray-900 rounded-xl mb-2 relative overflow-hidden">
                <ImageWithFallback
                  src={`https://images.unsplash.com/photo-1642726197634-2a21f764220a?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=400&h=225&q=60&sig=${i}`}
                  alt={video.title}
                  className="w-full h-full object-cover opacity-60 group-hover:opacity-80 transition-opacity"
                />
                <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                  <div className="w-12 h-12 bg-black/70 rounded-full flex items-center justify-center">
                    <Play className="w-5 h-5 text-white fill-white ml-0.5" />
                  </div>
                </div>
                <span className="absolute bottom-2 right-2 bg-black/80 text-white text-xs px-1.5 py-0.5 rounded">{video.duration}</span>
              </div>
              <h3 className="text-sm font-medium line-clamp-2 mb-1">{video.title}</h3>
              <p className="text-xs text-gray-400">{video.channel}</p>
              <p className="text-xs text-gray-400">{video.views} - {video.time}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ─── Netflix ─── */
function NetflixContent() {
  const rows = [
    { title: 'Continue Watching', items: ['The Algorithm', 'Code Breaker', 'UI Wars', 'Debug Mode', 'Stack Trace'] },
    { title: 'Trending Now', items: ['Pixel Perfect', 'The Deploy', 'Merge Conflict', 'Clean Code', 'Sprint Zero'] },
    { title: 'New Releases', items: ['Runtime Error', 'The Refactor', 'Dark Mode', 'Hot Reload', 'Cache Miss'] },
  ];

  return (
    <div className="h-full bg-[#141414] text-white overflow-auto">
      <div className="px-6 py-3 flex items-center gap-6">
        <span className="text-2xl font-bold text-[#E50914]">N</span>
        <nav className="flex gap-4 text-sm text-gray-300">
          {['Home', 'TV Shows', 'Movies', 'New & Popular', 'My List'].map((item) => (
            <span key={item} className="hover:text-white cursor-pointer">{item}</span>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-3">
          <Search className="w-4 h-4 text-gray-300" />
          <Bell className="w-4 h-4 text-gray-300" />
        </div>
      </div>
      {/* Hero */}
      <div className="relative h-52 bg-gradient-to-r from-[#831010] to-[#141414] px-6 flex items-center">
        <div>
          <h1 className="text-3xl font-bold mb-2">The Algorithm</h1>
          <p className="text-sm text-gray-300 max-w-md mb-3">A brilliant engineer discovers that AI-powered tab management could change the world -- but at what cost?</p>
          <div className="flex gap-2">
            <button className="px-4 py-1.5 bg-white text-black rounded text-sm font-medium flex items-center gap-2"><Play className="w-4 h-4 fill-black" /> Play</button>
            <button className="px-4 py-1.5 bg-gray-600/60 text-white rounded text-sm flex items-center gap-2"><Info className="w-4 h-4" /> More Info</button>
          </div>
        </div>
      </div>
      {/* Rows */}
      {rows.map((row) => (
        <div key={row.title} className="px-6 mt-6">
          <h2 className="text-lg mb-3">{row.title}</h2>
          <div className="flex gap-2 overflow-x-auto pb-2">
            {row.items.map((item) => (
              <div key={item} className="flex-shrink-0 w-40 h-24 bg-gradient-to-br from-gray-700 to-gray-800 rounded cursor-pointer hover:scale-105 transition-transform flex items-end p-2">
                <span className="text-xs font-medium">{item}</span>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

/* ─── Spotify ─── */
function SpotifyContent() {
  const tracks = [
    { title: 'Midnight City', artist: 'M83', album: 'Hurry Up, We\'re Dreaming', duration: '4:03' },
    { title: 'Intro', artist: 'The xx', album: 'xx', duration: '2:07' },
    { title: 'Electric Feel', artist: 'MGMT', album: 'Oracular Spectacular', duration: '3:49' },
    { title: 'Sunset Lover', artist: 'Petit Biscuit', album: 'Petit Biscuit', duration: '3:30' },
    { title: 'Breathe', artist: 'Telepopmusik', album: 'Genetic World', duration: '4:33' },
    { title: 'Flume', artist: 'Bon Iver', album: 'For Emma', duration: '3:39' },
  ];

  return (
    <div className="h-full bg-gradient-to-b from-[#1a0a2e] to-[#121212] text-white flex flex-col">
      <div className="flex flex-1 min-h-0">
      {/* Sidebar */}
      <div className="w-52 bg-black/40 p-4 flex-shrink-0">
        <div className="flex items-center gap-2 mb-6">
          <Music className="w-6 h-6 text-green-500" />
          <span className="font-bold">Spotify</span>
        </div>
        <nav className="space-y-3 text-sm text-gray-400">
          <div className="flex items-center gap-3 text-white cursor-pointer"><Home className="w-5 h-5" /> Home</div>
          <div className="flex items-center gap-3 cursor-pointer hover:text-white"><Search className="w-5 h-5" /> Search</div>
          <div className="flex items-center gap-3 cursor-pointer hover:text-white"><BookOpen className="w-5 h-5" /> Library</div>
        </nav>
        <div className="mt-6 space-y-2">
          <div className="text-xs text-gray-500 uppercase tracking-wider">Playlists</div>
          {['Coding Flow', 'Late Night Vibes', 'Focus Mode', 'Chill Beats'].map((pl) => (
            <div key={pl} className="text-sm text-gray-400 hover:text-white cursor-pointer truncate">{pl}</div>
          ))}
        </div>
      </div>
      {/* Main */}
      <div className="flex-1 overflow-auto">
        <div className="p-6">
          <div className="flex items-end gap-5 mb-6">
            <div className="w-40 h-40 rounded-lg bg-gradient-to-br from-purple-600 via-pink-500 to-orange-500 flex items-center justify-center shadow-2xl">
              <Music className="w-16 h-16 text-white/60" />
            </div>
            <div>
              <div className="text-xs uppercase tracking-wider text-gray-400 mb-1">Playlist</div>
              <h1 className="text-4xl font-bold mb-2">Coding Flow</h1>
              <p className="text-sm text-gray-400">The perfect soundtrack for building things. 24 songs, 1hr 42min</p>
            </div>
          </div>
          <div className="flex items-center gap-4 mb-6">
            <button className="w-12 h-12 rounded-full bg-green-500 flex items-center justify-center hover:scale-105 transition-transform shadow-lg shadow-green-500/20">
              <Play className="w-5 h-5 text-black fill-black ml-0.5" />
            </button>
            <Shuffle className="w-5 h-5 text-gray-400 hover:text-white cursor-pointer" />
          </div>
          {/* Track list */}
          <div>
            <div className="grid grid-cols-[auto_1fr_1fr_auto] gap-4 px-4 py-2 text-xs text-gray-400 border-b border-white/10">
              <span>#</span><span>Title</span><span>Album</span><span><Clock className="w-3.5 h-3.5" /></span>
            </div>
            {tracks.map((track, i) => (
              <div key={i} className="grid grid-cols-[auto_1fr_1fr_auto] gap-4 items-center px-4 py-2.5 hover:bg-white/5 rounded group text-sm cursor-pointer">
                <span className="text-gray-400 w-4 text-center group-hover:hidden">{i + 1}</span>
                <Play className="w-4 h-4 text-white hidden group-hover:block fill-white" />
                <div>
                  <div className="text-white">{track.title}</div>
                  <div className="text-xs text-gray-400">{track.artist}</div>
                </div>
                <span className="text-gray-400 text-xs">{track.album}</span>
                <div className="flex items-center gap-2 text-gray-400 text-xs">
                  <Heart className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 cursor-pointer" />
                  <span>{track.duration}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
      </div>
      {/* Now Playing Bar */}
      <div className="h-16 bg-[#181818] border-t border-white/5 flex items-center px-4 gap-4 flex-shrink-0">
        <div className="flex items-center gap-3 w-52">
          <div className="w-10 h-10 rounded bg-gradient-to-br from-purple-500 to-pink-500" />
          <div>
            <div className="text-xs text-white">Midnight City</div>
            <div className="text-[10px] text-gray-400">M83</div>
          </div>
          <Heart className="w-3.5 h-3.5 text-green-500" />
        </div>
        <div className="flex-1 flex flex-col items-center">
          <div className="flex items-center gap-4">
            <Shuffle className="w-3.5 h-3.5 text-gray-400" />
            <SkipBack className="w-4 h-4 text-gray-300" />
            <button className="w-8 h-8 rounded-full bg-white flex items-center justify-center"><Pause className="w-4 h-4 text-black" /></button>
            <SkipForward className="w-4 h-4 text-gray-300" />
            <Repeat className="w-3.5 h-3.5 text-gray-400" />
          </div>
          <div className="flex items-center gap-2 w-full max-w-md mt-1">
            <span className="text-[10px] text-gray-400">1:24</span>
            <div className="flex-1 h-1 bg-gray-600 rounded-full"><div className="w-1/3 h-full bg-white rounded-full" /></div>
            <span className="text-[10px] text-gray-400">4:03</span>
          </div>
        </div>
        <div className="flex items-center gap-2 w-32">
          <Volume2 className="w-3.5 h-3.5 text-gray-400" />
          <div className="flex-1 h-1 bg-gray-600 rounded-full"><div className="w-2/3 h-full bg-white rounded-full" /></div>
        </div>
      </div>
    </div>
  );
}

/* ─── Amazon ─── */
function AmazonContent() {
  const products = [
    { name: 'Mechanical Keyboard RGB', price: '$89.99', rating: 4.5, reviews: 2847, prime: true },
    { name: 'Ultrawide Monitor 34"', price: '$449.99', rating: 4.7, reviews: 1293, prime: true },
    { name: 'Ergonomic Mouse Vertical', price: '$34.99', rating: 4.3, reviews: 5621, prime: true },
    { name: 'USB-C Hub 7-in-1', price: '$29.99', rating: 4.4, reviews: 8432, prime: false },
    { name: 'Desk Lamp LED Touch', price: '$24.99', rating: 4.6, reviews: 3156, prime: true },
    { name: 'Laptop Stand Aluminum', price: '$39.99', rating: 4.8, reviews: 912, prime: true },
  ];

  return (
    <div className="h-full bg-white overflow-auto">
      {/* Nav */}
      <div className="bg-[#131921] text-white px-4 py-2 flex items-center gap-4">
        <span className="text-xl font-bold text-[#FF9900]">amazon</span>
        <div className="flex-1 flex items-center bg-white rounded overflow-hidden max-w-lg">
          <input placeholder="Search Amazon" className="flex-1 px-3 py-1.5 text-sm text-gray-800 outline-none" />
          <button className="px-3 py-1.5 bg-[#FEBD69] hover:bg-[#F3A847]"><Search className="w-4 h-4 text-gray-800" /></button>
        </div>
        <div className="flex items-center gap-4 text-sm">
          <span className="hover:underline cursor-pointer">Account</span>
          <span className="hover:underline cursor-pointer">Orders</span>
          <div className="flex items-center gap-1"><ShoppingCart className="w-5 h-5" /><span className="text-[#FF9900] font-bold">3</span></div>
        </div>
      </div>
      <div className="bg-[#232f3e] text-white px-4 py-1.5 flex items-center gap-4 text-sm">
        {['All', 'Today\'s Deals', 'Customer Service', 'Gift Cards', 'Sell'].map((item) => (
          <span key={item} className="hover:underline cursor-pointer">{item}</span>
        ))}
      </div>
      {/* Results */}
      <div className="max-w-5xl mx-auto px-6 py-4">
        <div className="flex items-center justify-between mb-4">
          <div className="text-sm text-gray-600">1-6 of over 10,000 results for <span className="text-[#C45500] font-medium">"developer desk setup"</span></div>
          <button className="flex items-center gap-1 text-sm border border-gray-300 rounded px-3 py-1"><Filter className="w-3.5 h-3.5" /> Sort by</button>
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
          {products.map((product, i) => (
            <div key={i} className="border border-gray-200 rounded-lg p-4 hover:shadow-lg transition-shadow cursor-pointer">
              <div className="aspect-square bg-gray-100 rounded-lg mb-3 flex items-center justify-center">
                <ImageWithFallback
                  src="https://images.unsplash.com/photo-1760565030243-c92ed557e8da?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=200&q=60"
                  alt={product.name}
                  className="w-3/4 h-3/4 object-contain mix-blend-multiply"
                />
              </div>
              <h3 className="text-sm text-[#0F1111] hover:text-[#C45500] cursor-pointer mb-1 line-clamp-2">{product.name}</h3>
              <div className="flex items-center gap-1 mb-1">
                <div className="flex">
                  {[...Array(5)].map((_, j) => (
                    <Star key={j} className={`w-3 h-3 ${j < Math.floor(product.rating) ? 'text-[#FFA41C] fill-[#FFA41C]' : 'text-gray-300'}`} />
                  ))}
                </div>
                <span className="text-xs text-[#007185]">{product.reviews.toLocaleString()}</span>
              </div>
              <div className="text-lg text-[#0F1111]">{product.price}</div>
              {product.prime && <div className="text-xs text-blue-600 font-medium mt-1">Prime FREE Delivery</div>}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ─── Twitter / X ─── */
function TwitterContent() {
  const tweets = [
    { user: 'Tabstack', handle: '@tabstack', time: '2h', text: 'Just shipped the smartest tab manager ever built. Tabby the companion buddy will organize your tabs with confetti. Try it now!', likes: 847, retweets: 234, replies: 56, verified: true },
    { user: 'Sarah Chen', handle: '@sarahcodes', time: '4h', text: 'The glassmorphism theme in @tabstack is absolutely gorgeous. That backdrop blur on the sidebar is chef\'s kiss', likes: 342, retweets: 89, replies: 23, verified: false },
    { user: 'React', handle: '@reactjs', time: '6h', text: 'React 19.1 is here with improved server components and better concurrent rendering. Check the blog for full details.', likes: 12400, retweets: 4200, replies: 890, verified: true },
    { user: 'Figma', handle: '@figma', time: '8h', text: 'The Contra Makeathon submissions are blowing our minds. So many creative projects pushing the boundaries of what\'s possible with Figma Make.', likes: 5600, retweets: 1800, replies: 342, verified: true },
  ];

  return (
    <div className="h-full bg-black text-white flex">
      {/* Sidebar */}
      <div className="w-56 border-r border-gray-800 p-4 flex-shrink-0">
        <div className="text-2xl font-bold mb-6">𝕏</div>
        <nav className="space-y-2">
          {[
            { icon: Globe, label: 'Explore', active: false },
            { icon: Bell, label: 'Notifications', active: false },
            { icon: Mail, label: 'Messages', active: false },
            { icon: Bookmark, label: 'Bookmarks', active: false },
            { icon: Users, label: 'Communities', active: false },
            { icon: Settings, label: 'Settings', active: false },
          ].map((item) => (
            <div key={item.label} className="flex items-center gap-3 px-3 py-2 rounded-full hover:bg-gray-900 cursor-pointer text-lg">
              <item.icon className="w-5 h-5" />
              <span className="text-sm">{item.label}</span>
            </div>
          ))}
          <button className="w-full bg-[#1D9BF0] text-white rounded-full py-2.5 font-bold text-sm mt-4 hover:bg-[#1A8CD8]">Post</button>
        </nav>
      </div>
      {/* Feed */}
      <div className="flex-1 border-r border-gray-800 overflow-auto">
        <div className="sticky top-0 bg-black/70 backdrop-blur-md border-b border-gray-800 px-4 py-3">
          <div className="flex">
            <button className="flex-1 text-center py-2 border-b-2 border-[#1D9BF0] text-sm font-semibold">For you</button>
            <button className="flex-1 text-center py-2 text-gray-500 text-sm">Following</button>
          </div>
        </div>
        {tweets.map((tweet, i) => (
          <div key={i} className="border-b border-gray-800 px-4 py-3 hover:bg-white/[0.03] cursor-pointer">
            <div className="flex gap-3">
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex-shrink-0 flex items-center justify-center text-xs font-bold">{tweet.user.charAt(0)}</div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1">
                  <span className="font-bold text-sm">{tweet.user}</span>
                  {tweet.verified && <BadgeCheck className="w-4 h-4 text-[#1D9BF0] fill-[#1D9BF0]" />}
                  <span className="text-gray-500 text-sm">{tweet.handle} · {tweet.time}</span>
                </div>
                <p className="text-sm mt-1 leading-relaxed">{tweet.text}</p>
                <div className="flex items-center gap-8 mt-3 text-gray-500">
                  <div className="flex items-center gap-1 hover:text-[#1D9BF0] cursor-pointer text-xs"><MessageCircle className="w-4 h-4" />{tweet.replies}</div>
                  <div className="flex items-center gap-1 hover:text-green-500 cursor-pointer text-xs"><Repeat2 className="w-4 h-4" />{tweet.retweets}</div>
                  <div className="flex items-center gap-1 hover:text-pink-500 cursor-pointer text-xs"><Heart className="w-4 h-4" />{tweet.likes}</div>
                  <div className="flex items-center gap-1 hover:text-[#1D9BF0] cursor-pointer text-xs"><BarChart3 className="w-4 h-4" /></div>
                  <div className="flex items-center gap-1 hover:text-[#1D9BF0] cursor-pointer text-xs"><Share2 className="w-4 h-4" /></div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
      {/* Trending */}
      <div className="w-64 p-4 hidden lg:block">
        <div className="bg-gray-900 rounded-2xl p-4">
          <h3 className="text-lg font-bold mb-3">What's happening</h3>
          {['#FigmaMakeathon', '#ReactDev', '#Tabstack', '#WebDev2026'].map((tag) => (
            <div key={tag} className="py-2 border-b border-gray-800 last:border-0">
              <div className="text-sm font-medium text-[#1D9BF0] hover:underline cursor-pointer">{tag}</div>
              <div className="text-xs text-gray-500">{Math.floor(Math.random() * 50 + 10)}K posts</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ─── Reddit ─── */
function RedditContent() {
  const posts = [
    { subreddit: 'r/webdev', title: 'I built a smart tab manager with a floating AI buddy companion', upvotes: 1847, comments: 234, time: '6h', award: '🏆' },
    { subreddit: 'r/reactjs', title: 'React 19.1 — Server components are finally stable and fast', upvotes: 3200, comments: 567, time: '12h', award: '🥇' },
    { subreddit: 'r/programming', title: 'Why glassmorphism is making a comeback in 2026 UI design', upvotes: 892, comments: 156, time: '1d', award: null },
    { subreddit: 'r/typescript', title: 'TIL: You can use satisfies operator with template literal types', upvotes: 445, comments: 89, time: '2d', award: null },
    { subreddit: 'r/design', title: 'The psychology of micro-animations and user delight', upvotes: 2100, comments: 312, time: '8h', award: '✨' },
  ];

  return (
    <div className="h-full bg-[#0B1416] text-white overflow-auto">
      <div className="bg-[#1A282D] border-b border-gray-700 px-6 py-2 flex items-center gap-4">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-[#FF4500] flex items-center justify-center font-bold text-sm">r/</div>
          <span className="font-semibold">reddit</span>
        </div>
        <div className="flex-1 max-w-lg mx-auto flex items-center bg-[#272F33] border border-gray-600 rounded-full px-4 py-1.5">
          <Search className="w-4 h-4 text-gray-400 mr-2" />
          <input placeholder="Search Reddit" className="flex-1 text-sm outline-none bg-transparent text-white" />
        </div>
        <div className="flex items-center gap-3 text-sm text-gray-300">
          <Bell className="w-5 h-5" />
          <MessageSquare className="w-5 h-5" />
        </div>
      </div>
      <div className="max-w-2xl mx-auto px-4 py-4 space-y-2">
        {posts.map((post, i) => (
          <div key={i} className="bg-[#1A282D] rounded-2xl p-4 hover:bg-[#1E3035] transition-colors cursor-pointer">
            <div className="flex items-center gap-2 mb-2 text-xs text-gray-400">
              <div className="w-5 h-5 rounded-full bg-gradient-to-br from-orange-500 to-red-500" />
              <span className="text-gray-200 font-medium">{post.subreddit}</span>
              <span>· {post.time}</span>
              {post.award && <span>{post.award}</span>}
            </div>
            <h3 className="text-sm mb-3">{post.title}</h3>
            <div className="flex items-center gap-4 text-xs text-gray-400">
              <div className="flex items-center gap-1 bg-[#272F33] rounded-full px-3 py-1">
                <span>▲</span>
                <span className="text-white font-medium">{post.upvotes.toLocaleString()}</span>
                <span>▼</span>
              </div>
              <div className="flex items-center gap-1">
                <MessageSquare className="w-3.5 h-3.5" />
                <span>{post.comments}</span>
              </div>
              <div className="flex items-center gap-1">
                <Share2 className="w-3.5 h-3.5" />
                <span>Share</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ─── Figma ─── */
function FigmaContent() {
  const files = [
    { name: 'Tabstack — Main Design', updated: '2 hours ago', pages: 24, color: 'from-purple-500 to-pink-500' },
    { name: 'Component Library v3', updated: '1 day ago', pages: 42, color: 'from-blue-500 to-cyan-500' },
    { name: 'Buddy Expressions Sheet', updated: '3 days ago', pages: 8, color: 'from-orange-500 to-yellow-500' },
    { name: 'Marketing Site Redesign', updated: '1 week ago', pages: 16, color: 'from-green-500 to-teal-500' },
    { name: 'Makeathon Presentation', updated: '5 days ago', pages: 12, color: 'from-red-500 to-pink-500' },
    { name: 'Icon Set — Outline', updated: '2 weeks ago', pages: 6, color: 'from-indigo-500 to-violet-500' },
  ];

  return (
    <div className="h-full bg-[#1E1E1E] text-white overflow-auto">
      <div className="bg-[#2C2C2C] border-b border-white/10 px-6 py-2.5 flex items-center gap-4">
        <div className="flex items-center gap-2">
          <Figma className="w-5 h-5 text-white" />
          <span className="font-semibold text-sm">Figma</span>
        </div>
        <div className="flex items-center gap-2 bg-white/10 rounded-lg px-3 py-1.5 flex-1 max-w-sm">
          <Search className="w-3.5 h-3.5 text-gray-400" />
          <input placeholder="Search files..." className="flex-1 text-sm outline-none bg-transparent text-white" />
        </div>
      </div>
      <div className="p-6">
        <h2 className="text-lg mb-4">Recent files</h2>
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
          {files.map((file, i) => (
            <div key={i} className="group cursor-pointer">
              <div className={`aspect-[4/3] rounded-xl bg-gradient-to-br ${file.color} p-4 flex items-center justify-center relative overflow-hidden mb-2 hover:shadow-lg transition-shadow`}>
                <div className="absolute inset-0 bg-black/10 group-hover:bg-black/0 transition-colors" />
                <div className="bg-white/20 backdrop-blur rounded-lg w-3/4 h-3/4 border border-white/30" />
              </div>
              <h3 className="text-sm font-medium truncate">{file.name}</h3>
              <p className="text-xs text-gray-400">Edited {file.updated} · {file.pages} pages</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ─── Notion ─── */
function NotionContent() {
  const pages = [
    { emoji: '📋', title: 'Sprint Planning — Week 9', tag: 'Engineering', tagColor: 'bg-blue-100 text-blue-700' },
    { emoji: '🎨', title: 'Tabstack Design System', tag: 'Design', tagColor: 'bg-purple-100 text-purple-700' },
    { emoji: '📝', title: 'Meeting Notes — Feb 24', tag: 'Notes', tagColor: 'bg-gray-100 text-gray-700' },
    { emoji: '🚀', title: 'Launch Checklist', tag: 'Product', tagColor: 'bg-green-100 text-green-700' },
    { emoji: '🐛', title: 'Bug Tracker', tag: 'Engineering', tagColor: 'bg-blue-100 text-blue-700' },
    { emoji: '📊', title: 'Makeathon Progress', tag: 'Product', tagColor: 'bg-green-100 text-green-700' },
  ];

  return (
    <div className="h-full bg-white overflow-auto flex">
      <div className="w-56 bg-[#F7F6F3] border-r border-gray-200 p-3 flex-shrink-0">
        <div className="flex items-center gap-2 px-2 py-2 mb-3">
          <div className="w-5 h-5 rounded bg-gradient-to-br from-gray-700 to-gray-900 flex items-center justify-center text-white text-[10px] font-bold">T</div>
          <span className="text-sm font-medium">Tabstack</span>
          <ChevronDown className="w-3 h-3 text-gray-400 ml-auto" />
        </div>
        <nav className="space-y-0.5 text-sm text-gray-600">
          {[
            { icon: Search, label: 'Search' },
            { icon: Settings, label: 'Settings' },
            { icon: Clock, label: 'Recent' },
          ].map((item) => (
            <div key={item.label} className="flex items-center gap-2 px-2 py-1 rounded hover:bg-gray-200 cursor-pointer">
              <item.icon className="w-4 h-4" />
              <span>{item.label}</span>
            </div>
          ))}
        </nav>
        <div className="mt-4 text-xs text-gray-400 uppercase tracking-wider px-2 mb-2">Pages</div>
        {pages.map((page, i) => (
          <div key={i} className={`flex items-center gap-2 px-2 py-1 rounded cursor-pointer text-sm ${i === 0 ? 'bg-gray-200' : 'hover:bg-gray-200'}`}>
            <span>{page.emoji}</span>
            <span className="truncate text-gray-700">{page.title}</span>
          </div>
        ))}
      </div>
      <div className="flex-1 overflow-auto">
        <div className="max-w-2xl mx-auto px-12 py-10">
          <div className="text-4xl mb-2">📋</div>
          <h1 className="text-3xl text-gray-900 mb-1">Sprint Planning — Week 9</h1>
          <p className="text-sm text-gray-400 mb-6">Last edited 2 hours ago</p>
          <div className="space-y-4">
            <div className="flex items-center gap-3 text-sm">
              <span className="text-gray-400 w-20">Status</span>
              <span className="px-2 py-0.5 bg-blue-100 text-blue-700 rounded text-xs">In Progress</span>
            </div>
            <div className="flex items-center gap-3 text-sm">
              <span className="text-gray-400 w-20">Assignee</span>
              <div className="flex items-center gap-2">
                <div className="w-5 h-5 rounded-full bg-purple-500 flex items-center justify-center text-white text-[10px]">M</div>
                <span>Maya Patel</span>
              </div>
            </div>
            <div className="flex items-center gap-3 text-sm">
              <span className="text-gray-400 w-20">Due</span>
              <span>Feb 28, 2026</span>
            </div>
            <hr className="border-gray-200" />
            <div className="space-y-3 text-sm text-gray-700">
              <h2 className="text-lg text-gray-900">Tasks</h2>
              {['✅ Implement tab drag-and-drop', '✅ Add buddy radial menu', '⬜ Theme switching via Tabby', '⬜ Close duplicate tabs action', '⬜ Polish animations & transitions', '⬜ Responsive layout fixes'].map((task, i) => (
                <div key={i} className="flex items-center gap-2 py-1">
                  <span>{task}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ─── ChatGPT ─── */
function ChatGPTContent() {
  const messages = [
    { role: 'user' as const, text: 'How do I implement a radial menu in React that blooms out from a central element?' },
    { role: 'assistant' as const, text: 'Great question! You can create a radial menu by positioning items using trigonometry (cos/sin) around a center point. Here\'s the approach:\n\n1. Define menu items with angles\n2. Calculate x,y positions using Math.cos(angle) * radius and Math.sin(angle) * radius\n3. Use Framer Motion (or Motion) for smooth spring animations\n4. Add staggered delays for a blooming effect' },
    { role: 'user' as const, text: 'Can you show me how to add a sub-panel that appears next to the active menu item?' },
  ];

  return (
    <div className="h-full bg-[#212121] text-white flex flex-col">
      <div className="border-b border-white/10 px-4 py-3 flex items-center gap-3">
        <div className="w-7 h-7 rounded-full bg-gradient-to-br from-green-400 to-teal-500 flex items-center justify-center">
          <Bot className="w-4 h-4 text-white" />
        </div>
        <span className="text-sm font-medium">ChatGPT</span>
        <span className="text-xs text-gray-400 ml-1">GPT-4o</span>
      </div>
      <div className="flex-1 overflow-auto px-4 py-6">
        <div className="max-w-2xl mx-auto space-y-6">
          {messages.map((msg, i) => (
            <div key={i} className={`flex gap-3 ${msg.role === 'user' ? '' : ''}`}>
              <div className={`w-7 h-7 rounded-full flex-shrink-0 flex items-center justify-center text-xs ${msg.role === 'user' ? 'bg-purple-600' : 'bg-gradient-to-br from-green-400 to-teal-500'}`}>
                {msg.role === 'user' ? 'U' : '✦'}
              </div>
              <div className="flex-1 text-sm leading-relaxed">
                <div className="text-xs text-gray-400 mb-1">{msg.role === 'user' ? 'You' : 'ChatGPT'}</div>
                <div className="whitespace-pre-line text-gray-200">{msg.text}</div>
              </div>
            </div>
          ))}
          <div className="flex gap-3">
            <div className="w-7 h-7 rounded-full flex-shrink-0 flex items-center justify-center text-xs bg-gradient-to-br from-green-400 to-teal-500">✦</div>
            <div className="flex-1">
              <div className="text-xs text-gray-400 mb-1">ChatGPT</div>
              <div className="flex items-center gap-1">
                <motion.div animate={{ opacity: [0.3, 1, 0.3] }} transition={{ repeat: Infinity, duration: 1.5 }} className="w-2 h-2 rounded-full bg-green-400" />
                <span className="text-sm text-gray-400">Thinking...</span>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="border-t border-white/10 p-4">
        <div className="max-w-2xl mx-auto flex items-center gap-2 bg-[#303030] border border-white/10 rounded-2xl px-4 py-3">
          <input placeholder="Message ChatGPT..." className="flex-1 text-sm outline-none bg-transparent text-white" />
          <button className="w-8 h-8 rounded-full bg-white flex items-center justify-center">
            <Send className="w-4 h-4 text-black" />
          </button>
        </div>
      </div>
    </div>
  );
}

/* ─── LinkedIn ─── */
function LinkedInContent() {
  const posts = [
    { name: 'Maya Patel', title: 'Senior Frontend Engineer at Tabstack', time: '2h', text: 'Thrilled to share that Tabstack just won the Contra Figma Makeathon! 🏆 Our smart tab manager with Tabby the AI companion buddy impressed the judges with its delightful micro-animations and glassmorphism design. Huge thanks to the team!', likes: 234, comments: 45 },
    { name: 'Figma', title: '1.2M followers', time: '5h', text: 'The creativity we\'re seeing in the Makeathon is incredible. From AI-powered design tools to smart browser experiences — you all are pushing boundaries. Winners announced next week!', likes: 1200, comments: 189 },
  ];

  return (
    <div className="h-full bg-[#F4F2EE] overflow-auto">
      <div className="bg-white border-b border-gray-200 px-6 py-2 flex items-center gap-4">
        <div className="w-8 h-8 rounded bg-[#0A66C2] flex items-center justify-center text-white font-bold text-sm">in</div>
        <div className="flex-1 max-w-sm flex items-center bg-[#EDF3F8] rounded px-3 py-1.5">
          <Search className="w-4 h-4 text-gray-500 mr-2" />
          <input placeholder="Search" className="flex-1 text-sm outline-none bg-transparent" />
        </div>
        <nav className="flex gap-6 text-gray-500 text-xs">
          {['Home', 'Network', 'Jobs', 'Messaging', 'Notifications'].map((item) => (
            <span key={item} className={`cursor-pointer hover:text-black ${item === 'Home' ? 'text-black' : ''}`}>{item}</span>
          ))}
        </nav>
      </div>
      <div className="max-w-xl mx-auto py-4 space-y-3">
        {posts.map((post, i) => (
          <div key={i} className="bg-white rounded-lg border border-gray-200 p-4">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center text-white font-bold text-sm">{post.name.charAt(0)}</div>
              <div>
                <div className="text-sm font-semibold">{post.name}</div>
                <div className="text-xs text-gray-500">{post.title}</div>
                <div className="text-xs text-gray-400">{post.time} · 🌐</div>
              </div>
            </div>
            <p className="text-sm text-gray-800 leading-relaxed mb-3">{post.text}</p>
            <div className="flex items-center gap-1 text-xs text-gray-500 pb-2 border-b border-gray-100">
              <span>👍 💡 ❤️</span>
              <span className="ml-1">{post.likes}</span>
              <span className="ml-auto">{post.comments} comments</span>
            </div>
            <div className="flex items-center justify-between pt-2 text-xs text-gray-500">
              {['👍 Like', '💬 Comment', '🔄 Repost', '📨 Send'].map((action) => (
                <button key={action} className="hover:bg-gray-100 px-3 py-1.5 rounded">{action}</button>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ─── Default ─── */
function DefaultContent({ title, url }: { title: string; url: string }) {
  return (
    <div className="h-full flex items-center justify-center bg-gray-50">
      <div className="text-center">
        <Globe className="w-16 h-16 text-gray-300 mx-auto mb-4" />
        <h2 className="text-xl text-gray-700 mb-1">{title}</h2>
        <p className="text-sm text-gray-400">{url}</p>
      </div>
    </div>
  );
}
