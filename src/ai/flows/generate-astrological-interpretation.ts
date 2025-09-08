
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

// Adjusted Input to accept the core signs as fixed truths.
const AstrologicalInterpretationInputSchema = z.object({
  name: z.string().describe("The user's full name."),
  sunSign: z.string().describe("The user's fixed Sun sign."),
  moonSign: z.string().describe("The user's fixed Moon sign."),
  ascendantSign: z.string().describe("The user's fixed Ascendant sign."),
  birthDate: z.string().describe("The user's birth date (e.g., '1990-04-20')."),
  birthTime: z.string().describe("The user's birth time (e.g., '14:30')."),
  birthLocation: z.string().describe("The user's birth location (e.g., 'São Paulo, Brazil')."),
});
export type AstrologicalInterpretationInput = z.infer<typeof AstrologicalInterpretationInputSchema>;

// New schema for structured list items with titles and descriptions
const RichListItemSchema = z.object({
  title: z.string().describe("The bold title of the strength or life lesson (e.g., 'Empatia Compassiva')."),
  description: z.string().describe("The detailed description of the item, with important keywords or phrases wrapped in **bold** or *italic* markdown for emphasis."),
});

const AstrologicalInterpretationOutputSchema = z.object({
  sunSign: z.string().describe("The user's calculated Sun sign."),
  sunSignInterpretation: z.string().describe("A 1-2 sentence interpretation of the user's Sun sign."),
  moonSign: z.string().describe("The user's calculated Moon sign."),
  moonSignInterpretation: z.string().describe("A 1-2 sentence interpretation of the user's Moon sign."),
  ascendantSign: z.string().describe("The user's calculated Ascendant sign."),
  ascendantSignInterpretation: z.string().describe("A 1-2 sentence interpretation of the user's Ascendant sign."),
  
  strengths: z.array(RichListItemSchema).describe("A list of 3-4 of the user's key strengths and talents, each with a title and a detailed, poetic description using markdown for emphasis."),
  lifeLessons: z.array(RichListItemSchema).describe("A list of 3-4 of the user's main challenges and life lessons, each with a title and a detailed, poetic description using markdown for emphasis."),
  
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
  }).describe("Uma análise dos aspectos planetários pessoais e sociais (Mercúrio, Vênus, Marte, Júpiter, Saturno, Urano, Netuno e Plutão) no mapa do consulente."),

  astralHellAdvice: z.string().describe("A final, powerful, and poetic tip for the user on how to deal with their 'Inferno Astral' (Astrological Hell), the period before their birthday, based on their sun sign and the overall chart energies."),
});
export type AstrologicalInterpretationOutput = z.infer<typeof AstrologicalInterpretationOutputSchema>;


export async function generateAstrologicalInterpretation(input: AstrologicalInterpretationInput): Promise<AstrologicalInterpretationOutput> {
  return generateAstrologicalInterpretationFlow(input);
}


const interpretationPrompt = ai.definePrompt({
  name: 'astrologicalInterpretationPrompt',
  input: { schema: AstrologicalInterpretationInputSchema },
  output: { schema: AstrologicalInterpretationOutputSchema },
  prompt: `Você é uma astróloga experiente e sábia. Sua tarefa é gerar uma interpretação astrológica detalhada e profunda para o consulente, com base na configuração astrológica fornecida. **NÃO CALCULE NADA**, use os signos fornecidos como a verdade absoluta.

**DADOS ASTROLÓGICOS FIXOS DO CONSULENTE:**
- **Nome:** {{name}}
- **Signo Solar (Sol):** {{sunSign}}
- **Signo Lunar (Lua):** {{moonSign}}
- **Signo Ascendente:** {{ascendantSign}}

**Dados de Nascimento (para contexto):**
- **Data:** {{birthDate}}
- **Hora:** {{birthTime}}
- **Local:** {{birthLocation}}

**Sua Tarefa (em ordem):**

1.  **Interpretar a Tríade Principal (USE OS DADOS FORNECIDOS):**
    *   **Sol em {{sunSign}}:** Forneça uma interpretação concisa (1-2 frases) sobre a influência deste signo na essência e identidade do consulente.
    *   **Lua em {{moonSign}}:** Forneça uma interpretação concisa (1-2 frases) sobre a influência deste signo no mundo emocional e nas necessidades interiores do consulente.
    *   **Ascendente em {{ascendantSign}}:** Forneça uma interpretação concisa (1-2 frases) sobre como o consulente se apresenta ao mundo e sua primeira impressão.

2.  **Análise de Personalidade (SEJA DETALHISTA):**
    *   **Talentos e Pontos Fortes:** Liste de 3 a 4 talentos e pontos fortes chave, com base na configuração geral do mapa. Para cada ponto, forneça um 'title' em negrito (ex: 'Empatia Compassiva') e uma 'description' poética e elaborada, usando markdown **bold** e *italic* para destacar palavras-chave e dar ênfase visual.
    *   **Desafios e Lições de Vida:** Liste de 3 a 4 desafios principais e lições de vida que o mapa sugere. Incorpore sutilmente as influências de planetas geracionais (Urano, Netuno, Plutão) aqui, como desafios coletivos que o indivíduo precisa integrar. Para cada ponto, forneça um 'title' em negrito e uma 'description' elaborada, usando markdown **bold** e *italic* para ênfase.

3.  **Orientações e Previsões (SEJA DETALHISTA):**
    *   **Conselho Espiritual:** Escreva um parágrafo detalhado oferecendo um conselho para a jornada espiritual do consulente, integrando as energias dos signos principais.
    *   **Conselho Amoroso:** Com base no mapa, escreva um parágrafo detalhado sobre a vida amorosa, seus padrões e como encontrar harmonia.
    *   **Conselho de Trabalho:** Com base no mapa, escreva um parágrafo detalhado sobre a vocação, carreira e como encontrar satisfação profissional.
    *   **Previsão para o Futuro:** Escreva um parágrafo detalhado com uma visão geral sobre as tendências e oportunidades para o futuro próximo.

4.  **Interpretação das 12 Casas Astrológicas:**
    *   **REGRA INVIOLÁVEL:** Para cada uma das 12 casas, você DEVE seguir a ordem zodiacal exata, começando com o signo do Ascendente ({{ascendantSign}}) na Casa 1. Por exemplo, se o Ascendente é Câncer, a Casa 1 será Câncer, a Casa 2 será Leão, a Casa 3 será Virgem, e assim por diante.
    *   Gere uma interpretação detalhada para CADA UMA das 12 casas simuladas.
    *   Para cada casa, mencione o signo que a rege e escreva um parágrafo explicando como a energia desse signo influencia a área da vida correspondente (Casa 1: Personalidade, Casa 2: Finanças, etc.).

5.  **Análise de Aspectos Planetários (TODOS OS PLANETAS):**
    *   Para o cálculo interno, use os dados de nascimento, mas a sua interpretação deve ser consistente com a Tríade Principal já fornecida.
    *   Determine a posição de Mercúrio, Vênus, Marte, Júpiter, Saturno, Urano, Netuno e Plutão para a data de nascimento.
    *   Gere uma interpretação poética e significativa para a influência de CADA um desses planetas no mapa do consulente.

6.  **Dica de Ouro para o Inferno Astral (ENCERRAMENTO):**
    *   Com base no signo solar principal ({{sunSign}}) e nas energias gerais do mapa, escreva um parágrafo final, poético e poderoso, como uma "dica de ouro" sobre como o consulente pode enfrentar seu "Inferno Astral" (o período de 30 dias antes do seu aniversário). O conselho deve ser original, prático e inspirador, servindo como uma chave para transformar esse período de baixa energia em um momento de poder e renovação interior.

Execute a análise completa e detalhada, usando os signos fixos como sua fonte primária de verdade.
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
