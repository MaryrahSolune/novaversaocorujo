
'use server';

/**
 * @fileOverview Flow for generating personalized Mesa Real (Grand Tableau) card reading interpretations.
 * This flow now simulates the card spread automatically based on a user's query,
 * and uses a detailed knowledge base to provide house-by-house interpretations.
 *
 * - generateMesaRealInterpretation - A function that initiates the reading interpretation process.
 * - GenerateMesaRealInterpretationInput - The input type for the function.
 * - GenerateMesaRealInterpretationOutput - The return type for the function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'zod';
import { GRANDE_TOMO_CIGANO } from '@/lib/cigano-cards-data'; // Importa a base de conhecimento
import { CIGANO_CARDS } from '@/lib/cigano-constants'; // Importa a lista de cartas
import { deductCredit } from '@/services/creditService';

const READING_COST = 7;

const GenerateMesaRealInterpretationInputSchema = z.object({
  userId: z.string().describe("The user's unique ID for credit deduction."),
  query: z.string().describe('The user query or context for the reading.'),
  shuffledCardIds: z.array(z.number()).length(36).describe('An array of 36 card IDs, shuffled randomly to represent the spread.'),
});
export type GenerateMesaRealInterpretationInput = z.infer<typeof GenerateMesaRealInterpretationInputSchema>;


const InterpretationPerHouseSchema = z.object({
    position: z.number().describe("O número da casa (1 a 36)."),
    house: z.object({
        name: z.string().describe("O nome arquetípico da casa."),
        description: z.string().describe("O significado da casa."),
    }),
    card: z.object({
        id: z.number().describe("O ID da carta sorteada."),
        name: z.string().describe("O nome da carta sorteada."),
    }),
    interpretation: z.string().describe("A interpretação detalhada da carta nesta casa específica, baseada no GRANDE TOMO CIGANO e na pergunta do consulente.")
});

const GenerateMesaRealInterpretationOutputSchema = z.object({
  interpretations: z.array(InterpretationPerHouseSchema).length(36).describe('Uma lista de 36 interpretações, uma para cada casa da Mesa Real.'),
  mandalaImageUri: z
    .string()
    .optional()
    .describe('A data URI of a generated healing mandala image.'),
  imageUri: z
    .string()
    .optional()
    .describe('A data URI of a generated artistic image reflecting the reading.'),
});
export type GenerateMesaRealInterpretationOutput = z.infer<typeof GenerateMesaRealInterpretationOutputSchema>;

export async function generateMesaRealInterpretation(
  input: GenerateMesaRealInterpretationInput
): Promise<GenerateMesaRealInterpretationOutput> {
  return generateMesaRealInterpretationFlow(input);
}


// Schema para o prompt de IA
const InternalPromptSchema = z.object({
    query: z.string(),
    houseNumber: z.number(),
    houseName: z.string(),
    houseMeaning: z.string(),
    cardId: z.number(),
    cardName: z.string(),
    cardMeanings: z.object({
        base: z.string(),
        inHouseContext: z.string(),
        specificContext: z.string().optional(),
    }),
});


const mesaRealHouseInterpretationPrompt = ai.definePrompt({
    name: 'mesaRealHouseInterpretationPrompt',
    input: { schema: InternalPromptSchema },
    output: { schema: z.object({ interpretation: z.string().describe("Uma interpretação poética e profunda, com pelo menos 3 frases, que conecta o significado da carta com o da casa, respondendo à pergunta do consulente.") })},
    prompt: `Você é uma cartomante cigana sábia e poeta. Sua tarefa é interpretar a carta que caiu em uma casa específica da Mesa Real para um consulente.

**Pergunta do Consulente:** {{{query}}}

---

**Análise da Casa {{houseNumber}}: {{houseName}}**
- **Significado da Casa:** {{houseMeaning}}
- **Carta Sorteada:** {{cardName}}

**Conhecimento da Carta ({{cardName}}):**
- **Significado Base:** {{cardMeanings.base}}
- **Na Casa {{houseNumber}}:** {{cardMeanings.inHouseContext}}
{{#if cardMeanings.specificContext}}
- **Contexto Adicional:** {{cardMeanings.specificContext}}
{{/if}}

---

**Sua Tarefa:**
Com base em todo o conhecimento acima, crie uma **interpretação detalhada e poética** para a Casa {{houseNumber}}. Explique como a energia da carta **{{cardName}}** se manifesta neste setor da vida do consulente, respondendo de forma clara à pergunta feita. Sua resposta deve ter pelo menos 3 frases bem elaboradas.

**IMPORTANTE:** Seja criativa(o) no início de cada interpretação. **Evite começar sempre com "Ah, consulente"**. Use introduções variadas como "Nesta casa...", "Observe como...", "Aqui, a energia de..." para tornar a leitura mais fluida e natural.`
});


// Helper para encontrar a carta pelo ID
const getCardById = (id: number) => CIGANO_CARDS.find(c => c.id === id);

// Helper para encontrar a posição de uma carta chave (consulente, etc.)
const findCardPosition = (shuffledCardIds: number[], targetCardId: number) => shuffledCardIds.indexOf(targetCardId) + 1;


async function sleep(ms: number) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

const houses = [
  { name: "O Cavaleiro", description: "A mente, pensamentos, como o consulente se apresenta." },
  { name: "O Trevo", description: "Obstáculos imediatos, sorte pequena." },
  { name: "O Navio", description: "Jornadas, saudades, mudanças lentas." },
  { name: "A Casa", description: "O lar, a família, a estrutura." },
  { name: "A Árvore", description: "Saúde, ancestralidade, crescimento." },
  { name: "As Nuvens", description: "Confusão, dúvidas, instabilidade." },
  { name: "A Serpente", description: "Traição, sabedoria, sexualidade." },
  { name: "O Caixão", description: "Fim de ciclo, transformação." },
  { name: "O Buquê", description: "Alegrias, presentes, beleza." },
  { name: "A Foice", description: "Cortes, decisões, colheita." },
  { name: "O Chicote", description: "Conflitos, repetição, disciplina." },
  { name: "Os Pássaros", description: "Comunicação, encontros, agitação." },
  { name: "A Criança", description: "Novos inícios, inocência, filhos." },
  { name: "A Raposa", description: "Trabalho, estratégia, armadilhas." },
  { name: "O Urso", description: "Força, poder, ciúmes, proteção." },
  { name: "A Estrela", description: "Destino, espiritualidade, sucesso." },
  { name: "A Cegonha", description: "Novidades, mudanças." },
  { name: "O Cão", description: "Amizade, lealdade." },
  { name: "A Torre", description: "Introspecção, isolamento, o eu." },
  { name: "O Jardim", description: "Vida social, público." },
  { name: "A Montanha", description: "Desafios, justiça." },
  { name: "Os Caminhos", description: "Escolhas, decisões." },
  { name: "Os Ratos", description: "Desgaste, perdas, estresse." },
  { name: "O Coração", description: "Amor, sentimentos." },
  { name: "O Anel", description: "Relacionamentos, parcerias." },
  { name: "Os Livros", description: "Segredos, estudos, conhecimento." },
  { name: "A Carta", description: "Notícias, comunicação." },
  { name: "O Homem", description: "O consulente (se homem) ou figura masculina." },
  { name: "A Mulher", description: "A consulente (se mulher) ou figura feminina." },
  { name: "Os Lírios", description: "Paz, maturidade, harmonia." },
  { name: "O Sol", description: "Sucesso, clareza, vitalidade." },
  { name: "A Lua", description: "Reconhecimento, emoções, intuição." },
  { name: "A Chave", description: "Soluções, respostas, sucesso." },
  { name: "Os Peixes", description: "Dinheiro, negócios, prosperidade." },
  { name: "A Âncora", description: "Estabilidade, segurança, trabalho." },
  { name: "A Cruz", description: "Vitória, fardo, destino, fé." }
];

const generateMesaRealInterpretationFlow = ai.defineFlow(
  {
    name: 'generateMesaRealInterpretationFlow',
    inputSchema: GenerateMesaRealInterpretationInputSchema,
    outputSchema: GenerateMesaRealInterpretationOutputSchema,
  },
  async ({ userId, ...input }) => {
    const maxRetries = 3;

    // Etapa 1: DEDUÇÃO DE CRÉDITO
    const deductionResult = await deductCredit(userId, READING_COST);
    if (!deductionResult.success) {
      throw new Error(deductionResult.message);
    }
    
    // Etapa 2: GERAÇÃO DE CONTEÚDO (só executa se a cobrança foi bem-sucedida)
    
    // Localizar as cartas do consulente e parceiro(a) para contexto direcional
    const homemPosition = findCardPosition(input.shuffledCardIds, 28);
    const mulherPosition = findCardPosition(input.shuffledCardIds, 29);

    // 2.1 Gerar as 36 interpretações em paralelo
    const interpretationPromises = input.shuffledCardIds.map(async (cardId, index) => {
        const houseNumber = index + 1;
        const cardData = getCardById(cardId);
        const cardKnowledge = GRANDE_TOMO_CIGANO[cardId];

        if (!cardData || !cardKnowledge) {
            throw new Error(`Dados não encontrados para a carta ID ${cardId}`);
        }
        
        let specificContext = '';
        if (homemPosition) {
            if (houseNumber === homemPosition - 1) specificContext += 'À esquerda do consulente (passado). ';
            if (houseNumber === homemPosition + 1) specificContext += 'À direita do consulente (futuro). ';
            if (houseNumber === homemPosition - 9) specificContext += 'Acima do consulente (pensamentos). ';
            if (houseNumber === homemPosition + 9) specificContext += 'Abaixo do consulente (base). ';
        }
        
        const promptInput: z.infer<typeof InternalPromptSchema> = {
            query: input.query,
            houseNumber: houseNumber,
            houseName: houses[index].name,
            houseMeaning: houses[index].description,
            cardId: cardData.id,
            cardName: cardData.name,
            cardMeanings: {
                base: cardKnowledge.meanings.base,
                inHouseContext: cardKnowledge.meanings.inHouse[houseNumber] || "Interpretação geral.",
                specificContext: specificContext.trim() || undefined
            }
        };

        let attempt = 0;
        while(attempt < maxRetries) {
            try {
                const { output } = await mesaRealHouseInterpretationPrompt(promptInput);
                return {
                    position: houseNumber,
                    house: { name: houses[index].name, description: houses[index].description },
                    card: { id: cardData.id, name: cardData.name },
                    interpretation: output.interpretation,
                };
            } catch (error: any) {
                attempt++;
                if (attempt >= maxRetries || !String(error.message || '').includes('503')) {
                    console.error(`Falha ao gerar interpretação para a casa ${houseNumber} após ${attempt} tentativas.`, error);
                     return {
                        position: houseNumber,
                        house: { name: houses[index].name, description: houses[index].description },
                        card: { id: cardData.id, name: cardData.name },
                        interpretation: `Erro ao gerar interpretação para esta casa: ${error.message}`,
                    };
                }
                console.warn(`Tentativa ${attempt} para a casa ${houseNumber} falhou com 503. Tentando novamente em ${attempt}s...`);
                await sleep(attempt * 1000);
            }
        }
         return { // Fallback de erro após retries
            position: houseNumber,
            house: { name: houses[index].name, description: houses[index].description },
            card: { id: cardData.id, name: cardData.name },
            interpretation: "A IA falhou em gerar uma interpretação para esta casa após várias tentativas.",
        };
    });

    const interpretations = await Promise.all(interpretationPromises);

    // 2.2 Gerar prompts de imagem com base nas interpretações
    const mainThemes = interpretations.slice(0, 5).map(i => `${i.card.name} na casa de ${i.house.name}`).join(', ');
    const mandalaPrompt = `Uma mandala de poder cósmica, com geometria sagrada, capturando a essência da jornada da vida revelada na Mesa Real. Incluir símbolos sutis de ${mainThemes}. Estilo de arte visionária digital.`;
    const imagePrompt = `Uma pintura digital mística, onírica e simbólica, capturando os temas principais da leitura: ${input.query}. Incluir os símbolos: ${mainThemes}. Estilo de realismo mágico.`;

    // 2.3 Gerar imagens em paralelo (com retry)
    const generateImageWithRetry = async (prompt: string | undefined, type: string) => {
        if (!prompt) return null;
        let imageAttempt = 0;
        while (imageAttempt < maxRetries) {
            try {
                const result = await ai.generate({
                    model: 'googleai/gemini-2.0-flash-preview-image-generation',
                    prompt: prompt,
                });
                return result.media;
            } catch (error: any) {
                imageAttempt++;
                if (imageAttempt >= maxRetries || !String(error.message || '').includes('503')) {
                    console.error(`Falha ao gerar a imagem do tipo ${type} após ${imageAttempt} tentativas.`, error);
                    return null;
                }
                console.warn(`Tentativa ${imageAttempt} para a imagem ${type} falhou com 503. Tentando novamente em ${imageAttempt}s...`);
                await sleep(imageAttempt * 1000);
            }
        }
        return null;
    };

    const [mandalaMedia, artisticImageMedia] = await Promise.all([
      generateImageWithRetry(mandalaPrompt, 'mandala'),
      generateImageWithRetry(imagePrompt, 'artistic')
    ]);
    
    // 3. Combinar resultados e retornar.
    return {
      interpretations,
      mandalaImageUri: mandalaMedia?.url,
      imageUri: artisticImageMedia?.url,
    };
  }
);
