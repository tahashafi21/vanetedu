import React from 'react';
import { 
  Bot, 
  Users, 
  Send, 
  Code2, 
  BarChart3, 
  ExternalLink,
  Cpu,
  CheckCircle2,
  Sparkles
} from 'lucide-react';

export type ActiveTab = 'simulator' | 'admins' | 'broadcast' | 'code' | 'stats';

interface NavbarProps {
  activeTab: ActiveTab;
  onTabChange: (tab: ActiveTab) => void;
  pendingCount: number;
  adminsCount: number;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  onTabChange,
  pendingCount,
  adminsCount,
}) => {
  return (
    <header className="sticky top-0 z-50 border-b border-slate-800 bg-slate-950/90 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Brand & Channel */}
          <div className="flex items-center gap-3">
            <div className="relative flex items-center justify-center w-16 h-10 rounded-xl bg-white border border-slate-200 p-1 shadow-lg shadow-blue-500/10">
              <img src="data:image/webp;base64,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" alt="نشان نورست" className="w-full h-full object-contain" />
              <span className="absolute -bottom-1 -right-1 flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-blue-500"></span>
              </span>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-base sm:text-lg text-white tracking-tight">
                  ربات پیام ناشناس نورست | NEVEREST
                </span>
                <span className="text-xs px-2 py-0.5 rounded-full bg-blue-500/20 text-blue-300 font-medium border border-blue-500/30">
                  Node.js Bot
                </span>
              </div>
              <a
                href="https://t.me/vanetedu"
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-1 text-xs text-slate-400 hover:text-blue-400 transition-colors"
                title="مشاهده کانال نورست | NEVEREST"
              >
                <span>نورست | NEVEREST · t.me/vanetedu</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>

          {/* Navigation Tabs */}
          <nav className="hidden md:flex items-center gap-1 bg-slate-900/80 p-1 rounded-xl border border-slate-800">
            <button
              onClick={() => onTabChange('simulator')}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-sm font-medium transition-all ${
                activeTab === 'simulator'
                  ? 'bg-blue-500 text-slate-950 shadow-md font-bold'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
              }`}
            >
              <Bot className="w-4 h-4" />
              <span>شبیه‌ساز زنده تلگرام</span>
              {pendingCount > 0 && (
                <span className={`text-[11px] px-1.5 py-0.2 rounded-full ${
                  activeTab === 'simulator' ? 'bg-slate-950 text-blue-300' : 'bg-blue-500/30 text-blue-300'
                }`}>
                  {pendingCount}
                </span>
              )}
            </button>

            <button
              onClick={() => onTabChange('admins')}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-sm font-medium transition-all ${
                activeTab === 'admins'
                  ? 'bg-blue-500 text-slate-950 shadow-md font-bold'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
              }`}
            >
              <Users className="w-4 h-4" />
              <span>مدیریت ادمین‌ها ({adminsCount})</span>
            </button>

            <button
              onClick={() => onTabChange('broadcast')}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-sm font-medium transition-all ${
                activeTab === 'broadcast'
                  ? 'bg-blue-500 text-slate-950 shadow-md font-bold'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
              }`}
            >
              <Send className="w-4 h-4" />
              <span>پیام همگانی (Broadcast)</span>
            </button>

            <button
              onClick={() => onTabChange('code')}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-sm font-medium transition-all ${
                activeTab === 'code'
                  ? 'bg-blue-500 text-slate-950 shadow-md font-bold'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
              }`}
            >
              <Code2 className="w-4 h-4" />
              <span>سورس کد و دانلود ZIP</span>
            </button>

            <button
              onClick={() => onTabChange('stats')}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-sm font-medium transition-all ${
                activeTab === 'stats'
                  ? 'bg-blue-500 text-slate-950 shadow-md font-bold'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
              }`}
            >
              <BarChart3 className="w-4 h-4" />
              <span>آمار و مصرف منابع</span>
            </button>
          </nav>

          {/* Server Resource Metrics Pill */}
          <div className="flex items-center gap-2">
            <div className="hidden xl:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-emerald-950/40 border border-emerald-800/40 text-emerald-400 text-xs">
              <Cpu className="w-3.5 h-3.5 animate-pulse" />
              <span>مصرف رم: ۱۸.۴ MB</span>
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
            </div>
            <a
              href="#code"
              onClick={(e) => {
                e.preventDefault();
                onTabChange('code');
              }}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-500 hover:bg-blue-400 text-slate-950 text-xs font-bold transition-transform active:scale-95 shadow-sm"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>دریافت سورس کامل</span>
            </a>
          </div>
        </div>

        {/* Mobile Navigation bar */}
        <div className="flex md:hidden overflow-x-auto py-2 gap-1.5 border-t border-slate-900 scrollbar-none">
          <button
            onClick={() => onTabChange('simulator')}
            className={`whitespace-nowrap px-3 py-1 rounded-md text-xs font-medium ${
              activeTab === 'simulator' ? 'bg-blue-500 text-slate-950 font-bold' : 'text-slate-300 bg-slate-900'
            }`}
          >
            شبیه‌ساز تلگرام
          </button>
          <button
            onClick={() => onTabChange('admins')}
            className={`whitespace-nowrap px-3 py-1 rounded-md text-xs font-medium ${
              activeTab === 'admins' ? 'bg-blue-500 text-slate-950 font-bold' : 'text-slate-300 bg-slate-900'
            }`}
          >
            ادمین‌ها ({adminsCount})
          </button>
          <button
            onClick={() => onTabChange('broadcast')}
            className={`whitespace-nowrap px-3 py-1 rounded-md text-xs font-medium ${
              activeTab === 'broadcast' ? 'bg-blue-500 text-slate-950 font-bold' : 'text-slate-300 bg-slate-900'
            }`}
          >
            پیام همگانی
          </button>
          <button
            onClick={() => onTabChange('code')}
            className={`whitespace-nowrap px-3 py-1 rounded-md text-xs font-medium ${
              activeTab === 'code' ? 'bg-blue-500 text-slate-950 font-bold' : 'text-slate-300 bg-slate-900'
            }`}
          >
            کد و دانلود
          </button>
          <button
            onClick={() => onTabChange('stats')}
            className={`whitespace-nowrap px-3 py-1 rounded-md text-xs font-medium ${
              activeTab === 'stats' ? 'bg-blue-500 text-slate-950 font-bold' : 'text-slate-300 bg-slate-900'
            }`}
          >
            آمار سیستم
          </button>
        </div>
      </div>
    </header>
  );
};
