'use server';

/**
 * @fileOverview Captures performance metrics from interview answers.
 *
 * - capturePerformanceMetrics - A function that captures and returns interview performance metrics.
 * - CapturePerformanceMetricsInput - The input type for the capturePerformanceMetrics function.
 * - CapturePerformanceMetricsOutput - The return type for the capturePerformanceMetrics function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const CapturePerformanceMetricsInputSchema = z.object({
  answer: z
    .string()
    .describe('The transcribed answer given by the user during the interview.'),
});
export type CapturePerformanceMetricsInput = z.infer<
  typeof CapturePerformanceMetricsInputSchema
>;

const CapturePerformanceMetricsOutputSchema = z.object({
  speakingRate: z
    .number()
    .describe('The speaking rate of the user in words per minute.'),
  fillerWordCount: z
    .number()
    .describe('The number of filler words used in the answer.'),
  sentimentScore: z
    .number()
    .describe(
      'The sentiment score of the answer, ranging from -1 (negative) to 1 (positive).' // keeping it simple for now
    ),
});
export type CapturePerformanceMetricsOutput = z.infer<
  typeof CapturePerformanceMetricsOutputSchema
>;

export async function capturePerformanceMetrics(
  input: CapturePerformanceMetricsInput
): Promise<CapturePerformanceMetricsOutput> {
  return capturePerformanceMetricsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'capturePerformanceMetricsPrompt',
  input: {schema: CapturePerformanceMetricsInputSchema},
  output: {schema: CapturePerformanceMetricsOutputSchema},
  prompt: `You are an AI assistant that analyzes interview answers and captures performance metrics.

  Analyze the following answer and extract the following metrics:
  - Speaking rate (words per minute)
  - Number of filler words (e.g., "um", "ah", "like", "you know")
  - Sentiment score (ranging from -1 to 1)

  Answer: {{{answer}}}

  Return the metrics in JSON format. Do not include any additional explanations or text. Only return the JSON. Use the schema descriptions to guide your response.`,
});

const capturePerformanceMetricsFlow = ai.defineFlow(
  {
    name: 'capturePerformanceMetricsFlow',
    inputSchema: CapturePerformanceMetricsInputSchema,
    outputSchema: CapturePerformanceMetricsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);

