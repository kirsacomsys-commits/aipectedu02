import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { ArrowLeft } from "lucide-react";

interface QuestionPreviewProps {
  question: {
    question_text: string;
    question_type: string;
    options: string[];
    correct_answer: string;
    points: number;
    difficulty: string;
    category: string | null;
    tags: string[];
  };
  onBack: () => void;
}

const QuestionPreview = ({ question, onBack }: QuestionPreviewProps) => {
  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case "easy": return "bg-green-500/10 text-green-500";
      case "medium": return "bg-yellow-500/10 text-yellow-500";
      case "hard": return "bg-red-500/10 text-red-500";
      default: return "bg-muted text-muted-foreground";
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <Button variant="ghost" size="sm" onClick={onBack}>
          <ArrowLeft className="h-4 w-4 mr-1" /> Back to list
        </Button>
      </div>

      <div className="rounded-lg border bg-card p-6 space-y-5">
        {/* Header metadata */}
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="outline">{question.question_type.replace("_", " ")}</Badge>
          <Badge className={getDifficultyColor(question.difficulty)}>{question.difficulty}</Badge>
          <span className="text-sm text-muted-foreground">{question.points} pts</span>
          {question.category && <Badge variant="secondary">{question.category}</Badge>}
          {question.tags.map((tag) => (
            <Badge key={tag} variant="outline" className="text-xs">{tag}</Badge>
          ))}
        </div>

        {/* Student view label */}
        <div className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
          Student View Preview
        </div>

        {/* Question text */}
        <p className="text-base font-medium leading-relaxed">{question.question_text}</p>

        {/* Answer area based on type */}
        {question.question_type === "multiple_choice" && question.options.length > 0 && (
          <RadioGroup className="space-y-2" disabled>
            {question.options.map((option, i) => (
              <div
                key={i}
                className={`flex items-center gap-3 rounded-md border p-3 ${
                  option === question.correct_answer
                    ? "border-green-500/50 bg-green-500/5"
                    : ""
                }`}
              >
                <RadioGroupItem value={option} id={`opt-${i}`} disabled />
                <Label htmlFor={`opt-${i}`} className="flex-1 cursor-default">
                  {option}
                </Label>
                {option === question.correct_answer && (
                  <Badge className="bg-green-500/10 text-green-600 text-xs">Correct</Badge>
                )}
              </div>
            ))}
          </RadioGroup>
        )}

        {question.question_type === "short_answer" && (
          <div className="space-y-2">
            <Input placeholder="Student would type their answer here..." disabled />
            <p className="text-xs text-muted-foreground">
              Expected answer: <span className="font-medium text-foreground">{question.correct_answer}</span>
            </p>
          </div>
        )}

        {question.question_type === "essay" && (
          <div className="space-y-2">
            <Textarea placeholder="Student would write their essay here..." disabled rows={4} />
            <p className="text-xs text-muted-foreground">
              Grading criteria: <span className="font-medium text-foreground">{question.correct_answer}</span>
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default QuestionPreview;
