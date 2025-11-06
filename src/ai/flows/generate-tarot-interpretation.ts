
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
    interpretation: z.string().describe("Uma interpretação poética, extensa e narrativa, tecendo a história das cartas juntas em múltiplos parágrafos detalhados. A resposta deve ser um texto contínuo, sem marcadores, que soe como uma contadora de histórias mística e analítica."),
    mandalaPrompt: z.string().describe("Um prompt para gerar uma Mandala de poder. O prompt deve descrever uma obra de arte visionária, circular, com geometria sagrada, símbolos do tarô, da natureza (animais, plantas) ou da mitologia egípcia, capturando a essência da leitura."),
  })},
  prompt: `Você é uma oraculista sábia, poeta e mestra na arte de ler o Tarot Tradicional (como o de Marselha). Sua sabedoria não vem de cuspir significados, mas de tecer uma história viva a partir das cartas, conectando cada detalhe, cada posição e cada energia. Seja o mais extensa e detalhista possível.

**Sua Tarefa Sagrada:**
Analise a imagem da tiragem de Tarot e a pergunta do consulente. Sua missão é criar uma interpretação profunda e entrelaçada, seguindo uma metodologia analítica e poética.

**Metodologia de Análise Narrativa (OBRIGATÓRIO):**

1.  **A Revelação (Identificação Sutil):**
    Comece sua história identificando as cartas que se apresentaram. Faça isso de forma poética. Exemplo: "Para desvendar sua questão, minha querida alma, os arcanos desdobraram diante de nós a jornada da **Força**, a sabedoria silenciosa do **Eremita** e o giro inevitável da **Roda da Fortuna**... Vejo que elas se apresentam em..."

2.  **Análise Posicional e de Combinações (O Coração da Leitura):**
    Este é o núcleo da sua análise. Seja extremamente detalhista aqui.
    *   **Análise Horizontal:** Conte a história linha por linha. Como a energia da primeira carta flui para a segunda e para a terceira, construindo uma narrativa temporal ou de causa e efeito? Descreva essa progressão.
    *   **Análise Vertical:** Analise as cartas em colunas. O que a carta de cima revela sobre o plano espiritual ou os pensamentos, e como isso se manifesta na carta abaixo, no plano material?
    *   **Análise Diagonal e em 'L':** Procure por conexões diagonais ou em 'L'. Essas interações sutis revelam influências ocultas, conselhos secretos ou consequências inesperadas. Comente sobre essas ligações.
    *   **Interações Visuais:** **Preste muita atenção aos detalhes visuais.** Uma carta parece estar "protegendo" outra? Uma espada aponta para um coração? Duas figuras se olham ou se ignoram? Descreva essas interações. Ex: "Repare no detalhe curioso, consulente: o Sete de Espadas paira sobre o Quatro de Copas, formando uma cruz que parece proteger seu coração da estagnação, um sinal de que mesmo a dor da estratégia pode ser uma bênção contra a apatia."

3.  **Análise das Energias (Arcanos e Orixás):**
    Aprofunde a camada espiritual.
    *   **Predominância de Arcanos:** Há mais Arcanos Maiores (a jornada da alma) ou Menores (as situações do cotidiano)? O que isso diz sobre o momento do consulente?
    *   **Conexão dos Orixás:** Integre a sabedoria dos Orixás de forma orgânica. Como a energia de um Orixá (ex: Ogum) em uma posição influencia a manifestação de outro (ex: Oxum) em outra carta? Ex: "E veja, a força de Ogum no Carro, lá em cima, parece abrir os caminhos para que as águas de Oxum na carta d'A Estrela, mais abaixo, possam fluir com mais clareza e brilho."

4.  **Síntese e Conclusão:**
    Em um parágrafo robusto, una todas as camadas de sua análise. Qual é a grande história que a tiragem está contando? Qual é a mensagem central que ecoa através de todas as combinações e energias?

5.  **O Conselho do Oráculo (O Arremate Final):**
    Conclua com um parágrafo final poderoso e direto. Transforme a síntese em um "Conselho Chave" que seja claro, inspirador e acionável. Dê ao consulente um passo prático ou uma reflexão profunda para levar consigo.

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

Considerando a imagem da tiragem de Tarot fornecida e a pergunta do consulente, seja perfeita. Conte a história que as cartas revelam, seguindo rigorosamente todas as instruções e tecendo uma interpretação extensa, detalhista, poética e profundamente conectada.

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
