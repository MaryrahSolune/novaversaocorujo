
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
    const profileSnapshot = await get(profileRef);
    if (!profileSnapshot.exists()) {
      return { success: false, message: "User profile not found." };
    }
    
    let profileData = profileSnapshot.val() as UserProfileData;
    const now = Date.now();
    const lastClaim = profileData.lastClaimTimestamp || 0;

    if (now - lastClaim < GIFT_COOLDOWN_MILLISECONDS) {
      return {
        success: false,
        message: "Daily reward is still on cooldown.",
        cooldownEndTime: lastClaim + GIFT_COOLDOWN_MILLISECONDS
      };
    }

    const transactionResult = await runTransaction(profileRef, (currentProfileData: UserProfileData | null) => {
      if (!currentProfileData) {
        return; // Abort
      }
      
      const internalNow = Date.now();
      const internalLastClaim = currentProfileData.lastClaimTimestamp || 0;

      // Double-check cooldown inside transaction
      if (internalNow - internalLastClaim < GIFT_COOLDOWN_MILLISECONDS) {
        return; // Abort
      }
      
      let streak = currentProfileData.dailyRewardStreak || 0;
      if (internalNow - internalLastClaim > STREAK_RESET_MILLISECONDS) {
        streak = 0;
      }
      
      currentProfileData.dailyRewardStreak = streak + 1;
      currentProfileData.lastClaimTimestamp = internalNow; // Use current server time
      
      return currentProfileData;
    });

    if (!transactionResult.committed) {
       const finalProfileSnapshot = await get(profileRef);
       const finalProfile = finalProfileSnapshot.val();
       return { 
           success: false, 
           message: "Daily reward is still on cooldown.",
           cooldownEndTime: (finalProfile.lastClaimTimestamp || 0) + GIFT_COOLDOWN_MILLISECONDS
       };
    }
    
    const newProfile = transactionResult.snapshot.val() as UserProfileData;
    const newStreak = newProfile.dailyRewardStreak || 1;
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
    
    // This is a more precise way to set the server timestamp if needed, but the transaction time is usually sufficient.
    await set(ref(rtdb, `users/${uid}/profile/lastClaimTimestamp`), serverTimestamp());

    return { success: true, message: "Reward claimed!", reward, cooldownEndTime: (newProfile.lastClaimTimestamp || Date.now()) + GIFT_COOLDOWN_MILLISECONDS };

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
