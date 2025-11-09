'use server';

/**
 * @fileOverview Creates a personalized interview preparation path based on the user's current role and skill level.
 *
 * - createPersonalizedInterviewPath - A function that generates the personalized interview path.
 * - CreatePersonalizedInterviewPathInput - The input type for the createPersonalizedInterviewPath function.
 * - CreatePersonalizedInterviewPathOutput - The return type for the createPersonalizedInterviewPath function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const CreatePersonalizedInterviewPathInputSchema = z.object({
  userRole: z.string().describe('The current role of the user.'),
  userSkills: z.string().describe('A comma-separated list of the user\'s skills.'),
  jobDescription: z.string().describe('The job description for which the user is interviewing.'),
});
export type CreatePersonalizedInterviewPathInput = z.infer<typeof CreatePersonalizedInterviewPathInputSchema>;

const CreatePersonalizedInterviewPathOutputSchema = z.object({
  interviewPath: z.string().describe('A list of suggested interview questions and topics to practice.'),
});
export type CreatePersonalizedInterviewPathOutput = z.infer<typeof CreatePersonalizedInterviewPathOutputSchema>;

export async function createPersonalizedInterviewPath(input: CreatePersonalizedInterviewPathInput): Promise<CreatePersonalizedInterviewPathOutput> {
  return createPersonalizedInterviewPathFlow(input);
}

const prompt = ai.definePrompt({
  name: 'createPersonalizedInterviewPathPrompt',
  input: {schema: CreatePersonalizedInterviewPathInputSchema},
  output: {schema: CreatePersonalizedInterviewPathOutputSchema},
  prompt: `You are an expert career coach. A user is preparing for an interview.

Based on the user's current role, skills, and the job description, create a personalized interview preparation path. The interview path should include a list of specific interview questions to practice and key topics to review.

User Role: {{{userRole}}}
User Skills: {{{userSkills}}}
Job Description: {{{jobDescription}}}

Personalized Interview Preparation Path:
`,
});

const createPersonalizedInterviewPathFlow = ai.defineFlow(
  {
    name: 'createPersonalizedInterviewPathFlow',
    inputSchema: CreatePersonalizedInterviewPathInputSchema,
    outputSchema: CreatePersonalizedInterviewPathOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
