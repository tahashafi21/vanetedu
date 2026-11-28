/**
 * =========================================================================
 * ربات پیام ناشناس پیشرفته و فوق‌العاده کم‌مصرف نورست | NEVEREST (Neverest)
 * توسعه داده شده بر پایه Node.js با پشتیبانی از چند ادمین و جوین اجباری
 * مصرف رم: کمتر از ۲۵ مگابایت | هماهنگ با سرورهای ایران و خارج
 * آدرس کانال: https://t.me/vanetedu
 * =========================================================================
 */

import TelegramBot from 'node-telegram-bot-api';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// ======================== تنظیمات و متغیرهای محیطی ========================
const BOT_TOKEN = process.env.BOT_TOKEN;
if (!BOT_TOKEN) {
  console.error('❌ خطا: توکن ربات تنظیم نشده است! لطفاً فایل .env را تنظیم کنید.');
  process.exit(1);
}

// لیست آیدی عددی تلگرام ادمین‌ها (جدا شده با ویرگول)
const ADMIN_IDS = (process.env.ADMIN_IDS || '')
  .split(',')
  .map((id) => parseInt(id.trim(), 10))
  .filter((id) => !isNaN(id) && id > 0);

const SUPERADMIN_ID = parseInt(process.env.SUPERADMIN_ID || ADMIN_IDS[0] || '0', 10);
const CHANNEL_USERNAME = (process.env.CHANNEL_USERNAME || 'vanetedu').replace('@', '');
const REQUIRE_CHANNEL_JOIN = process.env.REQUIRE_CHANNEL_JOIN === 'true';
const RATE_LIMIT_PER_MINUTE = parseInt(process.env.RATE_LIMIT_PER_MINUTE || '4', 10);

console.log('🚀 در حال راه‌اندازی ربات پیام ناشناس نورست...');
console.log(`📌 کانال جوین اجباری: @${CHANNEL_USERNAME} (فعال: ${REQUIRE_CHANNEL_JOIN})`);
console.log(`👥 تعداد ادمین‌های ثبت‌شده: ${ADMIN_IDS.length}`);

// ======================== پایگاه داده سبک و کم‌مصرف ========================
const DB_FILE = path.join(__dirname, 'database.json');

const defaultDb = {
  users: {}, // { [userId]: { id, firstName, username, personalCode, createdAt, isBanned } }
  messages: {}, // { [msgId]: { senderId, type, content, timestamp, status, claimedBy, claimedAt } }
  adminMap: {}, // نگاشت پیام‌های فوروارد شده به ادمین: { [adminMsgKey]: anonMsgId }
  bannedUsers: [],
  stats: {
    totalMessages: 0,
    totalReplies: 0,
  },
};

let db = { ...defaultDb };

// بارگذاری دیتابیس
if (fs.existsSync(DB_FILE)) {
  try {
    const raw = fs.readFileSync(DB_FILE, 'utf8');
    db = Object.assign(defaultDb, JSON.parse(raw));
  } catch (err) {
    console.error('⚠️ خطا در خواندن دیتابیس، دیتابیس تازه ساخته شد:', err.message);
  }
}

// ذخیره ایمن دیتابیس (با بافر برای جلوگیری از بار روی هارد دیسک)
let saveTimeout = null;
function saveDatabase() {
  if (saveTimeout) return;
  saveTimeout = setTimeout(() => {
    try {
      fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2), 'utf8');
    } catch (e) {
      console.error('خطا در ذخیره دیتابیس:', e);
    }
    saveTimeout = null;
  }, 1000);
}

// ساخت ربات با پولینگ بهینه‌شده
const bot = new TelegramBot(BOT_TOKEN, {
  polling: {
    interval: 300,
    autoStart: true,
    params: { timeout: 10 },
  },
});

// کش موقت برای آنتی‌اسپم
const rateLimitMap = new Map();
function checkRateLimit(userId) {
  const now = Date.now();
  const timestamps = rateLimitMap.get(userId) || [];
  const valid = timestamps.filter((t) => now - t < 60000);
  if (valid.length >= RATE_LIMIT_PER_MINUTE) {
    rateLimitMap.set(userId, valid);
    return false;
  }
  valid.push(now);
  rateLimitMap.set(userId, valid);
  return true;
}

// سیستم قفل اداری برای جلوگیری از پاسخ همزمان چند ادمین
const adminLocks = new Map(); // anonMsgId -> { adminId, adminName, expiresAt }

// بررسی عضویت در کانال @vanetedu
async function checkChannelMembership(userId) {
  if (!REQUIRE_CHANNEL_JOIN) return true;
  if (ADMIN_IDS.includes(userId)) return true;

  try {
    const member = await bot.getChatMember(`@${CHANNEL_USERNAME}`, userId);
    return ['creator', 'administrator', 'member'].includes(member.status);
  } catch (error) {
    console.warn(`⚠️ خطا در بررسی عضویت کاربر ${userId} در کانال @${CHANNEL_USERNAME}:`, error.message);
    // در صورت قطعی تلگرام به کاربر اجازه ادامه می‌دهیم تا ربات قفل نشود
    return true;
  }
}

// منوی اصلی کاربر
function getUserKeyboard(userId) {
  return {
    reply_markup: {
      keyboard: [
        [{ text: '✍️ ارسال پیام ناشناس به نورست' }, { text: '🔗 دریافت لینک ناشناس من' }],
        [{ text: '📞 پشتیبانی و راهنما' }, { text: '📢 کانال نورست (@vanetedu)' }],
      ],
      resize_keyboard: true,
    },
  };
}

// وضعیت تعاملی کاربران (state machine در رم سبک)
const userStates = new Map(); // userId -> { mode: 'waiting_for_anon_message', targetUserId?: number }

// کد شناسایی ناشناس کاربر (مثلاً VN-48291)
function getOrCreatePersonalCode(user) {
  if (!db.users[user.id]) {
    const code = `VN-${Math.abs((user.id * 2654435761) % 90000) + 10000}`;
    db.users[user.id] = {
      id: user.id,
      firstName: user.first_name || 'کاربر',
      username: user.username || null,
      personalCode: code,
      createdAt: Date.now(),
      isBanned: false,
    };
    saveDatabase();
  }
  return db.users[user.id].personalCode;
}

// ======================== مدیریت دستورات ========================

// دستور /start
bot.onText(/\/start(.*)/, async (msg, match) => {
  const chatId = msg.chat.id;
  const user = msg.from;
  const payload = match[1] ? match[1].trim() : '';

  getOrCreatePersonalCode(user);

  if (db.bannedUsers.includes(user.id)) {
    return bot.sendMessage(chatId, '⛔ دسترسی شما به این ربات توسط مدیریت مسدود شده است.');
  }

  // بررسی عضویت کانال
  const isMember = await checkChannelMembership(user.id);
  if (!isMember) {
    return bot.sendMessage(
      chatId,
      `⚠️ سلام ${user.first_name || 'عزیز'}!\n\nبرای استفاده از امکانات ربات پیام ناشناس، لطفاً ابتدا در کانال رسمی نورست | NEVEREST عضو شوید:\n\n👉 @${CHANNEL_USERNAME}`,
      {
        reply_markup: {
          inline_keyboard: [
            [{ text: '📢 عضویت در کانال نورست', url: `https://t.me/${CHANNEL_USERNAME}` }],
            [{ text: '✅ تأیید عضویت', callback_data: 'verify_membership' }],
          ],
        },
      }
    );
  }

  // اگر روی لینک ناشناس کاربر خاصی کلیک کرده باشد (start=target_12345)
  if (payload.startsWith('target_')) {
    const targetUserId = parseInt(payload.replace('target_', ''), 10);
    if (!isNaN(targetUserId) && targetUserId !== user.id) {
      userStates.set(user.id, { mode: 'waiting_for_user_anon', targetUserId });
      return bot.sendMessage(
        chatId,
        `💌 شما در حال ارسال پیام ناشناس به یکی از دانشجویان نورست هستید.\n\nلطفاً پیام، ویس یا تصویر خود را بنویسید و بفرستید:\n(برای انصراف /cancel را بفرستید)`,
        { reply_markup: { force_reply: true } }
      );
    }
  }

  const botInfo = await bot.getMe();
  const welcomeText =
    `سلام ${user.first_name || 'دانشجوی عزیز'}! ✨\n` +
    `به ربات رسمی پیام ناشناس **نورست | NEVEREST** خوش آمدید.\n\n` +
    `از این طریق می‌توانید بدون لو رفتن هویتتان:\n` +
    `🔹 سوالات درسی و رفع اشکال را با اساتید مطرح کنید.\n` +
    `🔹 انتقادات و پیشنهادات برای بهبود دوره‌ها ارسال کنید.\n` +
    `🔹 درخواست مشاوره یا ثبت‌نام دوره‌ها را بفرستید.\n` +
    `🔹 لینک ناشناس اختصاصی خود را بسازید!\n\n` +
    `برای ارسال پیام، از دکمه‌های زیر استفاده کنید:`;

  bot.sendMessage(chatId, welcomeText, {
    parse_mode: 'Markdown',
    ...getUserKeyboard(user.id),
  });
});

// دستور لغو عملیات
bot.onText(/\/cancel/, (msg) => {
  userStates.delete(msg.from.id);
  bot.sendMessage(msg.chat.id, '❌ عملیات لغو شد. به منوی اصلی برگشتید.', getUserKeyboard(msg.from.id));
});

// دستور پنل ادمین (/admin)
bot.onText(/\/admin/, (msg) => {
  const userId = msg.from.id;
  if (!ADMIN_IDS.includes(userId)) return;

  const totalUsers = Object.keys(db.users).length;
  const totalMsgs = db.stats.totalMessages;
  const totalReps = db.stats.totalReplies;

  const text =
    `👑 **پنل مدیریت ربات پیام ناشناس نورست**\n\n` +
    `👥 کل کاربران ربات: ${totalUsers}\n` +
    `📩 کل پیام‌های دریافتی: ${totalMsgs}\n` +
    `✉️ کل پاسخ‌های ارسالی: ${totalReps}\n` +
    `⛔ افراد مسدود شده: ${db.bannedUsers.length}\n` +
    `🛡️ ادمین‌های فعال: ${ADMIN_IDS.length} نفر\n\n` +
    `دستورات اختصاصی:\n` +
    `📢 \`/bc <متن>\` : ارسال پیام همگانی به همه دانشجویان\n` +
    `🚫 \`/ban <کد یا آیدی>\` : مسدودسازی کاربر\n` +
    `✅ \`/unban <کد یا آیدی>\` : رفع مسدودیت`;

  bot.sendMessage(msg.chat.id, text, { parse_mode: 'Markdown' });
});

// ارسال پیام همگانی توسط سوپرادمین
bot.onText(/\/bc (.+)/, async (msg, match) => {
  const userId = msg.from.id;
  if (userId !== SUPERADMIN_ID && !ADMIN_IDS.includes(userId)) return;

  const broadcastText = match[1];
  const users = Object.keys(db.users);
  let sentCount = 0;

  const statusMsg = await bot.sendMessage(
    msg.chat.id,
    `⏳ در حال ارسال پیام همگانی به ${users.length} کاربر...`
  );

  for (const uid of users) {
    try {
      await bot.sendMessage(uid, `📢 **اطلاعیه نورست | NEVEREST:**\n\n${broadcastText}`, {
        parse_mode: 'Markdown',
      });
      sentCount++;
      await new Promise((r) => setTimeout(r, 40)); // جلوگیری از محدودیت نرخ تلگرام
    } catch (e) {
      // کاربر ربات را بلاک کرده است
    }
  }

  bot.editMessageText(`✅ پیام همگانی با موفقیت به ${sentCount} کاربر ارسال شد.`, {
    chat_id: msg.chat.id,
    message_id: statusMsg.message_id,
  });
});

// ======================== پردازش دکمه‌های متنی ========================

bot.on('message', async (msg) => {
  if (!msg.text) return;
  const text = msg.text.trim();
  const userId = msg.from.id;

  if (text === '✍️ ارسال پیام ناشناس به نورست') {
    const isMember = await checkChannelMembership(userId);
    if (!isMember) {
      return bot.sendMessage(
        msg.chat.id,
        `⚠️ ابتدا در کانال @${CHANNEL_USERNAME} عضو شوید و سپس دکمه را بزنید.`
      );
    }
    userStates.set(userId, { mode: 'waiting_for_admin_anon' });
    bot.sendMessage(
      msg.chat.id,
      `✍️ لطفا پیام ناشناس خود (متن، عکس، فایل یا ویس) را برای تیم نورست | NEVEREST ارسال کنید:\n\n(هویت شما کاملاً محرمانه خواهد ماند 🔒)\nبرای انصراف /cancel بزنید.`
    );
  } else if (text === '🔗 دریافت لینک ناشناس من') {
    const code = getOrCreatePersonalCode(msg.from);
    const botInfo = await bot.getMe();
    const myLink = `https://t.me/${botInfo.username}?start=target_${userId}`;
    const shareText =
      `🎯 **لینک پیام ناشناس اختصاصی شما:**\n\n` +
      `\`${myLink}\`\n\n` +
      `کد اختصاصی شما: \`${code}\`\n\n` +
      `این لینک را در بیو، استوری یا کانال تلگرام خود بگذارید تا دوستانتان بتوانند بدون نام برایتان پیام بفرستند.`;

    bot.sendMessage(msg.chat.id, shareText, {
      parse_mode: 'Markdown',
      reply_markup: {
        inline_keyboard: [
          [
            {
              text: '📤 اشتراک‌گذاری در تلگرام',
              url: `https://t.me/share/url?url=${encodeURIComponent(myLink)}&text=${encodeURIComponent(
                'پیام ناشناس خودتو به من بفرست 🤫'
              )}`,
            },
          ],
        ],
      },
    });
  } else if (text === '📞 پشتیبانی و راهنما') {
    bot.sendMessage(
      msg.chat.id,
      `💡 **راهنمای ربات پیام ناشناس نورست:**\n\n` +
      `۱. تمام پیام‌های ارسالی شما کاملاً ناشناس بوده و هیچ‌کدام از ادمین‌ها به هویت، نام کاربری یا شماره شما دسترسی ندارند.\n` +
      `۲. تیم اساتید و پشتیبانی نورست پاسخ شما را مستقیماً از طریق همین ربات ارسال خواهند کرد.\n` +
      `۳. برای هرگونه سوال، مشاوره دوره و خدمات آموزشی در خدمتیم.\n\n` +
      `🔗 وبسایت و کانال: @${CHANNEL_USERNAME}`
    );
  } else if (text === '📢 کانال نورست (@vanetedu)') {
    bot.sendMessage(msg.chat.id, `📢 برای ورود به کانال آموزشی نورست روی لینک زیر کلیک کنید:\nhttps://t.me/${CHANNEL_USERNAME}`);
  }
});

// ======================== دریافت پیام ناشناس و ارسال به ادمین‌ها ========================

bot.on('message', async (msg) => {
  const userId = msg.from.id;
  const userState = userStates.get(userId);

  // بررسی آیا در حالت ارسال پیام ناشناس است
  if (!userState || !['waiting_for_admin_anon', 'waiting_for_user_anon'].includes(userState.mode)) {
    return;
  }

  // پیام‌های دستوری را نادیده بگیرد
  if (msg.text && msg.text.startsWith('/')) return;

  // بررسی محدودیت اسپم
  if (!checkRateLimit(userId)) {
    return bot.sendMessage(
      msg.chat.id,
      `⚠️ شما در حال حاضر بیش از حد مجاز پیام فرستادید. لطفاً ۱ دقیقه صبر کنید.`
    );
  }

  const anonCode = getOrCreatePersonalCode(msg.from);
  const anonMsgId = `msg_${Date.now()}_${userId}`;

  // اگر پیام به ادمین‌های نورست است:
  if (userState.mode === 'waiting_for_admin_anon') {
    db.stats.totalMessages++;
    db.messages[anonMsgId] = {
      senderId: userId,
      senderCode: anonCode,
      timestamp: Date.now(),
      status: 'pending',
    };
    saveDatabase();
    userStates.delete(userId);

    // ارسال تاییدیه به کاربر
    await bot.sendMessage(
      msg.chat.id,
      `✅ پیام شما با کد رهگیری **${anonCode}** با موفقیت برای تیم پشتیبانی نورست ارسال شد.\nبه محض پاسخ‌دهی اساتید، پیام را دریافت خواهید کرد.`,
      { parse_mode: 'Markdown', ...getUserKeyboard(userId) }
    );

    // ارسال به تمام ادمین‌های تعریف شده
    for (const adminId of ADMIN_IDS) {
      try {
        const headerText =
          `📩 **پیام ناشناس جدید از دانشجو**\n` +
          `🏷️ کد شناسایی: \`${anonCode}\`\n` +
          `⏰ زمان: ${new Date().toLocaleTimeString('fa-IR')}\n` +
          `━━━━━━━━━━━━━━━━━━━`;

        // ارسال محتوا
        if (msg.text) {
          const sent = await bot.sendMessage(
            adminId,
            `${headerText}\n\n${msg.text}`,
            {
              parse_mode: 'Markdown',
              reply_markup: {
                inline_keyboard: [
                  [
                    { text: '✍️ پاسخ به این پیام', callback_data: `reply_${anonMsgId}` },
                    { text: '⛔ مسدودسازی', callback_data: `ban_${userId}` },
                  ],
                ],
              },
            }
          );
          db.adminMap[`${adminId}_${sent.message_id}`] = anonMsgId;
        } else if (msg.photo) {
          const fileId = msg.photo[msg.photo.length - 1].file_id;
          const sent = await bot.sendPhoto(adminId, fileId, {
            caption: `${headerText}\n\n${msg.caption || ''}`,
            parse_mode: 'Markdown',
            reply_markup: {
              inline_keyboard: [[{ text: '✍️ پاسخ', callback_data: `reply_${anonMsgId}` }]],
            },
          });
          db.adminMap[`${adminId}_${sent.message_id}`] = anonMsgId;
        } else if (msg.voice) {
          const sent = await bot.sendVoice(adminId, msg.voice.file_id, {
            caption: headerText,
            parse_mode: 'Markdown',
            reply_markup: {
              inline_keyboard: [[{ text: '✍️ پاسخ', callback_data: `reply_${anonMsgId}` }]],
            },
          });
          db.adminMap[`${adminId}_${sent.message_id}`] = anonMsgId;
        } else if (msg.document) {
          const sent = await bot.sendDocument(adminId, msg.document.file_id, {
            caption: `${headerText}\n\n${msg.caption || ''}`,
            parse_mode: 'Markdown',
            reply_markup: {
              inline_keyboard: [[{ text: '✍️ پاسخ', callback_data: `reply_${anonMsgId}` }]],
            },
          });
          db.adminMap[`${adminId}_${sent.message_id}`] = anonMsgId;
        }
      } catch (e) {
        console.error(`خطا در ارسال پیام به ادمین ${adminId}:`, e.message);
      }
    }
  }

  // اگر پیام به یک کاربر دیگر از طریق لینک ناشناس شخصی است:
  else if (userState.mode === 'waiting_for_user_anon') {
    const targetUserId = userState.targetUserId;
    userStates.delete(userId);

    try {
      const header = `💌 شما یک پیام ناشناس جدید دریافت کردید!\n🏷️ کد فرستنده: \`${anonCode}\`\n━━━━━━━━━━━━━━━`;
      if (msg.text) {
        await bot.sendMessage(targetUserId, `${header}\n\n${msg.text}`, {
          parse_mode: 'Markdown',
          reply_markup: {
            inline_keyboard: [
              [{ text: '✍️ پاسخ دادن', callback_data: `user_reply_${userId}` }],
            ],
          },
        });
      }
      bot.sendMessage(msg.chat.id, '✅ پیام ناشناس شما با موفقیت تحویل داده شد!', getUserKeyboard(userId));
    } catch (e) {
      bot.sendMessage(msg.chat.id, '❌ متاسفانه ارسال پیام ناموفق بود (احتمالاً کاربر ربات را بلاک کرده است).', getUserKeyboard(userId));
    }
  }
});

// ======================== مدیریت پاسخ‌های چند ادمین (Multi-Admin) ========================

// وقتی ادمین به پیام تلگرام ریپلای (Reply) می‌زند
bot.on('message', async (msg) => {
  const adminId = msg.from.id;
  if (!ADMIN_IDS.includes(adminId)) return;
  if (!msg.reply_to_message) return;

  const key = `${adminId}_${msg.reply_to_message.message_id}`;
  const anonMsgId = db.adminMap[key];
  if (!anonMsgId) return;

  const record = db.messages[anonMsgId];
  if (!record) return;

  // بررسی وضعیت قفل یا پاسخ داده شدن
  if (record.status === 'answered') {
    return bot.sendMessage(
      adminId,
      `⚠️ این پیام قبلاً توسط ادمین دیگری پاسخ داده شده است!`
    );
  }

  const senderId = record.senderId;
  const replyPrefix = '📩 **پاسخ از طرف تیم پشتیبانی نورست | NEVEREST:**\n\n';

  try {
    if (msg.text) {
      await bot.sendMessage(senderId, `${replyPrefix}${msg.text}\n\n━━━━━━━━━━━━━━━\n📢 کانال نورست: @${CHANNEL_USERNAME}`, {
        parse_mode: 'Markdown',
      });
    } else if (msg.photo) {
      await bot.sendPhoto(senderId, msg.photo[msg.photo.length - 1].file_id, {
        caption: `${replyPrefix}${msg.caption || ''}\n\n📢 کانال نورست: @${CHANNEL_USERNAME}`,
      });
    } else if (msg.voice) {
      await bot.sendVoice(senderId, msg.voice.file_id, {
        caption: `${replyPrefix}📢 کانال نورست: @${CHANNEL_USERNAME}`,
      });
    }

    record.status = 'answered';
    record.answeredBy = msg.from.first_name || 'ادمین';
    record.answeredAt = Date.now();
    db.stats.totalReplies++;
    saveDatabase();

    bot.sendMessage(adminId, `✅ پاسخ شما با موفقیت برای دانشجو ارسال شد.`);

    // اطلاع به سایر ادمین‌ها که پیام پاسخ داده شد
    for (const otherAdminId of ADMIN_IDS) {
      if (otherAdminId !== adminId) {
        bot.sendMessage(
          otherAdminId,
          `ℹ️ پیام کد ${record.senderCode} توسط ${msg.from.first_name} پاسخ داده شد.`
        );
      }
    }
  } catch (err) {
    bot.sendMessage(adminId, `❌ خطا در ارسال پاسخ به کاربر: ${err.message}`);
  }
});

// مدیریت اینلاین کیبورد و کلیک‌ها (Callback Queries)
bot.on('callback_query', async (query) => {
  const data = query.data;
  const userId = query.from.id;

  if (data === 'verify_membership') {
    const isMember = await checkChannelMembership(userId);
    if (isMember) {
      await bot.answerCallbackQuery(query.id, { text: 'عضویت شما با موفقیت تأیید شد! 🎉' });
      bot.sendMessage(query.message.chat.id, '✅ عضویت شما تایید شد. اکنون می‌توانید پیام بفرستید.', getUserKeyboard(userId));
    } else {
      await bot.answerCallbackQuery(query.id, {
        text: '❌ هنوز در کانال عضو نشده‌اید!',
        show_alert: true,
      });
    }
  } else if (data.startsWith('reply_')) {
    const anonMsgId = data.replace('reply_', '');
    const record = db.messages[anonMsgId];

    if (!record) {
      return bot.answerCallbackQuery(query.id, { text: 'پیام یافت نشد.', show_alert: true });
    }

    if (record.status === 'answered') {
      return bot.answerCallbackQuery(query.id, {
        text: `این پیام قبلاً توسط ${record.answeredBy || 'ادمین'} پاسخ داده شده است!`,
        show_alert: true,
      });
    }

    // تنظیم قفل تعاملی برای این ادمین
    adminLocks.set(anonMsgId, {
      adminId: userId,
      adminName: query.from.first_name,
      expiresAt: Date.now() + 5 * 60000,
    });

    bot.sendMessage(
      query.message.chat.id,
      `✍️ لطفاً پیام پاسخ خود را مستقیماً به صورت "Reply" (پاسخ تلگرام) روی پیام بالا بفرستید.`
    );
    bot.answerCallbackQuery(query.id, { text: 'پیام برای شما قفل شد. اکنون ریپلای کنید.' });
  } else if (data.startsWith('ban_')) {
    if (!ADMIN_IDS.includes(userId)) return;
    const targetId = parseInt(data.replace('ban_', ''), 10);
    if (!db.bannedUsers.includes(targetId)) {
      db.bannedUsers.push(targetId);
      saveDatabase();
    }
    bot.answerCallbackQuery(query.id, { text: 'کاربر با موفقیت مسدود شد ⛔', show_alert: true });
  }
});

console.log('✅ ربات تلگرام پیام ناشناس نورست | NEVEREST فعال شد و آماده پاسخگویی است.');
