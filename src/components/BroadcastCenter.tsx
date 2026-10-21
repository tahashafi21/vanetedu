import React, { useState } from 'react';
import { Send, Megaphone, CheckCircle2, AlertTriangle, Eye, Sparkles } from 'lucide-react';
import { BotConfig } from '../bot/engine';

interface BroadcastCenterProps {
  config: BotConfig;
  totalUsersCount: number;
}

export const BroadcastCenter: React.FC<BroadcastCenterProps> = ({ config, totalUsersCount }) => {
  const [broadcastText, setBroadcastText] = useState(
    'سلام به همه همراهان و دانشجویان عزیز گروه آموزشی وانت! 🚗🎉\n' +
    'ثبت‌نام دوره جدید با تخفیف ویژه دانشجویی آغاز شد.\n' +
    'برای دریافت سرفصل‌ها و مشاوره رایگان می‌توانید همینجا پیام ناشناس بفرستید یا وارد کانال @vanetedu شوید.'
  );
  const [isSending, setIsSending] = useState(false);
  const [sentCount, setSentCount] = useState(0);
  const [isDone, setIsDone] = useState(false);

  const handleSimulateBroadcast = () => {
    if (!broadcastText.trim()) return;
    setIsSending(true);
    setIsDone(false);
    setSentCount(0);

    const total = totalUsersCount || 120;
    let current = 0;
    const interval = setInterval(() => {
      current += Math.min(15, total - current);
      setSentCount(current);
      if (current >= total) {
        clearInterval(interval);
        setIsSending(false);
        setIsDone(true);
      }
    }, 150);
  };

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-slate-900 to-slate-850 border border-slate-800 rounded-3xl p-6 shadow-xl">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-amber-400">
            <Megaphone className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <span>ارسال پیام همگانی (Broadcast / همگانی)</span>
              <span className="text-xs px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                دستور /bc در تلگرام
              </span>
            </h2>
            <p className="text-xs sm:text-sm text-slate-400 mt-0.5">
              امکان ارسال سریع اطلاعیه‌ها، تخفیف‌های آموزشی و اخبار دوره‌ها به تمامی دانشجویان عضو ربات وانت.
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Broadcast Form (7 Cols) */}
        <div className="lg:col-span-7 bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-4">
          <h3 className="font-bold text-sm text-white flex items-center gap-2 pb-2 border-b border-slate-800">
            <Send className="w-4 h-4 text-amber-400" />
            <span>متن پیام همگانی</span>
          </h3>

          <textarea
            rows={7}
            value={broadcastText}
            onChange={(e) => setBroadcastText(e.target.value)}
            placeholder="متن پیام همگانی خود را اینجا بنویسید..."
            className="w-full bg-slate-950 border border-slate-800 rounded-2xl p-4 text-xs sm:text-sm text-white placeholder-slate-500 focus:outline-none focus:border-amber-500 leading-relaxed"
          />

          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>تعداد کاراکتر: {broadcastText.length}</span>
            <span className="text-emerald-400">مجهز به سیستم Delay جهت جلوگیری از بلاک تلگرام</span>
          </div>

          {/* Progress bar during send */}
          {isSending && (
            <div className="space-y-1.5 pt-2">
              <div className="flex justify-between text-xs text-amber-400 font-bold">
                <span>در حال ارسال پیام به اعضا...</span>
                <span>{sentCount} / {totalUsersCount || 120}</span>
              </div>
              <div className="w-full bg-slate-950 rounded-full h-2.5 overflow-hidden border border-slate-800">
                <div
                  className="bg-amber-500 h-2.5 rounded-full transition-all duration-150"
                  style={{ width: `${(sentCount / (totalUsersCount || 120)) * 100}%` }}
                />
              </div>
            </div>
          )}

          {isDone && (
            <div className="bg-emerald-950/50 border border-emerald-700/50 rounded-2xl p-3 flex items-center gap-2 text-xs text-emerald-300">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>پیام همگانی با موفقیت به تمام {sentCount} دانشجوی عضو ربات تحویل داده شد.</span>
            </div>
          )}

          <div className="pt-2 flex items-center gap-3">
            <button
              onClick={handleSimulateBroadcast}
              disabled={isSending || !broadcastText.trim()}
              className="flex-1 py-3 rounded-xl bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-slate-950 font-bold text-xs sm:text-sm transition-all shadow-md active:scale-95 flex items-center justify-center gap-2"
            >
              <Send className="w-4 h-4 rotate-180" />
              <span>{isSending ? 'در حال ارسال همگانی...' : 'تست و ارسال پیام همگانی'}</span>
            </button>
          </div>
        </div>

        {/* Live Telegram Preview (5 Cols) */}
        <div className="lg:col-span-5 space-y-4">
          <h3 className="font-bold text-sm text-white flex items-center gap-2">
            <Eye className="w-4 h-4 text-amber-400" />
            <span>پیش‌نمایش پیام در تلگرام دانشجو</span>
          </h3>

          <div className="bg-slate-950 border border-slate-800 rounded-3xl p-4 shadow-xl space-y-3">
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-2 text-xs text-slate-100 shadow-md">
              <div className="flex items-center gap-2 text-amber-400 font-bold pb-1 border-b border-slate-800">
                <span>📢</span>
                <span>اطلاعیه گروه آموزشی وانت:</span>
              </div>
              <p className="whitespace-pre-line leading-relaxed text-[13px] text-slate-200">
                {broadcastText || 'متن خالی است...'}
              </p>
              <div className="pt-2 text-[10px] text-slate-500 flex items-center justify-between border-t border-slate-800">
                <span>کانال وانت: @{config.channelUsername}</span>
                <span>همین الان</span>
              </div>
            </div>

            <div className="p-3 rounded-2xl bg-slate-900 border border-slate-800 text-[11px] text-slate-400 space-y-1">
              <span className="font-bold text-slate-300 block">نحوه ارسال در خود ربات تلگرام:</span>
              <p>
                کافیست در تلگرام به عنوان سوپرادمین دستور زیر را بفرستید:
              </p>
              <code className="block bg-slate-950 p-2 rounded-lg text-amber-400 font-mono text-[11px] dir-ltr mt-1 select-all">
                /bc متن اطلاعیه وانت
              </code>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
