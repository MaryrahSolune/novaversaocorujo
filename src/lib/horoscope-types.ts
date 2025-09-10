// src/lib/horoscope-types.ts
'use server'; // This directive is intentionally left here as a comment from a previous incorrect version. It should be ignored.

import { z } from 'zod';

// Input for the main flow
export const GenerateChineseHoroscopeInputSchema = z.object({
  birthYear: z.number().describe("The user's year of birth."),
  zodiacInfo: z.object({
      animal: z.string(),
      element: z.string(),
      yinYang: z.string(),
  }).describe("The user's Chinese Zodiac information."),
});
export type GenerateChineseHoroscopeInput = z.infer<typeof GenerateChineseHoroscopeInputSchema>;


// Output for the main flow
export const ChineseHoroscopeOutputSchema = z.object({
  animal: z.string().describe("O animal do Zodíaco Chinês do usuário."),
  element: z.string().describe("O elemento do Zodíaco Chinês do usuário."),
  personality: z.string().describe("Uma descrição detalhada (pelo menos três parágrafos) da personalidade, combinando o animal e seu elemento."),
  loveCompatibility: z.string().describe("Uma análise detalhada (pelo menos um parágrafo longo) da compatibilidade amorosa, destacando os signos mais e menos compatíveis e explicando o porquê."),
  career: z.string().describe("Uma análise detalhada (pelo menos um parágrafo longo) sobre carreira e trabalho, sugerindo áreas de sucesso e o estilo de trabalho."),
  prediction: z.string().describe("Uma previsão poética e impactante para o ano corrente."),
  imagePrompt: z.string().describe("Um prompt de imagem para gerar uma pintura mística no estilo nanquim (ink wash painting) do animal interagindo com seu elemento. Ex: 'Pintura em nanquim de um leal cão preto (Cão de Água) emergindo de um rio sereno sob um salgueiro-chorão, com a lua cheia refletida na água.'"),
});
export type ChineseHoroscopeOutput = z.infer<typeof ChineseHoroscopeOutputSchema>;


// Input for the image generation flow
export const GenerateChineseHoroscopeImageInputSchema = z.object({
  imagePrompt: z.string().describe("The detailed text prompt for image generation, in English."),
});
export type GenerateChineseHoroscopeImageInput = z.infer<typeof GenerateChineseHoroscopeImageInputSchema>;


// Output for the image generation flow
export const GenerateChineseHoroscopeImageOutputSchema = z.object({
  imageUri: z.string().optional().describe("A data URI of the generated mystical image representing the Chinese Zodiac animal and element."),
});
export type GenerateChineseHoroscopeImageOutput = z.infer<typeof GenerateChineseHoroscopeImageOutputSchema>;
