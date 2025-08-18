
'use server';

import { rtdb } from '@/lib/firebase';
import { ref, set } from 'firebase/database';

// Importa dados apenas do arquivo Z, como instruído.
import { dictionaryData as dataZ } from './dreamDictionaryServiceZ';

// O mapa de dados agora contém apenas a letra Z.
export const allDictionaryData: Record<string, Record<string, string>> = {
    Z: dataZ
};

/**
 * Retrieves the dream dictionary content for a specific letter from the local files.
 * @param letter The letter (e.g., 'Z') to fetch the content for.
 * @returns The dictionary text for that letter, or a default message if not found.
 */
export async function getDictionaryLetterData(letter: string): Promise<string> {
    const upperCaseLetter = letter.toUpperCase();
    
    // Procura nos dados locais disponíveis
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
        
        // Usa os dados locais agregados (que agora só contêm 'Z')
        const letterContent = allDictionaryData[firstLetter]?.[firstLetter] || '';
        checkedLetters.add(firstLetter);
        
        if (letterContent) {
            // Regex para encontrar linhas que começam com a palavra-chave
            const regex = new RegExp(`(^|\\r?\\n)(${keyword}\\s*—.*)`, "i");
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

    if (foundEntries.length > 0) {
        return foundEntries.join('\n\n');
    }

    return `Nenhum dos símbolos principais ('${keywords.join("', '")}') foi encontrado em nosso Livro dos Sonhos. A interpretação a seguir será baseada no conhecimento geral do Profeta.`;
}
