

import { I_CHING_HEXAGRAMS, type Hexagram } from '@/lib/i-ching-data';

export type { Hexagram } from '@/lib/i-ching-data';

export interface ChangingLine {
  line: number;
  text: string;
}

// Function to simulate casting three coins six times
export function castCoins(): (6 | 7 | 8 | 9)[] {
    const lines: (6 | 7 | 8 | 9)[] = [];
    for (let i = 0; i < 6; i++) {
        let heads = 0;
        // Toss 3 coins
        for (let j = 0; j < 3; j++) {
            if (Math.random() < 0.5) { // Heads
                heads++;
            }
        }
        const tails = 3 - heads;
        const value = (heads * 2) + (tails * 3) as (6 | 7 | 8 | 9);
        lines.push(value);
    }
    return lines;
}


export async function getHexagramByNumber(number: number): Promise<Hexagram | null> {
    const hexagram = I_CHING_HEXAGRAMS.find(h => h.number === number);
    return hexagram || null;
}

export function getHexagramByLines(lines: (6 | 7 | 8 | 9)[]): { hexagram: Hexagram | null, futureHexagram: Hexagram | null, changingLines: ChangingLine[] } {
    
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

    const primaryBinary = lines.map(getBinaryFromLineValue);
    const primaryHexagram = findHexagramByBinary(primaryBinary);

    if (!primaryHexagram) {
        console.error("Could not find primary hexagram for binary:", primaryBinary.join(''));
        return { hexagram: null, futureHexagram: null, changingLines: [] };
    }
    
    let futureHexagram: Hexagram | null = null;
    const changingLinesData: ChangingLine[] = [];
    const futureBinary = [...primaryBinary];
    let hasChangingLines = false;

    lines.forEach((value, index) => {
        if (value === 6 || value === 9) {
            hasChangingLines = true;
            const lineNumber = index + 1;
            const lineText = primaryHexagram.meaning[lineNumber as keyof typeof primaryHexagram.meaning];
            changingLinesData.push({ line: lineNumber, text: lineText });

            // Flip the line for the future hexagram (1 becomes 0, 0 becomes 1)
            futureBinary[index] = futureBinary[index] === 1 ? 0 : 1;
        }
    });

    if (hasChangingLines) {
        futureHexagram = findHexagramByBinary(futureBinary) || null;
    }

    return {
        hexagram: primaryHexagram,
        futureHexagram: futureHexagram,
        changingLines: changingLinesData
    };
}

    