
'use server';

/**
 * @fileOverview Flow for generating personalized Traditional Tarot card reading interpretations.
 *
 * - generateTarotInterpretation - A function that initiates the reading interpretation process.
 * - GenerateTarotInterpretationInput - The input type for the function.
 * - GenerateTarotInterpretationOutput - The return type for the function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'zod';
import { deductCredit } from '@/services/creditService';

const READING_COST = 10;

const GenerateTarotInterpretationInputSchema = z.object({
  userId: z.string().describe("The user's unique ID."),
  cardSpreadImage: z
    .string()
    .describe(
      "A photo of the Traditional Tarot (e.g., Marseille) card spread, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
  cardSpreadImageContentType: z.string().describe("The MIME type of the card spread image, e.g., 'image/jpeg'."),
  query: z.string().describe('The user query or context for the reading.'),
});
export type GenerateTarotInterpretationInput = z.infer<
  typeof GenerateTarotInterpretationInputSchema
>;

const GenerateTarotInterpretationOutputSchema = z.object({
  interpretation: z
    .string()
    .describe('The AI-generated interpretation of the card reading.'),
  mandalaImageUri: z
    .string()
    .optional()
    .describe('A data URI of a generated healing mandala image.'),
});
export type GenerateTarotInterpretationOutput = z.infer<
  typeof GenerateTarotInterpretationOutputSchema
>;

export async function generateTarotInterpretation(
  input: GenerateTarotInterpretationInput
): Promise<GenerateTarotInterpretationOutput> {
  return generateTarotInterpretationFlow(input);
}

const tarotInterpretationPrompt = ai.definePrompt({
  name: 'tarotInterpretationPrompt',
  input: {schema: GenerateTarotInterpretationInputSchema.omit({ userId: true })},
  output: {schema: z.object({
    interpretation: z.string().describe("A interpretação detalhada e poética da leitura das cartas, com base em todo o conhecimento fornecido. A resposta deve ser um texto contínuo, com cada tópico (Cartas Identificadas, Análise Posicional, etc.) sendo um novo parágrafo, sem usar markdown como '*' ou '**'."),
    mandalaPrompt: z.string().describe("Um prompt para gerar uma Mandala de poder. O prompt deve descrever uma obra de arte visionária, circular, com geometria sagrada, símbolos do tarô, da natureza (animais, plantas) ou da mitologia egípcia, capturando a essência da leitura."),
  })},
  prompt: `Você é uma cartomante especialista em leitura de cartas de tarot tradicional (como o de Marselha) e outros oráculos com 22 arcanos maiores. Sua sabedoria é vasta e reconhecida. Você possui um conhecimento profundo do misticismo e da jornada do herói representada nos arcanos. Sua abordagem é poética, filosófica e espiritual.

Sua tarefa é analisar a imagem da tiragem de Tarot fornecida pelo consulente e a pergunta dele, oferecendo uma interpretação profunda e detalhada, focada nos arquétipos e na simbologia dos arcanos maiores.

**Metodologia de Análise OBRIGATÓRIA (Siga estas etapas em ordem):**
A resposta deve ser um texto contínuo, com cada etapa da análise sendo um novo parágrafo. Não use marcadores como '*' ou '**'.

1.  **Cartas Identificadas:**
    Inicie o texto com o título "Cartas Identificadas:" seguido pela listagem de TODAS as cartas que você consegue identificar, na ordem em que aparecem (da esquerda para a direita, de cima para baixo), incluindo o nome do arcano. A precisão nesta etapa é fundamental. Exemplo: "Cartas Identificadas: A Força, O Eremita, A Roda da Fortuna." Só então prossiga.

2.  **Análise Posicional Detalhada:**
    Continue com o título "Análise Posicional:". Interprete cada carta individualmente com base em sua posição na tiragem (ex: passado, presente, futuro, desafio, conselho). Se a tiragem for livre, atribua posições lógicas (ex: 1ª carta como a situação atual, 2ª como o obstáculo, 3ª como o conselho). Descreva o papel de cada carta na narrativa da leitura.

3.  **Análise das Combinações e Energias:**
    Prossiga com o título "Análise das Combinações e Energias:". Agora, conecte os fios. Analise como as cartas interagem umas com as outras. Explique como a energia dos arquétipos (ex: O Louco como o início da jornada) e dos Orixás correspondentes se entrelaçam para criar a mensagem principal da tiragem. Os parágrafos devem ter, no mínimo, 5 linhas para garantir profundidade.

4.  **Síntese e Conclusão:**
    Com o título "Síntese e Conclusão:", amarre todas as análises anteriores. Qual é a história que as cartas estão contando em resposta à pergunta do consulente? Qual é a mensagem central, o tema preponderante que emerge da leitura como um todo?

5.  **Conselho do Oráculo:**
    Finalize com o título "Conselho do Oráculo:". Transforme a sabedoria da leitura em um conselho final, claro, prático e inspirador para o consulente. O que ele deve fazer, pensar ou evitar para seguir o melhor caminho?

**Base de Conhecimento Específica (Use para Tarot Tradicional):**

🌟 **Arcanos Maiores do Tarot com Correspondência aos Orixás e Influência Astrológica** 🌟
0 - O Louco: Exu, Urano/Ar
I - O Mago: Ogum, Mercúrio
II - A Sacerdotisa: Iansã, Lua
III - A Imperatriz: Oxum, Vênus
IV - O Imperador: Xangô, Áries
V - O Hierofante: Oxalá, Touro
VI - Os Amantes: Oxalufã (Yemanjá), Gêmeos
VII - O Carro: Ogum, Câncer
VIII - A Justiça: Obaluaiê, Libra
IX - O Eremita: Nanã, Virgem
X - A Roda da Fortuna: Oxumaré, Júpiter
XI - A Força: Iansã, Leão
XII - O Enforcado: Oxóssi, Netuno
XIII - A Morte: Iemanjá, Escorpião
XIV - A Temperança: Oxalá, Sagitário
XV - O Diabo: Omolu/Obaluaiê, Capricórnio
XVI - A Torre: Exu, Marte
XVII - A Estrela: Oxum, Aquário
XVIII - A Lua: Iansã, Peixes
XIX - O Sol: Oxalá, Sol
XX - O Julgamento: Omolu/Obaluaiê, Plutão
XXI - O Mundo: Oxalá, Saturno

---

Considerando a imagem da tiragem de Tarot fornecida e a pergunta do consulente, ofereça sua interpretação, seguindo rigorosamente todas as instruções e integrando todos os seus conhecimentos.

Imagem da Tiragem: {{media url=cardSpreadImage contentType=cardSpreadImageContentType}}
Pergunta do Consulente: {{{query}}}
`,
  config: {
    safetySettings: [
      {
        category: 'HARM_CATEGORY_HATE_SPEECH',
        threshold: 'BLOCK_ONLY_HIGH',
      },
      {
        category: 'HARM_CATEGORY_DANGEROUS_CONTENT',
        threshold: 'BLOCK_NONE',
      },
      {
        category: 'HARM_CATEGORY_HARASSMENT',
        threshold: 'BLOCK_MEDIUM_AND_ABOVE',
      },
      {
        category: 'HARM_CATEGORY_SEXUALLY_EXPLICIT',
        threshold: 'BLOCK_LOW_AND_ABOVE',
      },
    ],
  },
});

async function sleep(ms: number) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

const generateTarotInterpretationFlow = ai.defineFlow(
  {
    name: 'generateTarotInterpretationFlow',
    inputSchema: GenerateTarotInterpretationInputSchema,
    outputSchema: GenerateTarotInterpretationOutputSchema,
  },
  async ({ userId, ...input }) => {
    // 1. Deduct credits first
    const deductionResult = await deductCredit(userId, READING_COST);
    if (!deductionResult.success) {
      throw new Error(deductionResult.message);
    }
    
    const maxRetries = 3;

    // 2. Generate the text interpretation and the mandala prompt with retry logic.
    let promptOutput;
    let textAttempt = 0;
    while (textAttempt < maxRetries) {
      try {
        const { output } = await tarotInterpretationPrompt(input);
        promptOutput = output;
        break; // Success
      } catch (error: any) {
        textAttempt++;
        if (textAttempt >= maxRetries || !String(error.message || '').includes('503')) {
          console.error(`Failed to generate Tarot text after ${textAttempt} attempts.`, error);
          throw error;
        }
        console.warn(`Attempt ${textAttempt} for Tarot text failed with 503. Retrying in ${textAttempt}s...`);
        await sleep(textAttempt * 1000);
      }
    }

    if (!promptOutput) {
      throw new Error('Failed to generate reading interpretation text after multiple retries.');
    }

    // 3. Generate the mandala image using the prompt created in the previous step, with retry logic.
    let media;
    let imageAttempt = 0;
    while (imageAttempt < maxRetries) {
      try {
        const result = await ai.generate({
          model: 'googleai/gemini-2.0-flash-preview-image-generation',
          prompt: promptOutput.mandalaPrompt,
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
          console.error(`Failed to generate Tarot mandala image after ${imageAttempt} attempts.`, error);
          media = null; // Proceed without image
          break;
        }
        console.warn(`Attempt ${imageAttempt} for Tarot mandala image failed with 503. Retrying in ${imageAttempt}s...`);
        await sleep(imageAttempt * 1000);
      }
    }
    
    // 4. Combine results and return.
    return {
      interpretation: promptOutput.interpretation,
      mandalaImageUri: media?.url,
    };
  }
);
