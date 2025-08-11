import TelegramBot from 'node-telegram-bot-api';
import { getUserStats, formatNumber } from '../utils.js';

export async function handleWithdraw(bot: TelegramBot, msg: any, userId: number) {
  const stats = getUserStats(userId);
  if (!stats) return;

  const { user } = stats;
  
  let message = `💰 **Вывод звёзд**\n\n`;
  message += `💎 Ваш баланс: ${formatNumber(user.balance)} ⭐\n\n`;
  message += `📋 **Доступные варианты вывода:**\n\n`;
  message += `🔸 15 ⭐ → Telegram Premium (7 дней)\n`;
  message += `🔸 25 ⭐ → Telegram Premium (14 дней)\n`;
  message += `🔸 50 ⭐ → Telegram Premium (1 месяц)\n`;
  message += `🔸 100 ⭐ → Telegram Premium (2 месяца)\n`;
  message += `🔸 1300 ⭐ → Telegram Premium (3 месяца)\n\n`;
  message += `⏳ Заявки обрабатываются в течение 24 часов.`;

  const withdrawalAmounts = [15, 25, 50, 100, 1300];
  const keyboard = [];

  // Add withdrawal buttons
  withdrawalAmounts.forEach(amount => {
    const canWithdraw = user.balance >= amount;
    let label = '';
    
    switch (amount) {
      case 15:
        label = 'Premium (7 дней)';
        break;
      case 25:
        label = 'Premium (14 дней)';
        break;
      case 50:
        label = 'Premium (1 месяц)';
        break;
      case 100:
        label = 'Premium (2 месяца)';
        break;
      case 1300:
        label = 'Premium (3 месяца)';
        break;
    }
    
    const buttonText = `${canWithdraw ? '✅' : '❌'} ${amount} ⭐ - ${label}`;
    keyboard.push([{ 
      text: buttonText, 
      callback_data: `withdraw_${amount}` 
    }]);
  });

  keyboard.push([
    { text: '💎 Заработать звёзды', callback_data: 'get_stars' },
    { text: '📋 Задания', callback_data: 'tasks' }
  ]);
  keyboard.push([{ text: '🏠 Главное меню', callback_data: 'main_menu' }]);

  await bot.editMessageText(message, {
    chat_id: msg.chat.id,
    message_id: msg.message_id,
    parse_mode: 'Markdown',
    reply_markup: { inline_keyboard: keyboard }
  });
}
