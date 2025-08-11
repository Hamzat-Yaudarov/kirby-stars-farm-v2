#!/bin/bash

# Скрипт для деплоя на VPS Reg.ru
# Запускать этот скрипт после загрузки проекта на сервер

echo "🚀 Начинаем деплой KirbyStarsFarm бота..."

# Создаем папки для логов и данных
mkdir -p logs
mkdir -p data

# Проверяем наличие Node.js
if ! command -v node &> /dev/null; then
    echo "❌ Node.js не установлен. Устанавливаем..."
    curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
    sudo apt-get install -y nodejs
fi

# Проверяем наличие PM2
if ! command -v pm2 &> /dev/null; then
    echo "📦 Устанавливаем PM2..."
    sudo npm install -g pm2
fi

# Устанавливаем зависимости
echo "📦 Устанавливаем зависимости..."
npm install --production

# Собираем проект
echo "🔨 Собираем проект..."
npm run build

# Создаем базу данных если её нет
if [ ! -f "./data/bot.db" ]; then
    echo "🗄️ Инициализируем базу данных..."
    NODE_ENV=production node -e "
    const { initializeDatabase } = require('./dist/server/database/database.js');
    initializeDatabase();
    console.log('База данных инициализирована');
    "
fi

# Останавливаем предыдущую версию если запущена
echo "🔄 Останавливаем предыдущую версию..."
pm2 stop kirby-stars-farm 2>/dev/null || true
pm2 delete kirby-stars-farm 2>/dev/null || true

# Запускаем новую версию
echo "🚀 Запускаем приложение..."
pm2 start ecosystem.config.js --env production

# Сохраняем конфигурацию PM2
pm2 save

# Настраиваем автозапуск
pm2 startup systemd

echo "✅ Деплой завершен!"
echo ""
echo "📊 Статус приложения:"
pm2 status

echo ""
echo "📝 Полезные команды:"
echo "  pm2 status                 - статус приложения"
echo "  pm2 logs kirby-stars-farm  - логи приложения"
echo "  pm2 restart kirby-stars-farm - перезапуск"
echo "  pm2 stop kirby-stars-farm    - остановка"
echo ""
echo "🌐 Админ панель доступна по адресу: http://83.166.246.235:3000/admin"
echo "🤖 Бот должен быть активен и отвечать на команды"
