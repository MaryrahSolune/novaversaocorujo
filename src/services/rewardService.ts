
'use server';

import { rtdb } from '@/lib/firebase';
import { ref, set, get, child } from 'firebase/database';

export interface DailyReward {
  day: number;
  title: string;
  type: 'credits' | 'ebook' | 'tarot_reading'; // Extensible for future reward types
  value: number;
  iconName: string; // New field for Lucide icon name
}

const REWARD_CYCLE_LENGTH = 30;

// List of 30 unique icons for the reward cycle
const mysticalIconNames = [
  'Gem', 'Sparkles', 'Moon', 'Sun', 'Star',
  'Crown', 'Feather', 'Key', 'Scroll', 'Eye',
  'BrainCircuit', 'Shield', 'Pyramid', 'Infinity', 'Hexagon',
  'Flower', 'Flame', 'Leaf', 'Cat', 'Bird',
  'Bot', 'Cloud', 'Dna', 'Fish', 'Ghost',
  'Grape', 'Zap', 'Pentagon', 'Rainbow', 'Heart'
];

// Helper to create a default reward if none is set
const createDefaultReward = (day: number): DailyReward => {
  let value = 1;
  if (day >= 22) { // Days 22-30
    value = 4;
  } else if (day >= 15) { // Days 15-21
    value = 3;
  } else if (day >= 8) { // Days 8-14
    value = 2;
  }

  return {
    day,
    title: `Recompensa do Dia ${day}`,
    type: 'credits',
    value: value,
    iconName: mysticalIconNames[day - 1] || 'Gift',
  };
};


/**
 * Fetches the entire 30-day reward cycle from the database.
 * If a reward for a specific day is not set, it returns a default reward.
 */
export async function getRewardCycle(): Promise<DailyReward[]> {
  const cycleRef = ref(rtdb, 'dailyRewards/cycle');
  const rewards: DailyReward[] = [];
  try {
    const snapshot = await get(cycleRef);
    const cycleData = snapshot.val() || {};
    for (let i = 1; i <= REWARD_CYCLE_LENGTH; i++) {
      if (cycleData[i]) {
        const reward = cycleData[i];
        rewards.push({
            day: i,
            title: reward.title,
            type: reward.type,
            value: reward.value,
            iconName: reward.iconName || mysticalIconNames[i - 1] || 'Gift',
        });
      } else {
        rewards.push(createDefaultReward(i));
      }
    }
    return rewards;
  } catch (error) {
    console.error("Error fetching reward cycle:", error);
    // Return a full default cycle on error
    return Array.from({ length: REWARD_CYCLE_LENGTH }, (_, i) => createDefaultReward(i + 1));
  }
}

/**
 * Fetches the reward for a specific day in the cycle.
 * Returns a default reward if not configured.
 * @param day The day number (1-30) in the reward cycle.
 */
export async function getRewardForDay(day: number): Promise<DailyReward> {
  if (day < 1 || day > REWARD_CYCLE_LENGTH) {
    console.error(`Attempted to fetch reward for invalid day: ${day}. Defaulting to day 1.`);
    day = 1; // Fallback to day 1 to prevent crashes
  }
  const dayRef = ref(rtdb, `dailyRewards/cycle/${day}`);
  try {
    const snapshot = await get(dayRef);
    if (snapshot.exists() && snapshot.val()) { // Added null check for val()
      const reward = snapshot.val();
      return {
        day,
        title: reward.title || `Recompensa do Dia ${day}`,
        type: reward.type || 'credits',
        value: Number(reward.value) || 1,
        iconName: reward.iconName || mysticalIconNames[day - 1] || 'Gift',
      };
    }
    // If it doesn't exist in DB, create and return a default one.
    return createDefaultReward(day);
  } catch (error) {
    console.error(`Error fetching reward for day ${day}:`, error);
    // Return a default reward on error as a fallback.
    return createDefaultReward(day);
  }
}


/**
 * Admin function to set or update the reward for a specific day in the cycle.
 * @param day The day number (1-30) to update.
 * @param rewardData The data for the reward.
 */
export async function setRewardForDay(day: number, rewardData: Omit<DailyReward, 'day'>): Promise<{ success: boolean, message: string }> {
  if (day < 1 || day > REWARD_CYCLE_LENGTH) {
    return { success: false, message: `Day ${day} is outside the valid reward cycle range (1-30).` };
  }
  const dayRef = ref(rtdb, `dailyRewards/cycle/${day}`);
  try {
    // Ensure value is a number
    const dataToSave = {
      ...rewardData,
      value: Number(rewardData.value) || 0,
    };
    await set(dayRef, dataToSave);
    return { success: true, message: `Reward for day ${day} updated successfully.` };
  } catch (error: any) {
    console.error(`Error setting reward for day ${day}:`, error);
    return { success: false, message: error.message || 'An unknown error occurred.' };
  }
}
