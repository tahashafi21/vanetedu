import React, { useState } from 'react';
import { AdminUser } from '../bot/engine';
import {
  ShieldCheck,
  UserPlus,
  Trash2,
  Copy,
  Check,
  Users,
  Shield,
  MessageCircle,
  KeyRound,
  Info,
} from 'lucide-react';

interface AdminManagementProps {
  admins: AdminUser[];
  onAddAdmin: (newAdmin: AdminUser) => void;
  onRemoveAdmin: (adminId: number) => void;
}

export const AdminManagement: React.FC<AdminManagementProps> = ({
  admins,
  onAddAdmin,
  onRemoveAdmin,
}) => {
  const [newAdminName, setNewAdminName] = useState('');
  const [newAdminId, setNewAdminId] = useState('');
  const [newAdminUsername, setNewAdminUsername] = useState('');
  const [newAdminRole, setNewAdminRole] = useState<'support' | 'superadmin'>('support');
  const [copiedEnv, setCopiedEnv] = useState(false);

  const colors = ['#3b82f6', '#10b981', '#8b5cf6', '#f59e0b', '#ec4899', '#06b6d4'];

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedId = parseInt(newAdminId.trim(), 10);
    if (isNaN(parsedId) || parsedId <= 0) {
      alert('لطفاً یک آیدی عددی تلگرام معتبر وارد کنید.');
      return;
    }
    if (!newAdminName.trim()) {
      alert('لطفاً نام یا عنوان ادمین را وارد کنید.');
      return;
    }
    if (admins.some((a) => a.id === parsedId)) {
      alert('این ادمین با این آیدی قبلاً ثبت شده است.');
      return;
    }

    const randomColor = colors[Math.floor(Math.random() * colors.length)];
    const created: AdminUser = {
      id: parsedId,
      name: newAdminName.trim(),
      username: newAdminUsername.trim().replace('@', '') || 'vanet_admin',
      role: newAdminRole,
      avatarColor: randomColor,
      messagesAnswered: 0,
    };

    onAddAdmin(created);
    setNewAdminName('');
    setNewAdminId('');
    setNewAdminUsername('');
  };

  const adminIdsString = admins.map((a) => a.id).join(',');

  return (
    <div className="space-y-6">
      {/* Top Header Card */}
      <div className="bg-gradient-to-r from-slate-900 to-slate-850 border border-slate-800 rounded-3xl p-6 shadow-xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-amber-400">
              <Users className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                <span>مدیریت تیم ادمین‌ها و پاسخگویی چندنفره</span>
                <span className="text-xs font-normal px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/30">
                  {admins.length} ادمین فعال
                </span>
              </h2>
              <p className="text-xs sm:text-sm text-slate-400 mt-0.5">
                کلیه ادمین‌های ثبت‌شده پیام‌های دانشجویان گروه آموزشی وانت را دریافت کرده و می‌توانند به صورت ناشناس پاسخ دهند.
              </p>
            </div>
          </div>

          {/* Quick .env export pill */}
          <div className="flex items-center gap-2 bg-slate-950 border border-slate-800 px-3 py-2 rounded-xl">
            <span className="text-xs text-slate-400">تنظیم در .env:</span>
            <code className="text-xs font-mono text-amber-400 truncate max-w-[150px]">
              ADMIN_IDS={adminIdsString}
            </code>
            <button
              onClick={() => {
                navigator.clipboard.writeText(`ADMIN_IDS=${adminIdsString}`);
                setCopiedEnv(true);
                setTimeout(() => setCopiedEnv(false), 2000);
              }}
              className="p-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white"
              title="کپی برای فایل .env"
            >
              {copiedEnv ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Admin List (Left 7 Cols) */}
        <div className="lg:col-span-7 space-y-4">
          <h3 className="font-bold text-sm text-white flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span>لیست اعضای تیم پاسخگویی وانت</span>
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {admins.map((adm) => (
              <div
                key={adm.id}
                className="bg-slate-900 border border-slate-800 hover:border-slate-700 rounded-2xl p-4 space-y-3 shadow-md transition-all relative overflow-hidden"
              >
                {/* Accent top stripe */}
                <div
                  className="absolute top-0 left-0 right-0 h-1"
                  style={{ backgroundColor: adm.avatarColor }}
                />

                <div className="flex items-start justify-between gap-3 pt-1">
                  <div className="flex items-center gap-3">
                    <div
                      className="w-11 h-11 rounded-2xl flex items-center justify-center font-bold text-white shadow"
                      style={{ backgroundColor: adm.avatarColor }}
                    >
                      {adm.name.substring(0, 2)}
                    </div>
                    <div>
                      <h4 className="font-bold text-sm text-white leading-tight">{adm.name}</h4>
                      <p className="text-xs text-slate-400 mt-0.5">@{adm.username}</p>
                    </div>
                  </div>

                  <span
                    className={`text-[10px] px-2 py-0.5 rounded-full font-medium border ${
                      adm.role === 'superadmin'
                        ? 'bg-amber-500/20 text-amber-300 border-amber-500/30'
                        : 'bg-blue-500/20 text-blue-300 border-blue-500/30'
                    }`}
                  >
                    {adm.role === 'superadmin' ? 'سوپرادمین 👑' : 'پشتیبان وانت 🛡️'}
                  </span>
                </div>

                {/* Details & stats */}
                <div className="bg-slate-950/70 rounded-xl p-2.5 text-xs text-slate-300 space-y-1">
                  <div className="flex justify-between items-center text-[11px]">
                    <span className="text-slate-500">شناسه عددی تلگرام (Chat ID):</span>
                    <span className="font-mono text-amber-400">{adm.id}</span>
                  </div>
                  <div className="flex justify-between items-center text-[11px]">
                    <span className="text-slate-500">پاسخ‌های داده شده:</span>
                    <span className="font-bold text-emerald-400">{adm.messagesAnswered} پیام</span>
                  </div>
                </div>

                {/* Remove button (cannot delete if last superadmin) */}
                {admins.length > 1 && (
                  <button
                    onClick={() => onRemoveAdmin(adm.id)}
                    className="w-full flex items-center justify-center gap-1.5 py-1.5 rounded-lg bg-slate-950 hover:bg-rose-950/50 text-slate-400 hover:text-rose-400 border border-slate-800 hover:border-rose-900/40 text-xs transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>حذف این ادمین از ربات</span>
                  </button>
                )}
              </div>
            ))}
          </div>

          <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-4 text-xs text-slate-400 flex items-start gap-3">
            <Info className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
            <p className="leading-relaxed">
              <strong>نحوه کارکرد چند ادمینی:</strong> وقتی یک دانشجو در ربات پیام ناشناس می‌فرستد، پیام همزمان به چت خصوصی تمام ادمین‌های بالا ارسال می‌شود. به محض اینکه یکی از اساتید یا پشتیبان‌ها روی پیام پاسخ می‌دهد، وضعیت آن در دیتابیس ثبت شده و به بقیه ادمین‌ها پیام «پاسخ داده شد» ارسال می‌گردد تا تداخل یا پاسخ تکراری پیش نیاید.
            </p>
          </div>
        </div>

        {/* Add New Admin Form (Right 5 Cols) */}
        <div className="lg:col-span-5 bg-slate-900 border border-slate-800 rounded-3xl p-5 shadow-xl space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-slate-800">
            <UserPlus className="w-5 h-5 text-amber-400" />
            <h3 className="font-bold text-sm text-white">افزودن ادمین جدید به ربات وانت</h3>
          </div>

          <form onSubmit={handleAdd} className="space-y-3.5">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">
                نام و عنوان ادمین:
              </label>
              <input
                type="text"
                value={newAdminName}
                onChange={(e) => setNewAdminName(e.target.value)}
                placeholder="مثال: مهندس حسینی (مدرس پایتون)"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">
                آیدی عددی تلگرام (Chat ID):
              </label>
              <input
                type="number"
                value={newAdminId}
                onChange={(e) => setNewAdminId(e.target.value)}
                placeholder="مثال: 583920194 (از ربات userinfobot@)"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500 font-mono"
                required
              />
              <span className="text-[10px] text-slate-500 mt-1 block">
                ادمین باید یک‌بار به ربات /start فرستاده باشد تا ربات بتواند به او پیام بفرستد.
              </span>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">
                آیدی تلگرام (Username - اختیاری):
              </label>
              <input
                type="text"
                value={newAdminUsername}
                onChange={(e) => setNewAdminUsername(e.target.value)}
                placeholder="مثال: vanet_hosseini"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">
                سطح دسترسی:
              </label>
              <select
                value={newAdminRole}
                onChange={(e) => setNewAdminRole(e.target.value as any)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-500 cursor-pointer"
              >
                <option value="support">پشتیبان وانت (پاسخگویی به پیام‌ها)</option>
                <option value="superadmin">سوپرادمین (پاسخگویی + پیام همگانی + مدیریت)</option>
              </select>
            </div>

            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs transition-all shadow-md active:scale-95 flex items-center justify-center gap-1.5 mt-2"
            >
              <UserPlus className="w-4 h-4" />
              <span>ثبت و فعال‌سازی دسترسی ادمین</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
