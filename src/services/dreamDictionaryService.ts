'use server';

import { rtdb } from '@/lib/firebase';
import { ref, get, set } from 'firebase/database';

// This function dynamically imports the dictionary data for a specific letter.
// This is crucial to avoid loading all dictionaries into memory at once.
async function getDictionaryLetterData(letter: string): Promise<Record<string, string>> {
    try {
        // Correctly uses a dynamic import with a template literal.
        // The path is relative to the root, as expected by the bundler.
        const letterModule = await import(`@/services/dreamDictionaryService${letter.toUpperCase()}.ts`);
        return letterModule.dictionaryData;
    } catch (e) {
        console.error(`Could not dynamically load dictionary for letter ${letter.toUpperCase()}. It may not exist.`, e);
        // Return a standard object indicating the entry was not found.
        // This prevents the server from crashing if a file for a letter is missing.
        return { [letter.toUpperCase()]: `Nenhuma entrada encontrada para a letra '${letter.toUpperCase()}'.` };
    }
}


/**
 * Retrieves the dream dictionary content for a specific letter from the database or local files.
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
        // If not found in DB, return from local fallback
        const localData = await getDictionaryLetterData(letter);
        return localData[letter.toUpperCase()] || 'Nenhuma entrada encontrada para esta letra.';
    } catch (error) {
        console.error("Error fetching dream dictionary entry:", error);
        // Fallback to local data on error
        const localData = await getDictionaryLetterData(letter);
        return localData[letter.toUpperCase()] || 'Erro ao buscar dados do dicionário.';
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

  for (const keyword of keywords) {
    const normalizedKeyword = keyword.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
    if (!normalizedKeyword) continue;
    
    const firstLetter = normalizedKeyword.charAt(0).toUpperCase();
    
    // Fetch the entire text block for the relevant letter
    const letterContent = await getDreamDictionaryEntry(firstLetter);

    if (letterContent && !letterContent.startsWith('Erro') && !letterContent.startsWith('Nenhuma entrada')) {
      // Create a regex that will match lines starting with the keyword, case-insensitively,
      // and capture until the next keyword starts or the text ends.
      // It looks for the keyword at the beginning of a line (or after a newline).
      const regex = new RegExp(`(^|\\n)(${keyword}\\s*—.*?)(\\n[A-ZÁÉÍÓÚÀÂÊÔÃÕÇ]|$)`, "is");
      
      const match = letterContent.match(regex);
      
      if (match && match[2]) {
        // match[2] contains our desired entry text
        const entry = match[2].trim();
        if (!foundEntries.includes(entry)) {
          foundEntries.push(entry);
        }
      }
    }
  }

  if (foundEntries.length > 0) {
    return foundEntries.join('\n\n');
  }

  return `Nenhum dos símbolos principais ('${keywords.join("', '")}') foi encontrado em nosso Livro dos Sonhos. A interpretação a seguir será baseada no conhecimento geral do Profeta.`;
}
