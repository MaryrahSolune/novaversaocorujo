// src/lib/dream-dictionary.ts

import { dictionaryData as dataA } from '@/services/dreamDictionaryServiceA';
import { dictionaryData as dataB } from '@/services/dreamDictionaryServiceB';
import { dictionaryData as dataC } from '@/services/dreamDictionaryServiceC';
import { dictionaryData as dataD } from '@/services/dreamDictionaryServiceD';
import { dictionaryData as dataE } from '@/services/dreamDictionaryServiceE';
import { dictionaryData as dataF } from '@/services/dreamDictionaryServiceF';
import { dictionaryData as dataG } from '@/services/dreamDictionaryServiceG';
import { dictionaryData as dataH } from '@/services/dreamDictionaryServiceH';
import { dictionaryData as dataI } from '@/services/dreamDictionaryServiceI';
import { dictionaryData as dataJ } from '@/services/dreamDictionaryServiceJ';
import { dictionaryData as dataK } from '@/services/dreamDictionaryServiceK';
import { dictionaryData as dataL } from '@/services/dreamDictionaryServiceL';
import { dictionaryData as dataM } from '@/services/dreamDictionaryServiceM';
import { dictionaryData as dataN } from '@/services/dreamDictionaryServiceN';
import { dictionaryData as dataO } from '@/services/dreamDictionaryServiceO';
import { dictionaryData as dataP } from '@/services/dreamDictionaryServiceP';
import { dictionaryData as dataQ } from '@/services/dreamDictionaryServiceQ';
import { dictionaryData as dataR } from '@/services/dreamDictionaryServiceR';
import { dictionaryData as dataS } from '@/services/dreamDictionaryServiceS';
import { dictionaryData as dataT } from '@/services/dreamDictionaryServiceT';
import { dictionaryData as dataU } from '@/services/dreamDictionaryServiceU';
import { dictionaryData as dataV } from '@/services/dreamDictionaryServiceV';
import { dictionaryData as dataW } from '@/services/dreamDictionaryServiceW';
import { dictionaryData as dataX } from '@/services/dreamDictionaryServiceX';
import { dictionaryData as dataY } from '@/services/dreamDictionaryServiceY';
import { dictionaryData as dataZ } from '@/services/dreamDictionaryServiceZ';

// Unifica todos os dados importados em um único objeto para consulta.
export const FULL_DREAM_DICTIONARY: Record<string, string> = {
    ...dataA, ...dataB, ...dataC, ...dataD, ...dataE, ...dataF, ...dataG, ...dataH, ...dataI, ...dataJ, ...dataK, ...dataL, ...dataM, ...dataN, ...dataO, ...dataP, ...dataQ, ...dataR, ...dataS, ...dataT, ...dataU, ...dataV, ...dataW, ...dataX, ...dataY, ...dataZ
};

/**
* Gera um texto único com todas as definições, onde cada verbete é separado por `|||`.
* Isso é útil para buscas que precisam varrer todo o conteúdo, identificando verbetes individuais.
* O formato é "VERBETE — Definição.|||OUTRO VERBETE — Definição."
*/
export const ALL_DEFINITIONS_TEXT = Object.entries(FULL_DREAM_DICTIONARY)
    .map(([letter, content]) => content)
    .join('\n') // Junta o conteúdo de todas as letras
    .replace(/\n(?=[A-ZÁÉÍÓÚÀÂÊÔÃÕÇ])/g, '|||') // Substitui a quebra de linha antes de um verbete por um separador
    .replace(/\s+/g, ' '); // Compacta espaços em branco
