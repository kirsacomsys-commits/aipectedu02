import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

export interface AIGradeResult {
  suggestedScore: number;
  feedback: string;
  strengths: string[];
  improvements: string[];
  confidence: 'high' | 'medium' | 'low';
}

interface GradeEssayParams {
  essayContent: string;
  assignmentTitle: string;
  assignmentDescription?: string;
  maxScore: number;
  rubric?: string;
}

export function useAIGrading() {
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const gradeEssay = async (params: GradeEssayParams): Promise<AIGradeResult | null> => {
    if (!params.essayContent?.trim()) {
      toast({
        title: 'No Content',
        description: 'There is no essay content to grade.',
        variant: 'destructive'
      });
      return null;
    }

    setLoading(true);
    
    try {
      const { data, error } = await supabase.functions.invoke('grade-essay', {
        body: params
      });

      if (error) {
        throw error;
      }

      if (data.error) {
        throw new Error(data.error);
      }

      toast({
        title: 'AI Grading Complete',
        description: `Suggested score: ${data.suggestedScore}/${params.maxScore} (${data.confidence} confidence)`,
      });

      return data as AIGradeResult;
    } catch (error) {
      console.error('AI grading error:', error);
      
      const message = error instanceof Error ? error.message : 'Failed to get AI grading suggestion';
      
      toast({
        title: 'AI Grading Failed',
        description: message,
        variant: 'destructive'
      });
      
      return null;
    } finally {
      setLoading(false);
    }
  };

  return {
    gradeEssay,
    loading
  };
}
