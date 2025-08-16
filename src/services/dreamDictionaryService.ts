
import { rtdb } from '@/lib/firebase';
import { ref, get, set } from 'firebase/database';

// Importa o conhecimento do tomo Z
import { dictionaryData as dataZ } from './dreamDictionaryServiceZ';
// Futuramente, os outros tomos serão importados aqui.

// Agrega o conhecimento em um grande oráculo local.
export const allDictionaryData: Record<string, Record<string, string>> = {
    Z: dataZ
    // Futuramente, as outras letras serão adicionadas aqui.
};

/**
 * Admin function to update a dream dictionary entry in the database.
 * @param letter The letter to update.
 * @param content The new content for the letter.
 */
export async function updateDreamDictionaryEntry(letter: string, content: string): Promise<{ success: boolean; message?: string }> {
    'use server'; // Esta função específica pode ser uma ação de servidor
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
 * This function is designed to be called by the interpretDream flow.
 * @param keywords An array of keywords extracted from the dream.
 * @returns A formatted string with the found dictionary entries.
 */
export async function getDictionaryEntriesForKeywords(keywords: string[]): Promise<string> {
    'use server'; // Esta função específica pode ser uma ação de servidor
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
        
        // Agora busca a informação diretamente do nosso objeto `allDictionaryData`
        const letterData = allDictionaryData[firstLetter];
        const letterContent = letterData ? letterData[firstLetter] : '';
        checkedLetters.add(firstLetter);
        
        if (letterContent) {
            const keywordsForThisLetter = keywords.filter(k => normalizeText(k).charAt(0).toUpperCase() === firstLetter);
            
            for (const specificKeyword of keywordsForThisLetter) {
                const regex = new RegExp(`(^|\\r?\\n)(${specificKeyword}[^\\r\\n]*)`, "gi");
                const match = letterContent.match(regex);
                
                if (match && match[0]) {
                  // Limpa qualquer quebra de linha inicial e adiciona a entrada
                  const entry = match[0].trim();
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

// Esta função agora também lê do mapa de dados local.
export async function getDictionaryLetterData(letter: string): Promise<string> {
    'use server';
    const upperCaseLetter = letter.toUpperCase();
    const letterData = allDictionaryData[upperCaseLetter];
    if (letterData && letterData[upperCaseLetter]) {
      return letterData[upperCaseLetter];
    }
    return `Nenhuma entrada encontrada para a letra '${upperCaseLetter}'.`;
}
