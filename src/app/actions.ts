'use server';

import { generateInterviewQuestions } from '@/ai/flows/generate-interview-questions';
import { capturePerformanceMetrics } from '@/ai/flows/capture-performance-metrics';
import { provideInterviewFeedback } from '@/ai/flows/provide-interview-feedback';
import { textToSpeech } from '@/ai/flows/text-to-speech';
import { z } from 'zod';

const getQuestionsSchema = z.object({
  role: z.string().min(2, 'Role must be at least 2 characters.'),
  industry: z.string().min(2, 'Industry must be at least 2 characters.'),
});

export async function getQuestionsAction(values: z.infer<typeof getQuestionsSchema>) {
  const validatedFields = getQuestionsSchema.safeParse(values);
  if (!validatedFields.success) {
    return { error: "Invalid input." };
  }
  
  const { role, industry } = validatedFields.data;

  try {
    const result = await generateInterviewQuestions({ role, industry });
    if (!result.questions || result.questions.length === 0) {
      return { error: 'Could not generate questions. Please try a different role or industry.' };
    }
    return { questions: result.questions };
  } catch (error) {
    console.error(error);
    return { error: 'An unexpected error occurred. Please try again.' };
  }
}

export async function getFeedbackAction(question: string, answer: string, role: string) {
  if (!answer) {
    return { error: 'Answer cannot be empty.' };
  }

  try {
    const metrics = await capturePerformanceMetrics({ answer });
    const feedbackData = await provideInterviewFeedback({
      role,
      interviewQuestion: question,
      recordedAnswer: answer,
      ...metrics,
    });
    
    return {
      metrics,
      feedback: feedbackData.feedback,
    };
  } catch (error) {
    console.error(error);
    return { error: 'Failed to get feedback. Please try again.' };
  }
}

const readAloudSchema = z.object({
  text: z.string().min(1, 'Text cannot be empty.'),
});

export async function readAloudAction(values: z.infer<typeof readAloudSchema>) {
  const validatedFields = readAloudSchema.safeParse(values);
  if (!validatedFields.success) {
    return { error: 'Invalid input.' };
  }
  try {
    const { audioDataUri } = await textToSpeech({ text: validatedFields.data.text });
    return { audioDataUri };
  } catch (error) {
    console.error(error);
    return { error: 'Failed to generate audio. Please try again.' };
  }
}
