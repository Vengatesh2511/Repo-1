'use client';

import { useInterview } from '@/context/interview-context';
import { useRouter } from 'next/navigation';
import React, { useEffect, useMemo } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Loader2 } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

export function ResultsDisplay() {
  const { state, resetInterview } = useInterview();
  const router = useRouter();

  useEffect(() => {
    if (state.status !== 'finished') {
      router.replace('/');
    }
  }, [state.status, router]);

  const chartData = useMemo(() => {
    return state.questions.map((q, index) => ({
      name: `Q${index + 1}`,
      'Filler Words': q.metrics?.fillerWordCount || 0,
      'Speaking Rate': q.metrics?.speakingRate || 0,
      'Sentiment': q.metrics?.sentimentScore || 0,
    }));
  }, [state.questions]);
  
  const averageMetrics = useMemo(() => {
    const total = state.questions.reduce((acc, q) => {
      acc.fillerWordCount += q.metrics?.fillerWordCount || 0;
      acc.speakingRate += q.metrics?.speakingRate || 0;
      acc.sentimentScore += q.metrics?.sentimentScore || 0;
      return acc;
    }, { fillerWordCount: 0, speakingRate: 0, sentimentScore: 0 });
    
    const count = state.questions.length;
    return {
      fillerWordCount: (total.fillerWordCount / count).toFixed(1),
      speakingRate: (total.speakingRate / count).toFixed(0),
      sentimentScore: (total.sentimentScore / count).toFixed(2),
    };
  }, [state.questions]);

  if (state.status !== 'finished') {
    return (
      <div className="flex justify-center items-center h-64">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="text-center">
        <h1 className="text-3xl font-bold font-headline">Interview Report</h1>
        <p className="text-muted-foreground">A summary of your performance for the {state.role} role.</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Performance Overview</CardTitle>
          <CardDescription>Your average scores across all questions.</CardDescription>
        </CardHeader>
        <CardContent className="grid grid-cols-1 md:grid-cols-3 gap-4 text-center">
            <Card>
                <CardHeader><CardTitle className="text-lg">Avg. Speaking Rate</CardTitle></CardHeader>
                <CardContent><p className="text-3xl font-bold">{averageMetrics.speakingRate} <span className="text-base font-normal">wpm</span></p></CardContent>
            </Card>
            <Card>
                <CardHeader><CardTitle className="text-lg">Avg. Filler Words</CardTitle></CardHeader>
                <CardContent><p className="text-3xl font-bold">{averageMetrics.fillerWordCount}</p></CardContent>
            </Card>
            <Card>
                <CardHeader><CardTitle className="text-lg">Avg. Sentiment</CardTitle></CardHeader>
                <CardContent><p className="text-3xl font-bold">{averageMetrics.sentimentScore}</p></CardContent>
            </Card>
        </CardContent>
      </Card>
      
      <Card>
        <CardHeader>
          <CardTitle>Metrics per Question</CardTitle>
        </CardHeader>
        <CardContent>
          <div style={{ width: '100%', height: 300 }}>
            <ResponsiveContainer>
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis yAxisId="left" orientation="left" stroke="hsl(var(--primary))" />
                <YAxis yAxisId="right" orientation="right" stroke="hsl(var(--accent))" />
                <Tooltip />
                <Legend />
                <Bar yAxisId="left" dataKey="Filler Words" fill="hsl(var(--primary))" />
                <Bar yAxisId="right" dataKey="Speaking Rate" fill="hsl(var(--accent))" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
            <CardTitle>Detailed Breakdown</CardTitle>
            <CardDescription>Review each question, your answer, and the AI feedback.</CardDescription>
        </CardHeader>
        <CardContent>
            <Accordion type="single" collapsible className="w-full">
                {state.questions.map((q, index) => (
                <AccordionItem value={`item-${index}`} key={index}>
                    <AccordionTrigger>Question {index + 1}: {q.question.substring(0, 50)}...</AccordionTrigger>
                    <AccordionContent className="space-y-4">
                        <div>
                            <h4 className="font-semibold">Your Answer:</h4>
                            <p className="p-3 bg-muted rounded-md text-sm whitespace-pre-wrap">{q.answer || 'No answer recorded.'}</p>
                        </div>
                        <div>
                            <h4 className="font-semibold">AI Feedback:</h4>
                            <p className="p-3 bg-secondary rounded-md text-sm whitespace-pre-wrap">{q.feedback || 'No feedback available.'}</p>
                        </div>
                         {q.metrics && (
                          <div className="flex gap-2 flex-wrap">
                            <Badge variant="outline">Rate: {q.metrics.speakingRate} wpm</Badge>
                            <Badge variant="outline">Fillers: {q.metrics.fillerWordCount}</Badge>
                            <Badge variant="outline">Sentiment: {q.metrics.sentimentScore.toFixed(2)}</Badge>
                          </div>
                         )}
                    </AccordionContent>
                </AccordionItem>
                ))}
            </Accordion>
        </CardContent>
      </Card>

      <div className="text-center">
        <Button onClick={resetInterview} size="lg">Start New Interview</Button>
      </div>
    </div>
  );
}
