
'use server';

import { I_CHING_HEXAGRAMS, type Hexagram } from '@/lib/i-ching-data';

export type { Hexagram } from '@/lib/i-ching-data';

export interface ChangingLine {
  line: number;
  text: string;
}

// Function to simulate casting three coins six times
function castCoins(): { value: number; isChanging: boolean }[] {
  const lines: { value: number; isChanging: boolean }[] = [];
  for (let i = 0; i < 6; i++) {
    let heads = 0;
    // Toss 3 coins
    for (let j = 0; j < 3; j++) {
      if (Math.random() < 0.5) { // 0 for tails, 1 for heads
        heads++;
      }
    }
    const tails = 3 - heads;
    const value = (heads * 2) + (tails * 3);
    lines.push({ value, isChanging: value === 6 || value === 9 });
  }
  return lines;
}

// Function to convert line values to binary (7,9 -> 1 for Yang; 6,8 -> 0 for Yin)
function getBinaryFromLineValue(value: number): number {
  if (value === 7 || value === 9) return 1; // Yang
  if (value === 6 || value === 8) return 0; // Yin
  throw new Error('Invalid line value');
}

// Function to find a hexagram by its binary representation
function findHexagramByBinary(binary: number[]): Hexagram | undefined {
  const binaryString = binary.join('');
  return I_CHING_HEXAGRAMS.find(h => h.binary === binaryString);
}


export async function getHexagramByNumber(number: number): Promise<Hexagram | null> {
    const hexagram = I_CHING_HEXAGRAMS.find(h => h.number === number);
    return hexagram || null;
}

export async function getRandomHexagramWithChangingLines(): Promise<{ hexagram: Hexagram, futureHexagram: Hexagram | null, changingLines: ChangingLine[] }> {
    const coinTosses = castCoins();
    
    // Determine the primary hexagram
    const primaryBinary = coinTosses.map(toss => getBinaryFromLineValue(toss.value)).reverse(); // Reverse to read from bottom up
    const primaryHexagram = findHexagramByBinary(primaryBinary);

    if (!primaryHexagram) {
        throw new Error("Could not determine primary hexagram. This should not happen.");
    }
    
    // Determine changing lines and the future hexagram
    let futureHexagram: Hexagram | null = null;
    const changingLinesData: ChangingLine[] = [];
    const futureBinary = [...primaryBinary].reverse(); // Create a copy and reverse it back for indexing
    let hasChangingLines = false;

    coinTosses.forEach((toss, index) => {
        if (toss.isChanging) {
            hasChangingLines = true;
            const lineNumber = 6 - index; // Lines are numbered 1-6 from bottom to top
            const lineText = primaryHexagram.meaning[lineNumber as keyof typeof primaryHexagram.meaning];
            changingLinesData.push({ line: lineNumber, text: lineText });

            // Flip the line for the future hexagram (1 becomes 0, 0 becomes 1)
            futureBinary[index] = futureBinary[index] === 1 ? 0 : 1;
        }
    });

    if (hasChangingLines) {
        futureHexagram = findHexagramByBinary(futureBinary.reverse()) || null; // Reverse back for search
    }

    return {
        hexagram: primaryHexagram,
        futureHexagram: futureHexagram,
        changingLines: changingLinesData
    };
}
