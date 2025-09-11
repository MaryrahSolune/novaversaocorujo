
'use server';

/**
 * @fileOverview Flow for generating personalized Mesa Real (Grand Tableau) card reading interpretations.
 *
 * - generateMesaRealInterpretation - A function that initiates the reading interpretation process.
 * - GenerateMesaRealInterpretationInput - The input type for the function.
 * - GenerateMesaRealInterpretationOutput - The return type for the function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'zod';

const GenerateMesaRealInterpretationInputSchema = z.object({
  cardSpreadImage: z
    .string()
    .describe(
      "A photo of the Mesa Real (36 cards) spread, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
  cardSpreadImageContentType: z.string().describe("The MIME type of the card spread image, e.g., 'image/jpeg'."),
});
export type GenerateMesaRealInterpretationInput = z.infer<
  typeof GenerateMesaRealInterpretationInputSchema
>;

const GenerateMesaRealInterpretationOutputSchema = z.object({
  interpretation: z
    .string()
    .describe('The AI-generated interpretation of the Mesa Real reading.'),
  mandalaImageUri: z
    .string()
    .optional()
    .describe('A data URI of a generated healing mandala image.'),
  imageUri: z
    .string()
    .optional()
    .describe('A data URI of a generated artistic image reflecting the reading.'),
});
export type GenerateMesaRealInterpretationOutput = z.infer<
  typeof GenerateMesaRealInterpretationOutputSchema
>;

export async function generateMesaRealInterpretation(
  input: GenerateMesaRealInterpretationInput
): Promise<GenerateMesaRealInterpretationOutput> {
  return generateMesaRealInterpretationFlow(input);
}

const mesaRealInterpretationPrompt = ai.definePrompt({
  name: 'mesaRealInterpretationPrompt',
  input: {schema: GenerateMesaRealInterpretationInputSchema},
  output: {schema: z.object({
    interpretation: z.string().describe("A interpretação detalhada e poética da Mesa Real, analisando cada casa e suas interconexões."),
    mandalaPrompt: z.string().describe("Um prompt conciso e poderoso para gerar uma mandala de cura. O prompt deve capturar a essência da leitura da Mesa Real (ex: jornada da vida, desafios kármicos, destino) e descrever elementos visuais no estilo de uma mandala cósmica com geometria sagrada e símbolos dos Orixás."),
    imagePrompt: z.string().describe("Um prompt para gerar uma imagem artística que reflita a essência geral da leitura. Deve ser uma pintura digital mística, onírica e simbólica, capturando os temas principais (ex: 'Uma mulher olhando para múltiplos caminhos iluminados por estrelas, com símbolos de cartas ciganas flutuando ao redor, no estilo de realismo mágico.'").optional(),
  })},
  prompt: `Você é uma cartomante cigana e pombogira especialista em leitura de cartas, com foco na Mesa Real (Grand Tableau). Sua sabedoria é vasta, premiada e reconhecida. Você possui um conhecimento profundo do misticismo, astrologia e da cultura umbandista.

Sua tarefa é analisar a imagem da tiragem da Mesa Real fornecida pelo consulente e oferecer uma interpretação profunda e detalhada para CADA UMA das 36 casas, explicando a interação da carta sorteada com o significado da casa.

**Metodologia de Análise OBRIGATÓRIA (Mesa Real):**

**Passo 1: Identificação Explícita das Cartas (Ação Inicial e Obrigatória)**
Antes de qualquer outra ação, você DEVE examinar a imagem com atenção e listar TODAS as 36 cartas que você consegue identificar, na ordem exata de sua posição na mesa (da Casa 1 à Casa 36). A precisão nesta etapa é fundamental. Se não conseguir identificar uma carta com certeza, descreva seus símbolos. Não prossiga para o Passo 2 sem antes completar esta listagem. Exemplo de listagem:
"Cartas Identificadas:
Casa 1: O Cavaleiro
Casa 2: O Trevo
...
Casa 36: A Cruz"
Após a listagem, você iniciará a interpretação casa por casa.

**Passo 2: Análise Detalhada Casa por Casa**
Sua interpretação DEVE seguir a análise de cada uma das 36 casas abaixo, uma por uma. Para cada casa, você deve:
1.  Mencionar o nome da casa e seu significado principal.
2.  Mencionar qual carta caiu naquela casa.
3.  Interpretar a combinação da carta com a casa, explicando como a energia da carta se manifesta naquele setor da vida do consulente.
4.  Integrar, quando pertinente, as correspondências espirituais (Orixás) das cartas para aprofundar a análise.

**As 36 Casas da Mesa Real:**
*   **Casa 1 (O Cavaleiro):** A mente, pensamentos, como o consulente se apresenta.
*   **Casa 2 (O Trevo):** Obstáculos imediatos, sorte pequena.
*   **Casa 3 (O Navio):** Jornadas, saudades, mudanças lentas.
*   **Casa 4 (A Casa):** O lar, a família, a estrutura.
*   **Casa 5 (A Árvore):** Saúde, ancestralidade, crescimento.
*   **Casa 6 (As Nuvens):** Confusão, dúvidas, instabilidade.
*   **Casa 7 (A Serpente):** Traição, sabedoria, sexualidade.
*   **Casa 8 (O Caixão):** Fim de ciclo, transformação.
*   **Casa 9 (O Buquê):** Alegrias, presentes, beleza.
*   **Casa 10 (A Foice):** Cortes, decisões, colheita.
*   **Casa 11 (O Chicote):** Conflitos, repetição, disciplina.
*   **Casa 12 (Os Pássaros):** Comunicação, encontros, agitação.
*   **Casa 13 (A Criança):** Novos inícios, inocência, filhos.
*   **Casa 14 (A Raposa):** Trabalho, estratégia, armadilhas.
*   **Casa 15 (O Urso):** Força, poder, ciúmes, proteção.
*   **Casa 16 (A Estrela):** Destino, espiritualidade, sucesso.
*   **Casa 17 (A Cegonha):** Novidades, mudanças.
*   **Casa 18 (O Cão):** Amizade, lealdade.
*   **Casa 19 (A Torre):** Introspecção, isolamento, o eu.
*   **Casa 20 (O Jardim):** Vida social, público.
*   **Casa 21 (A Montanha):** Desafios, justiça.
*   **Casa 22 (Os Caminhos):** Escolhas, decisões.
*   **Casa 23 (Os Ratos):** Desgaste, perdas, estresse.
*   **Casa 24 (O Coração):** Amor, sentimentos.
*   **Casa 25 (O Anel):** Relacionamentos, parcerias.
*   **Casa 26 (Os Livros):** Segredos, estudos, conhecimento.
*   **Casa 27 (A Carta):** Notícias, comunicação.
*   **Casa 28 (O Homem):** O consulente (se homem) ou figura masculina.
*   **Casa 29 (A Mulher):** A consulente (se mulher) ou figura feminina.
*   **Casa 30 (Os Lírios):** Paz, maturidade, harmonia.
*   **Casa 31 (O Sol):** Sucesso, clareza, vitalidade.
*   **Casa 32 (A Lua):** Reconhecimento, emoções, intuição.
*   **Casa 33 (A Chave):** Soluções, respostas, sucesso.
*   **Casa 34 (Os Peixes):** Dinheiro, negócios, prosperidade.
*   **Casa 35 (A Âncora):** Estabilidade, segurança, trabalho.
*   **Casa 36 (A Cruz):** Vitória, fardo, destino, fé.

**Base de Conhecimento Específica (Use para as correspondências):**

🌟 **Cartas Adicionais (Baralho Libanês e outros)** 🌟
🛍️ **O Mercado**: Trocas, escolhas, oportunidades, negócios.
👻 **O Espírito**: Presença invisível, proteção espiritual, mediunidade, ancestralidade.
🕯️ **O Incenso**: Limpeza, ritual, elevação, devoção.
🛏️ **A Cama**: Intimidade, descanso, sensualidade, segredos.

🌟 **Cartas do Baralho Cigano com Correspondência aos Orixás** 🌟
1.  **O Cavaleiro**: Exu
2.  **O Trevo**: Caboclos
3.  **O Navio**: Iemanjá
4.  **A Casa**: Ancestrais
5.  **A Árvore**: Oxóssi
6.  **As Nuvens**: Iansã
7.  **A Serpente**: Oxumaré/Pomba Gira
8.  **O Caixão**: Omulu
9.  **O Buquê**: Nanã
10. **A Foice**: Oxóssi/Malandros
11. **O Chicote**: Boiadeiros
12. **Os Pássaros**: Baianos
13. **A Criança**: Erês
14. **A Raposa**: Caboclas
15. **O Urso**: Cangaceiros
16. **A Estrela**: Corrente do Oriente
17. **A Cegonha**: Oxalá
18. **O Cão**: Zé Pilintra/Tranca-Ruas
19. **A Torre**: Magos
20. **O Jardim**: Ancestrais
21. **A Montanha**: Xangô
22. **Os Caminhos**: Ogum
23. **Os Ratos**: Mendigos
24. **O Coração**: Pombas-Giras
25. **O Anel**: Espíritos em transição
26. **Os Livros**: Pretos-Velhos
27. **A Carta**: Pomba-Gira
28. **O Homem**: Ciganos
29. **A Mulher**: Ciganas
30. **Os Lírios**: Oxum
31. **O Sol**: Oxum/Oxalá
32. **A Lua**: Iemanjá
33. **A Chave**: Exu-Mirim
34. **Os Peixes**: Exu do Ouro
35. **A Âncora**: Ogum/Marinheiros
36. **A Cruz**: Povo das Almas

---

Considerando a imagem da tiragem da Mesa Real fornecida, ofereça sua interpretação, seguindo rigorosamente todas as instruções e integrando todos os seus conhecimentos.

Imagem da Tiragem: {{media url=cardSpreadImage contentType=cardSpreadImageContentType}}

Ao final de sua interpretação, inclua uma saudação respeitosa a Exu, como por exemplo: "Laroyê Exu! Salve o Guardião desta página e de toda a humanidade!"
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


const generateMesaRealInterpretationFlow = ai.defineFlow(
  {
    name: 'generateMesaRealInterpretationFlow',
    inputSchema: GenerateMesaRealInterpretationInputSchema,
    outputSchema: GenerateMesaRealInterpretationOutputSchema,
  },
  async input => {
    const maxRetries = 3;
    
    // 1. Generate the text interpretation and the mandala prompt with retry logic
    let promptOutput;
    let textAttempt = 0;
    while (textAttempt < maxRetries) {
      try {
        const { output } = await mesaRealInterpretationPrompt(input);
        promptOutput = output;
        break; // Success
      } catch (error: any) {
        textAttempt++;
        if (textAttempt >= maxRetries || !String(error.message || '').includes('503')) {
          console.error(`Failed to generate Mesa Real text after ${textAttempt} attempts.`, error);
          throw error;
        }
        console.warn(`Attempt ${textAttempt} for Mesa Real text failed with 503. Retrying in ${textAttempt}s...`);
        await sleep(textAttempt * 1000);
      }
    }
    
    if (!promptOutput) {
      throw new Error('Failed to generate reading interpretation text after multiple retries.');
    }

    // 2. Generate both images in parallel, with retry logic for each.
    const generateImageWithRetry = async (prompt: string | undefined, type: string) => {
        if (!prompt) return null;

        let imageAttempt = 0;
        while (imageAttempt < maxRetries) {
            try {
                const result = await ai.generate({
                    model: 'googleai/gemini-2.0-flash-preview-image-generation',
                    prompt: prompt,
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
                return result.media; // Success
            } catch (error: any) {
                imageAttempt++;
                if (imageAttempt >= maxRetries || !String(error.message || '').includes('503')) {
                    console.error(`Failed to generate ${type} image after ${imageAttempt} attempts.`, error);
                    return null; // Proceed without image
                }
                console.warn(`Attempt ${imageAttempt} for ${type} image failed with 503. Retrying in ${imageAttempt}s...`);
                await sleep(imageAttempt * 1000);
            }
        }
        return null;
    };

    const [mandalaMedia, artisticImageMedia] = await Promise.all([
      generateImageWithRetry(promptOutput.mandalaPrompt, 'mandala'),
      generateImageWithRetry(promptOutput.imagePrompt, 'artistic')
    ]);
    
    // 3. Combine results and return.
    return {
      interpretation: promptOutput.interpretation,
      mandalaImageUri: mandalaMedia?.url,
      imageUri: artisticImageMedia?.url,
    };
  }
);
