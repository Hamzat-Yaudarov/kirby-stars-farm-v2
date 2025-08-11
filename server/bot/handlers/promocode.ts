import TelegramBot from 'node-telegram-bot-api';

export async function handlePromocode(bot: TelegramBot, msg: any, userId: number) {
  let message = `🎫 **Промокод**\n\n`;
  message += `📝 Отправьте промокод в чат, чтобы активировать его.\n\n`;
  message += `💡 **Как использовать:**\n`;
  message += `1. Получите промокод от администратора\n`;
  message += `2. Отправьте его в этот чат\n`;
  message += `3. Получите награду!\n\n`;
  message += `⚠️ Каждый промокод можно использовать только один раз.`;

  await bot.editMessageText(message, {
    chat_id: msg.chat.id,
    message_id: msg.message_id,
    parse_mode: 'Markdown',
    reply_markup: {
      inline_keyboard: [
        [
          { text: '💎 Заработать звёзды', callback_data: 'get_stars' },
          { text: '📋 Задания', callback_data: 'tasks' }
        ],
        [
          { text: '🏠 Главное меню', callback_data: 'main_menu' }
        ]
      ]
    }
  });
}
