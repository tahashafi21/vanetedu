import React, { useState } from 'react';
import { Navbar, ActiveTab } from './components/Navbar';
import { TelegramSimulator } from './components/TelegramSimulator';
import { AdminManagement } from './components/AdminManagement';
import { BroadcastCenter } from './components/BroadcastCenter';
import { CodeViewerAndExport } from './components/CodeViewerAndExport';
import { StatsOverview } from './components/StatsOverview';
import {
  AdminUser,
  AnonMessage,
  BotConfig,
  DEFAULT_CONFIG,
  MultiAdminCoordinator,
  RateLimiter,
  TelegramUser,
  generatePersonalCode,
} from './bot/engine';
import { INITIAL_ADMINS, INITIAL_MESSAGES, INITIAL_STUDENTS } from './bot/mockData';
import { ExternalLink, Heart, Sparkles } from 'lucide-react';

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('simulator');
  const [config, setConfig] = useState<BotConfig>(DEFAULT_CONFIG);
  const [admins, setAdmins] = useState<AdminUser[]>(INITIAL_ADMINS);
  const [messages, setMessages] = useState<AnonMessage[]>(INITIAL_MESSAGES);
  const [students, setStudents] = useState<TelegramUser[]>(INITIAL_STUDENTS);

  // Rate limiter instance
  const [rateLimiter] = useState(() => new RateLimiter());

  // Handle new incoming anonymous message from student
  const handleSendMessage = (
    content: string,
    type: 'text' | 'voice' | 'photo' = 'text',
    category: any = 'academic'
  ) => {
    const currentStudent = students[0];
    const now = Date.now();

    const newMsg: AnonMessage = {
      id: `msg_${now}_${Math.random().toString(36).substring(2, 6)}`,
      senderId: currentStudent.id,
      senderPersonalCode: currentStudent.personalCode,
      category,
      content,
      type,
      timestamp: now,
      status: 'pending',
      replies: [],
    };

    setMessages((prev) => [newMsg, ...prev]);
  };

  // Handle reply from an admin to student
  const handleSendReply = (messageId: string, admin: AdminUser, content: string) => {
    setMessages((prev) =>
      prev.map((m) => {
        if (m.id === messageId) {
          MultiAdminCoordinator.finalizeReply(m, admin, content);
          return { ...m };
        }
        return m;
      })
    );

    // Increment admin answered count
    setAdmins((prev) =>
      prev.map((a) => (a.id === admin.id ? { ...a, messagesAnswered: a.messagesAnswered + 1 } : a))
    );
  };

  // Toggle user ban status
  const handleToggleBan = (userId: number) => {
    setStudents((prev) =>
      prev.map((s) => (s.id === userId ? { ...s, isBanned: !s.isBanned } : s))
    );
  };

  // Toggle student channel join status for force-join simulation
  const handleToggleChannelJoin = (studentId: number) => {
    setStudents((prev) =>
      prev.map((s) => (s.id === studentId ? { ...s, joinedChannel: !s.joinedChannel } : s))
    );
  };

  // Add new admin
  const handleAddAdmin = (newAdmin: AdminUser) => {
    setAdmins((prev) => [...prev, newAdmin]);
  };

  // Remove admin
  const handleRemoveAdmin = (adminId: number) => {
    setAdmins((prev) => prev.filter((a) => a.id !== adminId));
  };

  const pendingMessagesCount = messages.filter((m) => m.status !== 'answered').length;
  const adminIdsString = admins.map((a) => a.id).join(',');

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-amber-500 selection:text-slate-950">
      {/* Top Header Navbar */}
      <Navbar
        activeTab={activeTab}
        onTabChange={setActiveTab}
        pendingCount={pendingMessagesCount}
        adminsCount={admins.length}
      />

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {activeTab === 'simulator' && (
          <TelegramSimulator
            config={config}
            admins={admins}
            messages={messages}
            students={students}
            onSendMessage={handleSendMessage}
            onSendReply={handleSendReply}
            onToggleBan={handleToggleBan}
            onToggleChannelJoin={handleToggleChannelJoin}
          />
        )}

        {activeTab === 'admins' && (
          <AdminManagement
            admins={admins}
            onAddAdmin={handleAddAdmin}
            onRemoveAdmin={handleRemoveAdmin}
          />
        )}

        {activeTab === 'broadcast' && (
          <BroadcastCenter config={config} totalUsersCount={students.length * 34 + 18} />
        )}

        {activeTab === 'code' && (
          <CodeViewerAndExport config={config} adminIdsString={adminIdsString} />
        )}

        {activeTab === 'stats' && (
          <StatsOverview students={students} admins={admins} messages={messages} />
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-900 bg-slate-950/80 py-6 text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="font-bold text-slate-300">گروه آموزشی وانت</span>
            <span>•</span>
            <a
              href="https://t.me/vanetedu"
              target="_blank"
              rel="noreferrer"
              className="text-amber-400 hover:underline flex items-center gap-1"
            >
              <span>کانال تلگرام: @vanetedu</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>

          <div className="flex items-center gap-4">
            <span className="text-slate-500">
              توسعه داده شده با معماری کم‌مصرف Node.js (RAM &lt; 25MB)
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}
