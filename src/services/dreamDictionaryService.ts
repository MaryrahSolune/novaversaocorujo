
'use server';

// This service now correctly reads from local file modules.
import { dictionaryData as dataZ } from './dreamDictionaryServiceZ';
import { rtdb } from '@/lib/firebase';
import { ref, set } from 'firebase/database';


// This object aggregates all the local dictionary data.
// It will be expanded as other dictionary files are corrected.
export const allDictionaryData: Record<string, Record<string, string>> = {
    Z: dataZ
};

/**
 * Retrieves the dream dictionary content for a specific letter from the local files.
 * @param letter The letter (e.g., 'A', 'B') to fetch the content for.
 * @returns The dictionary text for that letter, or a default message if not found.
 */
export async function getDictionaryLetterData(letter: string): Promise<string> {
    const upperCaseLetter = letter.toUpperCase();
    const letterData = allDictionaryData[upperCaseLetter];

    if (letterData && letterData[upperCaseLetter]) {
      return letterData[upperCaseLetter];
    }
    
    // Fallback for letters not yet fixed
    if (letter.toUpperCase() !== 'Z') {
        return `O tomo para a letra '${upperCaseLetter}' ainda não foi corrigido. Apenas a letra 'Z' está funcional no momento.`;
    }

    return `Nenhuma entrada encontrada para a letra '${upperCaseLetter}'.`;
}


/**
 * Searches the local dictionary for entries related to a list of keywords.
 * This function is designed to be called by the interpretDream flow.
 * @param keywords An array of keywords extracted from the dream.
 * @returns A formatted string with the found dictionary entries.
 */
export async function getDictionaryEntriesForKeywords(keywords: string[]): Promise<string> {
    if (!keywords || keywords.length === 0) {
        return "Nenhum símbolo principal identificado para consulta no dicionário.";
    }
  
    const foundEntries: string[] = [];
    const checkedLetters = new Set<string>();
    const normalizeText = (text: string) => text.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");

    for (const keyword of keywords) {
        const normalizedKeyword = normalizeText(keyword);
        if (!normalizedKeyword) continue;
    
        const firstLetter = normalizedKeyword.charAt(0).toUpperCase();
        
        if (checkedLetters.has(firstLetter)) continue;
        
        // Use the aggregated local data
        const letterContent = allDictionaryData[firstLetter]?.[firstLetter] || '';
        checkedLetters.add(firstLetter);
        
        if (letterContent) {
            // Find all keywords that start with this letter
            const keywordsForThisLetter = keywords.filter(k => normalizeText(k).charAt(0).toUpperCase() === firstLetter);
            
            for (const specificKeyword of keywordsForThisLetter) {
                // Regex to find lines starting with the keyword (case-insensitive)
                 const regex = new RegExp(`(^|\\r?\\n)(${specificKeyword}\\s*—.*)`, "gi");
                 const matches = letterContent.match(regex);
                
                if (matches) {
                    matches.forEach(match => {
                        const entry = match.trim();
                        if (!foundEntries.includes(entry)) {
                            foundEntries.push(entry);
                        }
                    });
                }
            }
        }
    }

    if (foundEntries.length > 0) {
        return foundEntries.join('\n\n');
    }

    return `Nenhum dos símbolos principais ('${keywords.join("', '")}') foi encontrado em nosso Livro dos Sonhos. A interpretação a seguir será baseada no conhecimento geral do Profeta.`;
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
