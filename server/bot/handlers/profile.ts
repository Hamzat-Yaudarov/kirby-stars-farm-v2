import TelegramBot from 'node-telegram-bot-api';
import { getUserStats, formatNumber, generateInviteLink } from '../utils.js';

export async function handleProfile(bot: TelegramBot, msg: any, userId: number) {
  const stats = getUserStats(userId);
  
  if (!stats) {
    await bot.editMessageText('❌ Пользователь не найден.', {
      chat_id: msg.chat.id,
      message_id: msg.message_id
    });
    return;
  }

  const { user, referrals_level1, referrals_level2, pets, total_boosts } = stats;
  
  const inviteLink = generateInviteLink(user.referral_code);
  
  let message = `👤 **Ваш профиль**\n\n`;
  message += `💰 **Баланс:** ${formatNumber(user.balance)} ⭐\n\n`;
  
  message += `👥 **Рефералы:**\n`;
  message += `└ 1 уровень: ${formatNumber(referrals_level1)} чел.\n`;
  message += `└ 2 уровень: ${formatNumber(referrals_level2)} чел.\n\n`;
  
  if (pets.length > 0) {
    message += `🐾 **Питомцы (${pets.length}):**\n`;
    pets.forEach(pet => {
      message += `└ ${pet.name} (ур. ${pet.level})\n`;
    });
    message += `\n`;
    
    message += `⚡ **Бусты:**\n`;
    if (total_boosts.click_boost > 0) {
      message += `└ Клики: +${(total_boosts.click_boost * 100).toFixed(1)}%\n`;
    }
    if (total_boosts.referral_level1_boost > 0) {
      message += `└ Рефералы 1 ур.: +${formatNumber(total_boosts.referral_level1_boost)} ⭐\n`;
    }
    if (total_boosts.referral_level2_boost > 0) {
      message += `└ Рефералы 2 ур.: +${formatNumber(total_boosts.referral_level2_boost)} ⭐\n`;
    }
    if (total_boosts.task_boost > 0) {
      message += `└ Задания: +${(total_boosts.task_boost * 100).toFixed(1)}%\n`;
    }
    message += `\n`;
  } else {
    message += `🐾 **Питомцы:** Нет\n\n`;
  }
  
  message += `🔗 **Реферальная ссылка:**\n`;
  message += `\`${inviteLink}\`\n\n`;
  message += `👆 Нажмите на ссылку, чтобы скопировать`;

  await bot.editMessageText(message, {
    chat_id: msg.chat.id,
    message_id: msg.message_id,
    parse_mode: 'Markdown',
    reply_markup: {
      inline_keyboard: [
        [
          { text: '💎 Получить звёзды', callback_data: 'get_stars' },
          { text: '🐾 Питомцы', callback_data: 'pets' }
        ],
        [
          { text: '🏠 Главное меню', callback_data: 'main_menu' }
        ]
      ]
    }
  });
}
