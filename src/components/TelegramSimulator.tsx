import React, { useState } from 'react';
import {
  AdminUser,
  AnonMessage,
  BotConfig,
  MultiAdminCoordinator,
  TelegramUser,
  formatStudentReceivedReply,
} from '../bot/engine';
import { CANNED_RESPONSES } from '../bot/mockData';
import {
  Send,
  Mic,
  Image as ImageIcon,
  Check,
  CheckCheck,
  Lock,
  Unlock,
  AlertCircle,
  Sparkles,
  UserCheck,
  ExternalLink,
  Copy,
  CheckCircle2,
  Share2,
  Trash2,
  Clock,
  ShieldAlert,
  MessageSquare,
  RefreshCw,
} from 'lucide-react';

interface TelegramSimulatorProps {
  config: BotConfig;
  admins: AdminUser[];
  messages: AnonMessage[];
  students: TelegramUser[];
  onSendMessage: (content: string, type?: 'text' | 'voice' | 'photo', category?: any) => void;
  onSendReply: (messageId: string, admin: AdminUser, content: string) => void;
  onToggleBan: (userId: number) => void;
  onToggleChannelJoin: (studentId: number) => void;
}

export const TelegramSimulator: React.FC<TelegramSimulatorProps> = ({
  config,
  admins,
  messages,
  students,
  onSendMessage,
  onSendReply,
  onToggleBan,
  onToggleChannelJoin,
}) => {
  // Current active student
  const [selectedStudentId, setSelectedStudentId] = useState<number>(students[0]?.id || 901);
  const currentStudent = students.find((s) => s.id === selectedStudentId) || students[0];

  // Current active admin persona
  const [selectedAdminId, setSelectedAdminId] = useState<number>(admins[0]?.id || 101);
  const currentAdmin = admins.find((a) => a.id === selectedAdminId) || admins[0];

  // Student input state
  const [studentInput, setStudentInput] = useState('');
  const [studentCategory, setStudentCategory] = useState<'academic' | 'consulting' | 'feedback' | 'general'>('academic');
  const [studentChatMode, setStudentChatMode] = useState<'menu' | 'composing'>('menu');
  const [showPersonalLinkModal, setShowPersonalLinkModal] = useState(false);
  const [linkCopied, setLinkCopied] = useState(false);

  // Admin reply composer state
  const [replyingMessageId, setReplyingMessageId] = useState<string | null>(null);
  const [adminReplyInput, setAdminReplyInput] = useState('');
  const [adminFilter, setAdminFilter] = useState<'all' | 'pending' | 'answered'>('all');

  // Handle student send
  const handleStudentSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!studentInput.trim()) return;

    if (config.requireChannelJoin && !currentStudent.joinedChannel) {
      alert('⚠️ برای ارسال پیام باید ابتدا در کانال تلگرام @vanetedu عضو شوید!');
      return;
    }

    if (currentStudent.isBanned) {
      alert('⛔ شما توسط ادمین مسدود شده‌اید و امکان ارسال پیام ندارید.');
      return;
    }

    onSendMessage(studentInput.trim(), 'text', studentCategory);
    setStudentInput('');
    setStudentChatMode('menu');
  };

  // Handle mock voice note send
  const handleSendMockVoice = () => {
    if (config.requireChannelJoin && !currentStudent.joinedChannel) return;
    onSendMessage('🎙️ [پیام صوتی / ویس ارسالی توسط دانشجو - ۰:۲۴]', 'voice', studentCategory);
    setStudentChatMode('menu');
  };

  // Handle Admin reply
  const handleAdminSubmitReply = (msgId: string) => {
    if (!adminReplyInput.trim()) return;
    onSendReply(msgId, currentAdmin, adminReplyInput.trim());
    setAdminReplyInput('');
    setReplyingMessageId(null);
  };

  const filteredMessages = messages.filter((m) => {
    if (adminFilter === 'pending') return m.status === 'pending' || m.status === 'in_progress';
    if (adminFilter === 'answered') return m.status === 'answered';
    return true;
  });

  return (
    <div className="space-y-6">
      {/* Top Banner & Quick Controls */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-850 to-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-5 shadow-xl">
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-400">
              <Sparkles className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-bold text-white flex items-center gap-2">
                <span>محیط تست و شبیه‌ساز زنده تلگرام</span>
                <span className="text-xs font-normal px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                  همگام‌سازی لحظه‌ای دوطرفه
                </span>
              </h2>
              <p className="text-xs sm:text-sm text-slate-400 mt-0.5">
                عملکرد پیام ناشناس بین دانشجو و چند ادمین گروه آموزشی وانت را به‌صورت واقعی امتحان کنید.
              </p>
            </div>
          </div>

          {/* Quick Simulation Toggles */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => onToggleChannelJoin(currentStudent.id)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-all ${
                currentStudent.joinedChannel
                  ? 'bg-emerald-950/60 border-emerald-700/60 text-emerald-300'
                  : 'bg-rose-950/60 border-rose-700/60 text-rose-300'
              }`}
              title="تغییر وضعیت عضویت دانشجو در کانال برای تست جوین اجباری"
            >
              <UserCheck className="w-3.5 h-3.5" />
              <span>
                عضویت {currentStudent.firstName} در کانال @vanetedu:{' '}
                {currentStudent.joinedChannel ? 'عضو است ✅' : 'عضو نیست ❌'}
              </span>
            </button>

            <button
              onClick={() => onToggleBan(currentStudent.id)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-all ${
                currentStudent.isBanned
                  ? 'bg-rose-950/70 border-rose-600 text-rose-300'
                  : 'bg-slate-800 border-slate-700 text-slate-300 hover:text-white'
              }`}
            >
              <ShieldAlert className="w-3.5 h-3.5" />
              <span>{currentStudent.isBanned ? 'دانشجو مسدود است ⛔' : 'دانشجو مجاز است'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Dual Phones Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* =========================================================
            PHONE 1: STUDENT VIEW (ارسال‌کننده پیام ناشناس)
            ========================================================= */}
        <div className="lg:col-span-5 bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden shadow-2xl flex flex-col h-[740px]">
          {/* Telegram Phone Header */}
          <div className="bg-slate-950 px-4 py-3 border-b border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-amber-500 to-amber-600 flex items-center justify-center font-bold text-slate-950 text-sm shadow">
                🚗
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <h3 className="font-bold text-sm text-white">ربات پیام ناشناس وانت</h3>
                  <span className="text-[10px] bg-blue-500/20 text-blue-400 px-1 rounded font-mono">bot</span>
                </div>
                <p className="text-[11px] text-slate-400">@vanet_anon_bot</p>
              </div>
            </div>

            {/* Student Persona Switcher */}
            <div className="flex items-center gap-1.5 bg-slate-900 border border-slate-800 px-2 py-1 rounded-lg">
              <span className="text-[11px] text-slate-400">دانشجو:</span>
              <select
                value={selectedStudentId}
                onChange={(e) => setSelectedStudentId(Number(e.target.value))}
                className="bg-transparent text-xs text-amber-400 font-medium focus:outline-none cursor-pointer"
              >
                {students.map((st) => (
                  <option key={st.id} value={st.id} className="bg-slate-900 text-white">
                    {st.firstName} ({st.personalCode})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Chat Messages Area */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-[radial-gradient(#1e293b_1px,transparent_1px)] [background-size:16px_16px] bg-slate-950/70">
            {/* Bot Welcome Banner */}
            <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-3.5 text-xs text-slate-300 space-y-2 max-w-[90%] shadow-md">
              <div className="flex items-center gap-2 font-bold text-amber-400">
                <span>🚗</span>
                <span>گروه آموزشی وانت (@vanetedu)</span>
              </div>
              <p className="leading-relaxed whitespace-pre-line text-[12px]">
                {config.welcomeMessage}
              </p>
              <div className="text-[10px] text-slate-500 text-left pt-1 font-mono">
                کد ناشناس شما: <span className="text-amber-400 font-bold">{currentStudent.personalCode}</span>
              </div>
            </div>

            {/* Channel Force-Join Check Message if not joined */}
            {!currentStudent.joinedChannel && (
              <div className="bg-amber-950/50 border border-amber-600/40 rounded-2xl p-3 text-xs text-amber-200 space-y-2.5 max-w-[92%] shadow-md animate-pulse">
                <div className="flex items-center gap-1.5 font-bold text-amber-400">
                  <AlertCircle className="w-4 h-4" />
                  <span>عضویت اجباری در کانال وانت</span>
                </div>
                <p className="text-[11px] leading-relaxed text-amber-100">
                  دانشجوی گرامی، برای ارسال پیام ناشناس و ارتباط با اساتید وانت، ابتدا باید در کانال تلگرام ما عضو شوید:
                </p>
                <div className="flex flex-col gap-1.5 pt-1">
                  <a
                    href="https://t.me/vanetedu"
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center justify-center gap-1 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold py-1.5 rounded-lg text-xs transition-colors"
                  >
                    <span>📢 ورود به کانال @vanetedu</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                  <button
                    onClick={() => onToggleChannelJoin(currentStudent.id)}
                    className="flex items-center justify-center gap-1 bg-slate-800 hover:bg-slate-700 text-white font-medium py-1.5 rounded-lg text-xs transition-colors border border-slate-700"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                    <span>تأیید عضویت در کانال</span>
                  </button>
                </div>
              </div>
            )}

            {/* Render student's sent messages & replies */}
            {messages
              .filter((m) => m.senderId === currentStudent.id)
              .map((msg) => (
                <div key={msg.id} className="space-y-2">
                  {/* Sent Message Bubble (User to Bot) */}
                  <div className="flex justify-start">
                    <div className="max-w-[85%] bg-amber-600/20 border border-amber-500/30 text-slate-100 rounded-2xl rounded-tr-sm px-3.5 py-2.5 shadow text-xs space-y-1">
                      <div className="flex items-center justify-between gap-3 text-[10px] text-amber-400/80 pb-1 border-b border-amber-500/10">
                        <span>ارسال به وانت 🔒</span>
                        {msg.category && (
                          <span className="px-1.5 py-0.2 rounded bg-amber-500/20 text-[9px]">
                            {msg.category === 'academic'
                              ? '📚 سوال درسی'
                              : msg.category === 'consulting'
                              ? '🎯 مشاوره'
                              : '💡 پیشنهاد'}
                          </span>
                        )}
                      </div>
                      <p className="text-[13px] leading-relaxed break-words">{msg.content}</p>
                      <div className="flex items-center justify-end gap-1 text-[10px] text-slate-400 pt-1">
                        <span>{new Date(msg.timestamp).toLocaleTimeString('fa-IR', { hour: '2-digit', minute: '2-digit' })}</span>
                        <CheckCheck className="w-3 h-3 text-sky-400" />
                      </div>
                    </div>
                  </div>

                  {/* Replies from Admin Team to Student */}
                  {msg.replies.map((reply) => (
                    <div key={reply.id} className="flex justify-end">
                      <div className="max-w-[85%] bg-slate-800 border border-slate-700 text-slate-100 rounded-2xl rounded-tl-sm px-3.5 py-2.5 shadow-md text-xs space-y-1.5">
                        <div className="flex items-center gap-1.5 text-emerald-400 font-bold text-[11px] pb-1 border-b border-slate-700">
                          <span>🚗</span>
                          <span>پاسخ تیم پشتیبانی وانت</span>
                        </div>
                        <p className="text-[13px] leading-relaxed break-words whitespace-pre-line text-slate-100">
                          {reply.content}
                        </p>
                        <div className="text-[10px] text-slate-400 text-left pt-1 border-t border-slate-750 flex items-center justify-between">
                          <span className="text-slate-500">کانال: @vanetedu</span>
                          <span>{new Date(reply.timestamp).toLocaleTimeString('fa-IR', { hour: '2-digit', minute: '2-digit' })}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ))}
          </div>

          {/* Student Interactive Bottom Area (Buttons or Input) */}
          <div className="bg-slate-950 p-3 border-t border-slate-800">
            {studentChatMode === 'menu' ? (
              <div className="space-y-2">
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => {
                      if (!currentStudent.joinedChannel && config.requireChannelJoin) {
                        alert('ابتدا در کانال @vanetedu عضو شوید!');
                        return;
                      }
                      setStudentChatMode('composing');
                    }}
                    className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs transition-all shadow active:scale-95"
                  >
                    <span>✍️ ارسال پیام ناشناس</span>
                  </button>

                  <button
                    onClick={() => setShowPersonalLinkModal(true)}
                    className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-medium text-xs transition-all border border-slate-700 active:scale-95"
                  >
                    <span>🔗 لینک ناشناس من</span>
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-2 text-[11px]">
                  <a
                    href="https://t.me/vanetedu"
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center justify-center gap-1 py-1.5 rounded-lg bg-slate-900 text-slate-400 hover:text-white border border-slate-800 transition-colors"
                  >
                    <span>📢 کانال @vanetedu</span>
                    <ExternalLink className="w-2.5 h-2.5" />
                  </a>
                  <button
                    onClick={() => alert('کلیه پیام‌های شما کاملاً بدون نام و بدون شماره به اساتید گروه آموزشی وانت تحویل داده می‌شود.')}
                    className="py-1.5 rounded-lg bg-slate-900 text-slate-400 hover:text-white border border-slate-800 transition-colors"
                  >
                    📞 راهنمای حریم خصوصی
                  </button>
                </div>
              </div>
            ) : (
              /* Composing anonymous message mode */
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs text-slate-400 pb-1">
                  <span className="text-amber-400 font-medium">در حال نگارش پیام ناشناس به وانت...</span>
                  <button
                    onClick={() => setStudentChatMode('menu')}
                    className="text-slate-500 hover:text-rose-400 text-[11px]"
                  >
                    انصراف (لغو)
                  </button>
                </div>

                {/* Category Picker */}
                <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                  <button
                    type="button"
                    onClick={() => setStudentCategory('academic')}
                    className={`px-2 py-0.5 rounded text-[11px] whitespace-nowrap transition-colors ${
                      studentCategory === 'academic'
                        ? 'bg-amber-500 text-slate-950 font-bold'
                        : 'bg-slate-800 text-slate-400'
                    }`}
                  >
                    📚 سوال درسی
                  </button>
                  <button
                    type="button"
                    onClick={() => setStudentCategory('consulting')}
                    className={`px-2 py-0.5 rounded text-[11px] whitespace-nowrap transition-colors ${
                      studentCategory === 'consulting'
                        ? 'bg-amber-500 text-slate-950 font-bold'
                        : 'bg-slate-800 text-slate-400'
                    }`}
                  >
                    🎯 مشاوره دوره
                  </button>
                  <button
                    type="button"
                    onClick={() => setStudentCategory('feedback')}
                    className={`px-2 py-0.5 rounded text-[11px] whitespace-nowrap transition-colors ${
                      studentCategory === 'feedback'
                        ? 'bg-amber-500 text-slate-950 font-bold'
                        : 'bg-slate-800 text-slate-400'
                    }`}
                  >
                    💡 پیشنهاد و انتقاد
                  </button>
                </div>

                {/* Input Bar */}
                <form onSubmit={handleStudentSubmit} className="flex items-center gap-2">
                  <input
                    type="text"
                    value={studentInput}
                    onChange={(e) => setStudentInput(e.target.value)}
                    placeholder="پیام یا سوال خود را بنویسید..."
                    className="flex-1 bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
                    autoFocus
                  />
                  <button
                    type="button"
                    onClick={handleSendMockVoice}
                    className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-amber-400 transition-colors"
                    title="ارسال ویس صوتی ناشناس"
                  >
                    <Mic className="w-4 h-4" />
                  </button>
                  <button
                    type="submit"
                    disabled={!studentInput.trim()}
                    className="p-2 rounded-xl bg-amber-500 disabled:opacity-40 text-slate-950 font-bold transition-transform active:scale-90"
                  >
                    <Send className="w-4 h-4 rotate-180" />
                  </button>
                </form>
              </div>
            )}
          </div>
        </div>

        {/* =========================================================
            PHONE 2: MULTI-ADMIN DASHBOARD & SUPPORT TEAM INBOX
            ========================================================= */}
        <div className="lg:col-span-7 bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden shadow-2xl flex flex-col h-[740px]">
          {/* Admin Header */}
          <div className="bg-slate-950 px-4 py-3 border-b border-slate-800 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div
                className="w-10 h-10 rounded-full flex items-center justify-center font-bold text-white text-sm shadow"
                style={{ backgroundColor: currentAdmin.avatarColor }}
              >
                {currentAdmin.name.substring(0, 2)}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-bold text-sm text-white">{currentAdmin.name}</h3>
                  <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30">
                    {currentAdmin.role === 'superadmin' ? 'سوپرادمین' : 'پشتیبان'}
                  </span>
                </div>
                <p className="text-[11px] text-slate-400">@{currentAdmin.username} | صندوق پاسخگویی چندنفره</p>
              </div>
            </div>

            {/* Switch Active Admin persona */}
            <div className="flex items-center gap-1.5 bg-slate-900 border border-slate-800 px-2 py-1 rounded-lg">
              <span className="text-[11px] text-slate-400">ورود با اکانت:</span>
              <select
                value={selectedAdminId}
                onChange={(e) => {
                  setSelectedAdminId(Number(e.target.value));
                  setReplyingMessageId(null);
                }}
                className="bg-transparent text-xs text-amber-400 font-medium focus:outline-none cursor-pointer"
              >
                {admins.map((adm) => (
                  <option key={adm.id} value={adm.id} className="bg-slate-900 text-white">
                    {adm.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Filter Bar */}
          <div className="bg-slate-925 px-4 py-2 border-b border-slate-800 flex items-center justify-between text-xs">
            <div className="flex items-center gap-1.5">
              <span className="text-slate-400 text-[11px]">فیلتر پیام‌ها:</span>
              <button
                onClick={() => setAdminFilter('all')}
                className={`px-2.5 py-1 rounded-lg transition-colors ${
                  adminFilter === 'all' ? 'bg-amber-500 text-slate-950 font-bold' : 'text-slate-400 hover:text-white'
                }`}
              >
                همه ({messages.length})
              </button>
              <button
                onClick={() => setAdminFilter('pending')}
                className={`px-2.5 py-1 rounded-lg transition-colors ${
                  adminFilter === 'pending'
                    ? 'bg-amber-500 text-slate-950 font-bold'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                در انتظار پاسخ ({messages.filter((m) => m.status !== 'answered').length})
              </button>
              <button
                onClick={() => setAdminFilter('answered')}
                className={`px-2.5 py-1 rounded-lg transition-colors ${
                  adminFilter === 'answered'
                    ? 'bg-amber-500 text-slate-950 font-bold'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                پاسخ‌داده‌شده ({messages.filter((m) => m.status === 'answered').length})
              </button>
            </div>

            <div className="text-[11px] text-emerald-400 flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping"></span>
              <span>سیستم ضد تداخل فعال</span>
            </div>
          </div>

          {/* Incoming Messages Queue */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-950/60">
            {filteredMessages.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-slate-500 space-y-2">
                <MessageSquare className="w-10 h-10 stroke-[1.5]" />
                <p className="text-xs">هیچ پیامی در این بخش وجود ندارد.</p>
              </div>
            ) : (
              filteredMessages.map((msg) => {
                const isClaimedByMe = msg.claimedByAdminId === currentAdmin.id;
                const isClaimedByOther =
                  msg.claimedByAdminId && msg.claimedByAdminId !== currentAdmin.id;
                const isAnswered = msg.status === 'answered';

                return (
                  <div
                    key={msg.id}
                    className={`border rounded-2xl p-4 transition-all ${
                      isAnswered
                        ? 'bg-slate-900/60 border-slate-800'
                        : isClaimedByOther
                        ? 'bg-rose-950/20 border-rose-800/40'
                        : isClaimedByMe
                        ? 'bg-amber-950/20 border-amber-600/50'
                        : 'bg-slate-900 border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    {/* Header info */}
                    <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-800 text-xs">
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20">
                          {msg.senderPersonalCode}
                        </span>
                        <span className="text-[11px] text-slate-400 flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {new Date(msg.timestamp).toLocaleTimeString('fa-IR')}
                        </span>
                      </div>

                      {/* Status Badges */}
                      <div>
                        {isAnswered ? (
                          <span className="flex items-center gap-1 text-[11px] text-emerald-400 bg-emerald-950/60 px-2 py-0.5 rounded-full border border-emerald-800/50">
                            <CheckCheck className="w-3 h-3" />
                            <span>پاسخ داده شد</span>
                          </span>
                        ) : isClaimedByOther ? (
                          <span className="flex items-center gap-1 text-[11px] text-rose-400 bg-rose-950/60 px-2 py-0.5 rounded-full border border-rose-800/50 animate-pulse">
                            <Lock className="w-3 h-3" />
                            <span>در حال پاسخ توسط: {msg.claimedByAdminName}</span>
                          </span>
                        ) : isClaimedByMe ? (
                          <span className="flex items-center gap-1 text-[11px] text-amber-400 bg-amber-950/60 px-2 py-0.5 rounded-full border border-amber-800/50">
                            <Unlock className="w-3 h-3" />
                            <span>قفل شده برای شما</span>
                          </span>
                        ) : (
                          <span className="text-[11px] text-slate-400 bg-slate-800 px-2 py-0.5 rounded-full">
                            در انتظار پاسخ
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Message Body */}
                    <div className="py-2.5">
                      <p className="text-xs sm:text-sm text-slate-100 leading-relaxed break-words whitespace-pre-line">
                        {msg.content}
                      </p>
                    </div>

                    {/* Existing replies */}
                    {msg.replies.length > 0 && (
                      <div className="mt-2 pt-2 border-t border-slate-800 space-y-1.5 bg-slate-950/40 p-2.5 rounded-xl">
                        <span className="text-[10px] text-slate-400 block font-medium">
                          پاسخ‌های ثبت‌شده از طرف تیم وانت:
                        </span>
                        {msg.replies.map((rep) => (
                          <div key={rep.id} className="text-xs text-emerald-300 bg-emerald-950/30 border border-emerald-900/40 p-2 rounded-lg">
                            <div className="text-[10px] text-emerald-400 font-bold mb-1">
                              پاسخ توسط: {rep.adminName}
                            </div>
                            <p>{rep.content}</p>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Action Buttons for Admins */}
                    {!isAnswered && (
                      <div className="mt-3 pt-2.5 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-2">
                        {replyingMessageId === msg.id ? (
                          /* Open Reply Box */
                          <div className="w-full space-y-2 mt-1">
                            {/* Canned responses dropdown */}
                            <div className="flex items-center gap-1 overflow-x-auto pb-1">
                              <span className="text-[10px] text-slate-400 whitespace-nowrap">متن‌های آماده:</span>
                              {CANNED_RESPONSES.map((can, idx) => (
                                <button
                                  key={idx}
                                  type="button"
                                  onClick={() => setAdminReplyInput(can)}
                                  className="text-[10px] bg-slate-800 hover:bg-slate-700 text-slate-300 px-2 py-1 rounded truncate max-w-[140px]"
                                  title={can}
                                >
                                  {can}
                                </button>
                              ))}
                            </div>

                            <textarea
                              rows={3}
                              value={adminReplyInput}
                              onChange={(e) => setAdminReplyInput(e.target.value)}
                              placeholder={`پاسخ خود را بنویسید (با نام ${currentAdmin.name} و هویت تیم وانت ارسال می‌شود)...`}
                              className="w-full bg-slate-950 border border-slate-700 rounded-xl p-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
                            />

                            <div className="flex items-center justify-end gap-2">
                              <button
                                type="button"
                                onClick={() => {
                                  MultiAdminCoordinator.releaseClaim(msg, currentAdmin.id);
                                  setReplyingMessageId(null);
                                  setAdminReplyInput('');
                                }}
                                className="px-3 py-1.5 rounded-lg text-xs text-slate-400 hover:text-white"
                              >
                                لغو و آزادسازی قفل
                              </button>
                              <button
                                type="button"
                                onClick={() => handleAdminSubmitReply(msg.id)}
                                disabled={!adminReplyInput.trim()}
                                className="px-4 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 disabled:opacity-40 text-slate-950 font-bold text-xs flex items-center gap-1.5 shadow"
                              >
                                <Send className="w-3.5 h-3.5 rotate-180" />
                                <span>ارسال پاسخ به دانشجو</span>
                              </button>
                            </div>
                          </div>
                        ) : (
                          /* Claim & Reply Button */
                          <div className="flex items-center justify-between w-full">
                            <div className="flex items-center gap-2">
                              <button
                                onClick={() => {
                                  const claim = MultiAdminCoordinator.tryClaim(msg, currentAdmin);
                                  if (!claim.success) {
                                    alert(claim.reason);
                                    return;
                                  }
                                  setReplyingMessageId(msg.id);
                                }}
                                disabled={Boolean(isClaimedByOther)}
                                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all shadow ${
                                  isClaimedByOther
                                    ? 'bg-slate-800 text-slate-500 cursor-not-allowed'
                                    : 'bg-amber-500 hover:bg-amber-400 text-slate-950'
                                }`}
                              >
                                <Send className="w-3.5 h-3.5 rotate-180" />
                                <span>پاسخ به این پیام</span>
                              </button>

                              {isClaimedByMe && (
                                <button
                                  onClick={() => {
                                    MultiAdminCoordinator.releaseClaim(msg, currentAdmin.id);
                                    setReplyingMessageId(null);
                                  }}
                                  className="text-xs text-slate-400 hover:text-rose-400 px-2 py-1"
                                >
                                  آزادسازی قفل
                                </button>
                              )}
                            </div>

                            <button
                              onClick={() => onToggleBan(msg.senderId)}
                              className="text-slate-400 hover:text-rose-400 text-xs flex items-center gap-1 px-2 py-1 rounded transition-colors"
                              title="مسدود کردن این کاربر در ربات"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              <span>مسدودسازی</span>
                            </button>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>

      {/* Personal Anonymous Link Modal */}
      {showPersonalLinkModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 max-w-md w-full shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <span className="text-2xl">🔗</span>
                <h3 className="font-bold text-white text-base">لینک پیام ناشناس اختصاصی</h3>
              </div>
              <button
                onClick={() => setShowPersonalLinkModal(false)}
                className="text-slate-400 hover:text-white p-1 rounded-lg"
              >
                ✕
              </button>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed">
              این لینک منحصراً متعلق به حساب تلگرام شماست. آن را در بیو تلگرام، کانال، یا استوری قرار دهید تا دوستانتان بتوانند به صورت ناشناس برای شما پیام بفرستند:
            </p>

            <div className="bg-slate-950 border border-slate-800 rounded-xl p-3 flex items-center justify-between gap-2">
              <span className="font-mono text-xs text-amber-400 truncate dir-ltr select-all">
                https://t.me/{config.botUsername}?start=target_{currentStudent.id}
              </span>
              <button
                onClick={() => {
                  navigator.clipboard.writeText(
                    `https://t.me/${config.botUsername}?start=target_${currentStudent.id}`
                  );
                  setLinkCopied(true);
                  setTimeout(() => setLinkCopied(false), 2000);
                }}
                className="p-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold transition-colors"
                title="کپی لینک"
              >
                {linkCopied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              </button>
            </div>

            <div className="bg-amber-500/10 border border-amber-500/20 rounded-xl p-3 text-xs text-amber-300">
              💡 تمام پیام‌های ارسالی دیگران به این لینک، مستقیماً توسط همین ربات برای شما ارسال خواهد شد و هویت فرستنده محرمانه می‌ماند.
            </div>

            <button
              onClick={() => setShowPersonalLinkModal(false)}
              className="w-full py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs transition-colors"
            >
              بستن پنجره
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
