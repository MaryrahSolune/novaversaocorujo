
'use server';
/**
 * @fileOverview Flow para interpretar sonhos, agora com um fluxo orquestrado
 * que primeiro deduz créditos e depois gera a interpretação com imagens.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import { searchDreamDictionary } from '@/services/dictionaryService';
import { deductCredit } from '@/services/creditService'; // Importa a função de dedução de crédito

const READING_COST = 2; // Custo da interpretação

export const InterpretDreamInputSchema = z.object({
  dreamDescription: z
    .string()
    .min(10, { message: 'A descrição do sonho deve ter pelo menos 10 caracteres.' })
    .describe('A detailed description of the dream provided by the user.'),
  userId: z.string().describe('The UID of the user requesting the interpretation.'),
});
export type InterpretDreamInput = z.infer<typeof InterpretDreamInputSchema>;

// Internal schema to extract keywords first
const KeywordExtractionSchema = z.object({
    keywords: z.array(z.string()).describe("A list of 1 to 3 of the most important and central nouns or symbols from the dream description. For example, for 'I dreamed of a black dog chasing a white cat', the keywords would be ['dog', 'cat']."),
});

// Internal schema that includes the dictionary content for the main prompt
const InternalPromptInputSchema = z.object({
    dreamDescription: z.string(),
    specificSymbolMeanings: z.string().describe("Specific meanings for symbols found in the user's dream, extracted from our private Dream Book. This provides a primary source of truth for the interpretation. If no symbols were found, this will contain a message indicating that."),
});

// Schema for the output of the main text-generation prompt
const DreamInterpretationWithPlaceholdersSchema = z.object({
  interpretationWithPlaceholders: z
    .string()
    .describe(
      "The dream interpretation text, with special placeholders like [GENERATE_IMAGE_HERE: \"A prompt for an image based on the preceding text.\"] where images should be inserted. Include 1-2 such placeholders."
    ),
});

// Schema for the individual processed output segments
const ProcessedStorySegmentSchema = z.union([
  z.object({ type: z.literal('text'), content: z.string() }),
  z.object({ type: z.literal('image'), dataUri: z.string(), alt: z.string() }),
]);
export type ProcessedStorySegment = z.infer<typeof ProcessedStorySegmentSchema>;

// Schema for the final output of the flow, containing both interpretation parts
export const InterpretDreamOutputSchema = z.object({
    storySegments: z.array(ProcessedStorySegmentSchema).describe("The main, narrative interpretation from the Prophet, broken into text and image segments."),
    dictionaryInterpretation: z.string().describe("The relevant entries found in the dream dictionary based on the user's dream description. This should be displayed separately."),
});
export type InterpretDreamOutput = z.infer<typeof InterpretDreamOutputSchema>;


// Esta é a nova função orquestradora que a página irá chamar
export async function interpretDream(input: InterpretDreamInput): Promise<InterpretDreamOutput> {
  return interpretDreamFlow(input);
}


// Prompt to extract keywords from the dream
const keywordExtractionPrompt = ai.definePrompt({
    name: 'extractKeywordsFromDream',
    input: { schema: z.object({ dreamDescription: z.string() }) },
    output: { schema: KeywordExtractionSchema },
    prompt: `Analise a seguinte descrição de sonho e extraia de 1 a 3 dos substantivos ou símbolos mais importantes e centrais. Por exemplo, para 'Sonhei com um cachorro preto correndo atrás de um gato branco', as palavras-chave seriam ['cachorro', 'gato'].

Sonho: {{{dreamDescription}}}`,
});

// Main prompt to interpret the dream, now using specific symbol meanings
const interpretDreamPrompt = ai.definePrompt({
  name: 'interpretDreamPrompt',
  input: { schema: InternalPromptInputSchema },
  output: { schema: DreamInterpretationWithPlaceholdersSchema },
  prompt: `Você é o Profeta, renomado por sua sabedoria divina concedida por Deus e por sua extraordinária habilidade em interpretar sonhos e visões.
  
  Um consulente descreveu um sonho e busca sua profunda e espiritual interpretação. Para esta tarefa, você deve usar duas fontes de conhecimento:
  1.  **O Livro dos Sonhos (Fonte Primária):** Use as seguintes definições como a fonte de verdade absoluta para os símbolos listados. A sua interpretação DEVE priorizar e integrar estes significados de forma central na sua análise. Se estiver escrito que nenhum símbolo foi encontrado, baseie-se apenas no seu conhecimento geral.
  2.  **Seu Conhecimento Geral:** Para símbolos não listados ou para conectar as ideias, use seu conhecimento geral sobre arquétipos e narrativas espirituais.

  **Definições do Livro dos Sonhos:**
  {{{specificSymbolMeanings}}}
  ---

  Com a iluminação que lhe foi outorgada, analise cuidadosamente os símbolos e o enredo do sonho do consulente. Revele seu significado oculto, as mensagens divinas ou os avisos que ele pode conter.

  Sua interpretação deve ser profunda, sábia, espiritual, poética e apresentada em parágrafos. Após alguns parágrafos, se sentir que uma imagem pode enriquecer a narrativa, insira um placeholder especial no seguinte formato:
  [GENERATE_IMAGE_HERE: "Um prompt conciso e vívido para uma imagem que ilustre o parágrafo ou conceito anterior."]
  Use este placeholder de 1 a 2 vezes no máximo.

  Apresente a interpretação de forma clara, respeitosa e encorajadora, como um verdadeiro profeta guiaria alguém em busca de entendimento.

  Sonho do Consulente:
  {{{dreamDescription}}}
  `,
  config: {
    safetySettings: [
      { category: 'HARM_CATEGORY_HATE_SPEECH', threshold: 'BLOCK_ONLY_HIGH' },
      { category: 'HARM_CATEGORY_DANGEROUS_CONTENT', threshold: 'BLOCK_NONE' },
      { category: 'HARM_CATEGORY_HARASSMENT', threshold: 'BLOCK_MEDIUM_AND_ABOVE' },
      { category: 'HARM_CATEGORY_SEXUALLY_EXPLICIT', threshold: 'BLOCK_LOW_AND_ABOVE' },
    ],
  },
});

const interpretDreamFlow = ai.defineFlow(
  {
    name: 'interpretDreamFlow',
    inputSchema: InterpretDreamInputSchema,
    outputSchema: InterpretDreamOutputSchema,
  },
  async ({ userId, dreamDescription }) => {

    // ETAPA 1: COBRANÇA
    const deductionResult = await deductCredit(userId, READING_COST);
    if (!deductionResult.success) {
      // Se a dedução falhar, o fluxo para e lança um erro que será capturado pela página.
      throw new Error(deductionResult.message);
    }
    
    // ETAPA 2: GERAÇÃO DE CONTEÚDO (só executa se a cobrança foi bem-sucedida)
    
    // Step 2.1: Use AI to extract keywords
    const { output: keywordOutput } = await keywordExtractionPrompt({ dreamDescription });
    const keywords = keywordOutput?.keywords || [];
    
    // Step 2.2: Search the dictionary with the extracted keywords
    const specificSymbolMeanings = await searchDreamDictionary(keywords);
    
    // Step 2.3: Generate the textual interpretation with image placeholders
    const { output: mainOutput } = await interpretDreamPrompt({
        dreamDescription,
        specificSymbolMeanings,
    });

    if (!mainOutput?.interpretationWithPlaceholders) {
      throw new Error('Failed to generate dream interpretation text.');
    }
    const interpretationWithPlaceholders = mainOutput.interpretationWithPlaceholders;

    // Step 2.4: Process the text to generate images
    const processedSegments: ProcessedStorySegment[] = [];
    const placeholderRegex = /\[GENERATE_IMAGE_HERE: "([^"]+)"\]/g;
    
    let lastIndex = 0;
    const imagePrompts: string[] = [];
    const textSegments: string[] = [];

    let match;
    while ((match = placeholderRegex.exec(interpretationWithPlaceholders)) !== null) {
      if (match.index > lastIndex) {
        textSegments.push(interpretationWithPlaceholders.substring(lastIndex, match.index).trim());
      }
      imagePrompts.push(match[1]);
      lastIndex = placeholderRegex.lastIndex;
    }

    if (lastIndex < interpretationWithPlaceholders.length) {
      const remainingText = interpretationWithPlaceholders.substring(lastIndex).trim();
      if (remainingText) {
        textSegments.push(remainingText);
      }
    }

    // Generate all images in parallel
    const imageResults = await Promise.all(
        imagePrompts.map(async (prompt) => {
            try {
                const { media } = await ai.generate({
                    model: 'googleai/gemini-2.0-flash-preview-image-generation',
                    prompt,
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
                return media?.url ? { dataUri: media.url, alt: `Ilustração do sonho: ${prompt.substring(0,50)}...` } : null;
            } catch (e) {
                console.error('Error generating a dream image:', e);
                return null; // Return null if an image fails to generate
            }
        })
    );

    // Assemble the final story segments
    let imageIndex = 0;
    textSegments.forEach((text, i) => {
      if (text) {
        processedSegments.push({ type: 'text', content: text });
      }
      if (i < imageResults.length) {
        const imageResult = imageResults[imageIndex++];
        if (imageResult) {
          processedSegments.push({ type: 'image', ...imageResult });
        }
      }
    });

    // ETAPA 3: RETORNO
    return {
      storySegments: processedSegments.filter(segment => segment.type === 'image' || (segment.type === 'text' && segment.content.length > 0)),
      dictionaryInterpretation: specificSymbolMeanings
    };
  }
);

    