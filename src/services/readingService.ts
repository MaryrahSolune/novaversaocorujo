
'use server';

// This file is intentionally left blank.
// The reading archival feature has been disabled to reduce database costs.
// All functions related to saving, fetching, or managing user reading history
// have been removed from the application.

import type { ProcessedStorySegment } from '@/ai/flows/interpret-dream-flow';
import type { MesaRealInterpretation } from '@/app/(app)/mesa-real/page';
import type { Hexagram, ChangingLine } from './iChingService';

export interface TarotReadingData {
  type: 'tarot';
  query: string;
  cardSpreadImageUri?: string;
  interpretationText: string;
  mandalaImageUri?: string;
  interpretationTimestamp: number | object;
}

export interface CiganoReadingData {
  type: 'cigano';
  query: string;
  cardSpreadImageUri?: string;
  interpretationText: string;
  mandalaImageUri?: string;
  interpretationTimestamp: number | object;
}

export interface DreamInterpretationData {
  type: 'dream';
  dreamDescription: string;
  interpretationSegments: ProcessedStorySegment[];
  dictionaryInterpretation: string;
  interpretationTimestamp: number | object;
}

export interface BuziosReadingData {
  type: 'buzios';
  query: string;
  mainOdu: string;
  complementaryOdus: string[];
  interpretation: string;
  complementaryInterpretation?: string;
  finalMessage: string;
  imageUri?: string;
  interpretationTimestamp: number | object;
}


export interface OghamReadingData {
  type: 'ogham';
  query: string;
  interpretationText: string;
  oghamLetter: string;
  oghamSymbol: string;
  treeImageUri?: string | null;
  adviceImageUri?: string | null;
  interpretationTimestamp: number | object;
}

export interface YidamsReadingData {
  type: 'yidams';
  query: string;
  deityName: string;
  introduction: string;
  storyAndElement: string;
  connectionToQuery: string;
  adviceAndMudra: string;
  mantra: string;
  mantraTranslation: string;
  mantraPronunciation: string;
  yidamImageUri?: string | null;
  mandalaCouncil: string;
  mandalaImageUri?: string;
  legendOfAwakening: string;
  interpretationTimestamp: number | object;
}

export interface MesaRealReadingData {
    type: 'mesa_real';
    query: string;
    shuffledCardIds: number[];
    interpretations: MesaRealInterpretation[];
    interpretationTimestamp: number | object;
}

export interface IChingReadingData {
    type: 'i-ching';
    query: string;
    hexagram: Hexagram;
    futureHexagram: Hexagram | null;
    changingLines: ChangingLine[];
    interpretation: string;
    advice: string;
    changingLinesInterpretation?: string;
    imageUri?: string;
    meditationVerse?: string;
    interpretationTimestamp: number | object;
}


export type ReadingData = TarotReadingData | CiganoReadingData | DreamInterpretationData | OghamReadingData | YidamsReadingData | MesaRealReadingData | IChingReadingData | BuziosReadingData;

export async function saveReading(uid: string, readingData: Omit<ReadingData, 'interpretationTimestamp'>): Promise<string | null> {
  // Reading archival is disabled. This function no longer saves to the database.
  console.log("Salvar leitura desativado para economizar custos.");
  return null;
}

export async function getUserReadings(uid: string, limit: number = 5): Promise<Array<ReadingData & { id: string }>> {
  // Reading archival is disabled. This function no longer fetches from the database.
  return [];
}

export async function getReadingById(uid: string, readingId: string): Promise<(ReadingData & { id: string }) | null> {
  // Reading archival is disabled. This function no longer fetches from the database.
  return null;
}
