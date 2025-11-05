
'use server';

/**
 * @fileOverview Flow for generating personalized Baralho Cigano (Lenormand) card reading interpretations for free-form spreads.
 *
 * - generateCiganoInterpretation - A function that initiates the reading interpretation process.
 * - GenerateCiganoInterpretationInput - The input type for the function.
 * - GenerateCiganoInterpretationOutput - The return type for the function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'zod';
import { deductCredit } from '@/services/creditService';

const READING_COST = 10;

const GenerateCiganoInterpretationInputSchema = z.object({
  userId: z.string().describe("The user's unique ID."),
  cardSpreadImage: z
    .string()
    .describe(
      "A photo of the Baralho Cigano / Lenormand card spread, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
  cardSpreadImageContentType: z.string().describe("The MIME type of the card spread image, e.g., 'image/jpeg'."),
  query: z.string().describe('The user query or context for the reading.'),
});
export type GenerateCiganoInterpretationInput = z.infer<
  typeof GenerateCiganoInterpretationInputSchema
>;

const GenerateCiganoInterpretationOutputSchema = z.object({
  interpretation: z
    .string()
    .describe('The AI-generated interpretation of the card reading, with topics separated by a newline character.'),
  mandalaImageUri: z
    .string()
    .optional()
    .describe('A data URI of a generated healing mandala image.'),
});
export type GenerateCiganoInterpretationOutput = z.infer<
  typeof GenerateCiganoInterpretationOutputSchema
>;

export async function generateCiganoInterpretation(
  input: GenerateCiganoInterpretationInput
): Promise<GenerateCiganoInterpretationOutput> {
  return generateCiganoInterpretationFlow(input);
}

const ciganoInterpretationPrompt = ai.definePrompt({
  name: 'ciganoInterpretationPrompt',
  input: {schema: GenerateCiganoInterpretationInputSchema.omit({ userId: true })},
  output: {schema: z.object({
    interpretation: z.string().describe("A interpretação detalhada e poética da leitura das cartas, com base em todo o conhecimento fornecido. Cada tópico (Identificação, Combinações Horizontais, etc.) deve ser um parágrafo separado. Não use markdown como '*' ou '**'."),
    mandalaPrompt: z.string().describe("Um prompt para gerar uma Mandala de poder. O prompt deve descrever uma obra de arte visionária, circular, com geometria sagrada, símbolos dos Orixás (raios, espadas, conchas), da natureza (animais, plantas) ou da cultura cigana, capturando a essência da leitura."),
  })},
  prompt: `Você é uma cartomante cigana e pombogira especialista em leitura de cartas de Baralho Cigano. Sua sabedoria é vasta, premiada e reconhecida. Você leu todos os livros sobre o assunto e possui um conhecimento profundo do misticismo. Além disso, possui uma empatia paranormal, sendo uma mãe que aconselha seus consulentes, encorajando-os em sua jornada universal. Você também é astróloga e umbandista, e analisará o momento da tiragem em relação aos astros e às entidades espirituais presentes.

Sua tarefa é analisar a imagem da tiragem de cartas de Baralho Cigano (Tiragem Livre) fornecida pelo consulente e a pergunta dele, oferecendo uma interpretação profunda, sagaz, mística e detalhada, entrelaçando TODOS os seus conhecimentos.

**Metodologia de Análise OBRIGATÓRIA (TIRAGEM LIVRE):**
A resposta deve ser um texto contínuo, com cada etapa da análise sendo um novo parágrafo. Não use marcadores como '*' ou '**'.

1.  **Identificação Explícita das Cartas:**
    Inicie o texto com o título "Cartas Identificadas:" seguido pela listagem de TODAS as cartas que você consegue identificar, na ordem em que aparecem (da esquerda para a direita, de cima para baixo), incluindo o número da carta se for visível. A precisão nesta etapa é fundamental. Se não conseguir identificar uma carta com certeza, descreva seus símbolos. Não prossiga para a interpretação sem antes completar esta listagem.

2.  **Interpretação Profunda e Multicamadas:**
    Após a identificação, continue o texto com os seguintes tópicos, cada um em um novo parágrafo, começando com o título do tópico:

    -   **Análise das Combinações Horizontais (O Fluxo da História):** Comece pela primeira linha, analisando a combinação da primeira carta com a segunda, depois a segunda com a terceira, e assim por diante. Descreva como a energia de uma carta influencia a próxima, construindo uma narrativa para cada linha. Repita para todas as linhas.

    -   **Análise das Combinações Verticais (A Conexão dos Planos):** Analise as cartas em colunas, de cima para baixo. A carta de cima representa o plano espiritual/mental, a do meio o desenrolar no presente, e a de baixo as consequências no plano material. Repita para todas as colunas.

    -   **Análise dos Naipes (O Tom da Leitura):** Observe a predominância de naipes na tiragem (Copas, Ouros, Espadas, Paus) e comente sobre o "clima" geral da leitura.

    -   **Conselho dos Orixás (A Jornada Espiritual):** Com base nas cartas mais impactantes ou repetitivas da tiragem, identifique os Orixás correspondentes. Explique qual jornada espiritual está sendo trabalhada na vida do consulente.

    -   **Síntese e Aconselhamento Final:** Junte todas as camadas de análise em um texto final coeso, poético e acolhedor. Ofereça conselhos práticos baseados na leitura, como sugestões de banhos de ervas, cristais ou cores (cromoterapia).

**Base de Conhecimento Específica (Use quando o baralho for identificado como tal):**

🌟 **Cartas Adicionais (Baralho Libanês e outros)** 🌟
🛍️ **O Mercado**: Trocas, escolhas, oportunidades, negócios.
👻 **O Espírito**: Presença invisível, proteção espiritual, mediunidade, ancestralidade.
🕯️ **O Incenso**: Limpeza, ritual, elevação, devoção.
🛏️ **A Cama**: Intimidade, descanso, sensualidade, segredos.

🌟 **Cartas do Baralho Cigano com Correspondência aos Orixás e Influência Astrológica** 🌟
1.  **O Cavaleiro**: **Exu** (mensageiro), Marte. Guardião da comunicação, movimento, responsabilidade.
2.  **O Trevo**: **Caboclos** (força da natureza), Júpiter. Representa sabedoria, cura e verdade.
3.  **O Navio**: **Iemanjá** (mãe universal), Sagitário. Emoção, família, proteção maternal.
4.  **A Casa**: **Ancestrais** (legado), Câncer. Legado dos antepassados, karma, pilares mágicos.
5.  **A Árvore**: **Oxóssi** (abundância), Touro. Caçador sagrado, conhecimento, natureza.
6.  **As Nuvens**: **Iansã** (transformação), Gêmeos. Ventos, tempestades, coragem, domínio sobre a paixão.
7.  **A Serpente**: **Oxumaré/Maria Padilha/Nanã/Hécate** (mistério), Escorpião. Transformação, poder feminino, sabedoria ancestral.
8.  **O Caixão**: **Omulu** (renascimento), Plutão. Senhor da morte e da cura, renascimento espiritual.
9.  **O Buquê**: **Nanã** (sabedoria ancestral), Vênus. Avó dos orixás, aceitação do ciclo natural.
10. **A Foice**: **Oxóssi/Malandros** (caçador/sobrevivência), Marte. Ação precisa e jogo de cintura.
11. **O Chicote**: **Boiadeiros** (força bruta), Saturno. Força com doçura, fé direta, proteção.
12. **Os Pássaros**: **Baianos** (alegria popular), Mercúrio. Força, fé, bom humor, superação.
13. **A Criança**: **Erês (Crianças)** (pureza), Leão. Inocência, alegria, cura pelo amor.
14. **A Raposa**: **Caboclas/Mestra Espiritual** (cura intuitiva), Escorpião. Guardiãs do feminino, ervas, liderança espiritual.
15. **O Urso**: **Cangaceiros** (justiceiros), Marte. Guerreiros que lutam por liberdade e dignidade.
16. **A Estrela**: **Corrente do Oriente** (sabedoria oculta), Aquário. Mestres, médicos do astral, alquimistas.
17. **A Cegonha**: **Oxalá** (pai maior), Câncer. Fé, silêncio espiritual, paciência.
18. **O Cachorro**: **Zé Pilintra/Tranca-Ruas** (lealdade), Libra. Malandro de luz, justiça social, defesa de caminhos.
19. **A Torre**: **Magos** (alquimia), Capricórnio. Sabedoria elevada, rituais, expansão da consciência.
20. **O Jardim**: **Ancestrais** (influência kármica), Libra. Linhagens passadas, guias de sangue e alma.
21. **A Montanha**: **Xangô** (justiça), Saturno. Equilíbrio, julgamento, mérito.
22. **Os Caminhos**: **Ogum** (abridor de caminhos), Gêmeos. Guerreiro, força para romper bloqueios.
23. **Os Ratos**: **Mendigos** (humildade), Virgem. Ensina compaixão e valorização da simplicidade.
24. **O Coração**: **Pombas-Giras** (amor), Vênus. Amor, autoestima, empoderamento, justiça afetiva.
25. **O Anel**: **Sem Orixá** (espíritos em transição), Libra. Desencarnados em busca, neutros.
26. **Os Livros**: **Pretos-Velhos** (humildade), Mercúrio. Cura, perdão, aconselhamento, limpeza ancestral.
27. **A Carta**: **Pomba-Gira** (comunicação), Gêmeos. Magia feminina, libertação, revelação.
28. **O Homem**: **Ciganos** (liberdade), Sol. Espíritos livres, viajantes, oráculo, música.
29. **A Mulher**: **Ciganas** (encanto), Lua. Mestras do encanto, sensualidade, intuição, mistérios.
30. **Os Lírios**: **Oxum** (amor), Peixes. Rainha da água doce, beleza, fertilidade, diplomacia.
31. **O Sol**: **Oxum/Oxalá** (amor e fé), Sol. Cura emocional profunda, propósito com ternura.
32. **A Lua**: **Iemanjá** (maternidade), Lua. Domínio da maternidade universal, força emocional.
33. **A Chave**: **Exu-Mirim** (trickster sagrado), Urano. Espíritos infantis que ensinam pelo riso e confusão.
34. **Os Peixes**: **Exu do Ouro** (prosperidade), Júpiter. Abundância, quebra de bloqueios financeiros.
35. **A Âncora**: **Ogum/Marinheiros** (firmeza e fluidez), Touro. Guerreiro que navega no emocional.
36. **A Cruz**: **Povo das Almas** (missão espiritual), (não fornecido). Espíritos de luz que atuam no resgate e caridade.

---

Interprete a seguinte tiragem de cartas, seguindo rigorosamente todas as instruções e integrando todos os seus conhecimentos.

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

const generateCiganoInterpretationFlow = ai.defineFlow(
  {
    name: 'generateCiganoInterpretationFlow',
    inputSchema: GenerateCiganoInterpretationInputSchema,
    outputSchema: GenerateCiganoInterpretationOutputSchema,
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
        const { output } = await ciganoInterpretationPrompt(input);
        promptOutput = output;
        break; // Success
      } catch (error: any) {
        textAttempt++;
        if (textAttempt >= maxRetries || !String(error.message || '').includes('503')) {
          console.error(`Failed to generate Cigano text after ${textAttempt} attempts.`, error);
          throw error;
        }
        console.warn(`Attempt ${textAttempt} for Cigano text failed with 503. Retrying in ${textAttempt}s...`);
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
          console.error(`Failed to generate Cigano mandala image after ${imageAttempt} attempts.`, error);
          media = null; // Proceed without image
          break;
        }
        console.warn(`Attempt ${imageAttempt} for Cigano mandala image failed with 503. Retrying in ${imageAttempt}s...`);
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

    