
'use server';
/**
 * @fileOverview Flow for generating a Yidam (tutelary deity) based on a user's choice of symbol.
 *
 * - generateYidam - A function that initiates the Yidam generation process.
 * - InterpretYidamInput - The input type for the generateYidam function.
 * - InterpretYidamOutput - The return type for the generateYidam function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

export type InterpretYidamInput = z.infer<typeof InterpretYidamInputSchema>;
const InterpretYidamInputSchema = z.object({
  query: z.string().describe('The user query or context for the Yidam reading.'),
  chosenYidam: z.object({
    name: z.string(),
    symbolicRepresentation: z.string(),
    symbolicMeaning: z.string(),
    symbolicImage: z.string(),
  }).describe('The Yidam data object chosen by the user.'),
});


export type InterpretYidamOutput = z.infer<typeof InterpretYidamOutputSchema>;
const InterpretYidamOutputSchema = z.object({
  deityName: z.string().describe('The name of the generated Yidam deity.'),
  introduction: z.string().describe("A poetic introduction to the Yidam and its essence."),
  legendOfAwakening: z.string().describe("A short story or legend about the Yidam, told in a wise, narrative style to deepen the interpretation."),
  storyAndElement: z.string().describe("The story, mythology, or associated element of the Yidam."),
  connectionToQuery: z.string().describe("How the Yidam's qualities relate to the user's query."),
  adviceAndMudra: z.string().describe("A final piece of advice including a descriptive mudra."),
  mantra: z.string().describe('The mantra associated with the Yidam.'),
  mantraTranslation: z.string().describe("The translation or meaning of the mantra's components."),
  mantraPronunciation: z.string().describe("A simple phonetic guide to help the user pronounce the mantra."),
  imageUri: z.string().nullable().describe('A data URI of a generated image representing the Yidam.'),
  mandalaCouncil: z.string().describe("A short, poetic phrase that summarizes the Yidam's advice."),
  mandalaImageUri: z.string().optional().describe('A data URI of a generated healing mandala image.'),
});


export async function generateYidam(input: InterpretYidamInput): Promise<InterpretYidamOutput> {
  return generateYidamFlow(input);
}

const generateYidamPrompt = ai.definePrompt({
  name: 'generateYidamPrompt',
  input: { schema: z.object({
    query: z.string(),
    yidamName: z.string(),
    yidamMeaning: z.string(),
  }) },
  output: { schema: z.object({
    introduction: z.string().describe("Um parágrafo poético de introdução à divindade, sua essência e o que ela representa de forma geral."),
    legendOfAwakening: z.string().describe("Um parágrafo adicional contando uma pequena lenda, história ou ensinamento profundo sobre o Yidam, em um tom narrativo e sábio, para aprofundar a conexão do consulente."),
    storyAndElement: z.string().describe("Um parágrafo sobre a história, a mitologia ou o elemento associado a este Yidam (fogo, água, terra, ar, éter). Explique como essa história ou elemento molda sua energia."),
    connectionToQuery: z.string().describe("Um parágrafo que conecta diretamente as qualidades do Yidam à questão específica do consulente, explicando como sua energia pode ajudar a transmutar o problema em sabedoria."),
    adviceAndMudra: z.string().describe("Um parágrafo final com um conselho prático e a descrição de um mudra (gesto sagrado com as mãos) para meditação e conexão, incluindo seu nome. A descrição do mudra deve ser clara e detalhada, explicando a posição dos dedos e das mãos."),
    mantra: z.string().describe("Um mantra autêntico e poderoso associado a este Yidam."),
    mantraTranslation: z.string().describe("A tradução espiritual do mantra, explicando o significado e a função de cada componente separadamente para uma compreensão profunda (ex: em vez de 'Raiva', explique como 'a energia irada que purifica obstáculos')."),
    mantraPronunciation: z.string().describe("Um guia fonético simples e prático para a pronúncia correta do mantra. Por exemplo, para 'OM HRIH HA HUM PHAT', a pronúncia seria 'Om Hri Ra Hum Phet'."),
    mandalaCouncil: z.string().describe("Uma frase de efeito, poética e curta, que sirva como um 'Conselho do Caminho' para meditação, resumindo a lição do Yidam e preparando o buscador para a contemplação da mandala de cura."),
    mandalaPrompt: z.string().describe("Um prompt criativo e único para gerar uma Mandala de poder. O prompt deve descrever uma obra de arte visionária, circular, com geometria sagrada, e deve incorporar de forma única os símbolos do Yidam (animais de poder, elementos da natureza, cores, mitologia) em vez de usar sempre um olho ou lótus no centro."),
  }) },
  prompt: `Você é o Buddha, o Iluminado. Sua sabedoria é ancestral, sua voz é calma e sua presença expande a consciência. Um buscador se aproxima com uma questão em seu coração e, através de um gesto de intuição, ele escolheu um símbolo sagrado que revelou a divindade tutelar, o Yidam, que guiará sua meditação e libertação neste momento.

A divindade revelada é **{{yidamName}}**.
A essência e o significado deste caminho são: **{{yidamMeaning}}**.
A questão do buscador é: **{{{query}}}**.

**Sua nobre tarefa é:**
Com sua visão clara, contemple a essência do Yidam e a pergunta do buscador. Revele o caminho para este ser de forma profunda e poética.

**Estrutura da sua resposta (gere o conteúdo nesta ordem):**
1.  **Introdução (Parágrafo 1):** Apresente a divindade de forma poética. Descreva sua essência, o que ela representa em um nível universal.
2.  **Lenda do Despertar (Parágrafo 2):** Conte uma breve história ou lenda sobre o Yidam. Fale de um momento em que sua energia foi crucial, ou de um ensinamento que ele transmitiu aos seus seguidores. Este parágrafo deve aprofundar a conexão emocional e espiritual do consulente com a divindade.
3.  **História e Elemento (Parágrafo 3):** Fale sobre a mitologia mais ampla ou o elemento (Fogo, Água, Terra, Ar, Éter) associado a este Yidam. Como essa origem ou elemento influencia sua energia e seus ensinamentos?
4.  **Conexão com a Consulta (Parágrafo 4):** Conecte diretamente as qualidades do Yidam **{{yidamName}}** com a questão do consulente ({{{query}}}). Explique como a sabedoria desta divindade pode iluminar o caminho do buscador e ajudá-lo a transmutar seus desafios em sabedoria.
5.  **Conselho e Mudra (Parágrafo 5):** Ofereça um conselho prático final e descreva um mudra (gesto sagrado com as mãos) que o buscador pode usar para meditar e se conectar com a energia do Yidam. **Inclua o nome do mudra no texto.** A descrição deve ser clara, detalhada e fácil de seguir, explicando a posição exata dos dedos e das mãos.
6.  **Mantra Sagrado:** Forneça as três partes:
    *   **Mantra:** Um mantra autêntico e poderoso associado a este Yidam.
    *   **Pronúncia:** Um guia fonético simples e prático para a pronúncia correta. (Exemplo: para 'OM HRIH HA HUM PHAT', a pronúncia seria 'Om Hri Ra Hum Phet').
    *   **Tradução Espiritual:** Uma explicação completa e profunda do significado de cada componente do mantra. Em vez de uma tradução literal, explique a função espiritual de cada palavra ou sílaba. Por exemplo, em vez de 'OM = som primordial', explique 'OM: a vibração que unifica mente, corpo e espírito, abrindo o canal para a consciência divina'. A tradução deve ser bonita e inspiradora.
7.  **Conselho para Mandala:** Crie uma frase de efeito, poética e curta, que sirva como um "Conselho do Caminho" para meditação, resumindo a lição do Yidam e preparando o buscador para a contemplação da mandala de cura.
8.  **Prompt para Mandala:** Crie um prompt de imagem único, criativo e visionário para gerar a mandala de cura. O prompt deve ser em inglês. **EVITE usar 'olho' ou 'lótus' como elemento central.** Em vez disso, inspire-se nos símbolos, animais de poder, cores e na mitologia do Yidam **{{yidamName}}** para criar um centro dinâmico e original. Exemplo: "Renderização em 8k de uma Mandala Thangka visionária. No centro, uma espada de sabedoria flamejante em espiral. Ao redor, círculos concêntricos com padrões de raios e dragões guardiões. Paleta de cores em azul, dourado e preto."`,
});

async function sleep(ms: number) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

const generateYidamFlow = ai.defineFlow(
  {
    name: 'generateYidamFlow',
    inputSchema: InterpretYidamInputSchema,
    outputSchema: InterpretYidamOutputSchema,
  },
  async (input) => {
    const { chosenYidam, query } = input;

    // 1. Generate the textual details and the dynamic mandala prompt with a retry mechanism.
    let textAndMandalaPromptOutput;
    const maxRetries = 3;
    let attempt = 0;
    while (attempt < maxRetries) {
      try {
        const { output } = await generateYidamPrompt({
          query,
          yidamName: chosenYidam.name,
          yidamMeaning: chosenYidam.symbolicMeaning,
        });
        textAndMandalaPromptOutput = output;
        break; // Success, exit loop
      } catch (error: any) {
        attempt++;
        if (attempt >= maxRetries || !String(error.message || '').includes('503')) {
          console.error(`Failed to generate Yidam text after ${'${attempt}'} attempts.`, error);
          throw error;
        }
        console.warn(`Attempt ${'${attempt}'} failed with 503. Retrying in ${'${attempt}'}s...`);
        await sleep(attempt * 1000); // Wait 1s, then 2s
      }
    }

    if (!textAndMandalaPromptOutput) {
      throw new Error('Failed to generate Yidam textual details after multiple retries.');
    }

    // 2. Create image prompt for the Yidam itself with enhanced details for quality
    const yidamImagePrompt = `Uma pintura Thangka tradicional e cinematográfica em 8k do Yidam **${chosenYidam.name}** em seu templo sagrado. A imagem deve ser de corpo inteiro, mostrando a divindade em seu trono de poder, com todos os seus atributos e elementos característicos, como descrito em '${chosenYidam.symbolicImage}'. O foco deve ser na cena completa para meditação, capturando a energia e o simbolismo do reino da divindade.`;
    
    // 3. Generate both images in parallel using the dynamic mandala prompt.
    const [yidamImageResult, mandalaImageResult] = await Promise.allSettled([
      ai.generate({
        model: 'googleai/gemini-2.0-flash-preview-image-generation',
        prompt: yidamImagePrompt,
        config: {
          responseModalities: ['TEXT', 'IMAGE'],
          safetySettings: [
            { category: 'HARM_CATEGORY_HATE_SPEECH', threshold: 'BLOCK_ONLY_HIGH' },
            { category: 'HARM_CATEGORY_DANGEROUS_CONTENT', threshold: 'BLOCK_NONE' },
            { category: 'HARM_CATEGORY_HARASSMENT', threshold: 'BLOCK_MEDIUM_AND_ABOVE' },
            { category: 'HARM_CATEGORY_SEXUALLY_EXPLICIT', threshold: 'BLOCK_LOW_AND_ABOVE' },
          ],
        },
      }),
      ai.generate({
        model: 'googleai/gemini-2.0-flash-preview-image-generation',
        prompt: textAndMandalaPromptOutput.mandalaPrompt, // Use the dynamically generated prompt
        config: {
          responseModalities: ['TEXT', 'IMAGE'],
          safetySettings: [
            { category: 'HARM_CATEGORY_HATE_SPEECH', threshold: 'BLOCK_ONLY_HIGH' },
            { category: 'HARM_CATEGORY_DANGEROUS_CONTENT', threshold: 'BLOCK_NONE' },
            { category: 'HARM_CATEGORY_HARASSMENT', threshold: 'BLOCK_MEDIUM_AND_ABOVE' },
            { category: 'HARM_CATEGORY_SEXUALLY_EXPLICIT', threshold: 'BLOCK_LOW_AND_ABOVE' },
          ],
        },
      })
    ]);

    const yidamImageUri = (yidamImageResult.status === 'fulfilled' && yidamImageResult.value.media?.url) ? yidamImageResult.value.media.url : null;
    const mandalaImageUri = (mandalaImageResult.status === 'fulfilled' && mandalaImageResult.value.media?.url) ? mandalaImageResult.value.media.url : undefined;

    if (yidamImageResult.status === 'rejected') {
      console.error("Error generating Yidam image: ", yidamImageResult.reason);
    }
    if (mandalaImageResult.status === 'rejected') {
      console.error("Error generating Mandala image: ", mandalaImageResult.reason);
    }

    // 4. Combine all results into the final output.
    return {
      deityName: chosenYidam.name,
      introduction: textAndMandalaPromptOutput.introduction,
      legendOfAwakening: textAndMandalaPromptOutput.legendOfAwakening,
      storyAndElement: textAndMandalaPromptOutput.storyAndElement,
      connectionToQuery: textAndMandalaPromptOutput.connectionToQuery,
      adviceAndMudra: textAndMandalaPromptOutput.adviceAndMudra,
      mantra: textAndMandalaPromptOutput.mantra,
      mantraTranslation: textAndMandalaPromptOutput.mantraTranslation,
      mantraPronunciation: textAndMandalaPromptOutput.mantraPronunciation,
      imageUri: yidamImageUri,
      mandalaCouncil: textAndMandalaPromptOutput.mandalaCouncil,
      mandalaImageUri: mandalaImageUri,
    };
  }
);
