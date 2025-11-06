
'use server';

// Importa o dicionário completo e unificado.
import { FULL_DREAM_DICTIONARY } from '@/lib/dream-dictionary-data';
// Os imports dinâmicos por letra foram removidos, pois eram a fonte do erro.

/**
 * Normalizes text for searching by converting to lowercase and removing accents.
 * @param text The text to normalize.
 * @returns The normalized text.
 */
const normalizeText = (text: string): string => {
  if (!text) return '';
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
};

/**
 * Searches the full, unified dream dictionary for entries related to the keywords.
 * This version is more robust and finds keywords regardless of their starting letter.
 * @param keywords An array of keywords extracted by the AI.
 * @returns A formatted string with the found dictionary entries, or a message if none were found.
 */
export async function searchDreamDictionary(keywords: string[]): Promise<string> {
    if (!keywords || keywords.length === 0) {
        return "Nenhum símbolo principal identificado para consulta no dicionário.";
    }

    const foundEntries = new Set<string>();
    
    // Constrói um texto único com todas as definições para a busca.
    // Cada verbete é separado por '|||' para uma busca mais precisa.
    const allContent = Object.values(FULL_DREAM_DICTIONARY).join('\n').replace(/\n(?=[A-ZÁÉÍÓÚÀÂÊÔÃÕÇ])/g, '|||');

    for (const keyword of keywords) {
        const normalizedKeyword = normalizeText(keyword).trim();
        if (!normalizedKeyword) continue;
        
        // A nova Regex busca pelo verbete em todo o conteúdo.
        // O padrão procura por [Início do separador ou da string] + [Palavra-chave] + [espaços] + [—]
        const searchRegex = new RegExp(`(^|\\|\\|\\|)(${keyword}\\s*—.*?)(\\|\\|\\|$)`, 'i');
        const match = allContent.match(searchRegex);
        
        if (match && match[2]) {
            // Remove o separador temporário '|||' antes de adicionar.
            const cleanEntry = match[2].replace(/\|\|\|/g, '').trim();
            foundEntries.add(cleanEntry);
        }
    }
    
    if (foundEntries.size > 0) {
        return Array.from(foundEntries).join('\n\n');
    }

    return `Nenhum dos símbolos principais do seu sonho (${keywords.join(', ')}) foi encontrado em nosso Livro dos Sonhos. A interpretação a seguir será baseada no conhecimento geral do Profeta.`;
}


/**
 * Retrieves the dream dictionary content for a specific letter from the local static data.
 * This function remains for the manual lookup feature on the page.
 * @param letter The letter (e.g., 'A', 'B') to fetch the content for.
 * @returns The dictionary text for that letter, or a default message if not found.
 */
export async function getDictionaryLetterContent(letter: string): Promise<string> {
    const upperCaseLetter = letter.toUpperCase();
    
    // Acessa diretamente o dicionário unificado.
    if (FULL_DREAM_DICTIONARY[upperCaseLetter]) {
        return FULL_DREAM_DICTIONARY[upperCaseLetter];
    }
    
    return `Nenhuma entrada encontrada para a letra '${upperCaseLetter}'.`;
}


/**
 * Updates a dream dictionary entry.
 * NOTE: This is a placeholder function. In a real-world scenario, this would write
 * to a database (like Firebase RTDB) or a file on a persistent server.
 * Writing to the local file system in a serverless environment is not persistent.
 *
 * @param letter - The letter of the dictionary to update.
 * @param content - The new content for that letter's entry.
 * @returns An object indicating success or failure.
 */
export async function updateDreamDictionaryEntry(letter: string, content: string): Promise<{ success: boolean; message: string }> {
  // This is a simulated function. In a real production environment,
  // you would not be able to write back to the file system like this.
  // You would typically interact with a database (e.g., Firebase RTDB, Firestore).
  console.log(`Simulating update for letter ${letter}.`);

  // We return a success message but don't actually write to the file
  // to prevent errors and demonstrate how the front-end would interact with it.
  return { success: true, message: `Dictionary entry for letter ${letter} updated successfully (simulation).` };
}
