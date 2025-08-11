import TelegramBot from 'node-telegram-bot-api';
import { getUserStats, generateInviteLink, formatNumber } from '../utils.js';

export async function handleEarnStars(bot: TelegramBot, msg: any, userId: number) {
  const stats = getUserStats(userId);
  if (!stats) return;

  const { user, referrals_level1, referrals_level2, total_boosts } = stats;
  const inviteLink = generateInviteLink(user.referral_code);

  let message = `💎 **Как заработать звёзды**\n\n`;
  
  message += `🤝 **Приглашай друзей и получай:**\n`;
  const level1Reward = 3 + total_boosts.referral_level1_boost;
  const level2Reward = 0.05 + total_boosts.referral_level2_boost;
  message += `└ За каждого друга: ${formatNumber(level1Reward)} ⭐\n`;
  message += `└ За друга твоего друга: ${formatNumber(level2Reward)} ⭐\n\n`;
  
  message += `📊 **Твои рефералы:**\n`;
  message += `└ 1 уровень: ${formatNumber(referrals_level1)} чел.\n`;
  message += `└ 2 уровень: ${formatNumber(referrals_level2)} чел.\n\n`;
  
  if (total_boosts.referral_level1_boost > 0 || total_boosts.referral_level2_boost > 0) {
    message += `⚡ **Твои бусты от питомцев:**\n`;
    if (total_boosts.referral_level1_boost > 0) {
      message += `└ 1 уровень: +${formatNumber(total_boosts.referral_level1_boost)} ⭐\n`;
    }
    if (total_boosts.referral_level2_boost > 0) {
      message += `└ 2 уровень: +${formatNumber(total_boosts.referral_level2_boost)} ⭐\n`;
    }
    message += `\n`;
  }
  
  message += `🔗 **Твоя реферальная ссылка:**\n`;
  message += `\`${inviteLink}\`\n\n`;
  message += `📱 Отправь эту ссылку друзьям и получай звёзды за каждого!`;

  await bot.editMessageText(message, {
    chat_id: msg.chat.id,
    message_id: msg.message_id,
    parse_mode: 'Markdown',
    reply_markup: {
      inline_keyboard: [
        [
          { text: '📋 Задания', callback_data: 'tasks' },
          { text: '👆 Кликнуть', callback_data: 'click' }
        ],
        [
          { text: '🐾 Купить питомцев', callback_data: 'pets' }
        ],
        [
          { text: '🏠 Главное меню', callback_data: 'main_menu' }
        ]
      ]
    }
  });
}
