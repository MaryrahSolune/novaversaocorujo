// src/services/dictionaryService.ts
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

    for (const keyword of keywords) {
        const normalizedKeyword = normalizeText(keyword).trim();
        if (!normalizedKeyword) continue;

        const firstLetter = normalizedKeyword.charAt(0).toUpperCase();
        const loader = dictionaryLoaders[firstLetter];

        if (loader) {
            try {
                // Carrega apenas o arquivo do dicionário necessário
                const { dictionaryData } = await loader();
                const content = dictionaryData[firstLetter];
                
                if (content) {
                    // Regex para encontrar o termo exato no início de uma linha, seguido por '—'
                    // Isso evita encontrar a palavra-chave no meio de outra definição.
                    // Ex: new RegExp('(^|\\n)Cachorro —', 'i')
                    const termRegex = new RegExp(`(^|\\n)(${keyword}) —`, 'i');
                    const match = content.match(termRegex);
                    
                    if (match) {
                        // Encontra a definição completa do verbete
                        const definitionRegex = new RegExp(`(${keyword} — [^\\n]*)`, 'i');
                        const fullEntryMatch = content.match(definitionRegex);
                        if (fullEntryMatch) {
                           foundEntries.add(fullEntryMatch[0].trim());
                        }
                    }
                }
            } catch (e) {
                console.error(`Error loading dictionary for letter ${firstLetter}:`, e);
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