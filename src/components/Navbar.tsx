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
            <div className="relative flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-br from-amber-500 to-amber-700 text-slate-950 font-black shadow-lg shadow-amber-500/20">
              <span className="text-xl">🚗</span>
              <span className="absolute -bottom-1 -right-1 flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
              </span>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-base sm:text-lg text-white tracking-tight">
                  ربات پیام ناشناس وانت
                </span>
                <span className="text-xs px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 font-medium border border-amber-500/30">
                  Node.js Bot
                </span>
              </div>
              <a
                href="https://t.me/vanetedu"
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-1 text-xs text-slate-400 hover:text-amber-400 transition-colors"
                title="مشاهده کانال گروه آموزشی وانت"
              >
                <span>کانال آموزشی وانت: t.me/vanetedu</span>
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
                  ? 'bg-amber-500 text-slate-950 shadow-md font-bold'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
              }`}
            >
              <Bot className="w-4 h-4" />
              <span>شبیه‌ساز زنده تلگرام</span>
              {pendingCount > 0 && (
                <span className={`text-[11px] px-1.5 py-0.2 rounded-full ${
                  activeTab === 'simulator' ? 'bg-slate-950 text-amber-300' : 'bg-amber-500/30 text-amber-300'
                }`}>
                  {pendingCount}
                </span>
              )}
            </button>

            <button
              onClick={() => onTabChange('admins')}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-sm font-medium transition-all ${
                activeTab === 'admins'
                  ? 'bg-amber-500 text-slate-950 shadow-md font-bold'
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
                  ? 'bg-amber-500 text-slate-950 shadow-md font-bold'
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
                  ? 'bg-amber-500 text-slate-950 shadow-md font-bold'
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
                  ? 'bg-amber-500 text-slate-950 shadow-md font-bold'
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
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold transition-transform active:scale-95 shadow-sm"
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
              activeTab === 'simulator' ? 'bg-amber-500 text-slate-950 font-bold' : 'text-slate-300 bg-slate-900'
            }`}
          >
            شبیه‌ساز تلگرام
          </button>
          <button
            onClick={() => onTabChange('admins')}
            className={`whitespace-nowrap px-3 py-1 rounded-md text-xs font-medium ${
              activeTab === 'admins' ? 'bg-amber-500 text-slate-950 font-bold' : 'text-slate-300 bg-slate-900'
            }`}
          >
            ادمین‌ها ({adminsCount})
          </button>
          <button
            onClick={() => onTabChange('broadcast')}
            className={`whitespace-nowrap px-3 py-1 rounded-md text-xs font-medium ${
              activeTab === 'broadcast' ? 'bg-amber-500 text-slate-950 font-bold' : 'text-slate-300 bg-slate-900'
            }`}
          >
            پیام همگانی
          </button>
          <button
            onClick={() => onTabChange('code')}
            className={`whitespace-nowrap px-3 py-1 rounded-md text-xs font-medium ${
              activeTab === 'code' ? 'bg-amber-500 text-slate-950 font-bold' : 'text-slate-300 bg-slate-900'
            }`}
          >
            کد و دانلود
          </button>
          <button
            onClick={() => onTabChange('stats')}
            className={`whitespace-nowrap px-3 py-1 rounded-md text-xs font-medium ${
              activeTab === 'stats' ? 'bg-amber-500 text-slate-950 font-bold' : 'text-slate-300 bg-slate-900'
            }`}
          >
            آمار سیستم
          </button>
        </div>
      </div>
    </header>
  );
};
