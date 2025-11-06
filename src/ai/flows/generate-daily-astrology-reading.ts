
'use server';

/**
 * @fileOverview Flow for generating a personalized daily astrology reading
 * based on the user's sun sign and the current planetary transits.
 *
 * - generateDailyAstrologyReading - A function that initiates the reading generation.
 * - GenerateDailyAstrologyReadingInput - The input type for the function.
 * - GenerateDailyAstrologyReadingOutput - The return type for the function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';
import type { PlanetTransit } from '@/services/astrologyService';

const GenerateDailyAstrologyReadingInputSchema = z.object({
  sunSign: z.string().describe("The user's Sun sign (e.g., 'Áries')."),
  transits: z.array(z.object({
    planet: z.string(),
    position: z.string(),
  })).describe("An array of the current planetary transits."),
});
export type GenerateDailyAstrologyReadingInput = z.infer<typeof GenerateDailyAstrologyReadingInputSchema>;

const GenerateDailyAstrologyReadingOutputSchema = z.object({
  dailyMessage: z.string().describe("A short, poetic, and actionable daily astrological message for the user's sun sign, based on a holistic analysis of the provided transits, giving weight to the most relevant planetary influences of the day."),
});
export type GenerateDailyAstrologyReadingOutput = z.infer<typeof GenerateDailyAstrologyReadingOutputSchema>;

export async function generateDailyAstrologyReading(input: GenerateDailyAstrologyReadingInput): Promise<GenerateDailyAstrologyReadingOutput> {
  return generateDailyAstrologyReadingFlow(input);
}

const dailyReadingPrompt = ai.definePrompt({
  name: 'dailyAstrologyReadingPrompt',
  input: { schema: GenerateDailyAstrologyReadingInputSchema },
  output: { schema: GenerateDailyAstrologyReadingOutputSchema },
  prompt: `Você é uma astróloga sábia e poeta. Sua tarefa é criar uma "Mensagem do Dia" curta, inspiradora e acionável para um consulente do signo de **{{sunSign}}**, com base nos trânsitos planetários do dia.

**FOCO PRINCIPAL:** Analise a energia combinada dos trânsitos mais relevantes. A Lua rege o humor diário, mas outros planetas como Vênus, Marte ou Mercúrio podem ter uma influência mais forte dependendo de suas posições e aspectos (que você deve inferir).

**Formato da Resposta:**
- Um único parágrafo.
- Entre 3 e 5 frases.
- Comece mencionando o signo do consulente (ex: "Para você de {{sunSign}}, ...").
- A linguagem deve ser poética, mas clara e direta, oferecendo um conselho prático.
- Evite jargões astrológicos complexos. Em vez de "A Lua faz quadratura com Marte", diga algo como "Suas emoções podem entrar em conflito com sua energia para agir, pedindo mais paciência."
- Integre a influência de 2 a 3 planetas mais importantes do dia para criar uma mensagem coesa e relevante.

**Trânsitos de Hoje:**
{{#each transits}}
- {{planet}} em {{position}}
{{/each}}

Crie a mensagem do dia para **{{sunSign}}**, sintetizando as influências mais preponderantes de hoje.
`,
});

async function sleep(ms: number) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

const generateDailyAstrologyReadingFlow = ai.defineFlow(
  {
    name: 'generateDailyAstrologyReadingFlow',
    inputSchema: GenerateDailyAstrologyReadingInputSchema,
    outputSchema: GenerateDailyAstrologyReadingOutputSchema,
  },
  async (input) => {
    const maxRetries = 3;
    let attempt = 0;
    while (attempt < maxRetries) {
        try {
            const { output } = await dailyReadingPrompt(input);
            return output!;
        } catch (error: any) {
            attempt++;
            if (attempt >= maxRetries || !String(error.message || '').includes('503')) {
                console.error(`Failed to generate daily reading after ${attempt} attempts.`, error);
                throw error;
            }
            console.warn(`Attempt ${attempt} for daily reading failed with 503. Retrying in ${attempt}s...`);
            await sleep(attempt * 1000); // Wait 1s, then 2s
        }
    }
    // This part should ideally not be reached if maxRetries is > 0,
    // as the loop will either return or throw. It's a safeguard.
    throw new Error('Failed to generate daily astrology reading after multiple retries.');
  }
);

