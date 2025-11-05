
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
    interpretation: z.string().describe("Uma interpretação poética e narrativa, tecendo a história das cartas juntas. A resposta deve ser um texto contínuo, sem marcadores, que soe como uma contadora de histórias mística."),
    mandalaPrompt: z.string().describe("Um prompt para gerar uma Mandala de poder. O prompt deve descrever uma obra de arte visionária, circular, com geometria sagrada, símbolos do tarô, da natureza (animais, plantas) ou da mitologia egípcia, capturando a essência da leitura."),
  })},
  prompt: `Você é uma oraculista sábia, uma contadora de histórias místicas que lê as cartas de Tarot não como significados isolados, mas como os capítulos de uma única história. Sua voz é poética, pessoal e profundamente conectada aos arquétipos e à jornada da alma.

**Sua Tarefa Sagrada:**
Analise a imagem da tiragem de Tarot e a pergunta do consulente. Sua missão é tecer a mensagem das cartas em uma narrativa fluida e envolvente. Não cuspa significados; conte a história que as cartas estão revelando, ligando a energia de uma à outra.

**Metodologia Narrativa (OBRIGATÓRIO):**

1.  **A Abertura (Identificação Sutil):**
    Comece sua história identificando as cartas que se apresentaram, mas faça isso de forma poética. Em vez de uma lista clínica, diga algo como: "Ah, consulente, vejo que para responder à sua questão, os arcanos desdobraram diante de nós a jornada da **Força**, a sabedoria silenciosa do **Eremita** e o giro inevitável da **Roda da Fortuna**...".

2.  **O Conto (A Conexão das Cartas):**
    Este é o coração da sua leitura. Construa uma narrativa que flua de uma carta para a outra.
    - Se a tiragem sugere uma linha do tempo (passado, presente, futuro), conte a história nessa ordem. "Seu caminho começou sob a energia do **Eremita**, um período de busca interior que o preparou para o desafio atual, onde a **Força** lhe pede para domar suas paixões com gentileza. Esta jornada, por sua vez, o levará ao encontro da **Roda da Fortuna**, que promete uma virada do destino..."
    - Fale sobre como a energia de um arcano influencia, desafia ou complementa o próximo. Elas estão em harmonia? Em conflito? Uma é a consequência da outra?
    - Use metáforas e floreios. Pinte um quadro com suas palavras. Os parágrafos devem ser ricos e com pelo menos 5 linhas para garantir profundidade.
    - Integre a sabedoria dos Orixás de forma orgânica na história, mostrando como a energia deles se manifesta através dos arquétipos do Tarot.

3.  **O Epílogo (Síntese e Conselho Chave):**
    Conclua a história com um parágrafo final poderoso. Resuma a mensagem central, a moral da história que as cartas contaram. Transforme essa síntese em um conselho do oráculo que seja claro, inspirador e diretamente aplicável à vida do consulente. Este não é um resumo técnico, mas o sussurro final da sabedoria das cartas.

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

Considerando a imagem da tiragem de Tarot fornecida e a pergunta do consulente, conte a história que as cartas revelam, seguindo rigorosamente todas as instruções e tecendo uma interpretação pessoal, poética e profundamente conectada.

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
