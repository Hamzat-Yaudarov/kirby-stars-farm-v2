import TelegramBot from 'node-telegram-bot-api';
import { queries } from '../../database/database.js';

export async function handleTasks(bot: TelegramBot, msg: any, userId: number) {
  const allTasks = queries.getActiveTasks.all();
  const completedTaskIds = queries.getUserCompletedTasks.all(userId).map((t: any) => t.task_id);
  
  // Find next available task (first incomplete task)
  const nextTask = allTasks.find((task: any) => !completedTaskIds.includes(task.id));
  
  if (!nextTask) {
    // All tasks completed
    await bot.editMessageText(
      '🎉 **Поздравляем!**\n\nВы выполнили все доступные задания!\n\nСледите за обновлениями - скоро появятся новые задания.',
      {
        chat_id: msg.chat.id,
        message_id: msg.message_id,
        parse_mode: 'Markdown',
        reply_markup: {
          inline_keyboard: [
            [
              { text: '💎 Получить звёзды', callback_data: 'get_stars' },
              { text: '🎁 Кейс', callback_data: 'cases' }
            ],
            [
              { text: '🏠 Главное меню', callback_data: 'main_menu' }
            ]
          ]
        }
      }
    );
    return;
  }

  // Show next task
  const completedCount = completedTaskIds.length;
  const totalCount = allTasks.length;
  
  let message = `📋 **Задания (${completedCount}/${totalCount})**\n\n`;
  message += `📝 **${nextTask.title}**\n\n`;
  
  if (nextTask.description) {
    message += `${nextTask.description}\n\n`;
  }
  
  message += `💰 **Награда:** ${nextTask.reward} ⭐`;

  const keyboard = [];
  
  // Add subscription button if it's a channel/chat task
  if (nextTask.task_type === 'subscribe_channel' || nextTask.task_type === 'subscribe_chat') {
    const buttonText = nextTask.task_type === 'subscribe_channel' ? '📢 Подписаться на канал' : '💬 Вступить в чат';
    keyboard.push([{ text: buttonText, url: nextTask.target_url }]);
  } else if (nextTask.task_type === 'subscribe_bot') {
    keyboard.push([{ text: '🤖 Перейти к боту', url: nextTask.target_url }]);
  }
  
  keyboard.push([{ text: '✅ Проверить выполнение', callback_data: `task_claim_${nextTask.id}` }]);
  keyboard.push([{ text: '🏠 Главное меню', callback_data: 'main_menu' }]);

  await bot.editMessageText(message, {
    chat_id: msg.chat.id,
    message_id: msg.message_id,
    parse_mode: 'Markdown',
    reply_markup: { inline_keyboard: keyboard }
  });
}
