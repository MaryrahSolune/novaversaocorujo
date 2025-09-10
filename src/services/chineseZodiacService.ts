// src/services/chineseZodiacService.ts
'use server';

export interface ChineseZodiacData {
    animal: string;
    element: string;
    yinYang: string;
}

/**
 * Determines the Chinese Zodiac animal and element for a given birth year.
 * @param year The birth year.
 * @returns An object containing the animal, element, and yin/yang polarity.
 */
export async function getChineseZodiac(year: number): Promise<ChineseZodiacData> {
    const animals = ['Rato', 'Boi', 'Tigre', 'Coelho', 'Dragão', 'Serpente', 'Cavalo', 'Cabra', 'Macaco', 'Galo', 'Cão', 'Porco'];
    const elements = ['Madeira', 'Fogo', 'Terra', 'Metal', 'Água'];
    const yinYang = ['Yang', 'Yin'];

    // The cycle starts from 1900 (Rat, Metal, Yang), but using a more recent reference like 1984 (Rat) simplifies calculation.
    const startYear = 1984; 
    if (year < 1900) {
        throw new Error("O cálculo do Horóscopo Chinês está disponível para anos a partir de 1900.");
    }
    
    const yearDifference = year - startYear;
    const animalIndex = yearDifference >= 0 ? yearDifference % 12 : (12 + (yearDifference % 12)) % 12;
    
    const elementIndex = Math.floor(Math.abs(year - 4) / 2) % 5;
    const yinYangIndex = year % 2;


    return {
        animal: animals[animalIndex],
        element: elements[elementIndex],
        yinYang: yinYang[yinYangIndex]
    };
}
