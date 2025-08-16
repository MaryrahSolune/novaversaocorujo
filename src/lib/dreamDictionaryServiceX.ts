
      'use server';

// NOTE: This local dictionary is a fallback. The primary source should be the Firebase RTDB,
// which is managed via the admin panel. Any changes here should also be reflected in the DB.
export const dictionaryData: Record<string, string> = {
    'X': `Xadrez — Jogar xadrez: você está se sentindo bem.
Xale — Usar um xale: você está se sentindo bem.
Xampu — Usar xampu: você está se sentindo limpa(o).
Xarope — Tomar um xarope: você está doente.
Xícara — Usar uma xícara: você está com sede.
Xilofone — Tocar um xilofone: você está se sentindo bem.`,
};
    