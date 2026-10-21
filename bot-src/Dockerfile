FROM node:20-alpine

WORKDIR /app

# نصب پکیج‌ها با حداقل حجم
COPY package.json ./
RUN npm install --omit=dev --silent

# کپی سورس کد
COPY . .

# ایجاد دایرکتوری و مجوز دیتابیس
VOLUME ["/app/data"]

ENV NODE_ENV=production

CMD ["node", "bot.js"]
