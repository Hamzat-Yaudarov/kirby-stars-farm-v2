import { Router } from 'express';
import { db, queries } from '../database/database.js';
import type { 
  User, Pet, Task, Lottery, Promocode, RequiredChannel, 
  Withdrawal, BroadcastMessage, AdminStats, ApiResponse, PaginatedResponse 
} from '@shared/types';
import { bot } from '../bot/bot.js';

export const adminRoutes = Router();

// Middleware to check admin access (простая проверка для примера)
const adminAuth = (req: any, res: any, next: any) => {
  const adminKey = req.headers['x-admin-key'];
  if (adminKey !== 'admin123') { // В продакшене использовать настоящую аутентификацию
    return res.status(401).json({ success: false, error: 'Unauthorized' });
  }
  next();
};

adminRoutes.use(adminAuth);

// ==================== СТАТИСТИКА ====================
adminRoutes.get('/stats', (req, res) => {
  try {
    // Initialize database first
    const { initializeDatabase } = require('../database/database.js');
    initializeDatabase();

    const stats: AdminStats = {
      total_users: db.prepare('SELECT COUNT(*) as count FROM users').get()?.count || 0,
      active_users_today: db.prepare(`
        SELECT COUNT(DISTINCT user_id) as count FROM daily_clicks
        WHERE click_date = date('now')
      `).get()?.count || 0,
      active_users_week: db.prepare(`
        SELECT COUNT(DISTINCT user_id) as count FROM daily_clicks
        WHERE click_date >= date('now', '-7 days')
      `).get()?.count || 0,
      total_balance: db.prepare('SELECT SUM(balance) as sum FROM users').get()?.sum || 0,
      total_referrals: db.prepare('SELECT COUNT(*) as count FROM referrals').get()?.count || 0,
      total_tasks_completed: db.prepare('SELECT COUNT(*) as count FROM user_tasks').get()?.count || 0,
      total_withdrawals_pending: db.prepare(`
        SELECT COUNT(*) as count FROM withdrawals WHERE status = 'pending'
      `).get()?.count || 0,
      total_withdrawals_approved: db.prepare(`
        SELECT COUNT(*) as count FROM withdrawals WHERE status = 'approved'
      `).get()?.count || 0
    };

    res.json({ success: true, data: stats });
  } catch (error) {
    console.error('Stats error:', error);
    res.status(500).json({ success: false, error: error?.message || 'Database not initialized' });
  }
});

// ==================== ПОЛЬЗОВАТЕЛИ ====================
adminRoutes.get('/users', (req, res) => {
  try {
    const { page = 1, limit = 20, status = 'all' } = req.query;
    const offset = (Number(page) - 1) * Number(limit);

    let whereClause = '';
    if (status === 'active') {
      whereClause = `WHERE u.id IN (
        SELECT DISTINCT user_id FROM daily_clicks 
        WHERE click_date >= date('now', '-7 days')
      )`;
    } else if (status === 'banned') {
      whereClause = 'WHERE u.is_banned = 1';
    } else if (status === 'inactive') {
      whereClause = `WHERE u.id NOT IN (
        SELECT DISTINCT user_id FROM daily_clicks 
        WHERE click_date >= date('now', '-30 days')
      )`;
    }

    const usersQuery = `
      SELECT u.*, 
             COALESCE(r1.count, 0) as referrals_level1,
             COALESCE(r2.count, 0) as referrals_level2
      FROM users u
      LEFT JOIN (
        SELECT referrer_id, COUNT(*) as count 
        FROM referrals WHERE level = 1 GROUP BY referrer_id
      ) r1 ON u.id = r1.referrer_id
      LEFT JOIN (
        SELECT referrer_id, COUNT(*) as count 
        FROM referrals WHERE level = 2 GROUP BY referrer_id
      ) r2 ON u.id = r2.referrer_id
      ${whereClause}
      ORDER BY u.created_at DESC
      LIMIT ? OFFSET ?
    `;

    const totalQuery = `SELECT COUNT(*) as count FROM users u ${whereClause}`;

    const users = db.prepare(usersQuery).all(Number(limit), offset);
    const total = db.prepare(totalQuery).get().count;

    const response: PaginatedResponse<any> = {
      data: users,
      total,
      page: Number(page),
      limit: Number(limit),
      totalPages: Math.ceil(total / Number(limit))
    };

    res.json({ success: true, data: response });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

adminRoutes.patch('/users/:id/ban', (req, res) => {
  try {
    const { id } = req.params;
    const { banned } = req.body;

    db.prepare('UPDATE users SET is_banned = ? WHERE id = ?').run(banned ? 1 : 0, id);
    
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

adminRoutes.delete('/users/:id', (req, res) => {
  try {
    const { id } = req.params;

    // Удаляем связанные данные
    db.prepare('DELETE FROM referrals WHERE referrer_id = ? OR referred_id = ?').run(id, id);
    db.prepare('DELETE FROM user_tasks WHERE user_id = ?').run(id);
    db.prepare('DELETE FROM user_pets WHERE user_id = ?').run(id);
    db.prepare('DELETE FROM daily_clicks WHERE user_id = ?').run(id);
    db.prepare('DELETE FROM withdrawals WHERE user_id = ?').run(id);
    db.prepare('DELETE FROM users WHERE id = ?').run(id);

    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// ==================== ПРОМОКОДЫ ====================
adminRoutes.get('/promocodes', (req, res) => {
  try {
    const promocodes = db.prepare('SELECT * FROM promocodes ORDER BY created_at DESC').all();
    res.json({ success: true, data: promocodes });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

adminRoutes.post('/promocodes', (req, res) => {
  try {
    const { code, reward, usage_limit, expires_at } = req.body;

    const stmt = db.prepare(`
      INSERT INTO promocodes (code, reward, usage_limit, expires_at)
      VALUES (?, ?, ?, ?)
    `);

    const result = stmt.run(code, reward, usage_limit || null, expires_at || null);
    
    res.json({ success: true, data: { id: result.lastInsertRowid } });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

adminRoutes.patch('/promocodes/:id', (req, res) => {
  try {
    const { id } = req.params;
    const { code, reward, usage_limit, is_active, expires_at } = req.body;

    db.prepare(`
      UPDATE promocodes 
      SET code = ?, reward = ?, usage_limit = ?, is_active = ?, expires_at = ?
      WHERE id = ?
    `).run(code, reward, usage_limit, is_active ? 1 : 0, expires_at, id);

    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

adminRoutes.delete('/promocodes/:id', (req, res) => {
  try {
    const { id } = req.params;
    db.prepare('DELETE FROM promocodes WHERE id = ?').run(id);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// ==================== ЗАДАНИЯ ====================
adminRoutes.get('/tasks', (req, res) => {
  try {
    const tasks = db.prepare('SELECT * FROM tasks ORDER BY order_index, created_at').all();
    res.json({ success: true, data: tasks });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

adminRoutes.post('/tasks', (req, res) => {
  try {
    const { title, description, task_type, target_url, reward, order_index } = req.body;

    const stmt = db.prepare(`
      INSERT INTO tasks (title, description, task_type, target_url, reward, order_index)
      VALUES (?, ?, ?, ?, ?, ?)
    `);

    const result = stmt.run(title, description, task_type, target_url, reward, order_index || 0);
    
    res.json({ success: true, data: { id: result.lastInsertRowid } });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

adminRoutes.patch('/tasks/:id', (req, res) => {
  try {
    const { id } = req.params;
    const { title, description, task_type, target_url, reward, is_active, order_index } = req.body;

    db.prepare(`
      UPDATE tasks 
      SET title = ?, description = ?, task_type = ?, target_url = ?, reward = ?, is_active = ?, order_index = ?
      WHERE id = ?
    `).run(title, description, task_type, target_url, reward, is_active ? 1 : 0, order_index, id);

    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

adminRoutes.delete('/tasks/:id', (req, res) => {
  try {
    const { id } = req.params;
    db.prepare('DELETE FROM tasks WHERE id = ?').run(id);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// ==================== ЛОТЕРЕИ ====================
adminRoutes.get('/lotteries', (req, res) => {
  try {
    const lotteries = db.prepare(`
      SELECT l.*, 
             COUNT(lt.id) as tickets_sold,
             SUM(l.ticket_price) as total_collected
      FROM lotteries l
      LEFT JOIN lottery_tickets lt ON l.id = lt.lottery_id
      GROUP BY l.id
      ORDER BY l.created_at DESC
    `).all();
    
    res.json({ success: true, data: lotteries });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

adminRoutes.post('/lotteries', (req, res) => {
  try {
    const { title, description, ticket_price, total_tickets, bot_commission_percent, winner_selection, end_date } = req.body;

    const stmt = db.prepare(`
      INSERT INTO lotteries (title, description, ticket_price, total_tickets, bot_commission_percent, winner_selection, end_date)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);

    const result = stmt.run(title, description, ticket_price, total_tickets, bot_commission_percent, winner_selection, end_date);
    
    res.json({ success: true, data: { id: result.lastInsertRowid } });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

adminRoutes.patch('/lotteries/:id/complete', (req, res) => {
  try {
    const { id } = req.params;
    const { winners } = req.body; // Array of { user_id, position, prize_amount }

    const transaction = db.transaction(() => {
      // Update lottery status
      db.prepare('UPDATE lotteries SET status = "completed" WHERE id = ?').run(id);

      // Add winners
      const insertWinner = db.prepare(`
        INSERT INTO lottery_winners (lottery_id, user_id, prize_amount, position)
        VALUES (?, ?, ?, ?)
      `);

      const updateBalance = db.prepare('UPDATE users SET balance = balance + ? WHERE id = ?');

      for (const winner of winners) {
        insertWinner.run(id, winner.user_id, winner.prize_amount, winner.position);
        updateBalance.run(winner.prize_amount, winner.user_id);
      }
    });

    transaction();
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// ==================== ОБЯЗАТЕЛЬНЫЕ КАНАЛЫ ====================
adminRoutes.get('/required-channels', (req, res) => {
  try {
    const channels = db.prepare('SELECT * FROM required_channels ORDER BY created_at').all();
    res.json({ success: true, data: channels });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

adminRoutes.post('/required-channels', (req, res) => {
  try {
    const { channel_username, channel_name, is_private } = req.body;

    const stmt = db.prepare(`
      INSERT INTO required_channels (channel_username, channel_name, is_private)
      VALUES (?, ?, ?)
    `);

    const result = stmt.run(channel_username, channel_name, is_private ? 1 : 0);
    
    res.json({ success: true, data: { id: result.lastInsertRowid } });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

adminRoutes.delete('/required-channels/:id', (req, res) => {
  try {
    const { id } = req.params;
    db.prepare('DELETE FROM required_channels WHERE id = ?').run(id);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// ==================== ПИТОМЦЫ ====================
adminRoutes.get('/pets', (req, res) => {
  try {
    const pets = db.prepare('SELECT * FROM pets ORDER BY base_price').all();
    res.json({ success: true, data: pets });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

adminRoutes.post('/pets', (req, res) => {
  try {
    const { name, description, base_price, click_boost, referral_level1_boost, referral_level2_boost, task_boost, image_url } = req.body;

    const stmt = db.prepare(`
      INSERT INTO pets (name, description, base_price, click_boost, referral_level1_boost, referral_level2_boost, task_boost, image_url)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const result = stmt.run(name, description, base_price, click_boost, referral_level1_boost, referral_level2_boost, task_boost, image_url);
    
    res.json({ success: true, data: { id: result.lastInsertRowid } });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

adminRoutes.patch('/pets/:id', (req, res) => {
  try {
    const { id } = req.params;
    const { name, description, base_price, click_boost, referral_level1_boost, referral_level2_boost, task_boost, image_url, is_active } = req.body;

    db.prepare(`
      UPDATE pets 
      SET name = ?, description = ?, base_price = ?, click_boost = ?, referral_level1_boost = ?, referral_level2_boost = ?, task_boost = ?, image_url = ?, is_active = ?
      WHERE id = ?
    `).run(name, description, base_price, click_boost, referral_level1_boost, referral_level2_boost, task_boost, image_url, is_active ? 1 : 0, id);

    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

adminRoutes.delete('/pets/:id', (req, res) => {
  try {
    const { id } = req.params;
    db.prepare('DELETE FROM pets WHERE id = ?').run(id);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// ==================== ВЫВОДЫ ====================
adminRoutes.get('/withdrawals', (req, res) => {
  try {
    const withdrawals = db.prepare(`
      SELECT w.*, u.telegram_id, u.username, u.first_name, u.last_name
      FROM withdrawals w
      JOIN users u ON w.user_id = u.id
      ORDER BY w.requested_at DESC
    `).all();
    
    res.json({ success: true, data: withdrawals });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

adminRoutes.patch('/withdrawals/:id/approve', (req, res) => {
  try {
    const { id } = req.params;

    db.prepare(`
      UPDATE withdrawals 
      SET status = 'approved', processed_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `).run(id);

    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

adminRoutes.patch('/withdrawals/:id/reject', (req, res) => {
  try {
    const { id } = req.params;
    const { reason } = req.body;

    const withdrawal = db.prepare('SELECT * FROM withdrawals WHERE id = ?').get(id);
    
    // Return balance to user
    db.prepare('UPDATE users SET balance = balance + ? WHERE id = ?').run(withdrawal.amount, withdrawal.user_id);

    // Update withdrawal status
    db.prepare(`
      UPDATE withdrawals 
      SET status = 'rejected', rejection_reason = ?, processed_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `).run(reason, id);

    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// ==================== РАССЫЛКИ ====================
adminRoutes.get('/broadcasts', (req, res) => {
  try {
    const messages = db.prepare('SELECT * FROM broadcast_messages ORDER BY created_at DESC').all();
    res.json({ success: true, data: messages });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

adminRoutes.post('/broadcasts', (req, res) => {
  try {
    const { title, content, buttons } = req.body;

    const stmt = db.prepare(`
      INSERT INTO broadcast_messages (title, content, buttons)
      VALUES (?, ?, ?)
    `);

    const result = stmt.run(title, content, JSON.stringify(buttons || []));
    
    res.json({ success: true, data: { id: result.lastInsertRowid } });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

adminRoutes.post('/broadcasts/:id/send', async (req, res) => {
  try {
    const { id } = req.params;
    
    const message = db.prepare('SELECT * FROM broadcast_messages WHERE id = ?').get(id);
    if (!message) {
      return res.status(404).json({ success: false, error: 'Message not found' });
    }

    const users = db.prepare('SELECT telegram_id FROM users WHERE is_banned = 0').all();
    
    let sent = 0;
    let failed = 0;

    for (const user of users) {
      try {
        const keyboard = message.buttons ? JSON.parse(message.buttons) : [];
        
        await bot.sendMessage(user.telegram_id, message.content, {
          parse_mode: 'Markdown',
          reply_markup: keyboard.length > 0 ? { inline_keyboard: keyboard } : undefined
        });

        // Log success
        db.prepare(`
          INSERT INTO message_logs (broadcast_id, user_id, success)
          VALUES (?, ?, 1)
        `).run(id, user.telegram_id);

        sent++;
        
        // Rate limiting
        await new Promise(resolve => setTimeout(resolve, 50));
      } catch (error) {
        // Log failure
        db.prepare(`
          INSERT INTO message_logs (broadcast_id, user_id, success, error_message)
          VALUES (?, ?, 0, ?)
        `).run(id, user.telegram_id, error.message);

        failed++;
      }
    }

    res.json({ success: true, data: { sent, failed } });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

export default adminRoutes;
