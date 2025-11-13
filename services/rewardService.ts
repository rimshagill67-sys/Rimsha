import { addCredits } from './creditService';

const REWARD_KEY = 'ai_world_last_reward_date';
const DAILY_REWARD_AMOUNT = 100;

/**
 * Checks if the user is eligible for a daily credit reward and grants it if so.
 * Uses localStorage to track the date of the last reward.
 * @returns The amount of credits granted (e.g., 100), or 0 if not eligible.
 */
export const checkAndGrantDailyReward = (): number => {
    const lastRewardDateStr = localStorage.getItem(REWARD_KEY);
    const today = new Date().toISOString().split('T')[0]; // Get date in YYYY-MM-DD format

    if (lastRewardDateStr === today) {
        // Already received reward today
        return 0;
    }

    // Grant reward
    addCredits(DAILY_REWARD_AMOUNT);
    localStorage.setItem(REWARD_KEY, today);
    return DAILY_REWARD_AMOUNT;
};
