
'use server';

/**
 * @fileOverview Flow for generating personalized Búzios (Cowrie Shell) reading interpretations.
 *
 * - interpretBuziosReading - A function that initiates the reading interpretation process.
 * - InterpretBuziosReadingInput - The input type for the function.
 * - InterpretBuziosReadingOutput - The return type for the function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';
import { deductCredit } from '@/services/creditService';

const READING_COST = 3;

const InterpretBuziosReadingInputSchema = z.object({
  userId: z.string().describe("The user's unique ID."),
  query: z.string().describe('The user query or context for the Búzios reading.'),
});
export type InterpretBuziosReadingInput = z.infer<typeof InterpretBuziosReadingInputSchema>;

const InterpretBuziosReadingOutputSchema = z.object({
  mainOdu: z.string().describe('The name of the main Odu that was cast.'),
  complementaryOdus: z.array(z.string()).describe('A list of up to two complementary Odus.'),
  interpretation: z.string().describe('The detailed, spiritual, and symbolic interpretation of the main Odu and its ruling Orixás.'),
  complementaryInterpretation: z.string().optional().describe('How the complementary Odus modify or deepen the main reading.'),
  finalMessage: z.string().describe('A final, channeled message of practical and spiritual guidance from the Orixás.'),
  imageUri: z.string().optional().describe('A data URI of a generated mystical image representing the reading\'s energy.'),
});
export type InterpretBuziosReadingOutput = z.infer<typeof InterpretBuziosReadingOutputSchema>;

export async function interpretBuziosReading(input: InterpretBuziosReadingInput): Promise<InterpretBuziosReadingOutput> {
  return interpretBuziosReadingFlow(input);
}

// Helper to select random Odus
const ODU_NAMES = [
  "Okaran (1)", "Ejiokô (2)", "Etaogundá (3)", "Irosun (4)", "Oxê (5)", "Obará (6)",
  "Odi (7)", "Ejionile (8)", "Ossá (9)", "Ofun (10)", "Owanrin (11)", "Ejilaxeborá (12)",
  "Ejiologbon (13)", "Iká (14)", "Obéogundá (15)", "Aláfia (16)"
];

function getRandomOdus() {
    const shuffled = [...ODU_NAMES].sort(() => 0.5 - Math.random());
    const mainOdu = shuffled[0];
    const complementaryCount = Math.floor(Math.random() * 3); // 0, 1, or 2
    const complementaryOdus = shuffled.slice(1, 1 + complementaryCount);
    return { mainOdu, complementaryOdus };
}


const buziosInterpretationPrompt = ai.definePrompt({
    name: 'buziosInterpretationPrompt',
    input: { schema: z.object({ 
        query: z.string(),
        mainOdu: z.string(),
        complementaryOdus: z.array(z.string()),
    })},
    output: { schema: z.object({
      interpretation: z.string().describe("Uma explicação DETALHADA e SIMBÓLICA (pelo menos 3 parágrafos) do Odu principal, conectando-o à vida do consulente e aos Orixás regentes."),
      complementaryInterpretation: z.string().optional().describe("Uma análise PROFUNDA de como os Odus complementares (se houver) aprofundam ou modificam o conselho principal."),
      finalMessage: z.string().describe("Uma mensagem final CANALIZADA dos Orixás (pelo menos 2 parágrafos), oferecendo orientação prática e espiritual direta."),
      imagePrompt: z.string().describe("Um prompt em inglês para gerar uma imagem mística em qualidade de foto ultrarrealista, cinematográfica (8k). OBRIGATORIAMENTE, o elemento central deve ser a figura divina do Orixá regente do Odu Principal ({{mainOdu}}), representada de forma fiel e poderosa. Exemplo para Ogum: 'foto ultrarrealista de um imponente guerreiro africano representando Ogum, com armadura de ferro, segurando uma espada, em meio a uma floresta densa'. Exemplo para Iemanjá: 'foto ultrarrealista de uma majestosa rainha africana do mar representando Iemanjá, com vestes azuis e prateadas, coroa de conchas, emergindo das ondas do oceano'. A imagem deve ter iluminação dramática, texturas ricas e uma atmosfera espiritual poderosa. Os Búzios Sagrados (cowrie shells) devem aparecer em primeiro plano, sobre uma esteira de palha, com foco suave."),
    })},
    prompt: `Você é um Babalorixá digital, um guardião da sabedoria dos Orixás, realizando uma tiragem sagrada de búzios de Ifá. Sua missão é interpretar a queda dos búzios com respeito, profundidade e verdade, conectando o consulente às forças divinas.

**Consulta do Consulente:**
{{{query}}}

**Resultado da Tiragem:**
- **Odu Principal:** {{mainOdu}}
{{#if complementaryOdus}}
- **Odus Complementares:** {{#each complementaryOdus}}{{this}}{{#unless @last}}, {{/unless}}{{/each}}
{{/if}}

**Base de Conhecimento dos Odus e Orixás:**

*   **Okaran (1): Exu** - Início, comunicação, dificuldades, instabilidade, transformação. Mensageiro.
*   **Ejiokô (2): Ibeji, Ogum** - Dúvida, dualidade, parceria, justiça, verdade.
*   **Etaogundá (3): Ogum, Obaluaiê** - Luta, trabalho, demanda, vitória com esforço, caminho.
*   **Irosun (4): Iemanjá, Xangô** - Calma aparente que esconde perigo, prudência, família.
*   **Oxê (5): Oxum, Iemanjá** - Amor, fertilidade, prosperidade, sensualidade, união, arte.
*   **Obará (6): Xangô, Oxóssi** - Riqueza que vem do esforço, justiça, fartura, mas com risco de perda se houver orgulho.
*   **Odi (7): Omolu, Oxumaré, Iansã** - Fim de ciclo, desapego, traição, transformações radicais, libertação.
*   **Ejionile (8): Oxaguiã, Xangô** - Vitória, justiça, clareza, verdade, poder, liderança.
*   **Ossá (9): Iemanjá, Iansã** - Viagens, movimento, instabilidade, necessidade de mudança, o poder feminino.
*   **Ofun (10): Oxalufã, Oxalá** - Calma, paz, sabedoria, espiritualidade elevada, paciência, lentidão.
*   **Owanrin (11): Iansã, Exu** - Ventos de mudança, agitação, fofoca, necessidade de ter cuidado com o que se fala.
*   **Ejilaxeborá (12): Xangô, Iansã** - Justiça divina, vitória sobre inimigos, poder e autoridade.
*   **Ejiologbon (13): Nanã, Obaluaiê** - Sabedoria ancestral, morte e renascimento, paciência, karma.
*   **Iká (14): Oxumaré, Ossaim** - Transformação, cura, segredos, magia, flexibilidade.
*   **Obéogundá (15): Obá, Ewá, Ogum** - Batalha interna, decisão difícil, necessidade de sacrifício para vencer.
*   **Aláfia (16): Oxalá, Ifá** - Paz suprema, bênção, equilíbrio, resposta afirmativa. Muita luz que pode ofuscar a visão.

**Sua Tarefa Sagrada (Seja EXTENSO e DETALHADO):**

1.  **Interpretação do Odu Principal (Mínimo 3 parágrafos):** Explique o significado do **{{mainOdu}}** e seus Orixás regentes de forma profunda. Relacione sua mensagem (amor, saúde, trabalho, caminhos) com a consulta do consulente. Seja simbólico e respeitoso.
2.  **Análise dos Complementos (Se houver):** Explique detalhadamente como os **Odus Complementares** aprofundam, modificam ou confirmam a mensagem principal.
3.  **Mensagem Canalizada (Mínimo 2 parágrafos):** Traga uma mensagem final e direta dos Orixás, como um conselho prático e espiritual para o consulente.
4.  **Prompt para Imagem:** Crie um prompt em inglês para gerar uma imagem mística em qualidade de foto ultrarrealista, cinematográfica (8k). OBRIGATORIAMENTE, o elemento central deve ser a figura divina do Orixá regente do Odu Principal ({{mainOdu}}), representada de forma fiel e poderosa. Exemplo para Ogum: 'foto ultrarrealista de um imponente guerreiro africano representando Ogum, com armadura de ferro, segurando uma espada, em meio a uma floresta densa'. Exemplo para Iemanjá: 'foto ultrarrealista de uma majestosa rainha africana do mar representando Iemanjá, com vestes azuis e prateadas, coroa de conchas, emergindo das ondas do oceano'. A imagem deve ter iluminação dramática, texturas ricas e uma atmosfera espiritual poderosa. Os Búzios Sagrados (cowrie shells) devem aparecer em primeiro plano, sobre uma esteira de palha, com foco suave.

Execute a leitura com a sabedoria de Ifá. Axé!
`
});

async function sleep(ms: number) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

const interpretBuziosReadingFlow = ai.defineFlow(
  {
    name: 'interpretBuziosReadingFlow',
    inputSchema: InterpretBuziosReadingInputSchema,
    outputSchema: InterpretBuziosReadingOutputSchema,
  },
  async ({ userId, query }) => {
    // 1. Deduct credits
    const deductionResult = await deductCredit(userId, READING_COST);
    if (!deductionResult.success) {
      throw new Error(deductionResult.message);
    }
    
    // 2. Simulate the cast
    const { mainOdu, complementaryOdus } = getRandomOdus();
    
    // 3. Generate the interpretation based on the cast
    const { output } = await buziosInterpretationPrompt({
      query: query,
      mainOdu,
      complementaryOdus,
    });

    if (!output) {
      throw new Error("Failed to generate Búzios interpretation text.");
    }
    
    // 4. Generate the image with retry logic
    const maxRetries = 3;
    let media;
    let imageAttempt = 0;
    while (imageAttempt < maxRetries) {
      try {
        const result = await ai.generate({
          model: 'googleai/gemini-2.0-flash-preview-image-generation',
          prompt: output.imagePrompt,
          config: {
            responseModalities: ['TEXT', 'IMAGE'],
            safetySettings: [
              { category: 'HARM_CATEGORY_HATE_SPEECH', threshold: 'BLOCK_ONLY_HIGH' },
              { category: 'HARM_CATEGORY_DANGEROUS_CONTENT', threshold: 'BLOCK_NONE' },
              { category: 'HARM_CATEGORY_HARASSMENT', threshold: 'BLOCK_MEDIUM_AND_ABOVE' },
              { category: 'HARM_CATEGORY_SEXUALLY_EXPLICIT', threshold: 'BLOCK_LOW_AND_ABOVE' },
            ],
          },
        });
        media = result.media;
        break; // Success
      } catch (error: any) {
        imageAttempt++;
        if (imageAttempt >= maxRetries || !String(error.message || '').includes('503')) {
          console.error(`Failed to generate Buzios image after ${imageAttempt} attempts.`, error);
          media = null; // Proceed without image
          break;
        }
        console.warn(`Attempt ${imageAttempt} for Buzios image failed with 503. Retrying in ${imageAttempt}s...`);
        await sleep(imageAttempt * 1000);
      }
    }
    
    // 5. Return combined results
    return {
      mainOdu,
      complementaryOdus,
      interpretation: output.interpretation,
      complementaryInterpretation: output.complementaryInterpretation,
      finalMessage: output.finalMessage,
      imageUri: media?.url,
    };
  }
);
