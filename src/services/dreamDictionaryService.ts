
'use server';

// Este arquivo serve como um oráculo central, agregando dados de todos os
// tomos de dicionário locais (A-Z) para uso no frontend e no backend.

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
import { rtdb } from '@/lib/firebase';
import { ref, set, get } from 'firebase/database';

// Unifica todos os dados importados em um único objeto para consulta.
export const allDictionaryData: Record<string, string> = {
    ...dataA, ...dataB, ...dataC, ...dataD, ...dataE, ...dataF, ...dataG, ...dataH, ...dataI, ...dataJ, ...dataK, ...dataL, ...dataM, ...dataN, ...dataO, ...dataP, ...dataQ, ...dataR, ...dataS, ...dataT, ...dataU, ...dataV, ...dataW, ...dataX, ...dataY, ...dataZ
};

/**
 * Retrieves the dream dictionary content for a specific letter from the local static data.
 * @param letter The letter (e.g., 'A', 'B') to fetch the content for.
 * @returns The dictionary text for that letter, or a default message if not found.
 */
export async function getDictionaryLetterData(letter: string): Promise<string> {
    const upperCaseLetter = letter.toUpperCase();
    const content = allDictionaryData[upperCaseLetter];
    if (content) {
        return content;
    }
    // Optional: You might still want to check the DB as a fallback or for dynamic overrides
    // For now, per instruction, we only use the local files.
    const entryRef = ref(rtdb, `dreamDictionary/${upperCaseLetter}`);
    try {
        const snapshot = await get(entryRef);
        if (snapshot.exists()) {
            return snapshot.val();
        }
    } catch (error) {
        console.error("Error fetching from RTDB, relying solely on local data. Error:", error);
    }
    return `Nenhuma entrada encontrada para a letra '${upperCaseLetter}'.`;
}


/**
 * Admin function to update a dream dictionary entry in the database.
 * This is for the admin panel to work.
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


const normalizeText = (text: string) => {
    return text
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");
};


/**
 * Searches the local dictionary for entries related to keywords in the user's dream description.
 * @param dreamDescription The full text of the user's dream.
 * @returns A formatted string with the found dictionary entries, or a message if none were found.
 */
export async function getDictionaryEntriesForKeywords(dreamDescription: string): Promise<string> {
    if (!dreamDescription) {
        return "Nenhum símbolo principal identificado para consulta no dicionário.";
    }

    // Get unique words from the dream description, longer than 2 characters
    const uniqueWords = new Set(
        dreamDescription
            .toLowerCase()
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .replace(/[.,!?;:()]/g, '')
            .split(/\s+/)
            .filter(word => word.length > 2)
    );

    const foundEntries = new Set<string>();

    // Iterate through all entries in the unified local dictionary
    for (const letter in allDictionaryData) {
        const dictionaryForLetter = allDictionaryData[letter];
        
        // This regex splits the text into definitions. It looks for a pattern that is likely to be a new term:
        // A word (or multi-word term) starting with a capital letter, followed by " — ".
        const definitions = dictionaryForLetter.split(/\r?\n(?=[A-ZÁÉÍÓÚÀÂÊÔÃÕÇ][a-zA-Záéíóúàâêôãõç\s-]+—)/);
        
        for (const definition of definitions) {
            const match = definition.trim().match(/^([a-zA-Záéíóúàâêôãõç\s-]+?)—/);
            if (match) {
                const term = normalizeText(match[1].trim());
                // Check if any of the unique words from the dream match the dictionary term
                for (const word of uniqueWords) {
                     if (term === word || `${term}s` === word || term === `${word}s`) {
                        foundEntries.add(definition.trim());
                        break; // Move to the next definition once a match is found
                    }
                }
            }
        }
    }

    if (foundEntries.size > 0) {
        return Array.from(foundEntries).join('\n\n');
    }

    return `Nenhum dos símbolos principais ('${Array.from(uniqueWords).join("', '")}') foi encontrado em nosso Livro dos Sonhos. A interpretação a seguir será baseada no conhecimento geral do Profeta.`;
}
