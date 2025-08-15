
'use server';

import { rtdb } from '@/lib/firebase';
import { ref, get, set } from 'firebase/database';


/**
 * Retrieves the dream dictionary content for a specific letter from the database.
 * @param letter The letter (e.g., 'A', 'B') to fetch the content for.
 * @returns The dictionary text for that letter, or a default message if not found.
 */
export async function getDreamDictionaryEntry(letter: string): Promise<string> {
    const entryRef = ref(rtdb, `dreamDictionary/${letter.toUpperCase()}`);
    try {
        const snapshot = await get(entryRef);
        if (snapshot.exists()) {
            return snapshot.val();
        }
        return `Nenhuma entrada encontrada para a letra '${letter.toUpperCase()}' no banco de dados.`;
    } catch (error) {
        console.error("Error fetching dream dictionary entry:", error);
        return 'Erro ao buscar dados do dicionário.';
    }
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
 * @param keywords An array of keywords extracted from the dream.
 * @returns A formatted string with the found dictionary entries.
 */
export async function getDictionaryEntriesForKeywords(keywords: string[]): Promise<string> {
  if (!keywords || keywords.length === 0) {
    return "Nenhum símbolo principal identificado para consulta no dicionário.";
  }

  const foundEntries: string[] = [];
  const checkedLetters: string[] = [];

  for (const keyword of keywords) {
    const normalizedKeyword = keyword.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
    if (!normalizedKeyword) continue;
    
    const firstLetter = normalizedKeyword.charAt(0).toUpperCase();
    
    // Avoid fetching the same letter multiple times
    if (checkedLetters.includes(firstLetter)) continue;
    checkedLetters.push(firstLetter);
    
    // Fetch the entire text block for the relevant letter
    const letterContent = await getDreamDictionaryEntry(firstLetter);

    if (letterContent && !letterContent.startsWith('Erro') && !letterContent.startsWith('Nenhuma entrada')) {
      // Find all keywords that start with this letter
      const keywordsForThisLetter = keywords.filter(k => k.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").charAt(0).toUpperCase() === firstLetter);
      
      for (const specificKeyword of keywordsForThisLetter) {
        // Create a regex that will match lines starting with the keyword, case-insensitively,
        // and capture until the next keyword starts or the text ends.
        const regex = new RegExp(`(^|\\n)(${specificKeyword}\\s*—.*?)(\\n[A-ZÁÉÍÓÚÀÂÊÔÃÕÇ]|$)`, "is");
        
        const match = letterContent.match(regex);
        
        if (match && match[2]) {
          const entry = match[2].trim();
          if (!foundEntries.includes(entry)) {
            foundEntries.push(entry);
          }
        }
      }
    }
  }

  if (foundEntries.length > 0) {
    return foundEntries.join('\n\n');
  }

  return `Nenhum dos símbolos principais ('${keywords.join("', '")}') foi encontrado em nosso Livro dos Sonhos. A interpretação a seguir será baseada no conhecimento geral do Profeta.`;
}
