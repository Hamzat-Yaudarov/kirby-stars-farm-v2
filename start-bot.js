// Простой скрипт для запуска бота в режиме разработки
require('dotenv').config();

const TelegramBot = require('node-telegram-bot-api');

// Токен бота
const BOT_TOKEN = '8155190346:AAEjkRihVsGkndNhmBN5ptYnz2GUT6qScnM';

// Создаем бота
const bot = new TelegramBot(BOT_TOKEN, { polling: true });

console.log('🤖 Бот запущен и готов к работе!');

// Простой обработчик команды /start
bot.onText(/\/start/, (msg) => {
  const chatId = msg.chat.id;
  const firstName = msg.from.first_name;
  
  const welcomeMessage = `🌟 Добро пожаловать в KirbyStarsFarm, ${firstName}!

🎯 Здесь вы можете зарабатывать Telegram Stars!

💎 Ваш стартовый баланс: 0 ⭐

📋 Что можно делать:
• 👆 Кликать каждый день
• 📋 Выполнять задания
• 👥 Приглашать друзей
• 🐾 Покупать питомцев
• 🎁 Открывать кейсы

Используйте кнопки ниже для навигации:`;

  const keyboard = {
    reply_markup: {
      inline_keyboard: [
        [
          { text: '👤 Профиль', callback_data: 'profile' },
          { text: '👆 Кликнуть', callback_data: 'click' }
        ],
        [
          { text: '📋 Задания', callback_data: 'tasks' },
          { text: '💎 Получить звёзды', callback_data: 'get_stars' }
        ]
      ]
    }
  };

  bot.sendMessage(chatId, welcomeMessage, keyboard);
});

// Обработчик кнопок
bot.on('callback_query', (callbackQuery) => {
  const action = callbackQuery.data;
  const msg = callbackQuery.message;
  const chatId = msg.chat.id;

  bot.answerCallbackQuery(callbackQuery.id);

  switch(action) {
    case 'profile':
      bot.editMessageText('👤 Ваш профиль:\n\n💰 Баланс: 0 ⭐\n👥 Рефералы: 0\n\n(Полная версия в разработке)', {
        chat_id: chatId,
        message_id: msg.message_id,
        reply_markup: {
          inline_keyboard: [[{ text: '🏠 Главное меню', callback_data: 'main_menu' }]]
        }
      });
      break;
      
    case 'click':
      bot.editMessageText('👆 Ежедневный клик!\n\n✅ Вы получили 0.1 ⭐\n\n⏰ Следующий клик завтра!', {
        chat_id: chatId,
        message_id: msg.message_id,
        reply_markup: {
          inline_keyboard: [[{ text: '🏠 Главное меню', callback_data: 'main_menu' }]]
        }
      });
      break;
      
    case 'tasks':
      bot.editMessageText('📋 Задания:\n\n1. Подпишитесь на канал @example\n2. Вступите в чат @example_chat\n\n💰 Награда: 5 ⭐ за каждое', {
        chat_id: chatId,
        message_id: msg.message_id,
        reply_markup: {
          inline_keyboard: [[{ text: '🏠 Главное меню', callback_data: 'main_menu' }]]
        }
      });
      break;
      
    case 'get_stars':
      bot.editMessageText('💎 Получить звёзды:\n\n🤝 Приглашайте друзей:\n• +3 ⭐ за каждого друга\n• +0.05 ⭐ за друга друга\n\n🔗 Ваша ссылка:\nhttps://t.me/kirbystarsfarmbot?start=ABC123', {
        chat_id: chatId,
        message_id: msg.message_id,
        reply_markup: {
          inline_keyboard: [[{ text: '🏠 Главное меню', callback_data: 'main_menu' }]]
        }
      });
      break;
      
    case 'main_menu':
      const welcomeMessage = `🌟 Главное меню KirbyStarsFarm

Выберите действие:`;

      const keyboard = {
        inline_keyboard: [
          [
            { text: '👤 Профиль', callback_data: 'profile' },
            { text: '👆 Кликнуть', callback_data: 'click' }
          ],
          [
            { text: '📋 Задания', callback_data: 'tasks' },
            { text: '💎 Получить звёзды', callback_data: 'get_stars' }
          ]
        ]
      };

      bot.editMessageText(welcomeMessage, {
        chat_id: chatId,
        message_id: msg.message_id,
        reply_markup: keyboard
      });
      break;
  }
});

// Обработка ошибок
bot.on('error', (error) => {
  console.error('Ошибка бота:', error);
});

bot.on('polling_error', (error) => {
  console.error('Ошибка polling:', error);
});
