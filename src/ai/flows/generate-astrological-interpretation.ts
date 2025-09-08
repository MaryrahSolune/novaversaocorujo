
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
  
  strengths: z.array(z.string()).describe("A list of 3-4 of the user's key strengths and talents based on their chart, described in a detailed and poetic manner."),
  lifeLessons: z.array(z.string()).describe("A list of 3-4 of the user's main challenges and life lessons, subtly incorporating the influence of slower-moving planets like Uranus and Pluto, described in a detailed and poetic manner."),
  
  spiritualAdvice: z.string().describe("A detailed paragraph of spiritual advice based on the overall chart configuration."),
  loveAdvice: z.string().describe("A detailed paragraph of advice for the user's love life and relationships."),
  workAdvice: z.string().describe("A detailed paragraph of advice for the user's career, vocation, and professional life."),
  futurePrediction: z.string().describe("A paragraph providing a prediction or general guidance for the user's near future."),

  houses: z.array(z.object({
    house: z.number().min(1).max(12),
    sign: z.string(),
    interpretation: z.string().describe("A detailed paragraph interpreting the sign in that specific house.")
  })).describe("An array of interpretations for all 12 astrological houses."),
  
  planetaryAspects: z.object({
    mercurySign: z.string().describe("O signo em que Mercúrio estava no nascimento."),
    mercuryInterpretation: z.string().describe("Uma interpretação poética e profunda da influência de Mercúrio no mapa do consulente."),
    venusSign: z.string().describe("O signo em que Vênus estava no nascimento."),
    venusInterpretation: z.string().describe("Uma interpretação poética e profunda da influência de Vênus no mapa do consulente."),
    marsSign: z.string().describe("O signo em que Marte estava no nascimento."),
    marsInterpretation: z.string().describe("Uma interpretação poética e profunda da influência de Marte no mapa do consulente."),
    jupiterSign: z.string().describe("O signo em que Júpiter estava no nascimento."),
    jupiterInterpretation: z.string().describe("Uma interpretação poética e profunda da influência de Júpiter no mapa do consulente."),
    saturnSign: z.string().describe("O signo em que Saturno estava no nascimento."),
    saturnInterpretation: z.string().describe("Uma interpretação poética e profunda da influência de Saturno no mapa do consulente."),
    uranusSign: z.string().describe("O signo em que Urano estava no nascimento."),
    uranusInterpretation: z.string().describe("Uma interpretação poética e profunda da influência de Urano no mapa do consulente."),
    neptuneSign: z.string().describe("O signo em que Netuno estava no nascimento."),
    neptuneInterpretation: z.string().describe("Uma interpretação poética e profunda da influência de Netuno no mapa do consulente."),
    plutoSign: z.string().describe("O signo em que Plutão estava no nascimento."),
    plutoInterpretation: z.string().describe("Uma interpretação poética e profunda da influência de Plutão no mapa do consulente."),
  }).describe("Uma análise dos aspectos planetários pessoais e sociais (Mercúrio, Vênus, Marte, Júpiter, Saturno, Urano, Netuno e Plutão) no mapa do consulente.")
});
export type AstrologicalInterpretationOutput = z.infer<typeof AstrologicalInterpretationOutputSchema>;


export async function generateAstrologicalInterpretation(input: AstrologicalInterpretationInput): Promise<AstrologicalInterpretationOutput> {
  return generateAstrologicalInterpretationFlow(input);
}


const interpretationPrompt = ai.definePrompt({
  name: 'astrologicalInterpretationPrompt',
  input: { schema: AstrologicalInterpretationInputSchema },
  output: { schema: AstrologicalInterpretationOutputSchema },
  prompt: `Você é uma astróloga experiente e sábia. Com base nos dados de nascimento fornecidos, sua primeira e mais importante tarefa é **calcular a configuração astrológica completa**. Depois, gere uma interpretação detalhada para o consulente. Seja profunda, mas clara.

**Dados do Consulente:**
- **Nome:** {{name}}
- **Data de Nascimento:** {{birthDate}}
- **Hora de Nascimento:** {{birthTime}}
- **Local de Nascimento:** {{birthLocation}}

**Sua Tarefa (em ordem):**

1.  **CÁLCULO OBRIGATÓRIO DA CONFIGURAÇÃO PRINCIPAL:**
    *   Com base nos dados fornecidos, determine o signo Solar, Lunar, Ascendente e a posição de todos os planetas (Mercúrio a Plutão). **Este é o passo mais crucial.**

2.  **Interpretar a Tríade Principal:**
    *   Forneça uma interpretação concisa (1-2 frases) para cada um dos signos calculados (Sol, Lua, Ascendente) sobre sua influência na personalidade.

3.  **Análise de Personalidade (SEJA DETALHISTA):**
    *   **Talentos e Pontos Fortes:** Liste de 3 a 4 talentos e pontos fortes chave, com base na configuração geral do mapa que você calculou. **Para cada ponto, escreva uma descrição elaborada e poética.**
    *   **Desafios e Lições de Vida:** Liste de 3 a 4 desafios principais e lições de vida que o mapa sugere. Incorpore sutilmente as influências de planetas geracionais (Urano, Netuno, Plutão) aqui, como desafios coletivos que o indivíduo precisa integrar. **Para cada ponto, escreva uma descrição elaborada e poética.**

4.  **Orientações e Previsões (SEJA DETALHISTA):**
    *   **Conselho Espiritual:** Escreva um parágrafo detalhado oferecendo um conselho para a jornada espiritual do consulente, integrando as energias dos signos principais.
    *   **Conselho Amoroso:** Com base no mapa, escreva um parágrafo detalhado sobre a vida amorosa do consulente, seus padrões e como encontrar harmonia nos relacionamentos.
    *   **Conselho de Trabalho:** Com base no mapa, escreva um parágrafo detalhado sobre a vocação, carreira e como o consulente pode encontrar satisfação profissional.
    *   **Previsão para o Futuro:** Escreva um parágrafo detalhado com uma visão geral sobre as tendências e oportunidades para o futuro próximo do consulente.

5.  **Interpretação das 12 Casas Astrológicas:**
    *   **REGRA INVIOLÁVEL:** Para cada uma das 12 casas, você DEVE seguir a ordem zodiacal exata, começando com o signo do Ascendente na Casa 1. Por exemplo, se o Ascendente calculado for Câncer, a Casa 1 OBRIGATÓRIAMENTE será Câncer, a Casa 2 será Leão, a Casa 3 será Virgem, e assim por diante, sem exceções.
    *   Gere uma interpretação detalhada para CADA UMA das 12 casas simuladas.
    *   Para cada casa, mencione o signo que a rege e escreva um parágrafo explicando como a energia desse signo influencia a área da vida correspondente (Casa 1: Personalidade, Casa 2: Finanças, etc.).

6.  **Análise de Aspectos Planetários (TODOS OS PLANETAS):**
    *   Determine a posição de Mercúrio, Vênus, Marte, Júpiter, Saturno, Urano, Netuno e Plutão para a data de nascimento.
    *   Gere uma interpretação poética e significativa para a influência de CADA um desses planetas no mapa do consulente.

Execute a análise completa e detalhada, começando pelo cálculo preciso da configuração astral.
`,
});

const generateAstrologicalInterpretationFlow = ai.defineFlow(
  {
    name: 'generateAstrologicalInterpretationFlow',
    inputSchema: AstrologicalInterpretationInputSchema,
    outputSchema: AstrologicalInterpretationOutputSchema,
  },
  async (input) => {
    const { output } = await interpretationPrompt(input);
    if (!output) {
      throw new Error("A IA não conseguiu gerar uma interpretação astrológica.");
    }
    return output;
  }
);
