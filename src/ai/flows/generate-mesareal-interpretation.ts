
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
  summary: z.string().optional().describe('Um resumo final que analisa as combinações das cartas na horizontal, vertical e diagonais.'),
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

const mesaRealSummaryPrompt = ai.definePrompt({
    name: 'mesaRealSummaryPrompt',
    input: { schema: z.object({ 
        query: z.string(),
        spread: z.string().describe("A lista completa das 36 cartas na ordem em que apareceram na mesa, com suas respectivas correspondências de Orixás.") 
    })},
    output: { schema: z.object({ summary: z.string().describe("Um resumo analítico e poético do quadro geral, analisando as linhas, colunas, diagonais e, crucialmente, as energias espirituais dos Orixás para revelar a mensagem central da tiragem, finalizando com uma saudação, uma bênção e um conselho.") })},
    prompt: `Você é uma mestra cartomante, especialista em sintetizar a complexidade da Mesa Real. Você acabou de interpretar as 36 casas individualmente. Agora, sua tarefa é criar um **Resumo Final**, um panorama que conecta os fios da leitura em uma tapeçaria coesa e reveladora, integrando a sabedoria dos Orixás.

**Pergunta do Consulente:** {{{query}}}

**Quadro Geral da Mesa (Cartas da Casa 1 à 36 e seus Orixás):**
{{{spread}}}

---

**Sua Tarefa (Resumo Final com Análise Espiritual):**
Crie uma análise final, poética e profunda, com base no quadro geral. **Não repita a interpretação de cada casa.** Em vez disso, foque nas grandes linhas de força, integrando a dimensão espiritual:

1.  **Análise Horizontal (O Fluxo da Narrativa e dos Orixás):**
    *   Observe as linhas principais (geralmente as linhas de 4 cartas). Qual história elas contam? A primeira linha fala dos pensamentos, a do meio do presente e a de baixo do destino material?
    *   ** crucial:** Integre os Orixás regentes das cartas-chave nessas linhas. Ex: "A linha superior, liderada pelas Nuvens (Iansã) e terminando no Sol (Oxalá), mostra uma jornada mental da confusão à clareza, indicando que os ventos de Iansã estão limpando o caminho para a paz de Oxalá."

2.  **Análise Vertical (A Conexão dos Planos e dos Orixás):**
    *   Analise as colunas principais. O que a conexão entre o plano espiritual (topo), o presente (meio) e o material (base) revela?
    *   ** crucial:** Conecte as energias dos Orixás verticalmente. Ex: "A coluna central, com a Torre (Magos) sobre os Caminhos (Ogum) e terminando na Âncora (Ogum/Marinheiros), revela uma jornada de introspecção espiritual que, sob a proteção de Ogum, levará a uma decisão fundamental sobre sua segurança e estabilidade profissional."

3.  **Análise Diagonal (O Destino e o Conselho dos Orixás):**
    *   Observe as grandes diagonais. Elas frequentemente falam do passado influenciando o futuro (carma) e das tendências do destino. O que as cartas nos cantos (1, 9, 28, 36 no método 9x4, por exemplo) e seus Orixás regentes dizem sobre o tema principal?

4.  **Síntese Final (O Conselho da Coruja e dos Orixás):**
    *   Conclua com um parágrafo poderoso que resuma a mensagem central da Mesa Real para o consulente.
    *   ** crucial:** Ofereça um conselho final baseado na interação de todas essas forças, destacando qual Orixá está oferecendo a maior lição ou proteção no momento. Ex: "A mensagem central desta Mesa é um chamado à coragem, guiada pela espada de Ogum. Ele pede que você corte os laços que não servem mais (Foice) para abrir um novo caminho (Caminhos) de estabilidade (Âncora)."
    
5.  **Encerramento (Obrigatório):** Ao final de toda a análise, inclua uma **Saudação**, uma **Bênção** e um **Conselho Valioso**, no seguinte formato:

    **Saudação:** "Laroyê Exu! Salve o Guardião dos Caminhos!"
    **Bênção:** "Que a luz dos Ciganos do Oriente ilumine sua jornada e que a força dos Orixás guie seus passos. Optchá!"
    **Conselho Valioso:** (Crie aqui um conselho final curto, prático e inspirador, diretamente ligado à mensagem central da leitura. Ex: "Lembre-se: a chave que abre novos caminhos também é a que fecha as portas do passado. Use-a com sabedoria.")

Lembre-se, este é o arremate da leitura. Seja sábia, profunda e inspiradora, trazendo a voz dos Orixás para o centro da análise.`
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
                    card: { id: cardData.id, name: cardData.name, orixa: cardData.orixa || 'N/A' },
                    interpretation: output.interpretation,
                };
            } catch (error: any) {
                attempt++;
                if (attempt >= maxRetries || !String(error.message || '').includes('503')) {
                    console.error(`Falha ao gerar interpretação para a casa ${houseNumber} após ${attempt} tentativas.`, error);
                     return {
                        position: houseNumber,
                        house: { name: houses[index].name, description: houses[index].description },
                        card: { id: cardData.id, name: cardData.name, orixa: cardData.orixa || 'N/A' },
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
            card: { id: cardData.id, name: cardData.name, orixa: cardData.orixa || 'N/A' },
            interpretation: "A IA falhou em gerar uma interpretação para esta casa após várias tentativas.",
        };
    });

    const interpretations = (await Promise.all(interpretationPromises)).sort((a, b) => a.position - b.position);

    // 2.2 Gerar o resumo final
    let summary: string | undefined;
    try {
        const spreadForSummary = interpretations.map(i => `${i.position}: ${i.card.name} (Orixá: ${i.card.orixa})`).join('\n');
        const { output: summaryOutput } = await mesaRealSummaryPrompt({ query: input.query, spread: spreadForSummary });
        summary = summaryOutput?.summary;
    } catch (error) {
        console.error("Falha ao gerar o resumo da Mesa Real:", error);
        summary = "Não foi possível gerar o resumo da leitura neste momento.";
    }


    // 2.3 Gerar prompts de imagem com base nas interpretações
    const mainThemes = interpretations.slice(0, 5).map(i => `${i.card.name} na casa de ${i.house.name}`).join(', ');
    const mandalaPrompt = `Uma mandala de poder cósmica, com geometria sagrada, capturando a essência da jornada da vida revelada na Mesa Real. Incluir símbolos sutis de ${mainThemes}. Estilo de arte visionária digital.`;
    const imagePrompt = `Uma pintura digital mística, onírica e simbólica, capturando os temas principais da leitura: ${input.query}. Incluir os símbolos: ${mainThemes}. Estilo de realismo mágico.`;

    // 2.4 Gerar imagens em paralelo (com retry)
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
      summary,
      mandalaImageUri: mandalaMedia?.url,
      imageUri: artisticImageMedia?.url,
    };
  }
);

    