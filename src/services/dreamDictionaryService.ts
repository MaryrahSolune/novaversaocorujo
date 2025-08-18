// Este arquivo serve como um oráculo central, agregando dados de todos os
// tomos de dicionário locais (A-Z) para uso no frontend.

'use server';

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
 * Recupera o conteúdo do dicionário de sonhos para uma letra específica dos arquivos locais.
 * @param letter A letra (ex: 'A', 'B') para buscar o conteúdo.
 * @returns O texto do dicionário para essa letra, ou uma mensagem padrão se não for encontrado.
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
 * Função de administrador para atualizar uma entrada do dicionário de sonhos no banco de dados.
 * @param letter A letra a ser atualizada.
 * @param content O novo conteúdo para a letra.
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
 * Pesquisa no dicionário local por entradas relacionadas a uma lista de palavras-chave.
 * @param keywords Uma matriz de palavras-chave extraídas do sonho.
 * @returns Uma string formatada com as entradas do dicionário encontradas.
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
        
        // Usa os dados locais agregados
        const letterContent = allDictionaryData[firstLetter]?.[firstLetter] || '';
        checkedLetters.add(firstLetter);
        
        if (letterContent) {
            // Encontra todas as palavras-chave que começam com esta letra
            const keywordsForThisLetter = keywords.filter(k => normalizeText(k).charAt(0).toUpperCase() === firstLetter);
            
            for (const specificKeyword of keywordsForThisLetter) {
                 // Regex para encontrar linhas que começam com a palavra-chave (case-insensitive)
                 // e capturar a definição completa até o próximo termo ou fim do texto.
                 const regex = new RegExp(`(^|\\r?\\n)(${specificKeyword}[^\\r\\n]*)`, "i");
                 const matches = letterContent.match(regex);
            
                if (matches) {
                    matches.forEach(match => {
                        const entry = match.trim();
                        if (entry && !foundEntries.includes(entry) && normalizeText(entry).startsWith(normalizeText(specificKeyword))) {
                            foundEntries.push(entry);
                        }
                    });
                }
            }
        }
    }

    if (foundEntries.length > 0) {
        return foundEntries.join('\n\n');
    }

    return `Nenhum dos símbolos principais ('${keywords.join("', '")}') foi encontrado em nosso Livro dos Sonhos. A interpretação a seguir será baseada no conhecimento geral do Profeta.`;
}
