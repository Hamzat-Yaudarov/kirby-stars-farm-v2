import TelegramBot from 'node-telegram-bot-api';
import { queries } from '../../database/database.js';
import { getUserStats, formatNumber } from '../utils.js';

export async function handlePets(bot: TelegramBot, msg: any, userId: number) {
  const stats = getUserStats(userId);
  if (!stats) return;

  const { user, pets: userPets } = stats;
  const allPets = queries.getActivePets.all();
  
  let message = `🐾 **Питомцы**\n\n`;
  message += `💰 Ваш баланс: ${formatNumber(user.balance)} ⭐\n\n`;

  if (userPets.length > 0) {
    message += `👑 **Ваши питомцы:**\n`;
    userPets.forEach(pet => {
      message += `└ ${pet.name} (ур. ${pet.level})\n`;
      if (pet.click_boost > 0) {
        message += `  ⚡ Клики: +${(pet.click_boost * pet.level * 100).toFixed(1)}%\n`;
      }
      if (pet.referral_level1_boost > 0) {
        message += `  ⚡ Рефералы 1 ур.: +${formatNumber(pet.referral_level1_boost * pet.level)} ⭐\n`;
      }
      if (pet.referral_level2_boost > 0) {
        message += `  ⚡ Рефералы 2 ур.: +${formatNumber(pet.referral_level2_boost * pet.level)} ⭐\n`;
      }
      if (pet.task_boost > 0) {
        message += `  ⚡ Задания: +${(pet.task_boost * pet.level * 100).toFixed(1)}%\n`;
      }
    });
    message += `\n`;
  }

  // Show available pets to buy
  const availablePets = allPets.filter((pet: any) => 
    !userPets.find(userPet => userPet.id === pet.id)
  );

  if (availablePets.length > 0) {
    message += `🛒 **Доступные питомцы:**\n`;
    availablePets.slice(0, 3).forEach((pet: any) => {
      message += `\n🐾 **${pet.name}** - ${formatNumber(pet.base_price)} ⭐\n`;
      message += `└ ${pet.description}\n`;
      
      const boosts = [];
      if (pet.click_boost > 0) {
        boosts.push(`Клики: +${(pet.click_boost * 100).toFixed(1)}%`);
      }
      if (pet.referral_level1_boost > 0) {
        boosts.push(`Рефералы 1 ур.: +${formatNumber(pet.referral_level1_boost)} ⭐`);
      }
      if (pet.referral_level2_boost > 0) {
        boosts.push(`Рефералы 2 ур.: +${formatNumber(pet.referral_level2_boost)} ⭐`);
      }
      if (pet.task_boost > 0) {
        boosts.push(`Задания: +${(pet.task_boost * 100).toFixed(1)}%`);
      }
      
      if (boosts.length > 0) {
        message += `└ Бусты: ${boosts.join(', ')}\n`;
      }
    });
  } else if (userPets.length === 0) {
    message += `📝 У вас пока нет питомцев.\n\nПитомцы дают постоянные бусты к доходам!`;
  } else {
    message += `🎉 Вы купили всех доступных питомцев!`;
  }

  const keyboard = [];
  
  // Add buy buttons for available pets
  if (availablePets.length > 0) {
    availablePets.slice(0, 3).forEach((pet: any) => {
      const canAfford = user.balance >= pet.base_price;
      const buttonText = `${canAfford ? '✅' : '❌'} ${pet.name} (${formatNumber(pet.base_price)} ⭐)`;
      keyboard.push([{ 
        text: buttonText, 
        callback_data: `pet_buy_${pet.id}` 
      }]);
    });
    
    if (availablePets.length > 3) {
      keyboard.push([{ text: '👀 Показать ещё', callback_data: 'pets_more' }]);
    }
  }

  keyboard.push([
    { text: '💎 Заработать звёзды', callback_data: 'get_stars' },
    { text: '👤 Профиль', callback_data: 'profile' }
  ]);
  keyboard.push([{ text: '🏠 Главное меню', callback_data: 'main_menu' }]);

  await bot.editMessageText(message, {
    chat_id: msg.chat.id,
    message_id: msg.message_id,
    parse_mode: 'Markdown',
    reply_markup: { inline_keyboard: keyboard }
  });
}
