import TelegramBot from 'node-telegram-bot-api';
import { queries, db } from '../../database/database.js';
import { getUserStats, canOpenCaseToday, getRandomCaseReward } from '../utils.js';

export async function handleCases(bot: TelegramBot, msg: any, userId: number) {
  const stats = getUserStats(userId);
  if (!stats) return;

  // Check if user invited 3+ friends today
  const canOpen = canOpenCaseToday(userId);
  
  // Get today's referral count
  const today = new Date().toISOString().split('T')[0];
  const todayReferrals = queries.getReferralCount.all(userId)
    .filter((r: any) => r.created_at?.split(' ')[0] === today)
    .reduce((total: number, r: any) => total + r.count, 0);

  let message = `🎁 **Ежедневный кейс**\n\n`;
  
  if (canOpen) {
    // User can open case
    const caseData = db.prepare('SELECT * FROM cases WHERE id = 1').get();
    const rewards = JSON.parse(caseData.rewards);
    const selectedReward = getRandomCaseReward(rewards);
    
    // Give reward
    queries.updateUserBalance.run(selectedReward.amount, userId);
    
    // Record case opening
    db.prepare(`
      INSERT INTO user_cases (user_id, case_id, reward_amount)
      VALUES (?, 1, ?)
    `).run(userId, selectedReward.amount);

    message += `✅ **Кейс открыт!**\n\n`;
    message += `🎉 Вы получили: **${selectedReward.amount} ⭐**\n\n`;
    message += `💰 Ваш баланс: ${stats.user.balance + selectedReward.amount} ⭐\n\n`;
    message += `📅 Следующий кейс будет доступен завтра п��и условии приглашения 3+ друзей.`;
  } else {
    message += `📋 **Условия открытия:**\n`;
    message += `└ Пригласить 3+ друзей за день\n\n`;
    message += `📊 **Ваш прогресс сегодня:**\n`;
    message += `└ Приглашено: ${todayReferrals}/3 друзей\n\n`;
    
    if (todayReferrals === 0) {
      message += `🔗 Поделитесь своей реферальной ссылкой с друзьями!`;
    } else if (todayReferrals < 3) {
      message += `📈 Вам нужно пригласить ещё ${3 - todayReferrals} друзей для открытия кейса.`;
    }
  }

  const keyboard = [];
  
  if (!canOpen) {
    keyboard.push([{ text: '💎 Получить звёзды', callback_data: 'get_stars' }]);
  }
  
  keyboard.push([
    { text: '👤 Профиль', callback_data: 'profile' },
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
