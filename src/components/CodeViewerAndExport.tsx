import React, { useState } from 'react';
import JSZip from 'jszip';
import {
  Download,
  Copy,
  Check,
  FileCode,
  Terminal,
  FolderArchive,
  Server,
  Layers,
  ChevronRight,
  ExternalLink,
  Cpu,
} from 'lucide-react';
import { BotConfig } from '../bot/engine';

interface CodeViewerProps {
  config: BotConfig;
  adminIdsString: string;
}

export const CodeViewerAndExport: React.FC<CodeViewerProps> = ({ config, adminIdsString }) => {
  const [selectedFile, setSelectedFile] = useState<string>('bot.js');
  const [copied, setCopied] = useState(false);
  const [isZipping, setIsZipping] = useState(false);
  const [deployTab, setDeployTab] = useState<'vps' | 'pm2' | 'docker' | 'free'>('vps');

  // Realistic file contents customized with current settings
  const files: Record<string, { label: string; lang: string; content: string }> = {
    'bot.js': {
      label: 'bot.js (هسته ربات)',
      lang: 'javascript',
      content: `/**
 * ربات پیام ناشناس و پشتیبانی چند ادمین گروه آموزشی وانت (@vanetedu)
 * توسعه با Node.js - فوق‌العاده کم‌مصرف (RAM < 25MB)
 */

import TelegramBot from 'node-telegram-bot-api';
import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';

dotenv.config();

const BOT_TOKEN = process.env.BOT_TOKEN;
if (!BOT_TOKEN) {
  console.error('❌ لطفا BOT_TOKEN را در فایل .env وارد کنید.');
  process.exit(1);
}

const ADMIN_IDS = (process.env.ADMIN_IDS || '${adminIdsString}')
  .split(',')
  .map(id => parseInt(id.trim(), 10))
  .filter(id => !isNaN(id) && id > 0);

const SUPERADMIN_ID = parseInt(process.env.SUPERADMIN_ID || ADMIN_IDS[0] || '0', 10);
const CHANNEL_USERNAME = (process.env.CHANNEL_USERNAME || '${config.channelUsername}').replace('@', '');
const REQUIRE_CHANNEL_JOIN = process.env.REQUIRE_CHANNEL_JOIN === 'true';

console.log('🚀 ربات تلگرام پیام ناشناس وانت آماده به کار شد.');

const DB_FILE = './database.json';
let db = { users: {}, messages: {}, adminMap: {}, bannedUsers: [], stats: { totalMessages: 0, totalReplies: 0 } };

if (fs.existsSync(DB_FILE)) {
  try { db = Object.assign(db, JSON.parse(fs.readFileSync(DB_FILE, 'utf8'))); } catch (e) {}
}

function saveDb() {
  fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2), 'utf8');
}

const bot = new TelegramBot(BOT_TOKEN, { polling: true });

async function checkChannel(userId) {
  if (!REQUIRE_CHANNEL_JOIN || ADMIN_IDS.includes(userId)) return true;
  try {
    const member = await bot.getChatMember(\`@\${CHANNEL_USERNAME}\`, userId);
    return ['creator', 'administrator', 'member'].includes(member.status);
  } catch (e) {
    return true;
  }
}

// منوی کاربری
bot.onText(/\\/start(.*)/, async (msg, match) => {
  const chatId = msg.chat.id;
  const isMember = await checkChannel(msg.from.id);
  if (!isMember) {
    return bot.sendMessage(chatId, \`⚠️ برای استفاده از ربات، لطفاً ابتدا در کانال @\${CHANNEL_USERNAME} عضو شوید.\`, {
      reply_markup: {
        inline_keyboard: [
          [{ text: '📢 عضویت در کانال وانت', url: \`https://t.me/\${CHANNEL_USERNAME}\` }],
          [{ text: '✅ تأیید عضویت', callback_data: 'check_join' }]
        ]
      }
    });
  }

  bot.sendMessage(chatId, \`سلام \${msg.from.first_name}! 🚗✨\\nبه ربات پیام ناشناس گروه آموزشی وانت خوش آمدید.\\nبرای ارسال پیام، از دکمه‌های زیر استفاده کنید:\`, {
    reply_markup: {
      keyboard: [
        [{ text: '✍️ ارسال پیام ناشناس به وانت' }, { text: '🔗 دریافت لینک ناشناس من' }],
        [{ text: '📞 پشتیبانی و راهنما' }, { text: '📢 کانال وانت (@\${CHANNEL_USERNAME})' }]
      ],
      resize_keyboard: true
    }
  });
});

// ارسال پیام ناشناس به تمام ادمین‌ها
bot.on('message', async (msg) => {
  if (!msg.text || msg.text.startsWith('/')) return;
  const userId = msg.from.id;

  if (msg.text === '✍️ ارسال پیام ناشناس به وانت') {
    bot.sendMessage(msg.chat.id, '✍️ لطفاً پیام ناشناس خود را بنویسید و بفرستید:');
    return;
  }

  // ارسال به ادمین‌ها
  if (!ADMIN_IDS.includes(userId)) {
    const anonCode = \`VN-\${Math.abs((userId * 2654435761) % 90000) + 10000}\`;
    const anonMsgId = \`msg_\${Date.now()}_\${userId}\`;
    db.messages[anonMsgId] = { senderId: userId, anonCode, status: 'pending' };
    saveDb();

    bot.sendMessage(msg.chat.id, \`✅ پیام شما با کد رهگیری \${anonCode} به اساتید وانت تحویل داده شد.\`);

    for (const admId of ADMIN_IDS) {
      try {
        const sent = await bot.sendMessage(admId, \`📩 پیام ناشناس جدید [کد: \${anonCode}]:\\n\\n\${msg.text}\`, {
          reply_markup: {
            inline_keyboard: [[{ text: '✍️ پاسخ', callback_data: \`reply_\${anonMsgId}\` }]]
          }
        });
        db.adminMap[\`\${admId}_\${sent.message_id}\`] = anonMsgId;
      } catch (e) {}
    }
    saveDb();
  }
});

// پاسخ ادمین به پیام تلگرام با Reply
bot.on('message', async (msg) => {
  const adminId = msg.from.id;
  if (!ADMIN_IDS.includes(adminId) || !msg.reply_to_message) return;

  const key = \`\${adminId}_\${msg.reply_to_message.message_id}\`;
  const anonMsgId = db.adminMap[key];
  if (!anonMsgId || !db.messages[anonMsgId]) return;

  const record = db.messages[anonMsgId];
  if (record.status === 'answered') {
    return bot.sendMessage(adminId, '⚠️ این پیام قبلاً پاسخ داده شده است!');
  }

  await bot.sendMessage(record.senderId, \`📩 **پاسخ تیم پشتیبانی گروه آموزشی وانت:**\\n\\n\${msg.text}\\n\\n━━━━━━━━━━━━━━━\\nکانال: @\${CHANNEL_USERNAME}\`, { parse_mode: 'Markdown' });
  record.status = 'answered';
  saveDb();

  bot.sendMessage(adminId, '✅ پاسخ برای دانشجو ارسال شد.');
});`,
    },
    'package.json': {
      label: 'package.json',
      lang: 'json',
      content: `{
  "name": "vanet-telegram-anon-bot",
  "version": "1.0.0",
  "description": "Ultra low-resource Telegram anonymous bot for Vanet Educational Group",
  "main": "bot.js",
  "type": "module",
  "scripts": {
    "start": "node bot.js",
    "pm2": "pm2 start ecosystem.config.cjs"
  },
  "dependencies": {
    "dotenv": "^16.4.7",
    "node-telegram-bot-api": "^0.66.0"
  }
}`,
    },
    '.env.example': {
      label: '.env.example',
      lang: 'shell',
      content: `# تنظیمات ربات تلگرام پیام ناشناس گروه آموزشی وانت
BOT_TOKEN=123456789:AAFgH_YourTelegramBotTokenHere
SUPERADMIN_ID=${adminIdsString.split(',')[0] || '123456789'}
ADMIN_IDS=${adminIdsString}
CHANNEL_USERNAME=${config.channelUsername}
REQUIRE_CHANNEL_JOIN=${config.requireChannelJoin}
RATE_LIMIT_PER_MINUTE=${config.rateLimitMessagesPerMinute}`,
    },
    'ecosystem.config.cjs': {
      label: 'ecosystem.config.cjs (PM2)',
      lang: 'javascript',
      content: `module.exports = {
  apps: [
    {
      name: 'vanet-anon-bot',
      script: 'bot.js',
      instances: 1,
      autorestart: true,
      watch: false,
      max_memory_restart: '50M',
      env: {
        NODE_ENV: 'production',
      },
    },
  ],
};`,
    },
    'Dockerfile': {
      label: 'Dockerfile (داکر سبک)',
      lang: 'dockerfile',
      content: `FROM node:20-alpine
WORKDIR /app
COPY package.json ./
RUN npm install --omit=dev --silent
COPY . .
VOLUME ["/app/data"]
ENV NODE_ENV=production
CMD ["node", "bot.js"]`,
    },
    'README.md': {
      label: 'README.md (راهنمای نصب)',
      lang: 'markdown',
      content: `# راهنمای راه‌اندازی سریع ربات تلگرام وانت (@vanetedu)

۱. کدهای ربات را از همین صفحه با دکمه "دانلود ZIP" دریافت کنید.
۲. وارد پوشه پروژه شوید:
   cd vanet-telegram-anon-bot

۳. وابستگی‌های کم‌مصرف را نصب کنید:
   npm install

۴. فایل .env را تنظیم کنید:
   cp .env.example .env
   nano .env  # توکن و آیدی ادمین‌ها را قرار دهید

۵. اجرای ربات:
   npm start
   یا با PM2 در پس‌زمینه:
   npm run pm2`,
    },
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(files[selectedFile]?.content || '');
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadZip = async () => {
    setIsZipping(true);
    try {
      const zip = new JSZip();
      for (const [name, data] of Object.entries(files)) {
        zip.file(name, data.content);
      }
      const blob = await zip.generateAsync({ type: 'blob' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'vanet-telegram-anon-bot.zip';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (e) {
      console.error(e);
      alert('خطا در دانلود ZIP');
    } finally {
      setIsZipping(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Banner with Download Button */}
      <div className="bg-gradient-to-r from-slate-900 to-slate-850 border border-slate-800 rounded-3xl p-6 shadow-xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-amber-400">
              <FolderArchive className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                <span>سورس‌کد کامل پروژه و دانلود مستقیم</span>
                <span className="text-xs px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                  Node.js آماده استقرار
                </span>
              </h2>
              <p className="text-xs sm:text-sm text-slate-400 mt-0.5">
                فایل‌های کامل ربات را دانلود کنید و مستقیماً روی سرور، داکر یا هاست خود اجرا نمایید.
              </p>
            </div>
          </div>

          <button
            onClick={handleDownloadZip}
            disabled={isZipping}
            className="flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-sm shadow-lg shadow-amber-500/20 transition-all active:scale-95 cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>{isZipping ? 'در حال فشرده‌سازی...' : 'دانلود کل پکیج سورس‌کد (ZIP)'}</span>
          </button>
        </div>
      </div>

      {/* Code Viewer Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* File List Navigation (3 Cols) */}
        <div className="lg:col-span-3 bg-slate-900 border border-slate-800 rounded-3xl p-3 shadow-xl space-y-1">
          <span className="text-xs font-bold text-slate-400 px-3 py-2 block">
            ساختار فایل‌های ربات:
          </span>
          {Object.entries(files).map(([fileName, fileData]) => (
            <button
              key={fileName}
              onClick={() => setSelectedFile(fileName)}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-mono transition-all ${
                selectedFile === fileName
                  ? 'bg-amber-500 text-slate-950 font-bold shadow'
                  : 'text-slate-300 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <div className="flex items-center gap-2 truncate">
                <FileCode className="w-4 h-4 shrink-0" />
                <span className="truncate">{fileName}</span>
              </div>
              <ChevronRight className="w-3.5 h-3.5 opacity-60" />
            </button>
          ))}
        </div>

        {/* Code Content Area (9 Cols) */}
        <div className="lg:col-span-9 bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden shadow-2xl flex flex-col">
          {/* Header */}
          <div className="bg-slate-950 px-4 py-3 border-b border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-rose-500 inline-block"></span>
              <span className="w-3 h-3 rounded-full bg-amber-500 inline-block"></span>
              <span className="w-3 h-3 rounded-full bg-emerald-500 inline-block"></span>
              <span className="font-mono text-xs text-slate-300 mr-2 font-bold">{selectedFile}</span>
            </div>

            <button
              onClick={handleCopy}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium transition-colors"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'کپی شد!' : 'کپی کد'}</span>
            </button>
          </div>

          {/* Syntax Box */}
          <div className="p-4 bg-slate-950/80 overflow-x-auto max-h-[500px]">
            <pre className="font-mono text-xs text-slate-200 leading-relaxed dir-ltr text-left select-all whitespace-pre">
              {files[selectedFile]?.content}
            </pre>
          </div>
        </div>
      </div>

      {/* Deployment Guides Tabs */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-4">
        <h3 className="font-bold text-sm text-white flex items-center gap-2 pb-2 border-b border-slate-800">
          <Terminal className="w-4 h-4 text-amber-400" />
          <span>دستورات سریع برای راه‌اندازی ربات روی سرور</span>
        </h3>

        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          <button
            onClick={() => setDeployTab('vps')}
            className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-all ${
              deployTab === 'vps' ? 'bg-amber-500 text-slate-950 font-bold' : 'bg-slate-800 text-slate-300'
            }`}
          >
            لینوکس / VPS (سرور مجازی)
          </button>
          <button
            onClick={() => setDeployTab('pm2')}
            className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-all ${
              deployTab === 'pm2' ? 'bg-amber-500 text-slate-950 font-bold' : 'bg-slate-800 text-slate-300'
            }`}
          >
            اجرا در پس‌زمینه با PM2
          </button>
          <button
            onClick={() => setDeployTab('docker')}
            className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-all ${
              deployTab === 'docker' ? 'bg-amber-500 text-slate-950 font-bold' : 'bg-slate-800 text-slate-300'
            }`}
          >
            استقرار با Docker
          </button>
          <button
            onClick={() => setDeployTab('free')}
            className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-all ${
              deployTab === 'free' ? 'bg-amber-500 text-slate-950 font-bold' : 'bg-slate-800 text-slate-300'
            }`}
          >
            هاست‌های رایگان ابری (Render / Railway)
          </button>
        </div>

        <div className="bg-slate-950 border border-slate-800 rounded-2xl p-4 font-mono text-xs text-amber-300/90 dir-ltr text-left space-y-2 select-all">
          {deployTab === 'vps' && (
            <>
              <p className="text-slate-500"># ۱. نصب Node.js (اگر نصب نیست):</p>
              <p>curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -</p>
              <p>sudo apt-get install -y nodejs</p>
              <p className="text-slate-500"># ۲. رفتن به پوشه ربات و اجرای مستقیم:</p>
              <p>npm install</p>
              <p>node bot.js</p>
            </>
          )}

          {deployTab === 'pm2' && (
            <>
              <p className="text-slate-500"># ۱. نصب PM2 به صورت سراسری:</p>
              <p>npm install -g pm2</p>
              <p className="text-slate-500"># ۲. استارت ربات با مانیتورینگ مصرف رم:</p>
              <p>pm2 start ecosystem.config.cjs</p>
              <p>pm2 save && pm2 startup</p>
              <p className="text-slate-500"># ۳. مشاهده لاگ‌های ربات:</p>
              <p>pm2 logs vanet-anon-bot</p>
            </>
          )}

          {deployTab === 'docker' && (
            <>
              <p className="text-slate-500"># ساخت ایمیج داکر فوق‌العاده سبک Alpine:</p>
              <p>docker build -t vanet-bot .</p>
              <p className="text-slate-500"># اجرای کانتینر در پس‌زمینه:</p>
              <p>docker run -d --name vanet_bot --env-file .env --restart always vanet-bot</p>
            </>
          )}

          {deployTab === 'free' && (
            <>
              <p className="text-slate-500"># برای Render / Railway / Koyeb:</p>
              <p>1. مخزن گیت را در اکانت GitHub خود آپلود کنید.</p>
              <p>2. یک Web Service یا Background Worker جدید بسازید.</p>
              <p>3. Start Command را تنظیم کنید: node bot.js</p>
              <p>4. متغیرهای BOT_TOKEN و ADMIN_IDS را در بخش Environment Variables وارد کنید.</p>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
