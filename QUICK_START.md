# 🚀 Быстрый запуск бота

## Локально (для тестирования)

1. **Запустите простую версию бота:**
```bash
npm run bot
```

2. **Откройте админ панель:**
```bash
npm run dev
```
Затем идите на http://localhost:8080/admin

## На вашем сервере (83.166.246.235)

### Подключение к серверу:
```bash
ssh root@83.166.246.235
```

### Автоматический деплой:
```bash
git clone https://github.com/yourusername/kirby-stars-farm.git
cd kirby-stars-farm
chmod +x deploy.sh
./deploy.sh
```

### После деплоя:
- **Бот:** @kirbystarsfarmbot
- **Админ панель:** http://83.166.246.235:3000/admin
- **Ключ админки:** admin123

## Проверка статуса:
```bash
pm2 status
pm2 logs kirby-stars-farm
```

## Если что-то не работает:

1. **Проверьте логи:**
```bash
pm2 logs kirby-stars-farm
```

2. **Перезапустите:**
```bash
pm2 restart kirby-stars-farm
```

3. **Полная переустановка:**
```bash
pm2 stop kirby-stars-farm
pm2 delete kirby-stars-farm
./deploy.sh
```

## Важно:
- Измените админ ключ в продакшене!
- Откройте порт 3000 в файрволе
- Проверьте что токен бота правильный
