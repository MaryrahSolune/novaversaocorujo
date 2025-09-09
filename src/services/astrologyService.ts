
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
 * Determines the Zodiac sign and decanate based on a birth date.
 * @param birthDate The birth date in "YYYY-MM-DD" format.
 * @returns An object with the sign, decanate, ruler, and element, or null if the date is invalid.
 */
export async function getZodiacSignAndDecanate(birthDate: string): Promise<{ sign: string; decanate: number; ruler: string; element: string }> {
  const [year, month, day] = birthDate.split('-').map(Number);
  if (!year || !month || !day) throw new Error("Invalid birth date format.");

  let sign = '';
  let decanate = 0;
  let ruler = '';
  let element = '';

  if ((month === 3 && day >= 21) || (month === 4 && day <= 19)) {
    sign = 'Áries';
    element = 'Fogo';
    if (day <= 30) { decanate = 1; ruler = 'Marte'; }
    else if (day <= 10) { decanate = 2; ruler = 'Sol'; }
    else { decanate = 3; ruler = 'Júpiter'; }
  } else if ((month === 4 && day >= 20) || (month === 5 && day <= 20)) {
    sign = 'Touro';
    element = 'Terra';
    if (day <= 30) { decanate = 1; ruler = 'Vênus'; }
    else if (day <= 10) { decanate = 2; ruler = 'Mercúrio'; }
    else { decanate = 3; ruler = 'Saturno'; }
  } else if ((month === 5 && day >= 21) || (month === 6 && day <= 20)) {
    sign = 'Gêmeos';
    element = 'Ar';
    if (day <= 31) { decanate = 1; ruler = 'Mercúrio'; }
    else if (day <= 10) { decanate = 2; ruler = 'Vênus'; }
    else { decanate = 3; ruler = 'Urano'; }
  } else if ((month === 6 && day >= 21) || (month === 7 && day <= 22)) {
    sign = 'Câncer';
    element = 'Água';
    if (day <= 30) { decanate = 1; ruler = 'Lua'; }
    else if (day <= 11) { decanate = 2; ruler = 'Plutão'; }
    else { decanate = 3; ruler = 'Netuno'; }
  } else if ((month === 7 && day >= 23) || (month === 8 && day <= 22)) {
    sign = 'Leão';
    element = 'Fogo';
    if (day <= 31) { decanate = 1; ruler = 'Sol'; }
    else if (day <= 12) { decanate = 2; ruler = 'Júpiter'; }
    else { decanate = 3; ruler = 'Marte'; }
  } else if ((month === 8 && day >= 23) || (month === 9 && day <= 22)) {
    sign = 'Virgem';
    element = 'Terra';
    if (day <= 31) { decanate = 1; ruler = 'Mercúrio'; }
    else if (day <= 12) { decanate = 2; ruler = 'Saturno'; }
    else { decanate = 3; ruler = 'Vênus'; }
  } else if ((month === 9 && day >= 23) || (month === 10 && day <= 22)) {
    sign = 'Libra';
    element = 'Ar';
    if (day <= 30) { decanate = 1; ruler = 'Vênus'; }
    else if (day <= 12) { decanate = 2; ruler = 'Urano'; }
    else { decanate = 3; ruler = 'Mercúrio'; }
  } else if ((month === 10 && day >= 23) || (month === 11 && day <= 21)) {
    sign = 'Escorpião';
    element = 'Água';
    if (day <= 31) { decanate = 1; ruler = 'Plutão'; }
    else if (day <= 11) { decanate = 2; ruler = 'Netuno'; }
    else { decanate = 3; ruler = 'Lua'; }
  } else if ((month === 11 && day >= 22) || (month === 12 && day <= 21)) {
    sign = 'Sagitário';
    element = 'Fogo';
    if (day <= 30) { decanate = 1; ruler = 'Júpiter'; }
    else if (day <= 11) { decanate = 2; ruler = 'Marte'; }
    else { decanate = 3; ruler = 'Sol'; }
  } else if ((month === 12 && day >= 22) || (month === 1 && day <= 19)) {
    sign = 'Capricórnio';
    element = 'Terra';
    if (day <= 31) { decanate = 1; ruler = 'Saturno'; }
    else if (day <= 9) { decanate = 2; ruler = 'Vênus'; }
    else { decanate = 3; ruler = 'Mercúrio'; }
  } else if ((month === 1 && day >= 20) || (month === 2 && day <= 18)) {
    sign = 'Aquário';
    element = 'Ar';
    if (day <= 30) { decanate = 1; ruler = 'Urano'; }
    else if (day <= 8) { decanate = 2; ruler = 'Mercúrio'; }
    else { decanate = 3; ruler = 'Vênus'; }
  } else if ((month === 2 && day >= 19) || (month === 3 && day <= 20)) {
    sign = 'Peixes';
    element = 'Água';
    if (day <= 29) { decanate = 1; ruler = 'Netuno'; }
    else if (day <= 10) { decanate = 2; ruler = 'Lua'; }
    else { decanate = 3; ruler = 'Plutão'; }
  } else {
    throw new Error("Could not determine sign for the given date.");
  }

  // Fallback decanate calculation based on day of the month within the sign period
  const dateRanges = {
    'Áries': { start: [3, 21], end: [4, 19] },
    'Touro': { start: [4, 20], end: [5, 20] },
    'Gêmeos': { start: [5, 21], end: [6, 20] },
    'Câncer': { start: [6, 21], end: [7, 22] },
    'Leão': { start: [7, 23], end: [8, 22] },
    'Virgem': { start: [8, 23], end: [9, 22] },
    'Libra': { start: [9, 23], end: [10, 22] },
    'Escorpião': { start: [10, 23], end: [11, 21] },
    'Sagitário': { start: [11, 22], end: [12, 21] },
    'Capricórnio': { start: [12, 22], end: [1, 19] },
    'Aquário': { start: [1, 20], end: [2, 18] },
    'Peixes': { start: [2, 19], end: [3, 20] },
  };

  const currentSignRange = dateRanges[sign as keyof typeof dateRanges];
  if (currentSignRange) {
    const startDay = currentSignRange.start[1];
    if (month === currentSignRange.start[0]) {
      if (day >= startDay && day < startDay + 10) {
        decanate = 1;
      } else {
        decanate = 2;
      }
    } else { // month === currentSignRange.end[0]
      const daysIntoSign = (new Date(year, month - 1, day).getTime() - new Date(year, currentSignRange.start[0] - 1, currentSignRange.start[1]).getTime()) / (1000 * 3600 * 24);
      if (daysIntoSign < 10) {
        decanate = 1;
      } else if (daysIntoSign < 20) {
        decanate = 2;
      } else {
        decanate = 3;
      }
    }

    // Assign rulers based on the corrected decanate
    if (sign === 'Áries') { ruler = ['Marte', 'Sol', 'Júpiter'][decanate - 1]; }
    if (sign === 'Touro') { ruler = ['Vênus', 'Mercúrio', 'Saturno'][decanate - 1]; }
    if (sign === 'Gêmeos') { ruler = ['Mercúrio', 'Vênus', 'Urano'][decanate - 1]; }
    if (sign === 'Câncer') { ruler = ['Lua', 'Plutão', 'Netuno'][decanate - 1]; }
    if (sign === 'Leão') { ruler = ['Sol', 'Júpiter', 'Marte'][decanate - 1]; }
    if (sign === 'Virgem') { ruler = ['Mercúrio', 'Saturno', 'Vênus'][decanate - 1]; }
    if (sign === 'Libra') { ruler = ['Vênus', 'Urano', 'Mercúrio'][decanate - 1]; }
    if (sign === 'Escorpião') { ruler = ['Plutão', 'Netuno', 'Lua'][decanate - 1]; }
    if (sign === 'Sagitário') { ruler = ['Júpiter', 'Marte', 'Sol'][decanate - 1]; }
    if (sign === 'Capricórnio') { ruler = ['Saturno', 'Vênus', 'Mercúrio'][decanate - 1]; }
    if (sign === 'Aquário') { ruler = ['Urano', 'Mercúrio', 'Vênus'][decanate - 1]; }
    if (sign === 'Peixes') { ruler = ['Netuno', 'Lua', 'Plutão'][decanate - 1]; }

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
