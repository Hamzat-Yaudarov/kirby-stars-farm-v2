import TelegramBot from 'node-telegram-bot-api';
import { queries } from '../../database/database.js';
import { getUserStats, formatNumber } from '../utils.js';

export async function handleLotteries(bot: TelegramBot, msg: any, userId: number) {
  const stats = getUserStats(userId);
  if (!stats) return;

  const { user } = stats;
  const activeLotteries = queries.getActiveLotteries.all();
  
  let message = `🎲 **Лотереи**\n\n`;
  message += `💰 Ваш баланс: ${formatNumber(user.balance)} ⭐\n\n`;

  if (activeLotteries.length === 0) {
    message += `📋 Активных лотерей пока нет.\n\nСледите за обновлениями!`;
  } else {
    message += `🎫 **Активные лотереи:**\n\n`;
    
    for (const lottery of activeLotteries) {
      const ticketCount = queries.getLotteryTicketCount.get(lottery.id).count;
      const remainingTickets = lottery.total_tickets - ticketCount;
      const prizePool = ticketCount * lottery.ticket_price * (1 - lottery.bot_commission_percent / 100);
      
      message += `🎲 **${lottery.title}**\n`;
      if (lottery.description) {
        message += `└ ${lottery.description}\n`;
      }
      message += `💰 Цена билета: ${formatNumber(lottery.ticket_price)} ⭐\n`;
      message += `🎁 Призовой фонд: ${formatNumber(prizePool)} ⭐\n`;
      message += `🎫 Билетов продано: ${ticketCount}/${lottery.total_tickets}\n`;
      message += `⏳ Осталось билетов: ${remainingTickets}\n`;
      
      if (remainingTickets > 0 && user.balance >= lottery.ticket_price) {
        message += `✅ Доступна для покупки\n`;
      } else if (remainingTickets > 0) {
        message += `❌ Недостаточно звёзд\n`;
      } else {
        message += `🔒 Все билеты проданы\n`;
      }
      message += `\n`;
    }
  }

  const keyboard = [];
  
  // Add buy buttons for each lottery
  for (const lottery of activeLotteries) {
    const ticketCount = queries.getLotteryTicketCount.get(lottery.id).count;
    const remainingTickets = lottery.total_tickets - ticketCount;
    const canBuy = remainingTickets > 0 && user.balance >= lottery.ticket_price;
    
    if (remainingTickets > 0) {
      const buttonText = `${canBuy ? '🎫' : '❌'} ${lottery.title} (${formatNumber(lottery.ticket_price)} ⭐)`;
      keyboard.push([{ 
        text: buttonText, 
        callback_data: `lottery_buy_${lottery.id}` 
      }]);
    }
  }

  if (activeLotteries.length === 0 || keyboard.length === 0) {
    keyboard.push([
      { text: '💎 Заработать звёзды', callback_data: 'get_stars' },
      { text: '📋 Задания', callback_data: 'tasks' }
    ]);
  }

  keyboard.push([{ text: '🏠 Главное меню', callback_data: 'main_menu' }]);

  await bot.editMessageText(message, {
    chat_id: msg.chat.id,
    message_id: msg.message_id,
    parse_mode: 'Markdown',
    reply_markup: { inline_keyboard: keyboard }
  });
}
