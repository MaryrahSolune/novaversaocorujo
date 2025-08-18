
      'use server';

// NOTE: This local dictionary is a fallback. The primary source should be the Firebase RTDB,
// which is managed via the admin panel. Any changes here should also be reflected in the DB.
export const dictionaryData: Record<string, string> = {
    'Y': `Yacht — Ver um yacht: você está se sentindo bem.
Yoga — Praticar yoga: você está se sentindo bem.`,
};
    