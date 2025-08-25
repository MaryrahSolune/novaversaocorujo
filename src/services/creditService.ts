
'use server';

import { rtdb } from '@/lib/firebase';
import { ref, set, get, update, runTransaction, serverTimestamp } from 'firebase/database';
import { getRewardForDay, type DailyReward } from './rewardService';
import type { UserProfileData } from './userService';

export interface UserCreditsData {
  balance: number;
  freeCreditClaimed: boolean;
  lastFreeCreditClaimTimestamp?: number | object | null;
}

const FREE_CREDITS_ON_CLAIM = 1;
const INITIAL_CREDITS = 3;
const GIFT_COOLDOWN_MILLISECONDS = 24 * 60 * 60 * 1000; // 24 hours
const REWARD_CYCLE_LENGTH = 30;


export async function initializeUserCredits(uid: string): Promise<void> {
  const creditsRef = ref(rtdb, `users/${uid}/credits`);
  
  const initialData: UserCreditsData = {
    balance: INITIAL_CREDITS,
    freeCreditClaimed: false,
  };
  try {
    const snapshot = await get(creditsRef);
    if (!snapshot.exists()) {
      await set(creditsRef, initialData);
    }
  } catch (error) {
    console.error("Error initializing user credits in RTDB:", error);
    throw error;
  }
}

export async function getUserCredits(uid: string): Promise<UserCreditsData | null> {
  const creditsRef = ref(rtdb, `users/${uid}/credits`);
  try {
    const snapshot = await get(creditsRef);
    if (snapshot.exists()) {
      return snapshot.val() as UserCreditsData;
    }
    await initializeUserCredits(uid);
    const newSnapshot = await get(creditsRef);
    return newSnapshot.val() as UserCreditsData
  } catch (error) {
    console.error("Error fetching user credits from RTDB:", error);
    return { balance: 0, freeCreditClaimed: false };
  }
}

export async function claimFreeCredit(uid: string): Promise<{ success: boolean; message: string; newBalance?: number }> {
    const creditsRef = ref(rtdb, `users/${uid}/credits`);
    try {
      const result = await runTransaction(creditsRef, (currentData: UserCreditsData | null) => {
        if (currentData === null) {
          return { balance: FREE_CREDITS_ON_CLAIM, freeCreditClaimed: true, lastFreeCreditClaimTimestamp: serverTimestamp() };
        }
  
        if (currentData.freeCreditClaimed) {
          return; // Aborts the transaction
        }
  
        currentData.balance = (currentData.balance || 0) + FREE_CREDITS_ON_CLAIM;
        currentData.freeCreditClaimed = true;
        currentData.lastFreeCreditClaimTimestamp = serverTimestamp();
        return currentData;
      });
  
      if (result.committed && result.snapshot.exists()) {
        return { success: true, message: "Free credit claimed successfully.", newBalance: result.snapshot.val().balance };
      } else {
        return { success: false, message: "Free credit already claimed or transaction failed." };
      }
    } catch (error: any) {
      console.error("Error claiming free credit:", error);
      return { success: false, message: error.message || "An error occurred while claiming free credit." };
    }
}

export async function claimDailyReward(uid: string): Promise<{ success: boolean; message: string; reward?: DailyReward; cooldownEndTime?: number; }> {
  const profileRef = ref(rtdb, `users/${uid}/profile`);
  
  try {
    const result = await runTransaction(profileRef, (currentProfile: UserProfileData | null) => {
      if (!currentProfile) {
        return; // Abort if profile doesn't exist
      }

      const now = Date.now();
      const lastClaim = currentProfile.lastClaimTimestamp || 0;
      let currentStreak = currentProfile.dailyRewardStreak || 0;

      // If the time since last claim is more than 48 hours, reset streak
      if (lastClaim !== 0 && (now - lastClaim > 2 * GIFT_COOLDOWN_MILLISECONDS)) {
        currentProfile.dailyRewardStreak = 0;
        // Don't claim a reward on the reset click, just update the streak.
        // The user will click again to claim Day 1.
        return currentProfile;
      }
      
      // If still on cooldown, abort.
      if (now - lastClaim < GIFT_COOLDOWN_MILLISECONDS) {
        return; 
      }

      currentProfile.dailyRewardStreak = currentStreak + 1;
      currentProfile.lastClaimTimestamp = now; // Temporary client time

      return currentProfile;
    });

    if (!result.committed) {
       // This block runs if the transaction was aborted (e.g., cooldown or reset)
       const finalProfileSnapshot = await get(profileRef);
       if (finalProfileSnapshot.exists()) {
           const finalProfile = finalProfileSnapshot.val() as UserProfileData;
           const cooldownEndTime = (finalProfile.lastClaimTimestamp || 0) + GIFT_COOLDOWN_MILLISECONDS;
           return { success: false, message: "Daily reward is still on cooldown.", cooldownEndTime };
       }
       return { success: false, message: "User profile not found." };
    }
    
    // After a successful transaction, update with the accurate server timestamp
    await update(profileRef, { lastClaimTimestamp: serverTimestamp() });

    const newProfile = result.snapshot.val() as UserProfileData;
    const newStreak = newProfile.dailyRewardStreak || 1;
    // If the streak was just reset, it will be 1 now. A click was "wasted" to reset.
    // If the streak was reset in the transaction, it won't reach here. This logic is safe.
    if(newStreak === 0) { // This case shouldn't happen with the new logic, but as a safeguard.
        return { success: false, message: "Streak was reset. Please claim your day 1 reward." };
    }
    
    const claimedDay = ((newStreak - 1) % REWARD_CYCLE_LENGTH) + 1;
    const reward = await getRewardForDay(claimedDay);
    
    if (reward.type === 'credits') {
      const creditsRef = ref(rtdb, `users/${uid}/credits`);
      await runTransaction(creditsRef, (currentCredits) => {
          if (currentCredits) {
              currentCredits.balance = (currentCredits.balance || 0) + reward.value;
          }
          return currentCredits;
      });
    }

    return { success: true, message: "Reward claimed!", reward };

  } catch (error: any) {
    console.error("Error claiming daily reward:", error);
    return { success: false, message: error.message || "An error occurred while claiming the reward." };
  }
}


export async function deductCredit(uid: string, amount: number): Promise<{ success: boolean; message: string; newBalance?: number }> {
  const creditsRef = ref(rtdb, `users/${uid}/credits`);
  try {
    const result = await runTransaction(creditsRef, (currentData: UserCreditsData | null) => {
      // If no data exists, treat as 0 balance.
      if (currentData === null) {
        return { balance: 0, freeCreditClaimed: false }; 
      }
      
      const currentBalance = currentData.balance || 0;
      
      // If balance is insufficient, abort the transaction by returning undefined.
      if (currentBalance < amount) {
        return; 
      }
      
      // If sufficient, deduct the amount and return the updated data.
      currentData.balance -= amount;
      return currentData;
    });

    if (result.committed) {
        const finalBalance = result.snapshot.exists() ? result.snapshot.val().balance : 0;
        return { success: true, message: "Credit deducted successfully.", newBalance: finalBalance };
    } else {
        // Transaction was aborted, likely due to insufficient funds.
        const finalCreditsSnapshot = await get(creditsRef);
        const finalBalance = finalCreditsSnapshot.exists() ? finalCreditsSnapshot.val().balance : 0;
        return { success: false, message: `Insufficient credits. Current balance: ${finalBalance}. Required: ${amount}.`, newBalance: finalBalance };
    }
  } catch (error: any) {
    console.error("Error deducting credit:", error);
    return { success: false, message: error.message || "An error occurred while deducting credit." };
  }
}

export async function adminAddCredits(uid: string, amount: number): Promise<{ success: boolean, message: string, newBalance?: number }> {
  if (amount <= 0) {
    return { success: false, message: "Credit amount must be positive." };
  }
  const creditsRef = ref(rtdb, `users/${uid}/credits`);
  try {
    const result = await runTransaction(creditsRef, (currentData: UserCreditsData | null) => {
      if (currentData === null) {
        return { balance: amount, freeCreditClaimed: false };
      }
      currentData.balance = (currentData.balance || 0) + amount;
      return currentData;
    });

     if (result.committed && result.snapshot.exists()) {
      return { success: true, message: `${amount} credits added successfully.`, newBalance: result.snapshot.val().balance };
    } else {
      return { success: false, message: "Failed to add credits." };
    }
  } catch (error: any) {
    console.error("Error adding credits (admin):", error);
    return { success: false, message: error.message || "An error occurred while adding credits." };
  }
}
