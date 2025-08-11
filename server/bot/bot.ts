import TelegramBot from 'node-telegram-bot-api';
import { initializeDatabase, queries } from '../database/database.js';
import type { User, CallbackData } from '@shared/types';
import { generateReferralCode, getUserStats, calculateBoosts } from './utils.js';
import { handleStart } from './handlers/start.js';
import { handleProfile } from './handlers/profile.js';
import { handleClick } from './handlers/click.js';
import { handleTasks } from './handlers/tasks.js';
import { handleEarnStars } from './handlers/earnStars.js';
import { handleCases } from './handlers/cases.js';
import { handlePets } from './handlers/pets.js';
import { handleRatings } from './handlers/ratings.js';
import { handleLotteries } from './handlers/lotteries.js';
import { handlePromocode } from './handlers/promocode.js';
import { handleWithdraw } from './handlers/withdraw.js';
import { checkRequiredChannels } from './middleware/channelCheck.js';

const BOT_TOKEN = '8155190346:AAEjkRihVsGkndNhmBN5ptYnz2GUT6qScnM';

export const bot = new TelegramBot(BOT_TOKEN, { polling: true });

// Initialize database on startup
initializeDatabase();

// Main menu keyboard
export const mainMenuKeyboard = {
  reply_markup: {
    inline_keyboard: [
      [
        { text: '👤 Профиль', callback_data: 'profile' },
        { text: '👆 Кликнуть', callback_data: 'click' }
      ],
      [
        { text: '📋 Задания', callback_data: 'tasks' },
        { text: '💎 Получить звёзды', callback_data: 'get_stars' }
      ],
      [
        { text: '🎁 Кейс', callback_data: 'cases' },
        { text: '🐾 Питомцы', callback_data: 'pets' }
      ],
      [
        { text: '🏆 Рейтинги', callback_data: 'ratings' },
        { text: '🎲 Лотереи', callback_data: 'lotteries' }
      ],
      [
        { text: '🎫 Промокод', callback_data: 'promocode' },
        { text: '💰 Вывод', callback_data: 'withdraw' }
      ]
    ]
  }
};

// Error handler
bot.on('error', (error) => {
  console.error('Bot error:', error);
});

// Polling error handler
bot.on('polling_error', (error) => {
  console.error('Polling error:', error);
});

// Start command handler
bot.onText(/\/start(.*)/, async (msg, match) => {
  try {
    await handleStart(bot, msg, match);
  } catch (error) {
    console.error('Error in /start:', error);
    bot.sendMessage(msg.chat.id, '❌ Произошла ошибка. Попробуйте позже.');
  }
});

// Callback query handler
bot.on('callback_query', async (callbackQuery) => {
  try {
    const data = callbackQuery.data as CallbackData;
    const msg = callbackQuery.message;
    const userId = callbackQuery.from.id;

    if (!msg) return;

    // Check if user is subscribed to required channels
    const canUseBot = await checkRequiredChannels(bot, userId);
    if (!canUseBot && data !== 'main_menu') {
      await bot.answerCallbackQuery(callbackQuery.id, {
        text: 'Подпишитесь на обязательные каналы для использования бота!',
        show_alert: true
      });
      return;
    }

    // Answer callback query to remove loading state
    await bot.answerCallbackQuery(callbackQuery.id);

    // Route to appropriate handler
    switch (data) {
      case 'profile':
        await handleProfile(bot, msg, userId);
        break;
      case 'click':
        await handleClick(bot, msg, userId);
        break;
      case 'tasks':
        await handleTasks(bot, msg, userId);
        break;
      case 'get_stars':
        await handleEarnStars(bot, msg, userId);
        break;
      case 'cases':
        await handleCases(bot, msg, userId);
        break;
      case 'pets':
        await handlePets(bot, msg, userId);
        break;
      case 'ratings':
        await handleRatings(bot, msg, userId);
        break;
      case 'lotteries':
        await handleLotteries(bot, msg, userId);
        break;
      case 'promocode':
        await handlePromocode(bot, msg, userId);
        break;
      case 'withdraw':
        await handleWithdraw(bot, msg, userId);
        break;
      case 'main_menu':
        await bot.editMessageText(
          '🌟 Добро пожаловать в KirbyStarsFarm! \n\nВыберите действие:',
          {
            chat_id: msg.chat.id,
            message_id: msg.message_id,
            ...mainMenuKeyboard
          }
        );
        break;
      default:
        // Handle dynamic callbacks (task_, pet_buy_, etc.)
        if (data.startsWith('task_')) {
          await handleTaskCallback(bot, msg, userId, data);
        } else if (data.startsWith('pet_buy_')) {
          await handlePetPurchase(bot, msg, userId, data);
        } else if (data.startsWith('lottery_buy_')) {
          await handleLotteryPurchase(bot, msg, userId, data);
        } else if (data.startsWith('withdraw_')) {
          await handleWithdrawAmount(bot, msg, userId, data);
        }
        break;
    }
  } catch (error) {
    console.error('Error in callback query:', error);
    await bot.answerCallbackQuery(callbackQuery.id, {
      text: 'Произошла ошибка. Попробуйте позже.',
      show_alert: true
    });
  }
});

// Handle text messages (for promocodes, etc.)
bot.on('message', async (msg) => {
  try {
    if (msg.text && !msg.text.startsWith('/') && msg.chat.type === 'private') {
      const userId = msg.from!.id;
      
      // Check if user is subscribed to required channels
      const canUseBot = await checkRequiredChannels(bot, userId);
      if (!canUseBot) {
        await bot.sendMessage(msg.chat.id, 
          '❌ Подпишитесь на обязательные каналы для использования бота!');
        return;
      }

      // Try to use text as promocode
      await handlePromocodeText(bot, msg, userId, msg.text);
    }
  } catch (error) {
    console.error('Error in message handler:', error);
  }
});

// Helper functions for callback handlers
async function handleTaskCallback(bot: TelegramBot, msg: any, userId: number, data: string) {
  const taskId = parseInt(data.split('_')[1]);
  
  if (data.startsWith('task_claim_')) {
    // Claim task reward
    const task = queries.getActiveTasks.get().find((t: any) => t.id === taskId);
    if (!task) return;

    queries.completeTask.run(userId, taskId);
    queries.updateUserBalance.run(task.reward, userId);

    await bot.editMessageText(
      `✅ Задание выполнено! Вы получили ${task.reward} ⭐`,
      {
        chat_id: msg.chat.id,
        message_id: msg.message_id,
        reply_markup: {
          inline_keyboard: [
            [{ text: '📋 К заданиям', callback_data: 'tasks' }],
            [{ text: '🏠 Главное меню', callback_data: 'main_menu' }]
          ]
        }
      }
    );
  } else {
    // Show task details
    await handleTaskDetails(bot, msg, userId, taskId);
  }
}

async function handleTaskDetails(bot: TelegramBot, msg: any, userId: number, taskId: number) {
  const task = queries.getActiveTasks.get().find((t: any) => t.id === taskId);
  if (!task) return;

  const completed = queries.getUserCompletedTasks.all(userId).find((t: any) => t.task_id === taskId);
  
  if (completed) {
    await bot.editMessageText(
      `✅ Задание уже выполнено!\n\n📝 ${task.title}\n💰 Награда: ${task.reward} ⭐`,
      {
        chat_id: msg.chat.id,
        message_id: msg.message_id,
        reply_markup: {
          inline_keyboard: [
            [{ text: '📋 К заданиям', callback_data: 'tasks' }],
            [{ text: '🏠 Главное меню', callback_data: 'main_menu' }]
          ]
        }
      }
    );
    return;
  }

  const keyboard = [
    [{ text: '✅ Проверить выполнение', callback_data: `task_claim_${taskId}` }],
    [{ text: '📋 К заданиям', callback_data: 'tasks' }],
    [{ text: '🏠 Главное меню', callback_data: 'main_menu' }]
  ];

  // Add subscription button if it's a channel/chat task
  if (task.task_type === 'subscribe_channel' || task.task_type === 'subscribe_chat') {
    keyboard.unshift([{ text: '📢 Подписаться', url: task.target_url }]);
  }

  await bot.editMessageText(
    `📝 ${task.title}\n\n${task.description || ''}\n\n💰 Награда: ${task.reward} ⭐`,
    {
      chat_id: msg.chat.id,
      message_id: msg.message_id,
      reply_markup: { inline_keyboard: keyboard }
    }
  );
}

async function handlePetPurchase(bot: TelegramBot, msg: any, userId: number, data: string) {
  const petId = parseInt(data.split('_')[2]);
  
  const user = queries.getUserById.get(userId);
  const pet = queries.getActivePets.get().find((p: any) => p.id === petId);
  
  if (!user || !pet) return;

  if (user.balance < pet.base_price) {
    await bot.answerCallbackQuery(undefined, {
      text: 'Недостаточно звёзд для покупки!',
      show_alert: true
    });
    return;
  }

  // Check if already owned
  const owned = queries.getUserPets.get(userId).find((p: any) => p.id === petId);
  if (owned) {
    await bot.answerCallbackQuery(undefined, {
      text: 'Питомец уже куплен!',
      show_alert: true
    });
    return;
  }

  // Purchase pet
  queries.updateUserBalance.run(-pet.base_price, userId);
  queries.purchasePet.run(userId, petId);

  await bot.editMessageText(
    `✅ Питомец "${pet.name}" успешно куплен!\n\n🔸 Потрачено: ${pet.base_price} ⭐`,
    {
      chat_id: msg.chat.id,
      message_id: msg.message_id,
      reply_markup: {
        inline_keyboard: [
          [{ text: '🐾 К питомцам', callback_data: 'pets' }],
          [{ text: '🏠 Главное меню', callback_data: 'main_menu' }]
        ]
      }
    }
  );
}

async function handleLotteryPurchase(bot: TelegramBot, msg: any, userId: number, data: string) {
  const lotteryId = parseInt(data.split('_')[2]);
  
  const user = queries.getUserById.get(userId);
  const lottery = queries.getActiveLotteries.get().find((l: any) => l.id === lotteryId);
  
  if (!user || !lottery) return;

  if (user.balance < lottery.ticket_price) {
    await bot.answerCallbackQuery(undefined, {
      text: 'Недостаточно звёзд для покупки билета!',
      show_alert: true
    });
    return;
  }

  const ticketCount = queries.getLotteryTicketCount.get(lotteryId).count;
  if (ticketCount >= lottery.total_tickets) {
    await bot.answerCallbackQuery(undefined, {
      text: 'Все билеты уже проданы!',
      show_alert: true
    });
    return;
  }

  // Purchase ticket
  queries.updateUserBalance.run(-lottery.ticket_price, userId);
  queries.purchaseLotteryTicket.run(lotteryId, userId, ticketCount + 1);

  await bot.editMessageText(
    `✅ Билет успешно куплен!\n\n🎫 Номер билета: ${ticketCount + 1}\n💰 Потрачено: ${lottery.ticket_price} ⭐`,
    {
      chat_id: msg.chat.id,
      message_id: msg.message_id,
      reply_markup: {
        inline_keyboard: [
          [{ text: '🎲 К лотереям', callback_data: 'lotteries' }],
          [{ text: '🏠 Главное меню', callback_data: 'main_menu' }]
        ]
      }
    }
  );
}

async function handleWithdrawAmount(bot: TelegramBot, msg: any, userId: number, data: string) {
  const amount = parseInt(data.split('_')[1]);
  
  const user = queries.getUserById.get(userId);
  if (!user) return;

  if (user.balance < amount) {
    await bot.answerCallbackQuery(undefined, {
      text: 'Недостаточно звёзд для вывода!',
      show_alert: true
    });
    return;
  }

  // Create withdrawal request
  queries.updateUserBalance.run(-amount, userId);
  queries.createWithdrawal.run(userId, amount);

  await bot.editMessageText(
    `✅ Заявка на вывод создана!\n\n💰 Сумма: ${amount} ⭐\n\n⏳ Ваша заявка рассматривается администратором.`,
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
}

async function handlePromocodeText(bot: TelegramBot, msg: any, userId: number, code: string) {
  const promocode = queries.getPromocodeByCode.get(code);
  
  if (!promocode) {
    await bot.sendMessage(msg.chat.id, '❌ Промокод не найден или не активен.');
    return;
  }

  if (promocode.usage_limit && promocode.used_count >= promocode.usage_limit) {
    await bot.sendMessage(msg.chat.id, '❌ Промокод исчерпан.');
    return;
  }

  // Check if user already used this promocode
  try {
    queries.usePromocode.run(userId, promocode.id);
    queries.incrementPromocodeUsage.run(promocode.id);
    queries.updateUserBalance.run(promocode.reward, userId);

    await bot.sendMessage(msg.chat.id, 
      `✅ Промокод активирован!\n\n💰 Получено: ${promocode.reward} ⭐`,
      mainMenuKeyboard
    );
  } catch (error) {
    await bot.sendMessage(msg.chat.id, '❌ Вы уже использовали этот промокод.');
  }
}

console.log('🤖 Bot started successfully!');
