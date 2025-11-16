'use client';

import { useInterview } from '@/context/interview-context';
import { useRouter } from 'next/navigation';
import React, { useEffect, useState, useRef, useTransition } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Progress } from '@/components/ui/progress';
import { getFeedbackAction, readAloudAction } from '@/app/actions';
import { useToast } from '@/hooks/use-toast';
import { Mic, MicOff, BrainCircuit, Loader2, BarChart, Clock, MessageSquare, ThumbsUp, ThumbsDown, Volume2, Play } from 'lucide-react';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';

// Define the type for the SpeechRecognition API
interface CustomSpeechRecognition extends SpeechRecognition {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
}

export function InterviewSession() {
  const { state, submitAnswer, nextQuestion, finishInterview } = useInterview();
  const router = useRouter();
  const { toast } = useToast();

  const [isRecording, setIsRecording] = useState(false);
  const [currentAnswer, setCurrentAnswer] = useState('');
  const recognitionRef = useRef<CustomSpeechRecognition | null>(null);
  const [timeLeft, setTimeLeft] = useState(60);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const [isFeedbackLoading, startFeedbackTransition] = useTransition();
  const [isAudioLoading, startAudioTransition] = useTransition();
  const [audioDataUri, setAudioDataUri] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);


  const currentQ = state.questions[state.currentQuestionIndex];
  const isAnswered = !!currentQ?.answer;

  const stopRecording = () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
    }
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    setIsRecording(false);
  };
  
  const startTimer = () => {
    setTimeLeft(60);
    timerRef.current = setInterval(() => {
      setTimeLeft(prevTime => {
        if (prevTime <= 1) {
          stopRecording();
          toast({
            title: "Time's Up!",
            description: "The recording has been stopped.",
          });
          return 0;
        }
        return prevTime - 1;
      });
    }, 1000);
  };

  useEffect(() => {
    if (state.status !== 'in_progress') {
      router.replace('/');
    }
  }, [state.status, router]);

  useEffect(() => {
    // This code runs only on the client
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      toast({
        variant: 'destructive',
        title: 'Browser Not Supported',
        description: 'Speech recognition is not supported in your browser. Please try Chrome or Safari.',
      });
      return;
    }

    const recognition = new SpeechRecognition() as CustomSpeechRecognition;
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = 'en-US';

    recognition.onstart = () => {
      setIsRecording(true);
      startTimer();
    };

    recognition.onend = () => {
      stopRecording();
    };

    recognition.onerror = (event: SpeechRecognitionErrorEvent) => {
      if (event.error !== 'no-speech') {
        toast({
          variant: 'destructive',
          title: 'Recognition Error',
          description: `Error: ${event.error}. Please check microphone permissions.`,
        });
      }
      stopRecording();
    };

    recognition.onresult = (event: SpeechRecognitionEvent) => {
      let interim_transcript = '';
      let final_transcript = '';
      for (let i = event.resultIndex; i < event.results.length; ++i) {
        if (event.results[i].isFinal) {
          final_transcript += event.results[i][0].transcript;
        } else {
          interim_transcript += event.results[i][0].transcript;
        }
      }
       setCurrentAnswer(prev => prev + final_transcript + interim_transcript);
    };
    
    recognitionRef.current = recognition;

    return () => {
      recognition.stop();
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, [toast]);
  
  useEffect(() => {
    if (isAnswered) {
      setCurrentAnswer(currentQ.answer || '');
    } else {
      setCurrentAnswer('');
    }
    setTimeLeft(60);
    setAudioDataUri(null);
    setIsPlaying(false);
    if(audioRef.current){
      audioRef.current.pause();
      audioRef.current = null;
    }
  }, [currentQ, isAnswered]);

  const handleToggleRecording = () => {
    if (isRecording) {
      stopRecording();
    } else {
      if (isAnswered) { // If retaking, clear previous answer
        setCurrentAnswer('');
      }
      recognitionRef.current?.start();
    }
  };

  const handleGetFeedback = () => {
    if (!currentAnswer) {
      toast({ title: 'Please provide an answer first.', variant: 'destructive' });
      return;
    }
    startFeedbackTransition(async () => {
      const result = await getFeedbackAction(currentQ.question, currentAnswer, state.role);
      if (result.error) {
        toast({ title: 'Error getting feedback', description: result.error, variant: 'destructive' });
      } else if (result.feedback && result.metrics) {
        submitAnswer(currentAnswer, result.feedback, result.metrics);
        toast({ title: 'Feedback Generated!', description: 'Check out your performance below.' });
      }
    });
  };

  const handleReadAloud = () => {
    if (audioDataUri && audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
        setIsPlaying(false);
      } else {
        audioRef.current.play();
        setIsPlaying(true);
      }
      return;
    }

    startAudioTransition(async () => {
      const result = await readAloudAction({ text: currentQ.question });
      if (result.error) {
        toast({ title: 'Error generating audio', description: result.error, variant: 'destructive' });
      } else if (result.audioDataUri) {
        setAudioDataUri(result.audioDataUri);
        const audio = new Audio(result.audioDataUri);
        audioRef.current = audio;
        audio.play();
        setIsPlaying(true);
        audio.onended = () => setIsPlaying(false);
      }
    });
  }

  if (state.status !== 'in_progress' || !currentQ) {
    return (
      <div className="flex justify-center items-center h-64">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  const progressValue = ((state.currentQuestionIndex + 1) / state.questions.length) * 100;
  const isLastQuestion = state.currentQuestionIndex === state.questions.length - 1;

  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;

  return (
    <div className="max-w-3xl mx-auto space-y-8">
      <div>
        <div className="flex justify-between items-center mb-2">
          <p className="text-sm text-muted-foreground">Question {state.currentQuestionIndex + 1} of {state.questions.length}</p>
          {isRecording && (
            <div className="text-sm font-medium text-primary">
              <Clock className="inline-block mr-1 h-4 w-4" />
              {minutes}:{seconds < 10 ? `0${seconds}` : seconds}
            </div>
          )}
        </div>
        <Progress value={progressValue} className="w-full h-2" />
      </div>

      <Card className="shadow-lg">
        <CardHeader className="flex flex-row items-start justify-between">
          <div>
            <CardTitle className="font-headline text-2xl">{currentQ.question}</CardTitle>
            <CardDescription>You have 1 minute to answer. Record your answer using your microphone or type it below.</CardDescription>
          </div>
          <Button onClick={handleReadAloud} variant="ghost" size="icon" disabled={isAudioLoading || isRecording}>
            {isAudioLoading ? <Loader2 className="animate-spin" /> : isPlaying ? <Play className="fill-primary"/> :<Volume2 />}
            <span className="sr-only">Read question aloud</span>
          </Button>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-4">
            <Button onClick={handleToggleRecording} size="lg" className="w-full" disabled={isAnswered && !isFeedbackLoading}>
              {isRecording ? <MicOff className="mr-2" /> : <Mic className="mr-2" />}
              {isRecording ? 'Stop Recording' : isAnswered ? 'Record Again' : 'Start Recording'}
            </Button>
            {isRecording && <p className="text-center text-primary animate-pulse">Listening...</p>}
            <Textarea
              placeholder="Your transcribed answer will appear here, or you can type directly..."
              value={currentAnswer}
              onChange={(e) => setCurrentAnswer(e.target.value)}
              readOnly={isRecording && !isAnswered}
              rows={6}
            />
          </div>

          {!isAnswered && (
            <Button onClick={handleGetFeedback} className="w-full" disabled={isFeedbackLoading || isRecording || !currentAnswer}>
              {isFeedbackLoading ? <Loader2 className="mr-2 animate-spin" /> : <BrainCircuit className="mr-2" />}
              Get Feedback
            </Button>
          )}

          {isFeedbackLoading && !isAnswered && (
             <div className="text-center text-muted-foreground">Analyzing your answer...</div>
          )}
        </CardContent>
      </Card>
      
      {isAnswered && currentQ.feedback && currentQ.metrics && (
        <Card>
          <CardHeader>
            <CardTitle>Your Feedback</CardTitle>
          </CardHeader>
          <CardContent>
            <Accordion type="single" collapsible defaultValue="feedback">
              <AccordionItem value="metrics">
                <AccordionTrigger><BarChart className="mr-2 text-primary"/>Performance Metrics</AccordionTrigger>
                <AccordionContent className="grid grid-cols-1 md:grid-cols-3 gap-4 text-center">
                    <Card>
                        <CardHeader><CardTitle className="text-base"><Clock className="inline-block mr-2"/>Speaking Rate</CardTitle></CardHeader>
                        <CardContent><p className="text-2xl font-bold">{currentQ.metrics.speakingRate}<span className="text-sm font-normal"> wpm</span></p></CardContent>
                    </Card>
                    <Card>
                        <CardHeader><CardTitle className="text-base"><MessageSquare className="inline-block mr-2"/>Filler Words</CardTitle></CardHeader>
                        <CardContent><p className="text-2xl font-bold">{currentQ.metrics.fillerWordCount}</p></CardContent>
                    </Card>
                    <Card>
                        <CardHeader><CardTitle className="text-base">{currentQ.metrics.sentimentScore > 0 ? <ThumbsUp className="inline-block mr-2"/> : <ThumbsDown className="inline-block mr-2"/>}Sentiment</CardTitle></CardHeader>
                        <CardContent><p className="text-2xl font-bold">{currentQ.metrics.sentimentScore.toFixed(2)}</p></CardContent>
                    </Card>
                </AccordionContent>
              </AccordionItem>
              <AccordionItem value="feedback">
                <AccordionTrigger><BrainCircuit className="mr-2 text-primary"/>AI Analysis</AccordionTrigger>
                <AccordionContent className="prose prose-sm max-w-none whitespace-pre-wrap text-foreground">
                  {currentQ.feedback}
                </AccordionContent>
              </AccordionItem>
            </Accordion>
            
            <div className="mt-6">
              {isLastQuestion ? (
                <Button onClick={finishInterview} className="w-full">Finish & View Results</Button>
              ) : (
                <Button onClick={nextQuestion} className="w-full">Next Question</Button>
              )}
            </div>

          </CardContent>
        </Card>
      )}
    </div>
  );
}
