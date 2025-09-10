
'use server';

/**
 * @fileOverview Flow for generating interpretations of a user's Astral Hell and Astral Paradise periods.
 *
 * - generateAstralHellAndParadise - A function that initiates the interpretation.
 * - GenerateAstralHellAndParadiseInput - The input type for the function.
 * - AstralHellAndParadiseOutput - The return type for the function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';
import { getAstralHellAndParadiseSigns } from '@/services/astrologyService';

const GenerateAstralHellAndParadiseInputSchema = z.object({
  sunSign: z.string().describe("The user's Sun sign (e.g., 'Áries')."),
});
export type GenerateAstralHellAndParadiseInput = z.infer<typeof GenerateAstralHellAndParadiseInputSchema>;

const AstralHellAndParadiseOutputSchema = z.object({
  astralHell: z.object({
    sign: z.string().describe("The zodiac sign representing the Astral Hell period."),
    interpretation: z.string().describe("A detailed interpretation of the Astral Hell, explaining the challenges of this period and offering advice on how to navigate it."),
  }),
  astralParadise: z.object({
    sign: z.string().describe("The zodiac sign representing the Astral Paradise period."),
    interpretation: z.string().describe("A detailed interpretation of the Astral Paradise, explaining the opportunities of this period and offering advice on how to make the most of it."),
  }),
});
export type AstralHellAndParadiseOutput = z.infer<typeof AstralHellAndParadiseOutputSchema>;

export async function generateAstralHellAndParadise(input: GenerateAstralHellAndParadiseInput): Promise<AstralHellAndParadiseOutput> {
  return generateAstralHellAndParadiseFlow(input);
}

// Internal schema for the prompt, which includes the calculated signs.
const AstralPromptInputSchema = z.object({
    sunSign: z.string(),
    hellSign: z.string(),
    paradiseSign: z.string(),
});

const astralInterpretationPrompt = ai.definePrompt({
  name: 'astralInterpretationPrompt',
  input: { schema: AstralPromptInputSchema },
  output: { schema: AstralHellAndParadiseOutputSchema },
  prompt: `Você é uma astróloga sábia e poeta. Sua tarefa é criar uma análise astrológica sobre o Inferno Astral e o Paraíso Astral para um consulente do signo de **{{sunSign}}**.

**Dados do Consulente:**
- **Signo Solar:** {{sunSign}}
- **Signo do Inferno Astral:** {{hellSign}}
- **Signo do Paraíso Astral:** {{paradiseSign}}

**Instruções:**

Gere um objeto JSON com duas chaves: 'astralHell' e 'astralParadise'.

1.  **Dentro de 'astralHell':**
    *   **sign:** "{{hellSign}}"
    *   **interpretation:** Uma análise detalhada e útil sobre o Inferno Astral. Deve explicar o que é, por que o signo de **{{hellSign}}** representa um desafio para **{{sunSign}}**, e dar conselhos práticos sobre como lidar com essa fase de introspecção e finalização de ciclos.

2.  **Dentro de 'astralParadise':**
    *   **sign:** "{{paradiseSign}}"
    *   **interpretation:** Uma análise detalhada e inspiradora sobre o Paraíso Astral. Deve explicar o que é, por que o signo de **{{paradiseSign}}** representa uma fase de sorte e prazer para **{{sunSign}}**, e dar conselhos sobre como aproveitar ao máximo essa energia positiva.

Use uma linguagem poética e inspiradora, mas mantenha a análise clara e útil.
`,
});

async function sleep(ms: number) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

const generateAstralHellAndParadiseFlow = ai.defineFlow(
  {
    name: 'generateAstralHellAndParadiseFlow',
    inputSchema: GenerateAstralHellAndParadiseInputSchema,
    outputSchema: AstralHellAndParadiseOutputSchema,
  },
  async (input) => {
    // 1. Determine the astral hell and paradise signs.
    const astralSigns = await getAstralHellAndParadiseSigns(input.sunSign);
    if (!astralSigns) {
      throw new Error("Could not determine the astral signs for the provided sun sign.");
    }
    
    // 2. Generate the interpretation using the calculated signs, with retry logic.
    let output;
    const maxRetries = 3;
    let attempt = 0;
    while (attempt < maxRetries) {
      try {
        const result = await astralInterpretationPrompt({
          sunSign: input.sunSign,
          hellSign: astralSigns.hellSign,
          paradiseSign: astralSigns.paradiseSign,
        });
        output = result.output;
        break; // Success, exit loop
      } catch (error: any) {
        attempt++;
        if (attempt >= maxRetries || !String(error.message || '').includes('503')) {
          console.error(`Failed to generate astral interpretation after ${attempt} attempts.`, error);
          throw error;
        }
        console.warn(`Attempt ${attempt} for astral interpretation failed with 503. Retrying in ${attempt}s...`);
        await sleep(attempt * 1000);
      }
    }
    
    if (!output) {
      throw new Error("The AI failed to generate an astral interpretation after multiple retries.");
    }

    // 3. Return the AI-generated object directly.
    return output;
  }
);
