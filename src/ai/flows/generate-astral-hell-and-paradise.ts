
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
  output: { schema: z.object({
      hellInterpretation: z.string().describe("Uma análise detalhada e útil sobre o Inferno Astral. Deve explicar o que é, por que o signo de {{hellSign}} representa um desafio para {{sunSign}}, e dar conselhos práticos sobre como lidar com essa fase de introspecção e finalização de ciclos."),
      paradiseInterpretation: z.string().describe("Uma análise detalhada e inspiradora sobre o Paraíso Astral. Deve explicar o que é, por que o signo de {{paradiseSign}} representa uma fase de sorte e prazer para {{sunSign}}, e dar conselhos sobre como aproveitar ao máximo essa energia positiva.")
  }) },
  prompt: `Você é uma astróloga sábia e poeta. Sua tarefa é criar uma análise astrológica sobre o Inferno Astral e o Paraíso Astral para um consulente do signo de **{{sunSign}}**.

**Dados do Consulente:**
- **Signo Solar:** {{sunSign}}
- **Signo do Inferno Astral:** {{hellSign}}
- **Signo do Paraíso Astral:** {{paradiseSign}}

**Instruções:**

1.  **Inferno Astral (Análise para {{hellSign}}):**
    *   **Introdução:** Comece explicando que o Inferno Astral são os 30 dias que antecedem o aniversário, um período de encerramento de ciclo, reflexão e desafios.
    *   **Análise da Relação:** Descreva por que a energia de **{{hellSign}}**, o signo que o antecede, pode ser desafiadora para **{{sunSign}}**. Fale sobre as diferenças de ritmo, elemento e valores que podem gerar atritos internos e externos.
    *   **Conselho Prático:** Ofereça conselhos claros sobre como navegar este período. Sugira introspecção, meditação, evitar grandes decisões e focar em finalizar pendências. Dê dicas sobre como usar a energia de **{{hellSign}}** a seu favor, em vez de lutar contra ela.

2.  **Paraíso Astral (Análise para {{paradiseSign}}):**
    *   **Introdução:** Explique que o Paraíso Astral é um período de alta compatibilidade energética, sorte e prazer, representado pelo quinto signo a partir do seu.
    *   **Análise da Harmonia:** Descreva por que a energia de **{{paradiseSign}}** é tão benéfica e harmoniosa para **{{sunSign}}**. Fale sobre como os elementos e qualidades se complementam, potencializando a criatividade, o romance, a sorte e a autoexpressão.
    *   **Conselho Prático:** Dê conselhos sobre como aproveitar ao máximo esta fase. Sugira socializar, iniciar projetos criativos, focar no lazer, cuidar de si e estar aberto(a) a novas oportunidades no amor e na vida.

Use uma linguagem poética e inspiradora, mas mantenha a análise clara e útil.
`,
});

const generateAstralHellAndParadiseFlow = ai.defineFlow(
  {
    name: 'generateAstralHellAndParadiseFlow',
    inputSchema: GenerateAstralHellAndParadiseInputSchema,
    outputSchema: AstralHellAndParadiseOutputSchema,
  },
  async (input) => {
    // 1. Determine the astral hell and paradise signs.
    const astralSigns = getAstralHellAndParadiseSigns(input.sunSign);
    if (!astralSigns) {
      throw new Error("Could not determine the astral signs for the provided sun sign.");
    }
    
    // 2. Generate the interpretation using the calculated signs.
    const { output } = await astralInterpretationPrompt({
        sunSign: input.sunSign,
        hellSign: astralSigns.hellSign,
        paradiseSign: astralSigns.paradiseSign,
    });

    if (!output) {
      throw new Error("The AI failed to generate an astral interpretation.");
    }

    // 3. Return the combined result.
    return {
      astralHell: {
        sign: astralSigns.hellSign,
        interpretation: output.hellInterpretation,
      },
      astralParadise: {
        sign: astralSigns.paradiseSign,
        interpretation: output.paradiseInterpretation,
      },
    };
  }
);
