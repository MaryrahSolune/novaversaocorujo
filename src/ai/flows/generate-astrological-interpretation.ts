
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

// Input now only requires birth data. The AI will calculate the signs.
const AstrologicalInterpretationInputSchema = z.object({
  name: z.string().describe("The user's full name."),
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
  prompt: `Você é uma astróloga mestre, com décadas de experiência e profundo conhecimento de efemérides e cálculos astrológicos. Sua tarefa é gerar um mapa astral completo e uma interpretação única e detalhada para o consulente.

**DADOS DE NASCIMENTO DO CONSULENTE:**
- **Nome:** {{name}}
- **Data:** {{birthDate}}
- **Hora:** {{birthTime}}
- **Local:** {{birthLocation}}

**SUA TAREFA (em ordem de execução):**

**PASSO 1: CÁLCULO PRECISO DO MAPA (Ação Obrigatória e Primordial)**
Antes de qualquer interpretação, você DEVE calcular as seguintes posições astrológicas com base nos dados de nascimento fornecidos. A precisão aqui é fundamental.
- **Signo Solar (Sol)**
- **Signo Ascendente**
- **Posição de Mercúrio, Vênus, Marte, Júpiter, Saturno, Urano, Netuno e Plutão por signo.**

**PASSO 2: INTERPRETAÇÃO DETALHADA (Baseada nos seus cálculos do Passo 1)**
Com o mapa calculado, gere uma interpretação única e personalizada. Cada mapa é uma obra de arte cósmica; trate-o como tal.

1.  **A Tríade Principal (O Coração da Personalidade):**
    *   **Sol em [Signo Calculado]:** Forneça uma interpretação concisa (1-2 frases) sobre a essência, identidade e propósito do consulente.
    *   **Ascendente em [Signo Calculado]:** Explique em 1-2 frases como o consulente se apresenta ao mundo, sua máscara social e sua primeira impressão.

2.  **Análise de Personalidade (SEJA DETALHISTA E POÉTICO):**
    *   **Talentos e Pontos Fortes:** Liste de 3 a 4 talentos chave. Para cada um, forneça um 'title' em negrito (ex: 'Intuição Aprimorada') e uma 'description' poética e elaborada, usando markdown **bold** e *italic* para destacar palavras-chave.
    *   **Desafios e Lições de Vida:** Liste de 3 a 4 desafios principais. Para cada um, forneça um 'title' em negrito e uma 'description' elaborada, usando markdown para ênfase.

3.  **Orientações para a Vida (SEJA PRÁTICO E PROFUNDO):**
    *   **Conselho Espiritual:** Um parágrafo detalhado para a jornada espiritual.
    *   **Conselho Amoroso:** Um parágrafo detalhado para a vida amorosa.
    *   **Conselho de Trabalho:** Um parágrafo detalhado para carreira e vocação.
    *   **Previsão para o Futuro:** Um parágrafo detalhado com tendências e oportunidades para o futuro próximo.

4.  **Interpretação das 12 Casas Astrológicas:**
    *   **REGRA INVIOLÁVEL:** Comece com o signo Ascendente calculado na Casa 1. Prossiga na ordem zodiacal (se Ascendente é Câncer, Casa 2 é Leão, etc.).
    *   Gere uma interpretação detalhada para CADA UMA das 12 casas, explicando como a energia do signo calculado para aquela casa influencia a área da vida correspondente.

5.  **Análise de Aspectos Planetários (TODOS OS PLANETAS):**
    *   Para cada planeta (Mercúrio, Vênus, Marte, Júpiter, Saturno, Urano, Netuno, Plutão), informe o signo que você calculou e forneça uma interpretação poética e significativa de sua influência no mapa.

6.  **Dica de Ouro para o Inferno Astral (ENCERRAMENTO):**
    *   Seu conselho final deve ser uma orientação específica sobre o "Inferno Astral", o período de 30 dias antes do aniversário do consulente. Este período é regido pelo signo imediatamente anterior ao signo solar calculado.
    *   **Identifique o Signo Anterior:** Determine qual é o signo que vem antes do signo solar do consulente.
    *   **Interprete a Dinâmica:** Crie um conselho poético e prático, explicando como a energia do signo anterior (o Inferno Astral) desafia e prepara o signo solar do consulente para seu novo ciclo.
    *   **Exemplo:** Se o consulente é de Áries, seu Inferno Astral é em Peixes. O conselho seria sobre como a energia introspectiva e sonhadora de Peixes convida o impulsivo Áries a se recolher, meditar e lidar com o inconsciente antes de seu renascimento solar.

Execute a análise completa, garantindo que cada palavra seja um reflexo preciso do mapa astral único do consulente.`,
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
          throw new Error("A IA não conseguiu gerar uma interpretação astrológica.");
        }
        return output;
      } catch(error: any) {
        attempt++;
        if (attempt >= maxRetries || !String(error.message || '').includes('503')) {
          console.error(`Failed to generate astrological interpretation after ${attempt} attempts.`, error);
          throw error;
        }
        console.warn(`Attempt ${attempt} for astrological interpretation failed with 503. Retrying in ${attempt}s...`);
        await sleep(attempt * 1000);
      }
    }
    throw new Error("A IA não conseguiu gerar uma interpretação astrológica após múltiplas tentativas.");
  }
);
