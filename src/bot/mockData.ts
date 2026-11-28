import { AdminUser, AnonMessage, TelegramUser } from './engine';

export const INITIAL_ADMINS: AdminUser[] = [
  {
    id: 101,
    name: 'استاد طه شفیعی',
    username: 'tahashafi21',
    role: 'superadmin',
    avatarColor: '#3b82f6',
    messagesAnswered: 48,
  },
  {
    id: 102,
    name: 'مهندس رضایی (پشتیبان فنی)',
    username: 'rezaei_support',
    role: 'support',
    avatarColor: '#10b981',
    messagesAnswered: 32,
  },
  {
    id: 103,
    name: 'خانم علیزاده (مشاور ثبت‌نام)',
    username: 'alizadeh_vanet',
    role: 'support',
    avatarColor: '#8b5cf6',
    messagesAnswered: 19,
  },
];

export const INITIAL_STUDENTS: TelegramUser[] = [
  {
    id: 901,
    firstName: 'علی',
    username: 'ali_dev',
    personalCode: 'VN-48192',
    joinedChannel: true,
    createdAt: Date.now() - 3600000 * 24 * 3,
  },
  {
    id: 902,
    firstName: 'سارا',
    username: 'sara_prog',
    personalCode: 'VN-82914',
    joinedChannel: true,
    createdAt: Date.now() - 3600000 * 24 * 2,
  },
  {
    id: 903,
    firstName: 'محمد',
    username: 'm_reza',
    personalCode: 'VN-19382',
    joinedChannel: false,
    createdAt: Date.now() - 3600000 * 5,
  },
];

export const INITIAL_MESSAGES: AnonMessage[] = [
  {
    id: 'msg_vanet_1',
    senderId: 901,
    senderPersonalCode: 'VN-48192',
    category: 'academic',
    content: 'سلام استاد خسته نباشید، آیا کدهای جلسه آخر درس برنامه‌نویسی در کانال @vanetedu قرار گرفته یا فقط در گیت‌هاب هست؟',
    type: 'text',
    timestamp: Date.now() - 1000 * 60 * 18,
    status: 'answered',
    replies: [
      {
        id: 'rep_1',
        adminId: 101,
        adminName: 'استاد طه شفیعی',
        content: 'سلام و درود! بله کدهای کامل به همراه جزوه PDF دیشب داخل کانال @vanetedu پین شده و لینک ریپازیتوری هم در پست آخر موجوده.',
        timestamp: Date.now() - 1000 * 60 * 12,
      },
    ],
  },
  {
    id: 'msg_vanet_2',
    senderId: 902,
    senderPersonalCode: 'VN-82914',
    category: 'consulting',
    content: 'سلام، برای شرکت در دوره جامع بک‌اند نورست آیا پیش‌نیاز خاصی لازمه یا از مبانی صفر شروع میشه؟',
    type: 'text',
    timestamp: Date.now() - 1000 * 60 * 5,
    status: 'in_progress',
    claimedByAdminId: 102,
    claimedByAdminName: 'مهندس رضایی (پشتیبان فنی)',
    claimedAt: Date.now() - 1000 * 60 * 1,
    replies: [],
  },
  {
    id: 'msg_vanet_3',
    senderId: 903,
    senderPersonalCode: 'VN-19382',
    category: 'feedback',
    content: 'کیفیت آموزش‌های کانال نورست فوق‌العادست واقعا تشکر می‌کنم، اگر امکانش هست ورکشاپ داکر و استقرار روی سرور لینوکس هم بگذارید.',
    type: 'text',
    timestamp: Date.now() - 1000 * 60 * 2,
    status: 'pending',
    replies: [],
  },
];

export const CANNED_RESPONSES = [
  'سلام دانشجوی گرامی، پاسخ شما در جلسه بعدی کلاس بررسی و حل تمرین خواهد شد.',
  'سلام، فایل و جزوه تکمیلی در کانال تلگرام @vanetedu قرار گرفت.',
  'سلام و وقت بخیر، پیش‌ثبت‌نام دوره انجام شد و لینک اختصاصی به زودی براتون ارسال میشه.',
  'سلام، لطفاً فایل کد یا تصویر خطایی که دریافت می‌کنید رو هم برای بررسی بفرستید.',
];
