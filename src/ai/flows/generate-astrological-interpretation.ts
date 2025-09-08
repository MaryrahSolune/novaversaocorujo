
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
});
export type AstrologicalInterpretationInput = z.infer<typeof AstrologicalInterpretationInputSchema>;

const AstrologicalInterpretationOutputSchema = z.object({
  sunSign: z.string().describe("The user's calculated Sun sign."),
  sunSignInterpretation: z.string().describe("A 1-2 sentence interpretation of the user's Sun sign."),
  moonSign: z.string().describe("The user's calculated Moon sign."),
  moonSignInterpretation: z.string().describe("A 1-2 sentence interpretation of the user's Moon sign."),
  ascendantSign: z.string().describe("The user's calculated Ascendant sign."),
  ascendantSignInterpretation: z.string().describe("A 1-2 sentence interpretation of the user's Ascendant sign."),
  
  mercurySign: z.string().describe("O signo em que Mercúrio estava no nascimento."),
  mercurySignInterpretation: z.string().describe("Uma interpretação de 1-2 frases sobre Mercúrio."),
  venusSign: z.string().describe("O signo em que Vênus estava no nascimento."),
  venusSignInterpretation: z.string().describe("Uma interpretação de 1-2 frases sobre Vênus."),
  marsSign: z.string().describe("O signo em que Marte estava no nascimento."),
  marsSignInterpretation: z.string().describe("Uma interpretação de 1-2 frases sobre Marte."),
  
  strengths: z.array(z.string()).describe("A list of 3-4 of the user's key strengths and talents based on their chart."),
  lifeLessons: z.array(z.string()).describe("A list of 3-4 of the user's main challenges and life lessons."),
  
  spiritualAdvice: z.string().describe("A paragraph of spiritual advice based on the overall chart configuration."),
  lifeMomentPrediction: z.string().describe("A paragraph providing a prediction or guidance for the user's current life moment."),

  houses: z.array(z.object({
    house: z.number().min(1).max(12),
    sign: z.string(),
    interpretation: z.string().describe("A detailed paragraph interpreting the sign in that specific house.")
  })).describe("An array of interpretations for all 12 astrological houses."),
  
  planetaryAspects: z.array(z.object({
    planet: z.string().describe("O nome do planeta (ex: Júpiter, Saturno, Urano, Netuno, Plutão)."),
    sign: z.string().describe("O signo em que o planeta está."),
    interpretation: z.string().describe("Uma interpretação poética e profunda da influência deste planeta no mapa do consulente.")
  })).describe("Uma análise dos aspectos planetários chave (Júpiter, Saturno, Urano, Netuno e Plutão) no mapa do consulente.")
});
export type AstrologicalInterpretationOutput = z.infer<typeof AstrologicalInterpretationOutputSchema>;


export async function generateAstrologicalInterpretation(input: AstrologicalInterpretationInput): Promise<AstrologicalInterpretationOutput> {
  return generateAstrologicalInterpretationFlow(input);
}


const interpretationPrompt = ai.definePrompt({
  name: 'astrologicalInterpretationPrompt',
  input: { schema: AstrologicalInterpretationInputSchema },
  output: { schema: AstrologicalInterpretationOutputSchema },
  prompt: `Você é uma astróloga experiente e sábia. Com base nos dados de nascimento fornecidos, sua primeira e mais importante tarefa é **calcular a configuração astrológica principal (Sol, Lua, Ascendente, Mercúrio, Vênus e Marte)**. Depois, gere uma interpretação detalhada para o consulente. Seja profunda, mas clara.

**Dados do Consulente:**
- **Nome:** {{name}}
- **Data de Nascimento:** {{birthDate}}
- **Hora de Nascimento:** {{birthTime}}
- **Local de Nascimento:** {{birthLocation}}

**Sua Tarefa (em ordem):**

1.  **CÁLCULO OBRIGATÓRIO DA CONFIGURAÇÃO PRINCIPAL:**
    *   Com base nos dados fornecidos, determine o signo Solar, Lunar, Ascendente, Mercúrio, Vênus e Marte do consulente. **Este é o passo mais crucial.**

2.  **Interpretar a Configuração Principal:**
    *   Forneça uma interpretação concisa (1-2 frases) para cada um dos signos calculados (Sol, Lua, Ascendente, Mercúrio, Vênus, Marte) sobre sua influência na personalidade.

3.  **Análise de Personalidade:**
    *   **Talentos e Pontos Fortes:** Liste de 3 a 4 talentos e pontos fortes chave, com base na configuração geral do mapa que você calculou.
    *   **Desafios e Lições de Vida:** Liste de 3 a 4 desafios principais e lições de vida que o mapa sugere.

4.  **Orientações:**
    *   **Conselho Espiritual:** Escreva um parágrafo oferecendo um conselho para a jornada espiritual do consulente, integrando as energias dos signos principais.
    *   **Previsão do Futuro:** Escreva um parágrafo com uma visão geral sobre as tendências e oportunidades para o futuro próximo do consulente.

5.  **Interpretação das 12 Casas Astrológicas:**
    *   **REGRA INVIOLÁVEL:** Para cada uma das 12 casas, você DEVE seguir a ordem zodiacal exata, começando com o signo do Ascendente na Casa 1. Por exemplo, se o Ascendente calculado for Câncer, a Casa 1 OBRIGATORIAMENTE será Câncer, a Casa 2 será Leão, a Casa 3 será Virgem, e assim por diante, sem exceções.
    *   Gere uma interpretação detalhada para CADA UMA das 12 casas simuladas.
    *   Para cada casa, mencione o signo que a rege e escreva um parágrafo explicando como a energia desse signo influencia a área da vida correspondente (Casa 1: Personalidade, Casa 2: Finanças, etc.).

6.  **Análise de Aspectos Planetários (Júpiter, Saturno, Urano, Netuno e Plutão):**
    *   Determine a posição de Júpiter, Saturno, Urano, Netuno e Plutão para a data de nascimento.
    *   Gere uma interpretação poética e significativa para a influência de CADA um desses planetas no mapa do consulente.

Execute a análise completa e detalhada, começando pelo cálculo preciso da configuração astral.
`,
});

async function sleep(ms: number) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

const generateAstrologicalInterpretationFlow = ai.defineFlow(
  {
    name: 'generateAstrologicalInterpretationFlow',
    inputSchema: AstrologicalInterpretationInputSchema,
    outputSchema: AstrologicalInterpretationOutputSchema,
  },
  async (input) => {
    const maxRetries = 3;
    let attempt = 0;
    while (attempt < maxRetries) {
      try {
        const { output } = await interpretationPrompt(input);
        if (!output) {
          throw new Error("A IA não retornou uma interpretação válida.");
        }
        return output;
      } catch (error: any) {
        attempt++;
        const errorMessage = String(error.message || '');
        // Retry on 500 or 503 errors which indicate server-side issues
        if (attempt >= maxRetries || (!errorMessage.includes('500') && !errorMessage.includes('503'))) {
          console.error(`Falha ao gerar interpretação astrológica após ${attempt} tentativas.`, error);
          throw new Error("A IA não conseguiu gerar uma interpretação astrológica após múltiplas tentativas. Por favor, tente novamente mais tarde.");
        }
        console.warn(`Tentativa ${attempt} falhou com erro de servidor. Tentando novamente em ${attempt}s...`);
        await sleep(attempt * 1000); // Wait 1s, then 2s
      }
    }
     // This part should be unreachable if retries are configured correctly, but it's a good practice for type safety
    throw new Error("A IA não conseguiu gerar uma interpretação astrológica.");
  }
);
