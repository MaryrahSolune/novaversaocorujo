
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
        // This will abort the transaction
        return; 
      }

      const now = Date.now();
      const lastClaim = currentProfile.lastClaimTimestamp || 0;

      // Check if user is still in cooldown
      if (now - lastClaim < GIFT_COOLDOWN_MILLISECONDS) {
        // Abort transaction - user is on cooldown.
        // We will return the specific cooldown time below.
        return;
      }

      let currentStreak = currentProfile.dailyRewardStreak || 0;
      
      // Reset streak if more than 48 hours have passed (missed a full day)
      if (lastClaim !== 0 && (now - lastClaim > 2 * GIFT_COOLDOWN_MILLISECONDS)) {
        currentStreak = 0; // Reset
      }

      const nextStreakDay = (currentStreak % 30) + 1;
      
      // We cannot call async functions inside a transaction.
      // So we optimistically update the profile. The reward logic is deterministic.
      
      currentProfile.dailyRewardStreak = currentStreak + 1;
      currentProfile.lastClaimTimestamp = serverTimestamp();

      return currentProfile;
    });

    if (!result.committed) {
       // Transaction aborted, likely due to cooldown or no profile.
       const finalProfileSnapshot = await get(profileRef);
       if (!finalProfileSnapshot.exists()) {
           return { success: false, message: "User profile not found." };
       }
       const finalProfile = finalProfileSnapshot.val() as UserProfileData;
       const cooldownEndTime = (finalProfile?.lastClaimTimestamp || 0) + GIFT_COOLDOWN_MILLISECONDS;
       return { success: false, message: "Daily reward is still on cooldown.", cooldownEndTime };
    }

    // After successfully updating the profile, determine and grant the reward.
    const newProfile = result.snapshot.val() as UserProfileData;
    const newStreak = newProfile.dailyRewardStreak || 1; // Fallback to 1 if something is wrong
    const claimedDay = (newStreak - 1) % 30 + 1;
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
    // For other reward types, add logic here.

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
      // Treat null data as a balance of 0 to prevent transaction abortion.
      const currentBalance = currentData?.balance || 0;

      // If the balance is insufficient, abort.
      if (currentBalance < amount) {
        return; // Aborts the transaction
      }
      
      // Create a default object if currentData is null to avoid errors.
      const dataToUpdate = currentData || { balance: 0, freeCreditClaimed: false };
      
      // Perform the deduction and return the updated data.
      dataToUpdate.balance -= amount;
      return dataToUpdate;
    });

    if (result.committed) {
        return { success: true, message: "Credit deducted successfully.", newBalance: result.snapshot.val().balance };
    } else {
        const finalCreditsSnapshot = await get(creditsRef);
        const finalBalance = finalCreditsSnapshot.exists() ? finalCreditsSnapshot.val().balance : 0;
        return { success: false, message: `Insufficient credits. Current balance: ${finalBalance}.`, newBalance: finalBalance };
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

