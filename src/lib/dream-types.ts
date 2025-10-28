// src/lib/dream-types.ts

import { z } from 'zod';

export const InterpretDreamInputSchema = z.object({
  dreamDescription: z
    .string()
    .min(10, { message: 'A descrição do sonho deve ter pelo menos 10 caracteres.' })
    .describe('A detailed description of the dream provided by the user.'),
  userId: z.string().describe('The UID of the user requesting the interpretation.'),
});
export type InterpretDreamInput = z.infer<typeof InterpretDreamInputSchema>;

export const ProcessedStorySegmentSchema = z.union([
  z.object({ type: z.literal('text'), content: z.string() }),
  z.object({ type: z.literal('image'), dataUri: z.string(), alt: z.string() }),
]);
export type ProcessedStorySegment = z.infer<typeof ProcessedStorySegmentSchema>;

export const InterpretDreamOutputSchema = z.object({
    storySegments: z.array(ProcessedStorySegmentSchema).describe("The main, narrative interpretation from the Prophet, broken into text and image segments."),
    dictionaryInterpretation: z.string().describe("The relevant entries found in the dream dictionary based on the user's dream description. This should be displayed separately."),
});
export type InterpretDreamOutput = z.infer<typeof InterpretDreamOutputSchema>;
