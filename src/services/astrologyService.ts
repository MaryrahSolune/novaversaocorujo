
// src/services/astrologyService.ts
'use server';

// Este arquivo simula a busca de dados astrológicos.
// Agora, ele contém múltiplos conjuntos de trânsitos para simular a mudança diária.

export interface PlanetTransit {
    planet: string;
    position: string;
}

// Dados mockados para os trânsitos do dia.
const MOCK_TRANSIT_SETS: PlanetTransit[][] = [
    // Dia 1
    [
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
    ],
    // Dia 2
    [
        { planet: "Sol", position: "04° Virgem" },
        { planet: "Lua", position: "02° Capricórnio" },
        { planet: "Mercúrio", position: "13° Libra" },
        { planet: "Vênus", position: "26° Leão" },
        { planet: "Marte", position: "09° Gêmeos" },
        { planet: "Júpiter", position: "15° Áries" },
        { planet: "Saturno", position: "21° Aquário" },
        { planet: "Urano", position: "25° Touro" },
        { planet: "Netuno", position: "29° Peixes" },
        { planet: "Plutão", position: "01° Aquário" },
    ],
    // Dia 3
    [
        { planet: "Sol", position: "05° Virgem" },
        { planet: "Lua", position: "15° Capricórnio" },
        { planet: "Mercúrio", position: "14° Libra" },
        { planet: "Vênus", position: "27° Leão" },
        { planet: "Marte", position: "10° Gêmeos" },
        { planet: "Júpiter", position: "15° Áries" },
        { planet: "Saturno", position: "21° Aquário" },
        { planet: "Urano", position: "25° Touro" },
        { planet: "Netuno", position: "29° Peixes" },
        { planet: "Plutão", position: "01° Aquário" },
    ],
     // Dia 4
    [
        { planet: "Sol", position: "06° Virgem" },
        { planet: "Lua", position: "28° Capricórnio" },
        { planet: "Mercúrio", position: "15° Libra" },
        { planet: "Vênus", position: "28° Leão" },
        { planet: "Marte", position: "11° Gêmeos" },
        { planet: "Júpiter", position: "15° Áries" },
        { planet: "Saturno", position: "21° Aquário" },
        { planet: "Urano", position: "25° Touro" },
        { planet: "Netuno", position: "29° Peixes" },
        { planet: "Plutão", position: "01° Aquário" },
    ],
     // Dia 5
    [
        { planet: "Sol", position: "07° Virgem" },
        { planet: "Lua", position: "11° Aquário" },
        { planet: "Mercúrio", position: "16° Libra" },
        { planet: "Vênus", position: "29° Leão" },
        { planet: "Marte", position: "12° Gêmeos" },
        { planet: "Júpiter", position: "14° Áries" },
        { planet: "Saturno", position: "21° Aquário" },
        { planet: "Urano", position: "25° Touro" },
        { planet: "Netuno", position: "29° Peixes" },
        { planet: "Plutão", position: "01° Aquário" },
    ],
];

/**
 * Simula a busca pelos trânsitos planetários do dia, retornando um conjunto
 * diferente de dados com base no dia do mês para garantir uma mensagem diária diferente.
 * @returns Uma promessa que resolve para um array de trânsitos planetários.
 */
export async function getTodayTransits(): Promise<PlanetTransit[]> {
  // Simula uma pequena latência de rede
  await new Promise(resolve => setTimeout(resolve, 500));
  
  // Usa o dia do mês para selecionar um conjunto de trânsitos mockados.
  // Isso garante que a mensagem mude a cada dia.
  const dayOfMonth = new Date().getDate();
  const index = dayOfMonth % MOCK_TRANSIT_SETS.length;
  
  // Retorna os dados mockados para o dia calculado
  return MOCK_TRANSIT_SETS[index];
}
