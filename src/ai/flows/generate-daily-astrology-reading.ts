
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
  dailyMessage: z.string().describe("A short, poetic, and actionable daily astrological message for the user's sun sign, based on the provided transits, especially the Moon's position."),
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

**FOCO PRINCIPAL:** A posição da **Lua** é a mais importante para a mensagem do dia, pois ela rege o humor e as emoções cotidianas. Use os outros planetas para adicionar nuances.

**Formato da Resposta:**
- Um único parágrafo.
- Entre 3 e 5 frases.
- Comece mencionando o signo do consulente (ex: "Para você de {{sunSign}}, ...").
- A linguagem deve ser poética, mas clara e direta, oferecendo um conselho prático.
- Evite jargões astrológicos complexos. Em vez de "A Lua faz quadratura com Marte", diga algo como "Suas emoções podem entrar em conflito com sua energia para agir, pedindo mais paciência."

**Trânsitos de Hoje:**
{{#each transits}}
- {{planet}} em {{position}}
{{/each}}

Crie a mensagem do dia para **{{sunSign}}**.
`,
});

const generateDailyAstrologyReadingFlow = ai.defineFlow(
  {
    name: 'generateDailyAstrologyReadingFlow',
    inputSchema: GenerateDailyAstrologyReadingInputSchema,
    outputSchema: GenerateDailyAstrologyReadingOutputSchema,
  },
  async (input) => {
    const { output } = await dailyReadingPrompt(input);
    return output!;
  }
);
