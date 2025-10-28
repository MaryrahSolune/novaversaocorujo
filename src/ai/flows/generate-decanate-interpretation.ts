
'use server';

/**
 * @fileOverview Flow for generating a personalized astrological interpretation based on the user's decanate.
 *
 * - generateDecanateInterpretation - A function that initiates the interpretation.
 * - GenerateDecanateInterpretationInput - The input type for the function.
 * - DecanateInterpretationOutput - The return type for the function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';
import { getZodiacSignAndDecanate } from '@/services/astrologyService';
import { deductCredit } from '@/services/creditService';

const DECANATE_READING_COST = 4;

const GenerateDecanateInterpretationInputSchema = z.object({
  userId: z.string().describe("The user's unique ID."),
  birthDate: z.string().describe("The user's birth date in YYYY-MM-DD format."),
});
export type GenerateDecanateInterpretationInput = z.infer<typeof GenerateDecanateInterpretationInputSchema>;


const DecanateInterpretationOutputSchema = z.object({
  sign: z.string().describe("The user's zodiac sign."),
  decanate: z.number().describe("The decanate number (1, 2, or 3)."),
  ruler: z.string().describe("The ruling planet of the decanate."),
  interpretation: z.string().describe("A detailed and personalized interpretation of the user's personality based on their sign and decanate ruler, including their unique traits, strengths, and challenges."),
});
export type DecanateInterpretationOutput = z.infer<typeof DecanateInterpretationOutputSchema>;


export async function generateDecanateInterpretation(input: GenerateDecanateInterpretationInput): Promise<DecanateInterpretationOutput> {
  return generateDecanateFlow(input);
}


// Internal schema for the prompt, which includes the calculated decanate info.
const DecanatePromptInputSchema = z.object({
    sign: z.string(),
    decanate: z.number(),
    ruler: z.string(),
    element: z.string(),
});

const decanateInterpretationPrompt = ai.definePrompt({
  name: 'decanateInterpretationPrompt',
  input: { schema: DecanatePromptInputSchema },
  output: { schema: z.object({
    interpretation: z.string().describe("Uma análise detalhada da personalidade do consulente, com pelo menos 3 parágrafos, explicando como o planeta regente do decanato influencia as características do seu signo solar e seu elemento. A análise deve ser poética, profunda e útil, abordando os pontos fortes e os desafios dessa combinação única.")
  }) },
  prompt: `Você é uma astróloga sábia e poeta. Sua tarefa é criar uma análise astrológica personalizada baseada no decanato do consulente.

**Dados do Consulente:**
- **Signo Solar:** {{sign}} (Elemento: {{element}})
- **Decanato:** {{decanate}}º
- **Planeta Regente do Decanato:** {{ruler}}

**Instruções:**

1.  **Introdução:** Comece explicando brevemente o que é um decanato e como o planeta regente, **{{ruler}}**, adiciona uma camada única de personalidade às características do signo de **{{sign}}** e à manifestação de seu elemento, **{{element}}**.
2.  **Análise da Personalidade (Parágrafo 1):** Descreva como a energia de **{{ruler}}** se mistura com a energia de **{{sign}}**. Por exemplo, se for Áries (Fogo) no 2º decanato (regido pelo Sol, também de Fogo), explique como o brilho e a criatividade do Sol intensificam a chama impulsiva e corajosa de Áries. Se for Touro (Terra) no 2º decanato (regido por Mercúrio, de Virgem, também de Terra), explique como a mente analítica de Mercúrio se manifesta através da estabilidade e praticidade de Touro. Fale sobre os talentos e pontos fortes que essa combinação cria.
3.  **Desafios e Lições (Parágrafo 2):** Detalhe os desafios ou pontos de atenção dessa combinação. Usando os mesmos exemplos, a combinação Marte-Sol pode levar a uma necessidade excessiva de ser o centro das atenções. A combinação Vênus-Mercúrio pode gerar uma preocupação excessiva com detalhes em detrimento do prazer. Dê conselhos sobre como equilibrar essas energias.
4.  **Expressão no Mundo (Parágrafo 3):** Conclua explicando como essa pessoa tende a se expressar no mundo — no trabalho, nos relacionamentos e em seus projetos pessoais. Dê uma orientação final sobre como abraçar plenamente essa combinação única de energias para viver uma vida mais autêntica e realizada.

Use uma linguagem poética e inspiradora, mas mantenha a análise clara e prática.
`,
});

const generateDecanateFlow = ai.defineFlow(
  {
    name: 'generateDecanateFlow',
    inputSchema: GenerateDecanateInterpretationInputSchema,
    outputSchema: DecanateInterpretationOutputSchema,
  },
  async ({ userId, birthDate }) => {
    // 1. Deduct credits first
    const deductionResult = await deductCredit(userId, DECANATE_READING_COST);
    if (!deductionResult.success) {
      throw new Error(deductionResult.message);
    }
    
    // 2. Determine the decanate from the birth date.
    const decanateInfo = await getZodiacSignAndDecanate(birthDate);
    if (!decanateInfo) {
      throw new Error("Could not determine the zodiac sign and decanate for the provided date.");
    }
    
    // 3. Generate the interpretation using the decanate info.
    const { output } = await decanateInterpretationPrompt(decanateInfo);

    if (!output) {
      throw new Error("The AI failed to generate a decanate interpretation.");
    }

    // 4. Return the combined result.
    return {
      sign: decanateInfo.sign,
      decanate: decanateInfo.decanate,
      ruler: decanateInfo.ruler,
      interpretation: output.interpretation,
    };
  }
);
