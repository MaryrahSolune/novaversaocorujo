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


/**
 * Determines the Zodiac sign, decanate, and ruling planet based on a birth date,
 * using the precise table provided by the user.
 * @param birthDate The birth date in "YYYY-MM-DD" format.
 * @returns An object with the sign, decanate, ruler, and element, or throws an error if the date is invalid.
 */
export async function getZodiacSignAndDecanate(birthDate: string): Promise<{ sign: string; decanate: number; ruler: string; element: string }> {
  const [yearStr, monthStr, dayStr] = birthDate.split('-');
  const year = parseInt(yearStr, 10);
  const month = parseInt(monthStr, 10);
  const day = parseInt(dayStr, 10);
  
  if (isNaN(year) || isNaN(month) || isNaN(day)) {
    throw new Error("Data de nascimento inválida. Use o formato AAAA-MM-DD.");
  }

  let sign = '';
  let element = '';
  let decanate = 0;
  let ruler = '';
  
  if ((month === 3 && day >= 21) || (month === 4 && day <= 20)) {
    sign = 'Áries';
    element = 'Fogo';
    if (day <= 31) { decanate = 1; ruler = 'Marte'; }
    if (month === 4 && day >= 1 && day <= 10) { decanate = 2; ruler = 'Sol'; }
    if (month === 4 && day >= 11 && day <= 20) { decanate = 3; ruler = 'Júpiter'; }
  } else if ((month === 4 && day >= 21) || (month === 5 && day <= 20)) {
    sign = 'Touro';
    element = 'Terra';
    if (day <= 30) { decanate = 1; ruler = 'Vênus'; }
    if (month === 5 && day >= 1 && day <= 10) { decanate = 2; ruler = 'Mercúrio'; }
    if (month === 5 && day >= 11 && day <= 20) { decanate = 3; ruler = 'Saturno'; }
  } else if ((month === 5 && day >= 21) || (month === 6 && day <= 20)) {
    sign = 'Gêmeos';
    element = 'Ar';
    if (day <= 30) { decanate = 1; ruler = 'Mercúrio'; }
    if (month === 5 && day === 31 || month === 6 && day <= 9) { decanate = 2; ruler = 'Vênus'; }
    if (month === 6 && day >= 10 && day <= 20) { decanate = 3; ruler = 'Urano'; }
  } else if ((month === 6 && day >= 21) || (month === 7 && day <= 21)) { // Adjusted end date for Cancer
    sign = 'Câncer';
    element = 'Água';
    if (day <= 30) { decanate = 1; ruler = 'Lua'; }
    if (month === 7 && day >= 1 && day <= 10) { decanate = 2; ruler = 'Plutão'; }
    if (month === 7 && day >= 11 && day <= 21) { decanate = 3; ruler = 'Netuno'; }
  } else if ((month === 7 && day >= 22) || (month === 8 && day <= 22)) { // Adjusted start date for Leo
    sign = 'Leão';
    element = 'Fogo';
    if (day <= 31) { decanate = 1; ruler = 'Sol'; }
    if (month === 8 && day >= 1 && day <= 11) { decanate = 2; ruler = 'Júpiter'; }
    if (month === 8 && day >= 12 && day <= 22) { decanate = 3; ruler = 'Marte'; }
  } else if ((month === 8 && day >= 23) || (month === 9 && day <= 22)) {
    sign = 'Virgem';
    element = 'Terra';
    if (day <= 31) { decanate = 1; ruler = 'Mercúrio'; }
    if (month === 9 && day >= 2 && day <= 11) { decanate = 2; ruler = 'Saturno'; }
    if (month === 9 && day >= 12 && day <= 22) { decanate = 3; ruler = 'Vênus'; }
  } else if ((month === 9 && day >= 23) || (month === 10 && day <= 22)) {
    sign = 'Libra';
    element = 'Ar';
    if (day <= 30) { decanate = 1; ruler = 'Vênus'; }
    if (month === 10 && day >= 2 && day <= 11) { decanate = 2; ruler = 'Urano'; }
    if (month === 10 && day >= 12 && day <= 22) { decanate = 3; ruler = 'Mercúrio'; }
  } else if ((month === 10 && day >= 23) || (month === 11 && day <= 21)) {
    sign = 'Escorpião';
    element = 'Água';
    if (day <= 31) { decanate = 1; ruler = 'Plutão'; }
    if (month === 11 && day >= 2 && day <= 11) { decanate = 2; ruler = 'Netuno'; }
    if (month === 11 && day >= 12 && day <= 21) { decanate = 3; ruler = 'Lua'; }
  } else if ((month === 11 && day >= 22) || (month === 12 && day <= 21)) {
    sign = 'Sagitário';
    element = 'Fogo';
    if (day <= 30) { decanate = 1; ruler = 'Júpiter'; }
    if (month === 12 && day >= 2 && day <= 11) { decanate = 2; ruler = 'Marte'; }
    if (month === 12 && day >= 12 && day <= 21) { decanate = 3; ruler = 'Sol'; }
  } else if ((month === 12 && day >= 22) || (month === 1 && day <= 20)) {
    sign = 'Capricórnio';
    element = 'Terra';
    if (day <= 31) { decanate = 1; ruler = 'Saturno'; }
    if (month === 1 && day >= 1 && day <= 10) { decanate = 2; ruler = 'Vênus'; }
    if (month === 1 && day >= 11 && day <= 20) { decanate = 3; ruler = 'Mercúrio'; }
  } else if ((month === 1 && day >= 21) || (month === 2 && day <= 18)) {
    sign = 'Aquário';
    element = 'Ar';
    if (day <= 29) { decanate = 1; ruler = 'Urano'; }
    if (month === 1 && day >= 30 || month === 2 && day <= 8) { decanate = 2; ruler = 'Mercúrio'; }
    if (month === 2 && day >= 9 && day <= 18) { decanate = 3; ruler = 'Vênus'; }
  } else if ((month === 2 && day >= 19) || (month === 3 && day <= 20)) {
    sign = 'Peixes';
    element = 'Água';
    if (day <= 28) { decanate = 1; ruler = 'Netuno'; } // Consider leap years
    if (month === 3 && day >= 1 && day <= 10) { decanate = 2; ruler = 'Lua'; }
    if (month === 3 && day >= 11 && day <= 20) { decanate = 3; ruler = 'Plutão'; }
  }

  if (!sign) {
    throw new Error("Não foi possível determinar o signo para a data fornecida.");
  }

  return { sign, decanate, ruler, element };
}


/**
 * Determines the Astral Hell and Astral Paradise signs for a given Sun sign.
 * @param sunSign The user's Sun sign.
 * @returns An object with the hellSign and paradiseSign.
 */
export async function getAstralHellAndParadiseSigns(sunSign: string): Promise<{ hellSign: string; paradiseSign: string }> {
  const zodiacOrder = [
    'Áries', 'Touro', 'Gêmeos', 'Câncer', 'Leão', 'Virgem',
    'Libra', 'Escorpião', 'Sagitário', 'Capricórnio', 'Aquário', 'Peixes'
  ];

  const signIndex = zodiacOrder.indexOf(sunSign);
  if (signIndex === -1) throw new Error("Invalid sun sign provided.");

  // Astral Hell is the sign immediately preceding the user's sign.
  const hellIndex = (signIndex - 1 + zodiacOrder.length) % zodiacOrder.length;
  
  // Astral Paradise is the fifth sign after the user's sign (4 signs away).
  const paradiseIndex = (signIndex + 4) % zodiacOrder.length;

  return {
    hellSign: zodiacOrder[hellIndex],
    paradiseSign: zodiacOrder[paradiseIndex],
  };
}
