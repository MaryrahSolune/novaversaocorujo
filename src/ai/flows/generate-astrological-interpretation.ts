
'use server';

/**
 * @fileOverview Flow for generating a personalized astrological interpretation, including houses.
 *
 * - generateAstrologicalInterpretation - A function that initiates the reading process.
 * - AstrologicalInterpretationInput - The input type for the function.
 * - AstrologicalInterpretationOutput - The return type for the function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';

const AstrologicalInterpretationInputSchema = z.object({
  name: z.string().describe("The user's full name."),
  birthDate: z.string().describe("The user's birth date (e.g., '1990-04-20')."),
  birthTime: z.string().describe("The user's birth time (e.g., '14:30')."),
  birthLocation: z.string().describe("The user's birth location (e.g., 'São Paulo, Brazil')."),
  // A Tríade agora é recebida como entrada para garantir a precisão
  sunSign: z.string().describe("The user's calculated Sun sign."),
  moonSign: z.string().describe("The user's calculated Moon sign."),
  ascendantSign: z.string().describe("The user's calculated Ascendant sign."),
});
export type AstrologicalInterpretationInput = z.infer<typeof AstrologicalInterpretationInputSchema>;

const AstrologicalInterpretationOutputSchema = z.object({
  sunSign: z.string().describe("The user's Sun sign."),
  sunSignInterpretation: z.string().describe("A 1-2 sentence interpretation of the user's Sun sign."),
  moonSign: z.string().describe("The user's Moon sign."),
  moonSignInterpretation: z.string().describe("A 1-2 sentence interpretation of the user's Moon sign."),
  ascendantSign: z.string().describe("The user's Ascendant sign."),
  ascendantSignInterpretation: z.string().describe("A 1-2 sentence interpretation of the user's Ascendant sign."),
  
  strengths: z.array(z.string()).describe("A list of 3-4 of the user's key strengths and talents based on their chart."),
  lifeLessons: z.array(z.string()).describe("A list of 3-4 of the user's main challenges and life lessons."),
  
  spiritualAdvice: z.string().describe("A paragraph of spiritual advice based on the overall chart configuration."),
  lifeMomentPrediction: z.string().describe("A paragraph providing a prediction or guidance for the user's current life moment."),

  houses: z.array(z.object({
    house: z.number().min(1).max(12),
    sign: z.string(),
    interpretation: z.string().describe("A detailed paragraph interpreting the sign in that specific house.")
  })).describe("An array of interpretations for all 12 astrological houses.")
});
export type AstrologicalInterpretationOutput = z.infer<typeof AstrologicalInterpretationOutputSchema>;


export async function generateAstrologicalInterpretation(input: AstrologicalInterpretationInput): Promise<AstrologicalInterpretationOutput> {
  return generateAstrologicalInterpretationFlow(input);
}


const interpretationPrompt = ai.definePrompt({
  name: 'astrologicalInterpretationPrompt',
  input: { schema: AstrologicalInterpretationInputSchema },
  output: { schema: AstrologicalInterpretationOutputSchema },
  prompt: `Você é uma astróloga experiente e sábia. Com base no mapa astral JÁ CALCULADO fornecido, gere uma interpretação detalhada para o consulente. Seja profundo, mas claro.

**Dados do Consulente e Mapa Calculado:**
- **Nome:** {{name}}
- **Signo Solar:** {{sunSign}}
- **Signo Lunar:** {{moonSign}}
- **Signo Ascendente:** {{ascendantSign}}
- **Dados de Nascimento (para contexto):**
  - Data: {{birthDate}}
  - Hora: {{birthTime}}
  - Local: {{birthLocation}}

**Sua Tarefa:**

1.  **Interpretar a Tríade Principal:**
    *   Com base nos signos fornecidos (Sol, Lua, Ascendente), forneça uma interpretação concisa (1-2 frases) para cada um sobre sua influência na personalidade. **NÃO CALCULE OS SIGNOS, APENAS INTERPRETE-OS.**

2.  **Análise de Personalidade:**
    *   **Pontos Fortes:** Liste de 3 a 4 talentos e pontos fortes chave, com base na configuração geral do mapa (Sol em {{sunSign}}, Lua em {{moonSign}}, Ascendente em {{ascendantSign}}).
    *   **Lições de Vida:** Liste de 3 a 4 desafios principais e lições de vida que o mapa sugere.

3.  **Orientações:**
    *   **Conselho Espiritual:** Escreva um parágrafo oferecendo um conselho para a jornada espiritual do consulente, integrando as energias dos três signos principais.
    *   **Previsão do Futuro:** Escreva um parágrafo com uma visão geral sobre as tendências e oportunidades para o futuro próximo do consulente.

4.  **Interpretação das 12 Casas Astrológicas:**
    *   Para cada uma das 12 casas, **simule um posicionamento de signo plausível** com base na tríade principal (ex: se o Ascendente é Câncer, a casa 1 é Câncer, a 2 pode ser Leão, etc., seguindo a ordem do zodíaco).
    *   Gere uma interpretação detalhada para CADA UMA das 12 casas simuladas.
    *   Para cada casa, mencione o signo que a rege e escreva um parágrafo explicando como a energia desse signo influencia a área da vida correspondente (Casa 1: Personalidade, Casa 2: Finanças, etc.).

Execute a análise completa e detalhada.
`,
});


const generateAstrologicalInterpretationFlow = ai.defineFlow(
  {
    name: 'generateAstrologicalInterpretationFlow',
    inputSchema: AstrologicalInterpretationInputSchema,
    outputSchema: AstrologicalInterpretationOutputSchema,
  },
  async (input) => {
    // A IA agora recebe os signos corretos e apenas os interpreta.
    const { output } = await interpretationPrompt(input);
    if (!output) {
      throw new Error("A IA não conseguiu gerar uma interpretação astrológica.");
    }
    return output;
  }
);
