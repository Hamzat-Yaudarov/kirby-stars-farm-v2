import Database from 'better-sqlite3';
import { readFileSync } from 'fs';
import { join } from 'path';

const DB_PATH = process.env.NODE_ENV === 'production' ? './data/bot.db' : './bot.db';

export const db = new Database(DB_PATH);

// Export db for use in other modules
export { db as default };

// Enable foreign keys
db.pragma('foreign_keys = ON');

// Initialize database with schema
export function initializeDatabase() {
  const schemaSQL = readFileSync(join(__dirname, 'schema.sql'), 'utf-8');
  db.exec(schemaSQL);
  
  // Insert default data
  insertDefaultData();
  
  console.log('Database initialized successfully');
}

function insertDefaultData() {
  // Insert default pets
  const insertPet = db.prepare(`
    INSERT OR IGNORE INTO pets (name, description, base_price, click_boost, referral_level1_boost, referral_level2_boost, task_boost)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);

  const defaultPets = [
    ['Котёнок', 'Милый котёнок, увеличивает доходы за клики', 50, 0.02, 0, 0, 0],
    ['Щенок', 'Верный друг, увеличивает доходы с рефералов 1 уровня', 75, 0, 0.5, 0, 0],
    ['Хомячок', 'Трудолюбивый хомячок, увеличивает доходы с заданий', 100, 0, 0, 0, 0.1],
    ['Попугай', 'Говорящий попугай, увеличивает доходы с рефералов 2 уровня', 150, 0, 0, 0.01, 0],
    ['Дракон', 'Мифический дракон, увеличивает все доходы', 500, 0.05, 1.0, 0.02, 0.2]
  ];

  for (const pet of defaultPets) {
    insertPet.run(...pet);
  }

  // Insert default case
  const insertCase = db.prepare(`
    INSERT OR IGNORE INTO cases (id, name, description, required_referrals, rewards)
    VALUES (1, 'Ежедневный кейс', 'Открывается при приглашении 3+ друзей в день', 3, ?)
  `);

  const caseRewards = JSON.stringify([
    { type: 'stars', amount: 1, weight: 50 },
    { type: 'stars', amount: 2, weight: 30 },
    { type: 'stars', amount: 5, weight: 15 },
    { type: 'stars', amount: 10, weight: 4 },
    { type: 'stars', amount: 25, weight: 1 }
  ]);

  insertCase.run(caseRewards);

  // Insert default broadcast messages
  const insertMessage = db.prepare(`
    INSERT OR IGNORE INTO broadcast_messages (id, title, content, buttons)
    VALUES (?, ?, ?, ?)
  `);

  const message1Buttons = JSON.stringify([
    [{ text: '🏆 Посмотреть рейтинг', callback_data: 'ratings' }],
    [{ text: '💎 Заработать звёзды', callback_data: 'earn_stars' }]
  ]);

  const message2Buttons = JSON.stringify([
    [{ text: '📋 Выполнить задания', callback_data: 'tasks' }],
    [{ text: '🎁 Получить награды', callback_data: 'rewards' }]
  ]);

  insertMessage.run(1, 'Еженедельны�� рейтинг!', 
    '🏆 Попади в топ за неделю и получай призы!\n\n🥇 №1 - 100 звёзд\n🥈 №2 - 75 звёзд\n🥉 №3 - 50 звёзд\n4️⃣ №4 - 25 звёзд\n5️⃣ №5 - 15 звёзд\n\nПриглашай друзей и забирайся в топ!', 
    message1Buttons);

  insertMessage.run(2, 'Новые задания!', 
    '🎯 Новые задания уже ждут тебя!\n\nВыполняй задания и получай звёзды! Каждое задание приносит хорошую награду.\n\n💡 Не забывай про ежедневные клики и приглашение друзей!', 
    message2Buttons);
}

// Prepared statements for common operations
export const queries = {
  // Users
  createUser: db.prepare(`
    INSERT INTO users (telegram_id, username, first_name, last_name, referral_code, referrer_id)
    VALUES (?, ?, ?, ?, ?, ?)
  `),
  
  getUserByTelegramId: db.prepare('SELECT * FROM users WHERE telegram_id = ?'),

  getAllUsers: db.prepare('SELECT * FROM users'),
  
  getUserById: db.prepare('SELECT * FROM users WHERE id = ?'),
  
  updateUserBalance: db.prepare('UPDATE users SET balance = balance + ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?'),
  
  setLastClickDate: db.prepare('UPDATE users SET last_click_date = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?'),

  // Referrals
  createReferral: db.prepare(`
    INSERT INTO referrals (referrer_id, referred_id, level)
    VALUES (?, ?, ?)
  `),
  
  getReferralCount: db.prepare(`
    SELECT level, COUNT(*) as count 
    FROM referrals 
    WHERE referrer_id = ? 
    GROUP BY level
  `),

  // Daily clicks
  insertDailyClick: db.prepare(`
    INSERT OR IGNORE INTO daily_clicks (user_id, click_date, reward_amount)
    VALUES (?, ?, ?)
  `),
  
  getClickToday: db.prepare(`
    SELECT * FROM daily_clicks 
    WHERE user_id = ? AND click_date = date('now')
  `),

  // Tasks
  getActiveTasks: db.prepare('SELECT * FROM tasks WHERE is_active = 1 ORDER BY order_index'),
  
  getUserCompletedTasks: db.prepare(`
    SELECT task_id FROM user_tasks WHERE user_id = ?
  `),
  
  completeTask: db.prepare(`
    INSERT OR IGNORE INTO user_tasks (user_id, task_id, reward_claimed)
    VALUES (?, ?, 1)
  `),

  // Pets
  getActivePets: db.prepare('SELECT * FROM pets WHERE is_active = 1'),
  
  getUserPets: db.prepare(`
    SELECT p.*, up.level, up.purchased_at
    FROM user_pets up
    JOIN pets p ON up.pet_id = p.id
    WHERE up.user_id = ?
  `),
  
  purchasePet: db.prepare(`
    INSERT OR IGNORE INTO user_pets (user_id, pet_id)
    VALUES (?, ?)
  `),

  // Promocodes
  getPromocodeByCode: db.prepare('SELECT * FROM promocodes WHERE code = ? AND is_active = 1'),
  
  usePromocode: db.prepare(`
    INSERT OR IGNORE INTO promocode_usage (user_id, promocode_id)
    VALUES (?, ?)
  `),
  
  incrementPromocodeUsage: db.prepare(`
    UPDATE promocodes SET used_count = used_count + 1 WHERE id = ?
  `),

  // Lotteries
  getActiveLotteries: db.prepare('SELECT * FROM lotteries WHERE status = "active"'),
  
  purchaseLotteryTicket: db.prepare(`
    INSERT INTO lottery_tickets (lottery_id, user_id, ticket_number)
    VALUES (?, ?, ?)
  `),
  
  getLotteryTicketCount: db.prepare(`
    SELECT COUNT(*) as count FROM lottery_tickets WHERE lottery_id = ?
  `),

  // Withdrawals
  createWithdrawal: db.prepare(`
    INSERT INTO withdrawals (user_id, amount)
    VALUES (?, ?)
  `),
  
  getPendingWithdrawals: db.prepare('SELECT * FROM withdrawals WHERE status = "pending"'),

  // Weekly ratings
  updateWeeklyRating: db.prepare(`
    INSERT OR REPLACE INTO weekly_ratings (user_id, week_start, referrals_count)
    VALUES (?, ?, ?)
  `),
  
  getWeeklyTop: db.prepare(`
    SELECT u.telegram_id, u.username, u.first_name, wr.referrals_count
    FROM weekly_ratings wr
    JOIN users u ON wr.user_id = u.id
    WHERE wr.week_start = ?
    ORDER BY wr.referrals_count DESC
    LIMIT 10
  `)
};
