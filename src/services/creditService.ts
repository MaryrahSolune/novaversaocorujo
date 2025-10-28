// src/services/creditService.ts
'use server';

import { rtdb } from '@/lib/firebase';
import { ref, runTransaction, get } from 'firebase/database';
import { getUserProfile, type UserProfileData } from './userService';

// Re-exporta o tipo para uso em outros serviços
export type UserCreditsData = UserProfileData['credits'];


/**
 * ETAPA 2: DEDUÇÃO DE CRÉDITO
 * Deduz um valor do saldo de créditos de um usuário de forma segura usando uma transação.
 * Esta é a única função que deve ser usada para debitar créditos.
 * A transação garante que a leitura e a escrita ocorram como uma única operação atômica no servidor do Firebase,
 * prevenindo condições de corrida (ex: cliques duplos) e garantindo a integridade do saldo.
 * @param uid - O ID do usuário.
 * @param amount - A quantidade de créditos a ser deduzida.
 * @returns Um objeto indicando o sucesso ou falha da operação.
 */
export async function deductCredit(uid: string, amount: number): Promise<{ success: boolean; message: string; newBalance?: number }> {
    if (!uid) {
      return { success: false, message: "ID de usuário inválido." };
    }
    const creditsRef = ref(rtdb, `users/${uid}/credits`);

    try {
        const result = await runTransaction(creditsRef, (currentCredits: UserCreditsData | null) => {
            // A transação "bloqueia" este nó para evitar condições de corrida.
            
            // Se o nó de créditos não existe ou está malformado, trata o saldo como 0.
            if (!currentCredits) {
                // This case should ideally not happen for an existing user.
                // Abort transaction.
                return;
            }
            const currentBalance = currentCredits.balance ?? 0;

            // Verifica se há saldo suficiente.
            if (currentBalance >= amount) {
                // Se houver, retorna o novo estado para ser escrito no banco de dados.
                const newCredits: UserCreditsData = {
                    ...currentCredits,
                    balance: currentBalance - amount,
                };
                return newCredits;
            } else {
                // Retornar 'undefined' aborta a transação se o saldo for insuficiente.
                // Isso é crucial para a segurança.
                return;
            }
        });

        if (result.committed) {
            // A transação foi bem-sucedida e os dados foram salvos.
            return { success: true, message: "Crédito deduzido com sucesso.", newBalance: result.snapshot.val()?.balance };
        } else {
            // A transação foi abortada (saldo insuficiente).
            // Ler o valor atual para a mensagem de erro.
            const currentSnapshot = await get(creditsRef);
            const currentBalance = currentSnapshot.exists() ? currentSnapshot.val().balance : 0;
            return { success: false, message: `Créditos insuficientes. Você precisa de ${amount} estrelas, mas possui apenas ${currentBalance}.` };
        }

    } catch (error: any) {
        console.error("Erro na transação de dedução de crédito:", error);
        return { success: false, message: error.message || "Ocorreu um erro ao processar a cobrança." };
    }
}


/**
 * Permite que um usuário resgate seu crédito gratuito inicial.
 * @param uid - O ID do usuário.
 */
export async function claimFreeCredit(uid: string): Promise<{ success: boolean; message: string; newBalance?: number }> {
    const creditsRef = ref(rtdb, `users/${uid}/credits`);
    try {
      const result = await runTransaction(creditsRef, (currentData: UserCreditsData) => {
        if (currentData === null) {
          // Esta situação não deveria acontecer se createUserProfile funcionar corretamente,
          // mas é uma salvaguarda.
          return { balance: 1, freeCreditClaimed: true, lastClaimTimestamp: 0 };
        }
        if (currentData.freeCreditClaimed) {
          return; // Aborta a transação se o crédito já foi resgatado.
        }
        currentData.balance = (currentData.balance || 0) + 1;
        currentData.freeCreditClaimed = true;
        return currentData;
      });
  
      if (result.committed) {
        return { success: true, message: "Crédito gratuito resgatado com sucesso.", newBalance: result.snapshot.val().balance };
      } else {
        return { success: false, message: "Crédito gratuito já foi resgatado." };
      }
    } catch (error: any)      {
      console.error("Error claiming free credit:", error);
      return { success: false, message: error.message || "Ocorreu um erro ao resgatar o crédito gratuito." };
    }
}

/**
 * Função de Admin para adicionar créditos a um usuário.
 * @param uid - O ID do usuário.
 * @param amount - A quantidade de créditos a adicionar.
 */
export async function adminAddCredits(uid: string, amount: number): Promise<{ success: boolean, message: string, newBalance?: number }> {
  if (amount <= 0) {
    return { success: false, message: "A quantidade de créditos deve ser positiva." };
  }
  const creditsBalanceRef = ref(rtdb, `users/${uid}/credits/balance`);
  try {
    const result = await runTransaction(creditsBalanceRef, (currentBalance) => {
        return (Number(currentBalance) || 0) + Number(amount);
    });

     if (result.committed) {
      return { success: true, message: `${amount} estrelas adicionadas com sucesso.`, newBalance: result.snapshot.val() };
    } else {
      return { success: false, message: "Falha ao adicionar estrelas." };
    }
  } catch (error: any) {
    console.error("Error adding credits (admin):", error);
    return { success: false, message: error.message || "Ocorreu um erro ao adicionar créditos." };
  }
}

/**
 * Busca apenas os dados de créditos de um usuário.
 * Nota: Usado principalmente para verificações no lado do servidor ou admin,
 * pois o AuthContext gerencia o estado no cliente.
 * @param uid - O ID do usuário.
 * @returns Os dados de créditos do usuário ou null se não encontrado.
 */
export async function getUserCredits(uid: string): Promise<UserCreditsData | null> {
    const creditsRef = ref(rtdb, `users/${uid}/credits`);
    try {
        const snapshot = await get(creditsRef);
        if (snapshot.exists()) {
            return snapshot.val();
        }
        return null;
    } catch (error) {
        console.error("Error fetching user credits from RTDB:", error);
        throw error;
    }
}
