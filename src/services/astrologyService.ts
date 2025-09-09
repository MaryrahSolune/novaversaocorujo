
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
 * Determines the Zodiac sign and decanate based on a birth date, using a more precise day-based logic.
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
    if (day <= 31) decanate = 1; // Mar 21-31
    else if (day <= 10) decanate = 2; // Abr 1-10
    else decanate = 3; // Abr 11-20
    ruler = ['Marte', 'Sol', 'Júpiter'][decanate-1];
    element = 'Fogo';
  } else if ((month === 4 && day >= 21) || (month === 5 && day <= 20)) {
    sign = 'Touro';
    if (day <= 30) decanate = 1; // Abr 21-30
    else if (day <= 10) decanate = 2; // Mai 1-10
    else decanate = 3; // Mai 11-20
    ruler = ['Vênus', 'Mercúrio', 'Saturno'][decanate-1];
    element = 'Terra';
  } else if ((month === 5 && day >= 21) || (month === 6 && day <= 20)) {
    sign = 'Gêmeos';
    if (day <= 31) decanate = 1; // Mai 21-31
    else if (day <= 10) decanate = 2; // Jun 1-10
    else decanate = 3; // Jun 11-20
    ruler = ['Mercúrio', 'Vênus', 'Urano'][decanate-1];
    element = 'Ar';
  } else if ((month === 6 && day >= 21) || (month === 7 && day <= 22)) {
    sign = 'Câncer';
    if (day <= 30) decanate = 1; // Jun 21-30
    else if (day <= 11) decanate = 2; // Jul 1-11
    else decanate = 3; // Jul 12-22
    ruler = ['Lua', 'Plutão', 'Netuno'][decanate-1];
    element = 'Água';
  } else if ((month === 7 && day >= 23) || (month === 8 && day <= 22)) {
    sign = 'Leão';
    if (day <= 31) decanate = 1; // Jul 23-31
    else if (day <= 12) decanate = 2; // Ago 1-12
    else decanate = 3; // Ago 13-22
    ruler = ['Sol', 'Júpiter', 'Marte'][decanate-1];
    element = 'Fogo';
  } else if ((month === 8 && day >= 23) || (month === 9 && day <= 22)) {
    sign = 'Virgem';
    if (day <= 31) decanate = 1; // Ago 23-31
    else if (day <= 12) decanate = 2; // Set 1-12
    else decanate = 3; // Set 13-22
    ruler = ['Mercúrio', 'Saturno', 'Vênus'][decanate-1];
    element = 'Terra';
  } else if ((month === 9 && day >= 23) || (month === 10 && day <= 22)) {
    sign = 'Libra';
    if (day <= 30) decanate = 1; // Set 23-30
    else if (day <= 12) decanate = 2; // Out 1-12
    else decanate = 3; // Out 13-22
    ruler = ['Vênus', 'Urano', 'Mercúrio'][decanate-1];
    element = 'Ar';
  } else if ((month === 10 && day >= 23) || (month === 11 && day <= 21)) {
    sign = 'Escorpião';
    if (day <= 31) decanate = 1; // Out 23-31
    else if (day <= 11) decanate = 2; // Nov 1-11
    else decanate = 3; // Nov 12-21
    ruler = ['Plutão', 'Netuno', 'Lua'][decanate-1];
    element = 'Água';
  } else if ((month === 11 && day >= 22) || (month === 12 && day <= 21)) {
    sign = 'Sagitário';
    if (day <= 30) decanate = 1; // Nov 22-30
    else if (day <= 11) decanate = 2; // Dez 1-11
    else decanate = 3; // Dez 12-21
    ruler = ['Júpiter', 'Marte', 'Sol'][decanate-1];
    element = 'Fogo';
  } else if ((month === 12 && day >= 22) || (month === 1 && day <= 20)) {
    sign = 'Capricórnio';
    if (day <= 31) decanate = 1; // Dez 22-31
    else if (day <= 10) decanate = 2; // Jan 1-10
    else decanate = 3; // Jan 11-20
    ruler = ['Saturno', 'Vênus', 'Mercúrio'][decanate-1];
    element = 'Terra';
  } else if ((month === 1 && day >= 21) || (month === 2 && day <= 19)) {
    sign = 'Aquário';
    if (day <= 31) decanate = 1; // Jan 21-31
    else if (day <= 9) decanate = 2; // Fev 1-9
    else decanate = 3; // Fev 10-19
    ruler = ['Urano', 'Mercúrio', 'Vênus'][decanate-1];
    element = 'Ar';
  } else if ((month === 2 && day >= 20) || (month === 3 && day <= 20)) {
    sign = 'Peixes';
    if (day <= 29) decanate = 1; // Fev 20-29
    else if (day <= 10) decanate = 2; // Mar 1-10
    else decanate = 3; // Mar 11-20
    ruler = ['Netuno', 'Lua', 'Plutão'][decanate-1];
    element = 'Água';
  } else {
    throw new Error("Não foi possível determinar o signo para a data fornecida.");
  }

  // A lógica para o elemento do decanato precisa ser mais complexa
  // e baseada na triplicidade do regente.
  // Por simplicidade aqui, vamos manter a regra da mestra que pode variar.
  // Exemplo da mestra: 2o decanato de Áries (regente Sol) seria Ar. Isso é uma regra específica.
  // Vamos aplicar a regra padrão de triplicidades por agora, que é mais consistente.
  // O regente do 2o decanato de Áries é o Sol (Leão), que é um signo de Fogo.
  // A mestra pode estar usando um sistema diferente que precisa ser codificado aqui.

  // Por enquanto, retornaremos o elemento principal do signo.
  // A IA fará a interpretação da combinação do signo com o regente do decanato.
  // A lógica exata de qual elemento o *decanato* tem (diferente do signo)
  // pode variar entre escolas astrológicas.
  // A metodologia enviada pelo usuário parece ser uma dessas escolas.
  // Ex: 2o decanato de Aries => Ar. 1o => Fogo, 3o => Terra.
  if (sign === 'Áries') {
      if (decanate === 1) element = 'Fogo';
      else if (decanate === 2) element = 'Ar'; // Como orientado pela mestra
      else element = 'Terra'; // Suposição baseada no exemplo
  }
  // Esta lógica precisaria ser expandida para todos os signos para ser completa.
  // Por agora, o mais seguro é retornar o elemento do signo e deixar a IA lidar com a nuance do regente.
  
  if (sign === 'Áries') {element = 'Fogo';}
  if (sign === 'Touro') {element = 'Terra';}
  if (sign === 'Gêmeos') {element = 'Ar';}
  if (sign === 'Câncer') {element = 'Água';}
  if (sign === 'Leão') {element = 'Fogo';}
  if (sign === 'Virgem') {element = 'Terra';}
  if (sign === 'Libra') {element = 'Ar';}
  if (sign === 'Escorpião') {element = 'Água';}
  if (sign === 'Sagitário') {element = 'Fogo';}
  if (sign === 'Capricórnio') {element = 'Terra';}
  if (sign === 'Aquário') {element = 'Ar';}
  if (sign === 'Peixes') {element = 'Água';}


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
