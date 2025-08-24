
// Este arquivo serve como um oráculo central, agregando dados de todos os
// tomos de dicionário locais (A-Z) para uso no frontend.

import { rtdb } from '@/lib/firebase';
import { ref, set } from 'firebase/database';

// Importa os dados de cada letra de seus respectivos arquivos.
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

// Unifica todos os dados importados em um único objeto para consulta.
export const allDictionaryData: Record<string, Record<string, string>> = {
    A: dataA, B: dataB, C: dataC, D: dataD, E: dataE, F: dataF, G: dataG, H: dataH, I: dataI, J: dataJ, K: dataK, L: dataL, M: dataM, N: dataN, O: dataO, P: dataP, Q: dataQ, R: dataR, S: dataS, T: dataT, U: dataU, V: dataV, W: dataW, X: dataX, Y: dataY, Z: dataZ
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
 * Searches the local dictionary for entries related to a list of keywords.
 * @param keywords An array of keywords extracted from the dream.
 * @returns A formatted string with the found dictionary entries.
 */
export async function getDictionaryEntriesForKeywords(keywords: string[]): Promise<string> {
    if (!keywords || keywords.length === 0) {
        return "Nenhum símbolo principal identificado para consulta no dicionário.";
    }
  
    const foundEntries: string[] = [];
    const checkedLetters = new Set<string>();

    for (const keyword of keywords) {
        const normalizedKeyword = keyword.trim().toLowerCase();
        if (!normalizedKeyword) continue;
    
        const firstLetter = normalizedKeyword.charAt(0).toUpperCase();
        
        // Only process the content for a given letter once to avoid redundant work
        if (!checkedLetters.has(firstLetter)) {
            const letterContent = allDictionaryData[firstLetter]?.[firstLetter] || '';
            checkedLetters.add(firstLetter);

            if (letterContent) {
                // Find all keywords that start with this letter to process them together
                const keywordsForThisLetter = keywords.map(k => k.trim().toLowerCase()).filter(k => k.charAt(0).toUpperCase() === firstLetter);
                
                for (const specificKeyword of keywordsForThisLetter) {
                    // This regex looks for the keyword at the beginning of a line, followed by '—' or ':',
                    // and captures the entire line/paragraph until the next entry or end of string.
                    // 's' flag allows '.' to match newlines. 'i' flag for case-insensitivity.
                     const regex = new RegExp(`^${specificKeyword}\\s*—.*?(?=\\n[A-ZÀ-ÖØ-öø-ÿ]|$|\\n\\n)`, "gmi");
                     const matches = letterContent.match(regex);
                
                    if (matches) {
                        for (const match of matches) {
                            const entry = match.trim();
                            if (entry && !foundEntries.includes(entry)) {
                                foundEntries.push(entry);
                            }
                        }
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
