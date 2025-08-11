# Деплой KirbyStarsFarm на VPS Reg.ru

## Быстрый старт

### Способ 1: Автоматический деплой с PM2

1. **Подключитесь к серверу по SSH:**
   ```bash
   ssh root@83.166.246.235
   ```

2. **Загрузите проект на сервер:**
   ```bash
   # Через git (рекомендуется)
   git clone https://github.com/yourusername/kirby-stars-farm.git
   cd kirby-stars-farm
   
   # Или загрузите zip архив и распакуйте
   ```

3. **Запустите автоматический деплой:**
   ```bash
   chmod +x deploy.sh
   ./deploy.sh
   ```

4. **Готово!** Бот и админ панель запущены

### Способ 2: Docker деплой

1. **Установите Docker и Docker Compose:**
   ```bash
   curl -fsSL https://get.docker.com -o get-docker.sh
   sh get-docker.sh
   
   sudo curl -L "https://github.com/docker/compose/releases/latest/download/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
   sudo chmod +x /usr/local/bin/docker-compose
   ```

2. **Запустите проект:**
   ```bash
   docker-compose up -d
   ```

## Настройка окружения

### Обязательные настройки

1. **Настройте переменные окружения** (создайте файл `.env`):
   ```
   NODE_ENV=production
   PORT=3000
   BOT_TOKEN=8155190346:AAEjkRihVsGkndNhmBN5ptYnz2GUT6qScnM
   ADMIN_KEY=your-secure-admin-key-here
   ```

2. **Настройте webhook для бота** (опционально, для лучшей производительности):
   ```bash
   curl -X POST "https://api.telegram.org/bot8155190346:AAEjkRihVsGkndNhmBN5ptYnz2GUT6qScnM/setWebhook" \
   -H "Content-Type: application/json" \
   -d '{"url": "https://your-domain.com/bot/webhook"}'
   ```

### Настройка базы данных

База данных SQLite создается автоматически при первом запуске в папке `data/bot.db`.

### Настройка SSL (рекомендуется)

1. **Получите SSL сертификат** (например, через Let's Encrypt):
   ```bash
   sudo apt install certbot
   sudo certbot certonly --standalone -d your-domain.com
   ```

2. **Обновите nginx.conf** - раскомментируйте SSL настройки

## Мониторинг и управление

### PM2 команды
```bash
pm2 status                    # Статус приложения
pm2 logs kirby-stars-farm     # Просмотр логов
pm2 restart kirby-stars-farm  # Перезапуск
pm2 stop kirby-stars-farm     # Остановка
pm2 delete kirby-stars-farm   # Удаление из PM2
```

### Docker команды
```bash
docker-compose ps             # Статус контейнеров
docker-compose logs app       # Логи приложения
docker-compose restart app    # Перезапуск
docker-compose down           # Остановка всех сервисов
docker-compose up -d          # Запуск в фоне
```

### Логи приложения
- PM2: `./logs/combined.log`
- Docker: `docker-compose logs app`

## Доступ к админ панели

1. **Откройте в браузере:** `http://your-server-ip:3000/admin`
2. **Используйте ключ доступа:** `admin123` (измените в коде!)

## Безопасность

⚠️ **ВАЖНО! Обязательно измените следующие параметры:**

1. **Админ ключ** в файле `server/routes/admin.ts`:
   ```javascript
   const adminAuth = (req, res, next) => {
     const adminKey = req.headers['x-admin-key'];
     if (adminKey !== 'your-secure-key-here') { // Замените на свой ключ
   ```

2. **Настройте файрвол:**
   ```bash
   sudo ufw allow 22    # SSH
   sudo ufw allow 80    # HTTP
   sudo ufw allow 443   # HTTPS
   sudo ufw enable
   ```

3. **Ограничьте доступ к админ панели** по IP (в nginx.conf):
   ```nginx
   location /admin {
       allow your-ip-address;
       deny all;
       # ... остальная конфигурация
   }
   ```

## Обновление проекта

### PM2 деплой
```bash
git pull origin main
npm install
npm run build
pm2 restart kirby-stars-farm
```

### Docker деплой
```bash
git pull origin main
docker-compose build app
docker-compose up -d app
```

## Резервное копирование

### Бэкап базы данных
```bash
# Создать бэкап
cp data/bot.db backups/bot_$(date +%Y%m%d_%H%M%S).db

# Восстановить из бэкапа
cp backups/bot_20240101_120000.db data/bot.db
pm2 restart kirby-stars-farm
```

## Устранение неполадок

### Бот не отвечает
1. Проверьте статус: `pm2 status`
2. Посмотрите логи: `pm2 logs kirby-stars-farm`
3. Проверьте токен бота
4. Убедитесь что порт 3000 открыт

### Админ панель недоступна
1. Проверьте статус сервера: `curl http://localhost:3000/api/ping`
2. Проверьте настройки файрвола
3. Убедитесь что используете правильный админ ключ

### База данных з��блокирована
```bash
pm2 stop kirby-stars-farm
# Подождите несколько секунд
pm2 start kirby-stars-farm
```

## Контакты поддержки

При возникновении проблем с деплоем:
1. Проверьте логи приложения
2. Убедитесь что все зависимости установлены
3. Проверьте права доступа к файлам

**Готовый к работе телеграм-бот с админ панелью!** 🚀
