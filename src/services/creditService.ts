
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
  
  // Custom temporary logic to grant credits to a specific user
  const userProfileRef = ref(rtdb, `users/${uid}/profile`);
  let specialCredits = INITIAL_CREDITS;
  try {
    const profileSnapshot = await get(userProfileRef);
    if (profileSnapshot.exists()) {
      const profileData = profileSnapshot.val() as UserProfileData;
      if (profileData.email === 'varnierecrema.adv@gmail.com') {
        specialCredits = 300;
      }
    }
  } catch (e) {
    // Ignore error, proceed with default credits
  }

  const initialData: UserCreditsData = {
    balance: specialCredits,
    freeCreditClaimed: false,
  };
  try {
    const snapshot = await get(creditsRef);
    if (!snapshot.exists()) {
      await set(creditsRef, initialData);
    } else if (specialCredits > INITIAL_CREDITS && snapshot.val().balance < specialCredits) {
      // If user exists but needs the credit top-up
      await update(creditsRef, { balance: specialCredits });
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
        // Abort transaction - user is on cooldown. We'll handle the message on the client.
        return;
      }

      let currentStreak = currentProfile.dailyRewardStreak || 0;
      
      // Reset streak if more than 48 hours have passed (missed a full day)
      if (lastClaim !== 0 && (now - lastClaim > 2 * GIFT_COOLDOWN_MILLISECONDS)) {
        currentStreak = 0; // Reset
      }

      const nextStreakDay = (currentStreak % 30) + 1;
      
      // We cannot call async functions inside a transaction.
      // So we optimistically update the profile. The reward logic itself is deterministic.
      
      currentProfile.dailyRewardStreak = currentStreak + 1;
      currentProfile.lastClaimTimestamp = serverTimestamp();

      return currentProfile;
    });

    if (!result.committed) {
       // Transaction aborted, likely due to cooldown or no profile.
       const finalProfileSnapshot = await get(profileRef);
       const finalProfile = finalProfileSnapshot.val();
       const cooldownEndTime = (finalProfile?.lastClaimTimestamp || 0) + GIFT_COOLDOWN_MILLISECONDS;
       return { success: false, message: "Daily reward is still on cooldown.", cooldownEndTime };
    }

    // After successfully updating the profile, determine and grant the reward.
    const newProfile = result.snapshot.val() as UserProfileData;
    const claimedDay = newProfile.dailyRewardStreak % 30 === 0 ? 30 : newProfile.dailyRewardStreak % 30; // Handle day 30 correctly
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
    const result = await runTransaction(creditsRef, (currentCredits: UserCreditsData | null) => {
      if (currentCredits === null || currentCredits.balance < amount) {
        // Abort the transaction by returning undefined
        return; 
      }
      currentCredits.balance = currentCredits.balance - amount;
      return currentCredits;
    });

    if (result.committed) {
        return { success: true, message: "Credit deducted successfully.", newBalance: result.snapshot.val().balance };
    } else {
        return { success: false, message: "Insufficient credits." };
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
