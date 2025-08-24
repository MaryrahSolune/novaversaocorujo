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
 * Searches the local dictionary for entries related to keywords in the user's dream description.
 * This version is more robust and checks each word against the dictionary.
 * @param dreamDescription The full text of the user's dream.
 * @returns A formatted string with the found dictionary entries, or a message if none were found.
 */
export async function getDictionaryEntriesForKeywords(dreamDescription: string): Promise<string> {
    if (!dreamDescription) {
        return "Nenhum símbolo principal identificado para consulta no dicionário.";
    }

    // Normalize and extract unique words from the dream description.
    const uniqueWords = new Set(
        dreamDescription
            .toLowerCase()
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "") // Remove accents
            .replace(/[.,!?;:()]/g, '') // Remove basic punctuation
            .split(/\s+/) // Split by whitespace
            .filter(word => word.length > 2) // Consider words with more than 2 letters
    );
    
    const foundEntries = new Set<string>();

    for (const word of uniqueWords) {
        const firstLetter = word.charAt(0).toUpperCase();
        if (allDictionaryData[firstLetter]) {
            const dictionaryForLetter = allDictionaryData[firstLetter][firstLetter];
            
            // This regex finds the word at the beginning of a line, case-insensitively, followed by '—'
            // and captures the entire definition until the next definition (which typically starts with a capital letter and '—') or end of text.
            const regex = new RegExp(`^${word}\\s*—.*?(?=\\n[A-ZÁÉÍÓÚÀÂÊÔÃÕÇ])`, "gim");
            const matches = dictionaryForLetter.match(regex);
            
            if (matches) {
                matches.forEach(match => foundEntries.add(match.trim()));
            } else {
                 // Fallback for the last entry in a file which might not be followed by another definition
                 const lastEntryRegex = new RegExp(`^${word}\\s*—.*$`, "gim");
                 const lastMatch = dictionaryForLetter.match(lastEntryRegex);
                 if (lastMatch) {
                    lastMatch.forEach(match => foundEntries.add(match.trim()));
                 }
            }
        }
    }

    if (foundEntries.size > 0) {
        return Array.from(foundEntries).join('\n\n');
    }

    return `Nenhum dos símbolos principais ('${Array.from(uniqueWords).join("', '")}') foi encontrado em nosso Livro dos Sonhos. A interpretação a seguir será baseada no conhecimento geral do Profeta.`;
}