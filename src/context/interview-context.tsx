'use client';

import type { InterviewQuestion, InterviewSession } from '@/lib/types';
import { useRouter } from 'next/navigation';
import React, { createContext, useContext, useReducer, type ReactNode } from 'react';

type InterviewState = InterviewSession;

type Action =
  | { type: 'START_INTERVIEW'; payload: { role: string; industry: string; questions: string[] } }
  | { type: 'SUBMIT_ANSWER'; payload: { answer: string; feedback: string; metrics: any } }
  | { type: 'NEXT_QUESTION' }
  | { type: 'FINISH_INTERVIEW' }
  | { type: 'RESET_INTERVIEW' };

const initialState: InterviewState = {
  role: '',
  industry: '',
  questions: [],
  currentQuestionIndex: 0,
  status: 'not_started',
};

function interviewReducer(state: InterviewState, action: Action): InterviewState {
  switch (action.type) {
    case 'START_INTERVIEW':
      return {
        ...initialState,
        role: action.payload.role,
        industry: action.payload.industry,
        questions: action.payload.questions.map(q => ({ question: q })),
        status: 'in_progress',
        currentQuestionIndex: 0,
      };
    case 'SUBMIT_ANSWER':
      const updatedQuestions = [...state.questions];
      updatedQuestions[state.currentQuestionIndex] = {
        ...updatedQuestions[state.currentQuestionIndex],
        ...action.payload,
      };
      return {
        ...state,
        questions: updatedQuestions,
      };
    case 'NEXT_QUESTION':
      if (state.currentQuestionIndex < state.questions.length - 1) {
        return {
          ...state,
          currentQuestionIndex: state.currentQuestionIndex + 1,
        };
      }
      return state; // No change if it's the last question
    case 'FINISH_INTERVIEW':
      return {
        ...state,
        status: 'finished',
      };
    case 'RESET_INTERVIEW':
      return initialState;
    default:
      return state;
  }
}

interface InterviewContextType {
  state: InterviewState;
  dispatch: React.Dispatch<Action>;
}

const InterviewContext = createContext<InterviewContextType | undefined>(undefined);

export function InterviewProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(interviewReducer, initialState);

  return (
    <InterviewContext.Provider value={{ state, dispatch }}>
      {children}
    </InterviewContext.Provider>
  );
}

export function useInterview() {
  const context = useContext(InterviewContext);
  if (context === undefined) {
    throw new Error('useInterview must be used within an InterviewProvider');
  }
  const router = useRouter();

  const startInterview = (role: string, industry: string, questions: string[]) => {
    context.dispatch({ type: 'START_INTERVIEW', payload: { role, industry, questions } });
    router.push('/interview');
  };

  const submitAnswer = (answer: string, feedback: string, metrics: any) => {
    context.dispatch({ type: 'SUBMIT_ANSWER', payload: { answer, feedback, metrics } });
  };
  
  const nextQuestion = () => {
    context.dispatch({ type: 'NEXT_QUESTION' });
  };

  const finishInterview = () => {
    context.dispatch({ type: 'FINISH_INTERVIEW' });
    router.push('/results');
  };
  
  const resetInterview = () => {
    context.dispatch({ type: 'RESET_INTERVIEW' });
    router.push('/');
  };

  return { ...context, state: context.state, startInterview, submitAnswer, nextQuestion, finishInterview, resetInterview };
}
