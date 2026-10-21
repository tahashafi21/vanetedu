module.exports = {
  apps: [
    {
      name: 'vanet-anon-bot',
      script: 'bot.js',
      instances: 1,
      autorestart: true,
      watch: false,
      max_memory_restart: '50M', // اگر مصرف رم از ۵۰ مگابایت بیشتر شد خودکار ریستارت می‌کند
      env: {
        NODE_ENV: 'production',
      },
    },
  ],
};
