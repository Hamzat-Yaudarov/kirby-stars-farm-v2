import TelegramBot from 'node-telegram-bot-api';
import { queries } from '../../database/database.js';
import { getWeekStart, formatNumber } from '../utils.js';

export async function handleRatings(bot: TelegramBot, msg: any, userId: number) {
  const weekStart = getWeekStart();
  const topUsers = queries.getWeeklyTop.all(weekStart);
  
  let message = `🏆 **Рейтинг по рефералам за неделю**\n\n`;
  message += `📅 Неделя: ${new Date(weekStart).toLocaleDateString('ru-RU')}\n\n`;

  if (topUsers.length === 0) {
    message += `📊 Рейтинг пока пуст.\n\nПриглашайте друзей и станьте первым в топе!`;
  } else {
    message += `🥇 **Топ пользователей:**\n\n`;
    
    topUsers.slice(0, 10).forEach((user: any, index: number) => {
      const medal = index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '🥉' : `${index + 1}️⃣`;
      const name = user.first_name || user.username || 'Пользователь';
      message += `${medal} ${name} - ${formatNumber(user.referrals_count)} рефералов\n`;
    });
    
    message += `\n🎁 **Призы за неделю:**\n`;
    message += `🥇 №1 - 100 ⭐\n`;
    message += `🥈 №2 - 75 ⭐\n`;
    message += `🥉 №3 - 50 ⭐\n`;
    message += `4️⃣ №4 - 25 ⭐\n`;
    message += `5️⃣ №5 - 15 ⭐\n\n`;
    
    // Check current user position
    const currentUser = topUsers.find((user: any) => user.telegram_id === userId);
    if (currentUser) {
      const position = topUsers.findIndex((user: any) => user.telegram_id === userId) + 1;
      message += `📊 **Ваша позиция:** ${position} место (${formatNumber(currentUser.referrals_count)} рефералов)`;
    } else {
      message += `📊 Вы пока не в рейтинге. Приглашайте друзей!`;
    }
  }

  await bot.editMessageText(message, {
    chat_id: msg.chat.id,
    message_id: msg.message_id,
    parse_mode: 'Markdown',
    reply_markup: {
      inline_keyboard: [
        [
          { text: '💎 Пригласить друзей', callback_data: 'get_stars' },
          { text: '👤 Профиль', callback_data: 'profile' }
        ],
        [
          { text: '🏠 Главное меню', callback_data: 'main_menu' }
        ]
      ]
    }
  });
}
