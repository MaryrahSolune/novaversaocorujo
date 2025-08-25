// src/services/dictionaryService.ts
'use server';

import { ALL_DEFINITIONS_TEXT } from '@/lib/dream-dictionary';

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
 * Searches the local dictionary for entries related to the keywords provided.
 * @param keywords An array of keywords extracted by the AI.
 * @returns A formatted string with the found dictionary entries, or a message if none were found.
 */
export async function searchDreamDictionary(keywords: string[]): Promise<string> {
    if (!keywords || keywords.length === 0) {
        return "Nenhum símbolo principal identificado para consulta no dicionário.";
    }

    const foundEntries = new Set<string>();
    const normalizedKeywords = keywords.map(normalizeText);

    // O texto do dicionário agora tem verbetes separados por '|||'
    const definitions = ALL_DEFINITIONS_TEXT.split('|||');
    
    for (const keyword of normalizedKeywords) {
        for (const definition of definitions) {
            // Extrai o verbete (a parte antes do '—')
            const match = definition.trim().match(/^([a-zA-Záéíóúàâêôãõç\s-]+?)—/);
            if (match) {
                const term = normalizeText(match[1].trim());
                // Verifica se o verbete corresponde à palavra-chave
                if (term === keyword) {
                    foundEntries.add(definition.trim());
                    break; // Passa para a próxima palavra-chave assim que encontrar uma correspondência
                }
            }
        }
    }
    
    if (foundEntries.size > 0) {
        return Array.from(foundEntries).join('\n\n');
    }

    return `Nenhum dos símbolos principais do seu sonho (${keywords.join(', ')}) foi encontrado em nosso Livro dos Sonhos. A interpretação a seguir será baseada no conhecimento geral do Profeta.`;
}

/**
 * Retrieves the dream dictionary content for a specific letter from the local static data.
 * @param letter The letter (e.g., 'A', 'B') to fetch the content for.
 * @returns The dictionary text for that letter, or a default message if not found.
 */
export async function getDictionaryLetterContent(letter: string): Promise<string> {
    const upperCaseLetter = letter.toUpperCase();
    
    // Recria o conteúdo de uma letra específica a partir do texto completo
    const definitions = ALL_DEFINITIONS_TEXT.split('|||');
    const letterContent = definitions
        .map(def => def.trim())
        .filter(def => def.toUpperCase().startsWith(upperCaseLetter))
        .join('\n\n');

    if (letterContent) {
        return letterContent;
    }
    
    return `Nenhuma entrada encontrada para a letra '${upperCaseLetter}'.`;
}
