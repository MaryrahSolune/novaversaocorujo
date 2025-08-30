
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

export async function claimDailyReward(uid: string): Promise<{ success: boolean; message: string; reward?: DailyReward; cooldownEndTime?: number }> {
  const userRef = ref(rtdb, `users/${uid}`);
  console.log(`[DEBUG] claimDailyReward service: Called for UID ${uid}`);
  
  try {
    const transactionResult = await runTransaction(userRef, (currentUserData) => {
      console.log(`[DEBUG] claimDailyReward service: Starting transaction for UID ${uid}.`);
      if (!currentUserData || !currentUserData.profile) {
        console.log('[DEBUG] claimDailyReward service: Aborting transaction - no user profile data.');
        return; // Abort if user or profile doesn't exist
      }
      
      console.log('[DEBUG] claimDailyReward service: Current user data from DB:', JSON.stringify(currentUserData.profile, null, 2));

      const now = Date.now();
      const lastClaim = currentUserData.profile.lastClaimTimestamp || 0;
      console.log(`[DEBUG] claimDailyReward service: Now=${new Date(now).toISOString()}, LastClaim=${new Date(lastClaim).toISOString()}`);

      // Check for cooldown within the transaction for atomicity
      // Allow a small grace period (e.g., 1 second) to account for client-server time differences
      if (now - lastClaim < (GIFT_COOLDOWN_MILLISECONDS - 1000) ) {
        console.log('[DEBUG] claimDailyReward service: Aborting transaction - cooldown is active.');
        return; 
      }
      
      let streak = currentUserData.profile.dailyRewardStreak || 0;
      console.log(`[DEBUG] claimDailyReward service: Current streak is ${streak}.`);
      // Reset streak if more than 48 hours have passed
      if (now - lastClaim > STREAK_RESET_MILLISECONDS) {
        console.log('[DEBUG] claimDailyReward service: Streak is being reset to 0.');
        streak = 0;
      }
      
      currentUserData.profile.dailyRewardStreak = streak + 1;
      currentUserData.profile.lastClaimTimestamp = serverTimestamp(); // Use server-side timestamp
      
      console.log('[DEBUG] claimDailyReward service: Transaction data is valid. New streak will be', currentUserData.profile.dailyRewardStreak);
      return currentUserData;
    });

    console.log(`[DEBUG] claimDailyReward service: Transaction committed: ${transactionResult.committed}`);

    if (!transactionResult.committed) {
       // Cooldown is active. Fetch the last claim time to return to the user.
       const userSnapshot = await get(userRef);
       const lastClaimTimestamp = userSnapshot.val()?.profile?.lastClaimTimestamp || 0;
       console.log(`[DEBUG] claimDailyReward service: Transaction aborted. Last claim was ${new Date(lastClaimTimestamp).toISOString()}`);
       return { success: false, message: "Daily reward is still on cooldown.", cooldownEndTime: lastClaimTimestamp + GIFT_COOLDOWN_MILLISECONDS };
    }
    
    // After a successful transaction, get the reward details and update credits
    const newProfile = transactionResult.snapshot.val().profile as UserProfileData;
    const newStreak = newProfile.dailyRewardStreak || 1;
    const claimedDay = ((newStreak - 1) % REWARD_CYCLE_LENGTH) + 1;
    console.log(`[DEBUG] claimDailyReward service: Transaction successful. New streak is ${newStreak}, claiming day ${claimedDay}`);
    
    const reward = await getRewardForDay(claimedDay);
    console.log(`[DEBUG] claimDailyReward service: Reward for day ${claimedDay} is:`, JSON.stringify(reward, null, 2));
    
    if (reward.type === 'credits') {
      const creditsRef = ref(rtdb, `users/${uid}/credits`);
      await runTransaction(creditsRef, (currentCredits) => {
          if (currentCredits) {
              currentCredits.balance = (currentCredits.balance || 0) + reward.value;
          } else {
            // Initialize if credits node doesn't exist
            return { balance: reward.value, freeCreditClaimed: false };
          }
          return currentCredits;
      });
       console.log(`[DEBUG] claimDailyReward service: Added ${reward.value} credits.`);
    }
    
    const finalResult = { success: true, message: "Reward claimed!", reward };
    console.log('[DEBUG] claimDailyReward service: Returning final success result:', JSON.stringify(finalResult, null, 2));
    return finalResult;

  } catch (error: any) {
    console.error("[DEBUG] claimDailyReward service: CATCH BLOCK - Error claiming daily reward:", error);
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
