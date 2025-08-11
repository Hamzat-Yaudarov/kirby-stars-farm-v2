import TelegramBot from 'node-telegram-bot-api';
import { queries } from '../../database/database.js';
import { generateReferralCode, createReferralChain, parseReferralCode } from '../utils.js';
import { checkRequiredChannels, sendRequiredChannelsMessage } from '../middleware/channelCheck.js';
import { mainMenuKeyboard } from '../bot.js';

export async function handleStart(bot: TelegramBot, msg: any, match: RegExpExecArray | null) {
  const chatId = msg.chat.id;
  const userId = msg.from.id;
  const username = msg.from.username;
  const firstName = msg.from.first_name;
  const lastName = msg.from.last_name;
  
  // Check required channels first
  const canUseBot = await checkRequiredChannels(bot, userId);
  if (!canUseBot) {
    await sendRequiredChannelsMessage(bot, chatId);
    return;
  }

  // Check if user already exists
  let user = queries.getUserByTelegramId.get(userId);
  
  if (!user) {
    // Create new user
    const referralCode = generateReferralCode();
    const startParam = match?.[1]?.trim();
    const referrerCode = startParam ? parseReferralCode(startParam) : null;
    
    let referrerId = null;
    if (referrerCode) {
      const referrer = queries.getUserByTelegramId.get()
        .find((u: any) => u.referral_code === referrerCode);
      if (referrer && referrer.telegram_id !== userId) {
        referrerId = referrer.id;
      }
    }

    try {
      queries.createUser.run(
        userId,
        username || null,
        firstName || null,
        lastName || null,
        referralCode,
        referrerId
      );

      user = queries.getUserByTelegramId.get(userId);

      // Create referral chain if referred
      if (referrerCode && referrerId) {
        await createReferralChain(user.id, referrerCode);
      }

      // Welcome message for new users
      await bot.sendMessage(chatId, 
        `🌟 Добро пожаловать в KirbyStarsFarm, ${firstName}!\n\n` +
        `🎯 Здесь вы можете зарабатывать Telegram Stars!\n\n` +
        `💎 Ваш стартовый баланс: 0 ⭐\n` +
        `🔗 Ваш реферальный код: \`${user.referral_code}\`\n\n` +
        `📋 Выполняйте задания, приглашайте друзей и зарабатывайте звёзды!`,
        { parse_mode: 'Markdown', ...mainMenuKeyboard }
      );
    } catch (error) {
      console.error('Error creating user:', error);
      await bot.sendMessage(chatId, '❌ Ошибка регистрации. Попробуйте позже.');
      return;
    }
  } else {
    // Existing user
    await bot.sendMessage(chatId, 
      `🌟 С возвращением, ${firstName}!\n\n` +
      `💰 Ваш баланс: ${user.balance} ⭐\n\n` +
      `Выберите действие:`,
      mainMenuKeyboard
    );
  }
}
