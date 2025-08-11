import TelegramBot from 'node-telegram-bot-api';
import { queries } from '../../database/database.js';
import { getUserStats, canClickToday } from '../utils.js';

export async function handleClick(bot: TelegramBot, msg: any, userId: number) {
  if (!canClickToday(userId)) {
    await bot.editMessageText(
      '⏰ Вы уже кликали сегодня!\n\nВозвращайтесь завтра за новой наградой.', 
      {
        chat_id: msg.chat.id,
        message_id: msg.message_id,
        reply_markup: {
          inline_keyboard: [
            [{ text: '🏠 Главное меню', callback_data: 'main_menu' }]
          ]
        }
      }
    );
    return;
  }

  const stats = getUserStats(userId);
  if (!stats) return;

  // Calculate reward with boosts
  const baseReward = 0.1;
  const boostMultiplier = 1 + stats.total_boosts.click_boost;
  const finalReward = baseReward * boostMultiplier;

  // Record click and give reward
  const today = new Date().toISOString().split('T')[0];
  queries.insertDailyClick.run(userId, today, finalReward);
  queries.updateUserBalance.run(finalReward, userId);

  let message = `✅ **Ежедневный клик выполнен!**\n\n`;
  message += `💰 Получено: ${finalReward.toFixed(2)} ⭐\n`;
  
  if (stats.total_boosts.click_boost > 0) {
    message += `⚡ Буст: +${(stats.total_boosts.click_boost * 100).toFixed(1)}%\n`;
  }
  
  message += `\n⏰ Следующий клик будет доступен завтра!`;

  await bot.editMessageText(message, {
    chat_id: msg.chat.id,
    message_id: msg.message_id,
    parse_mode: 'Markdown',
    reply_markup: {
      inline_keyboard: [
        [
          { text: '👤 Профиль', callback_data: 'profile' },
          { text: '📋 Задания', callback_data: 'tasks' }
        ],
        [
          { text: '🏠 Главное меню', callback_data: 'main_menu' }
        ]
      ]
    }
  });
}
