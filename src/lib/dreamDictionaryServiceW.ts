
      'use server';

// NOTE: This local dictionary is a fallback. The primary source should be the Firebase RTDB,
// which is managed via the admin panel. Any changes here should also be reflected in the DB.
export const dictionaryData: Record<string, string> = {
    'W': `Waffle — Comer um waffle: você está com fome.
Walkman — Usar um walkman: você está se sentindo bem.
Watt — Ver um watt: você está curiosa(o).
Webcam — Usar uma webcam: você está se sentindo bem.
Whisky — Beber whisky: você está com sede.
Windsurf — Praticar windsurf: você está se sentindo bem.`,
};
    