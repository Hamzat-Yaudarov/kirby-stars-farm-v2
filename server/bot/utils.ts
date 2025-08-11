import { queries, db } from '../database/database.js';
import type { UserStats, UserPet } from '@shared/types';
import crypto from 'crypto';

export function generateReferralCode(): string {
  return crypto.randomBytes(4).toString('hex').toUpperCase();
}

export function getUserStats(userId: number): UserStats | null {
  const user = queries.getUserById.get(userId);
  if (!user) return null;

  // Get referral counts
  const referralCounts = queries.getReferralCount.all(userId);
  const referrals_level1 = referralCounts.find(r => r.level === 1)?.count || 0;
  const referrals_level2 = referralCounts.find(r => r.level === 2)?.count || 0;

  // Get user pets
  const pets = queries.getUserPets.all(userId);

  // Calculate total boosts
  const total_boosts = calculateBoosts(pets);

  return {
    user,
    referrals_level1,
    referrals_level2,
    pets,
    total_boosts
  };
}

export function calculateBoosts(pets: UserPet[]) {
  return pets.reduce((total, pet) => ({
    click_boost: total.click_boost + (pet.click_boost * pet.level),
    referral_level1_boost: total.referral_level1_boost + (pet.referral_level1_boost * pet.level),
    referral_level2_boost: total.referral_level2_boost + (pet.referral_level2_boost * pet.level),
    task_boost: total.task_boost + (pet.task_boost * pet.level)
  }), {
    click_boost: 0,
    referral_level1_boost: 0,
    referral_level2_boost: 0,
    task_boost: 0
  });
}

export function formatNumber(num: number): string {
  return num.toLocaleString('ru-RU');
}

export function formatDate(dateString: string): string {
  const date = new Date(dateString);
  return date.toLocaleDateString('ru-RU', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric'
  });
}

export function getWeekStart(date: Date = new Date()): string {
  const d = new Date(date);
  const day = d.getDay();
  const diff = d.getDate() - day + (day === 0 ? -6 : 1); // Adjust when day is Sunday
  d.setDate(diff);
  d.setHours(0, 0, 0, 0);
  return d.toISOString().split('T')[0];
}

export function canClickToday(userId: number): boolean {
  const clickToday = queries.getClickToday.get(userId);
  return !clickToday;
}

export function canOpenCaseToday(userId: number): boolean {
  // Check if user invited 3+ friends today
  const today = new Date().toISOString().split('T')[0];
  const referralsToday = db.prepare(`
    SELECT COUNT(*) as count FROM referrals
    WHERE referrer_id = ? AND date(created_at) = date('now')
  `).get(userId);

  return referralsToday.count >= 3;
}

export function getRandomCaseReward(rewards: any[]): any {
  const totalWeight = rewards.reduce((sum, reward) => sum + reward.weight, 0);
  const random = Math.random() * totalWeight;
  
  let currentWeight = 0;
  for (const reward of rewards) {
    currentWeight += reward.weight;
    if (random <= currentWeight) {
      return reward;
    }
  }
  
  return rewards[0]; // Fallback
}

export function escapeMd(text: string): string {
  return text.replace(/[_*[\]()~`>#+=|{}.!-]/g, '\\$&');
}

export function createPagination(currentPage: number, totalPages: number, prefix: string) {
  const buttons = [];
  
  if (currentPage > 1) {
    buttons.push({ text: '⬅️', callback_data: `${prefix}_${currentPage - 1}` });
  }
  
  buttons.push({ text: `${currentPage}/${totalPages}`, callback_data: 'ignore' });
  
  if (currentPage < totalPages) {
    buttons.push({ text: '➡️', callback_data: `${prefix}_${currentPage + 1}` });
  }
  
  return buttons;
}

export function validateUsername(username: string): boolean {
  return /^@[a-zA-Z0-9_]{5,32}$/.test(username);
}

export function validateChannelUrl(url: string): boolean {
  return /^(https:\/\/t\.me\/|@)[a-zA-Z0-9_]{5,32}$/.test(url);
}

export function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

export function generateInviteLink(referralCode: string): string {
  return `https://t.me/kirbystarsfarmbot?start=${referralCode}`;
}

export function parseReferralCode(startParam: string): string | null {
  if (!startParam || startParam.length !== 8) {
    return null;
  }
  return startParam.toUpperCase();
}

export async function createReferralChain(newUserId: number, referrerCode: string) {
  const allUsers = queries.getAllUsers.all();
  const referrer = allUsers.find((u: any) => u.referral_code === referrerCode);
  
  if (!referrer || referrer.telegram_id === newUserId) {
    return;
  }

  // Create level 1 referral
  try {
    queries.createReferral.run(referrer.id, newUserId, 1);
    
    // Reward referrer
    const referrerStats = getUserStats(referrer.id);
    const level1Reward = 3 + (referrerStats?.total_boosts.referral_level1_boost || 0);
    queries.updateUserBalance.run(level1Reward, referrer.id);

    // Create level 2 referral if referrer has a referrer
    if (referrer.referrer_id) {
      try {
        queries.createReferral.run(referrer.referrer_id, newUserId, 2);
        
        // Reward level 2 referrer
        const level2Stats = getUserStats(referrer.referrer_id);
        const level2Reward = 0.05 + (level2Stats?.total_boosts.referral_level2_boost || 0);
        queries.updateUserBalance.run(level2Reward, referrer.referrer_id);
      } catch (error) {
        // Level 2 referral already exists or other error
      }
    }
  } catch (error) {
    // Level 1 referral already exists or other error
  }
}

export function updateWeeklyRatings() {
  const weekStart = getWeekStart();

  // Get all users and their referral counts for this week
  const users = queries.getAllUsers.all();

  for (const user of users) {
    const referralsThisWeek = queries.getReferralCount.all(user.id)
      .filter((r: any) => {
        const refDate = new Date(r.created_at);
        return getWeekStart(refDate) === weekStart;
      })
      .reduce((total: number, r: any) => total + r.count, 0);

    if (referralsThisWeek > 0) {
      queries.updateWeeklyRating.run(user.id, weekStart, referralsThisWeek);
    }
  }
}
