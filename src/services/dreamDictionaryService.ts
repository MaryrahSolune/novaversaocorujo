
'use server';

import { rtdb } from '@/lib/firebase';
import { ref, get, set } from 'firebase/database';
import { dictionaryData as dataA } from './dreamDictionaryServiceA';
import { dictionaryData as dataB } from './dreamDictionaryServiceB';
import { dictionaryData as dataC } from './dreamDictionaryServiceC';
import { dictionaryData as dataD } from './dreamDictionaryServiceD';
import { dictionaryData as dataE } from './dreamDictionaryServiceE';
import { dictionaryData as dataF } from './dreamDictionaryServiceF';
import { dictionaryData as dataG } from './dreamDictionaryServiceG';
import { dictionaryData as dataH } from './dreamDictionaryServiceH';
import { dictionaryData as dataI } from './dreamDictionaryServiceI';
import { dictionaryData as dataJ } from './dreamDictionaryServiceJ';
import { dictionaryData as dataK } from './dreamDictionaryServiceK';
import { dictionaryData as dataL } from './dreamDictionaryServiceL';
import { dictionaryData as dataM } from './dreamDictionaryServiceM';
import { dictionaryData as dataN } from './dreamDictionaryServiceN';
import { dictionaryData as dataO } from './dreamDictionaryServiceO';
import { dictionaryData as dataP } from './dreamDictionaryServiceP';
import { dictionaryData as dataQ } from './dreamDictionaryServiceQ';
import { dictionaryData as dataR } from './dreamDictionaryServiceR';
import { dictionaryData as dataS } from './dreamDictionaryServiceS';
import { dictionaryData as dataT } from './dreamDictionaryServiceT';
import { dictionaryData as dataU } from './dreamDictionaryServiceU';
import { dictionaryData as dataV } from './dreamDictionaryServiceV';
import { dictionaryData as dataW } from './dreamDictionaryServiceW';
import { dictionaryData as dataX } from './dreamDictionaryServiceX';
import { dictionaryData as dataY } from './dreamDictionaryServiceY';
import { dictionaryData as dataZ } from './dreamDictionaryServiceZ';


export const allDictionaryData: Record<string, Record<string, string>> = {
    A: dataA, B: dataB, C: dataC, D: dataD, E: dataE, F: dataF, G: dataG,
    H: dataH, I: dataI, J: dataJ, K: dataK, L: dataL, M: dataM, N: dataN,
    O: dataO, P: dataP, Q: dataQ, R: dataR, S: dataS, T: dataT, U: dataU,
    V: dataV, W: dataW, X: dataX, Y: dataY, Z: dataZ
};

/**
 * Retrieves the dream dictionary content for a specific letter from the local files.
 * @param letter The letter (e.g., 'A', 'B') to fetch the content for.
 * @returns The dictionary text for that letter, or a default message if not found.
 */
export async function getDictionaryLetterData(letter: string): Promise<string> {
    const upperCaseLetter = letter.toUpperCase();
    if (allDictionaryData[upperCaseLetter]) {
      // The local data is nested, e.g., dataA is { 'A': 'content...' }.
      // We need to access the content via the letter key inside the imported object.
      return allDictionaryData[upperCaseLetter][upperCaseLetter] || `Nenhuma entrada encontrada para a letra '${upperCaseLetter}'.`;
    }
    return `Nenhuma entrada encontrada para a letra '${upperCaseLetter}'.`;
}


/**
 * Admin function to update a dream dictionary entry in the database.
 * @param letter The letter to update.
 * @param content The new content for the letter.
 */
export async function updateDreamDictionaryEntry(letter: string, content: string): Promise<{ success: boolean; message?: string }> {
    const entryRef = ref(rtdb, `dreamDictionary/${letter.toUpperCase()}`);
    try {
        await set(entryRef, content);
        return { success: true };
    } catch (error: any) {
        console.error("Error updating dream dictionary entry:", error);
        return { success: false, message: error.message || "An unknown error occurred." };
    }
}


/**
 * Searches the dictionary for entries related to a list of keywords.
 * This function is designed to be called by the interpretDream flow.
 * It fetches the entire dictionary entry for the first letter of each keyword and then searches within it.
 * @param keywords An array of keywords extracted from the dream.
 * @returns A formatted string with the found dictionary entries.
 */
export async function getDictionaryEntriesForKeywords(keywords: string[]): Promise<string> {
  if (!keywords || keywords.length === 0) {
    return "Nenhum símbolo principal identificado para consulta no dicionário.";
  }
  
  // Use the Firebase RTDB as the primary source of truth.
  // This allows the admin to update the dictionary without a new deployment.
  const foundEntries: string[] = [];
  const checkedLetters = new Set<string>();
  const normalizeText = (text: string) => text.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");

  for (const keyword of keywords) {
    const normalizedKeyword = normalizeText(keyword);
    if (!normalizedKeyword) continue;
    
    const firstLetter = normalizedKeyword.charAt(0).toUpperCase();
    
    // Avoid fetching the same letter multiple times
    if (checkedLetters.has(firstLetter)) continue;
    
    try {
      const entryRef = ref(rtdb, `dreamDictionary/${firstLetter}`);
      const snapshot = await get(entryRef);
      const letterContent = snapshot.exists() ? snapshot.val() : '';
      checkedLetters.add(firstLetter);
      
      if (letterContent) {
        // Find all keywords that start with this letter
        const keywordsForThisLetter = keywords.filter(k => normalizeText(k).charAt(0).toUpperCase() === firstLetter);
        
        for (const specificKeyword of keywordsForThisLetter) {
          // Regex to find lines starting with the keyword (case-insensitive and ignoring accents).
          // This looks for the keyword at the beginning of a line, followed by a dash or space.
          const regex = new RegExp(`(^|\\r?\\n)(${specificKeyword}.*?)(?=\\r?\\n[A-ZÁÉÍÓÚÀÂÊÔÃÕÇ]|$)`, "is");
          const match = letterContent.match(regex);
          
          if (match && match[2]) {
            const entry = match[2].trim();
            if (!foundEntries.includes(entry)) {
              foundEntries.push(entry);
            }
          }
        }
      }
    } catch (error) {
        console.error(`Error processing dictionary for letter '${firstLetter}' from RTDB:`, error);
        checkedLetters.add(firstLetter); // Mark as checked to avoid re-attempts on error
    }
  }

  if (foundEntries.length > 0) {
    return foundEntries.join('\n\n');
  }

  return `Nenhum dos símbolos principais ('${keywords.join("', '")}') foi encontrado em nosso Livro dos Sonhos. A interpretação a seguir será baseada no conhecimento geral do Profeta.`;
}
