// src/services/astrologyService.ts
'use server';

// Este arquivo simula a busca de dados astrológicos.
// Em uma aplicação real, ele se conectaria a uma API de efemérides.

export interface PlanetTransit {
    planet: string;
    position: string;
}

// Dados mockados para os trânsitos do dia.
const MOCK_TRANSITS: PlanetTransit[] = [
    { planet: "Sol", position: "03° Virgem" },
    { planet: "Lua", position: "19° Sagitário" },
    { planet: "Mercúrio", position: "12° Libra" },
    { planet: "Vênus", position: "25° Leão" },
    { planet: "Marte", position: "08° Gêmeos" },
    { planet: "Júpiter", position: "15° Áries" },
    { planet: "Saturno", position: "21° Aquário" },
    { planet: "Urano", position: "25° Touro" },
    { planet: "Netuno", position: "29° Peixes" },
    { planet: "Plutão", position: "01° Aquário" },
];

/**
 * Simula a busca pelos trânsitos planetários do dia.
 * Em um cenário real, esta função faria uma chamada a uma API externa de efemérides.
 * @returns Uma promessa que resolve para um array de trânsitos planetários.
 */
export async function getTodayTransits(): Promise<PlanetTransit[]> {
  // Simula uma pequena latência de rede
  await new Promise(resolve => setTimeout(resolve, 500));
  
  // Retorna os dados mockados
  return MOCK_TRANSITS;
}
