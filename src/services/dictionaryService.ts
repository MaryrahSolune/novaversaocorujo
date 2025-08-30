
'use server';

// Importa os dados de forma dinâmica para que o sistema possa escolher qual carregar.
const dictionaryLoaders: Record<string, () => Promise<{ dictionaryData: Record<string, string> }>> = {
    'A': () => import('@/services/dreamDictionaryServiceA'),
    'B': () => import('@/services/dreamDictionaryServiceB'),
    'C': () => import('@/services/dreamDictionaryServiceC'),
    'D': () => import('@/services/dreamDictionaryServiceD'),
    'E': () => import('@/services/dreamDictionaryServiceE'),
    'F': () => import('@/services/dreamDictionaryServiceF'),
    'G': () => import('@/services/dreamDictionaryServiceG'),
    'H': () => import('@/services/dreamDictionaryServiceH'),
    'I': () => import('@/services/dreamDictionaryServiceI'),
    'J': () => import('@/services/dreamDictionaryServiceJ'),
    'K': () => import('@/services/dreamDictionaryServiceK'),
    'L': () => import('@/services/dreamDictionaryServiceL'),
    'M': () => import('@/services/dreamDictionaryServiceM'),
    'N': () => import('@/services/dreamDictionaryServiceN'),
    'O': () => import('@/services/dreamDictionaryServiceO'),
    'P': () => import('@/services/dreamDictionaryServiceP'),
    'Q': () => import('@/services/dreamDictionaryServiceQ'),
    'R': () => import('@/services/dreamDictionaryServiceR'),
    'S': () => import('@/services/dreamDictionaryServiceS'),
    'T': () => import('@/services/dreamDictionaryServiceT'),
    'U': () => import('@/services/dreamDictionaryServiceU'),
    'V': () => import('@/services/dreamDictionaryServiceV'),
    'W': () => import('@/services/dreamDictionaryServiceW'),
    'X': () => import('@/services/dreamDictionaryServiceX'),
    'Y': () => import('@/services/dreamDictionaryServiceY'),
    'Z': () => import('@/services/dreamDictionaryServiceZ'),
};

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
 * Searches the local dictionary files efficiently for entries related to the keywords.
 * @param keywords An array of keywords extracted by the AI.
 * @returns A formatted string with the found dictionary entries, or a message if none were found.
 */
export async function searchDreamDictionary(keywords: string[]): Promise<string> {
    if (!keywords || keywords.length === 0) {
        return "Nenhum símbolo principal identificado para consulta no dicionário.";
    }

    const foundEntries = new Set<string>();
    
    // Create a list of promises for all dictionary lookups
    const searchPromises = keywords.map(async (keyword) => {
        const normalizedKeyword = normalizeText(keyword).trim();
        if (!normalizedKeyword) return;

        const firstLetter = normalizedKeyword.charAt(0).toUpperCase();
        const loader = dictionaryLoaders[firstLetter];

        if (loader) {
            try {
                const { dictionaryData } = await loader();
                const content = dictionaryData[firstLetter];
                
                if (content) {
                    // Regex to find the term at the beginning of a line, case-insensitive.
                    // It looks for the keyword, followed by '—' or ':', and captures the rest of the line.
                    const entryRegex = new RegExp(`^(${keyword})[\\s—:]+(.*)$`, 'im');
                    const entries = content.split('\n');

                    for (const entry of entries) {
                        const match = entry.trim().match(entryRegex);
                        if (match) {
                            foundEntries.add(entry.trim());
                            // Stop after finding the first match for this keyword to avoid ambiguity
                            return; 
                        }
                    }
                }
            } catch (e) {
                console.error(`Error loading dictionary for letter ${firstLetter}:`, e);
            }
        }
    });

    // Wait for all searches to complete
    await Promise.all(searchPromises);
    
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
    const loader = dictionaryLoaders[upperCaseLetter];

    if (loader) {
        try {
            const { dictionaryData } = await loader();
            return dictionaryData[upperCaseLetter] || `Nenhuma entrada encontrada para a letra '${upperCaseLetter}'.`;
        } catch (e) {
            console.error(`Error loading dictionary for letter ${upperCaseLetter} for manual search:`, e);
            return 'Erro ao carregar o dicionário para esta letra.';
        }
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
