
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
const STREAK_RESET_MILLISECONDS = 48 * 60 * 60 * 1000; // 48 hours
const REWARD_CYCLE_LENGTH = 30;


export async function initializeUserCredits(uid: string): Promise<void> {
  const creditsRef = ref(rtdb, `users/${uid}/profile/credits`);
  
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
  const creditsRef = ref(rtdb, `users/${uid}/profile/credits`);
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
    const creditsRef = ref(rtdb, `users/${uid}/profile/credits`);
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

export async function claimDailyReward(uid: string): Promise<{ success: boolean; message: string; reward?: DailyReward; cooldownEndTime?: number }> {
  const userProfileRef = ref(rtdb, `users/${uid}/profile`);
  
  try {
    const transactionResult = await runTransaction(userProfileRef, (profile: UserProfileData | null) => {
      if (!profile) {
        // User profile doesn't exist, can't proceed.
        return profile;
      }

      const now = Date.now();
      const lastClaim = profile.lastClaimTimestamp || 0;

      // 1. Check for cooldown
      if (now - lastClaim < GIFT_COOLDOWN_MILLISECONDS) {
        // Return undefined to abort the transaction if on cooldown
        // The logic outside the transaction will handle the error message.
        return; 
      }

      // 2. Check and update streak
      let currentStreak = profile.dailyRewardStreak || 0;
      if (now - lastClaim > STREAK_RESET_MILLISECONDS) {
        currentStreak = 0; // Reset streak
      }
      
      // 3. Update profile data
      profile.dailyRewardStreak = currentStreak + 1;
      profile.lastClaimTimestamp = serverTimestamp();
      
      // Return the modified profile to commit the transaction
      return profile;
    });

    // 4. Handle transaction result
    if (!transactionResult.committed) {
      // Transaction was aborted, likely due to cooldown.
      // We need to fetch the current profile to get the actual cooldown time.
      const userProfileSnapshot = await get(userProfileRef);
      if (userProfileSnapshot.exists()) {
        const currentProfile = userProfileSnapshot.val() as UserProfileData;
        const lastClaimTimestamp = currentProfile.lastClaimTimestamp || 0;
        if (Date.now() - lastClaimTimestamp < GIFT_COOLDOWN_MILLISECONDS) {
          return { 
            success: false, 
            message: "Daily reward is still on cooldown.", 
            cooldownEndTime: lastClaimTimestamp + GIFT_COOLDOWN_MILLISECONDS 
          };
        }
      }
       return { success: false, message: "Não foi possível resgatar a recompensa. Tente novamente." };
    }
    
    // 5. If successful, get reward and update credits
    const newProfile = transactionResult.snapshot.val() as UserProfileData;
    const newStreak = newProfile.dailyRewardStreak;
    const claimedDay = ((newStreak - 1) % REWARD_CYCLE_LENGTH) + 1;
    
    const reward = await getRewardForDay(claimedDay);
    
    if (reward.type === 'credits') {
      const creditsRef = ref(rtdb, `users/${uid}/profile/credits/balance`);
      await runTransaction(creditsRef, (currentBalance) => {
        return (currentBalance || 0) + reward.value;
      });
    }
    
    return { success: true, message: "Reward claimed!", reward };

  } catch (error: any) {
    console.error("Error claiming daily reward:", error);
    return { success: false, message: error.message || "An error occurred while claiming the reward." };
  }
}


export async function deductCredit(uid: string, amount: number): Promise<{ success: boolean; message: string; newBalance?: number }> {
  const creditsBalanceRef = ref(rtdb, `users/${uid}/profile/credits/balance`);
  try {
    const snapshot = await get(creditsBalanceRef);
    const currentBalance = Number(snapshot.val()) || 0;

    if (currentBalance < amount) {
      return { success: false, message: `Créditos insuficientes. Saldo atual: ${currentBalance}. Necessário: ${amount}.`, newBalance: currentBalance };
    }

    const newBalance = currentBalance - amount;
    await set(creditsBalanceRef, newBalance);

    return { success: true, message: "Credit deducted successfully.", newBalance: newBalance };

  } catch (error: any) {
    console.error("Error deducting credit:", error);
    return { success: false, message: error.message || "An error occurred while deducting credit." };
  }
}


export async function adminAddCredits(uid: string, amount: number): Promise<{ success: boolean, message: string, newBalance?: number }> {
  if (amount <= 0) {
    return { success: false, message: "Credit amount must be positive." };
  }
  const creditsBalanceRef = ref(rtdb, `users/${uid}/profile/credits/balance`);
  try {
    const result = await runTransaction(creditsBalanceRef, (currentBalance) => {
        // Ensure the operation is numeric
        return (Number(currentBalance) || 0) + Number(amount);
    });

     if (result.committed && result.snapshot.exists()) {
      return { success: true, message: `${amount} stars added successfully.`, newBalance: result.snapshot.val() };
    } else {
      return { success: false, message: "Failed to add stars." };
    }
  } catch (error: any) {
    console.error("Error adding credits (admin):", error);
    return { success: false, message: error.message || "An error occurred while adding credits." };
  }
}
