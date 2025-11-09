'use server';

/**
 * @fileOverview Provides detailed feedback and recommendations based on recorded answers and performance metrics.
 *
 * - provideInterviewFeedback - A function that handles the interview feedback process.
 * - ProvideInterviewFeedbackInput - The input type for the provideInterviewFeedback function.
 * - ProvideInterviewFeedbackOutput - The return type for the provideInterviewFeedback function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ProvideInterviewFeedbackInputSchema = z.object({
  role: z.string().describe('The role the user is interviewing for.'),
  interviewQuestion: z.string().describe('The question asked during the interview.'),
  recordedAnswer: z.string().describe('The recorded answer provided by the user.'),
  speakingRate: z.number().describe('The speaking rate of the user in words per minute.'),
  fillerWordCount: z.number().describe('The number of filler words used by the user.'),
  sentimentScore: z.number().describe('The sentiment score of the user answer between -1 and 1.'),
});

export type ProvideInterviewFeedbackInput = z.infer<typeof ProvideInterviewFeedbackInputSchema>;

const ProvideInterviewFeedbackOutputSchema = z.object({
  feedback: z.string().describe('Detailed feedback and recommendations for the user.'),
});

export type ProvideInterviewFeedbackOutput = z.infer<typeof ProvideInterviewFeedbackOutputSchema>;

export async function provideInterviewFeedback(input: ProvideInterviewFeedbackInput): Promise<ProvideInterviewFeedbackOutput> {
  return provideInterviewFeedbackFlow(input);
}

const provideInterviewFeedbackPrompt = ai.definePrompt({
  name: 'provideInterviewFeedbackPrompt',
  input: {schema: ProvideInterviewFeedbackInputSchema},
  output: {schema: ProvideInterviewFeedbackOutputSchema},
  prompt: `You are an expert interview coach providing feedback to a candidate.

You will use the provided information about the candidate's answer and performance metrics to provide detailed feedback and recommendations.

Role: {{{role}}}
Interview Question: {{{interviewQuestion}}}
Recorded Answer: {{{recordedAnswer}}}
Speaking Rate: {{{speakingRate}}} words per minute
Filler Word Count: {{{fillerWordCount}}}
Sentiment Score: {{{sentimentScore}}}

Provide detailed feedback and recommendations to the candidate, focusing on strengths, weaknesses, and areas for improvement. Be specific and actionable.
`,
});

const provideInterviewFeedbackFlow = ai.defineFlow(
  {
    name: 'provideInterviewFeedbackFlow',
    inputSchema: ProvideInterviewFeedbackInputSchema,
    outputSchema: ProvideInterviewFeedbackOutputSchema,
  },
  async input => {
    const {output} = await provideInterviewFeedbackPrompt(input);
    return output!;
  }
);
