import TelegramBot from 'node-telegram-bot-api';
import { db } from '../../database/database.js';

const getRequiredChannels = db.prepare('SELECT * FROM required_channels WHERE is_active = 1');

export async function checkRequiredChannels(bot: TelegramBot, userId: number): Promise<boolean> {
  const requiredChannels = getRequiredChannels.all();
  
  if (requiredChannels.length === 0) {
    return true; // No required channels
  }

  for (const channel of requiredChannels) {
    try {
      const member = await bot.getChatMember(channel.channel_username, userId);
      
      if (member.status === 'left' || member.status === 'kicked') {
        return false;
      }
    } catch (error) {
      // If we can't check (private channel, etc.), assume not subscribed
      console.error(`Error checking subscription to ${channel.channel_username}:`, error);
      return false;
    }
  }

  return true;
}

export async function sendRequiredChannelsMessage(bot: TelegramBot, chatId: number) {
  const requiredChannels = getRequiredChannels.all();
  
  if (requiredChannels.length === 0) {
    return;
  }

  let message = '📢 Для использования бота необходимо подписаться на следующие каналы:\n\n';
  const keyboard = [];

  for (const channel of requiredChannels) {
    message += `• ${channel.channel_name || channel.channel_username}\n`;
    
    const channelUrl = channel.channel_username.startsWith('@') 
      ? `https://t.me/${channel.channel_username.slice(1)}`
      : channel.channel_username;
    
    keyboard.push([{ 
      text: `📢 ${channel.channel_name || channel.channel_username}`, 
      url: channelUrl 
    }]);
  }

  keyboard.push([{ text: '✅ Проверить подписку', callback_data: 'check_subscription' }]);

  await bot.sendMessage(chatId, message, {
    reply_markup: {
      inline_keyboard: keyboard
    }
  });
}
