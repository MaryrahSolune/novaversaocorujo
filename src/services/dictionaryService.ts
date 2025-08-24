// src/services/dictionaryService.ts
'use server';

import { FULL_DREAM_DICTIONARY, ALL_DEFINITIONS_TEXT } from '@/lib/dream-dictionary';

/**
 * Normalizes text for searching by converting to lowercase, removing accents, and trimming.
 * @param text The text to normalize.
 * @returns The normalized text.
 */
const normalizeText = (text: string): string => {
  if (!text) return '';
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim();
};


/**
 * Searches the local dictionary for entries related to keywords in the user's dream description.
 * This function now robustly searches for whole word matches in the dictionary definitions.
 * @param dreamDescription The full text of the user's dream.
 * @returns A formatted string with the found dictionary entries, or a message if none were found.
 */
export async function searchDreamDictionary(dreamDescription: string): Promise<string> {
    if (!dreamDescription) {
        return "Nenhum símbolo principal identificado para consulta no dicionário.";
    }

    const uniqueWords = new Set(normalizeText(dreamDescription).replace(/[.,;!?]/g, '').split(/\s+/).filter(word => word.length > 2));
    const foundEntries = new Set<string>();

    // The regex splits the text into definitions. It looks for a pattern that is likely to be a new term:
    // A word starting with a capital letter (including accented ones), followed by '—'.
    const definitions = ALL_DEFINITIONS_TEXT.split(/\r?\n(?=[A-ZÁÉÍÓÚÀÂÊÔÃÕÇ][a-zA-Záéíóúàâêôãõç\s-]*—)/);
    
    for (const word of uniqueWords) {
        for (const definition of definitions) {
            const match = definition.trim().match(/^([a-zA-Záéíóúàâêôãõç\s-]+?)—/);
            if (match) {
                const term = normalizeText(match[1].trim());
                // Exact match, or simple plural 's'/'es' logic
                if (term === word || term.startsWith(word) || word.startsWith(term)) {
                    foundEntries.add(definition.trim());
                }
            }
        }
    }
    
    if (foundEntries.size > 0) {
        return Array.from(foundEntries).join('\n\n');
    }

    return `Nenhum dos símbolos principais do seu sonho foi encontrado em nosso Livro dos Sonhos. A interpretação a seguir será baseada no conhecimento geral do Profeta.`;
}

/**
 * Retrieves the dream dictionary content for a specific letter from the local static data.
 * @param letter The letter (e.g., 'A', 'B') to fetch the content for.
 * @returns The dictionary text for that letter, or a default message if not found.
 */
export async function getDictionaryLetterContent(letter: string): Promise<string> {
    const upperCaseLetter = letter.toUpperCase();
    const content = FULL_DREAM_DICTIONARY[upperCaseLetter];
    if (content) {
        return content;
    }
    return `Nenhuma entrada encontrada para a letra '${upperCaseLetter}'.`;
}
