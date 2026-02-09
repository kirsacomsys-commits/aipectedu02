import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Search, Library, FileQuestion, Eye } from "lucide-react";
import QuestionPreview from "./QuestionPreview";

interface BankQuestion {
  id: string;
  question_text: string;
  question_type: string;
  options: string[];
  correct_answer: string;
  points: number;
  category: string | null;
  difficulty: string;
  tags: string[];
  usage_count: number;
}

interface QuestionBankPickerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  quizId: string;
  existingQuestionCount: number;
  onQuestionsAdded: () => void;
}

const QuestionBankPicker = ({
  open,
  onOpenChange,
  quizId,
  existingQuestionCount,
  onQuestionsAdded,
}: QuestionBankPickerProps) => {
  const { user } = useAuth();
  const [questions, setQuestions] = useState<BankQuestion[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [searchQuery, setSearchQuery] = useState("");
  const [filterType, setFilterType] = useState<string>("all");
  const [filterDifficulty, setFilterDifficulty] = useState<string>("all");
  const [importing, setImporting] = useState(false);
  const [previewQuestion, setPreviewQuestion] = useState<BankQuestion | null>(null);

  useEffect(() => {
    if (open && user) {
      fetchQuestions();
      setSelectedIds(new Set());
    }
  }, [open, user]);

  const fetchQuestions = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from("question_bank")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) throw error;
      const mapped = (data || []).map((q) => ({
        ...q,
        options: Array.isArray(q.options) ? (q.options as string[]) : [],
        tags: q.tags || [],
        difficulty: q.difficulty || "medium",
        usage_count: q.usage_count || 0,
      }));
      setQuestions(mapped);
    } catch (error: any) {
      toast.error("Failed to load question bank: " + error.message);
    } finally {
      setLoading(false);
    }
  };

  const filteredQuestions = questions.filter((q) => {
    const matchesSearch =
      q.question_text.toLowerCase().includes(searchQuery.toLowerCase()) ||
      q.tags.some((t) => t.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesType = filterType === "all" || q.question_type === filterType;
    const matchesDifficulty =
      filterDifficulty === "all" || q.difficulty === filterDifficulty;
    return matchesSearch && matchesType && matchesDifficulty;
  });

  const toggleSelection = (id: string) => {
    const newSet = new Set(selectedIds);
    if (newSet.has(id)) {
      newSet.delete(id);
    } else {
      newSet.add(id);
    }
    setSelectedIds(newSet);
  };

  const selectAll = () => {
    if (selectedIds.size === filteredQuestions.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(filteredQuestions.map((q) => q.id)));
    }
  };

  const handleImport = async () => {
    if (selectedIds.size === 0) {
      toast.error("Please select at least one question");
      return;
    }

    setImporting(true);
    try {
      const selectedQuestions = questions.filter((q) => selectedIds.has(q.id));
      
      // Create quiz questions from selected bank questions
      const questionsToInsert = selectedQuestions.map((q, index) => ({
        quiz_id: quizId,
        question_type: q.question_type,
        question_text: q.question_text,
        options: q.options,
        correct_answer: q.correct_answer,
        points: q.points,
        order_index: existingQuestionCount + index,
        source_question_id: q.id,
      }));

      const { error: insertError } = await supabase
        .from("quiz_questions")
        .insert(questionsToInsert);

      if (insertError) throw insertError;

      // Update usage counts for imported questions
      for (const id of selectedIds) {
        const question = questions.find(q => q.id === id);
        if (question) {
          await supabase
            .from("question_bank")
            .update({ usage_count: (question.usage_count || 0) + 1 })
            .eq("id", id);
        }
      }

      toast.success(`Imported ${selectedIds.size} question(s) successfully!`);
      onQuestionsAdded();
      onOpenChange(false);
    } catch (error: any) {
      toast.error("Failed to import questions: " + error.message);
    } finally {
      setImporting(false);
    }
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case "easy":
        return "bg-green-500/10 text-green-500";
      case "medium":
        return "bg-yellow-500/10 text-yellow-500";
      case "hard":
        return "bg-red-500/10 text-red-500";
      default:
        return "bg-muted text-muted-foreground";
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[85vh] flex flex-col">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Library className="h-5 w-5" />
            Import from Question Bank
          </DialogTitle>
        </DialogHeader>

        {previewQuestion ? (
          <QuestionPreview
            question={previewQuestion}
            onBack={() => setPreviewQuestion(null)}
          />
        ) : (
          <>
            {/* Filters */}
            <div className="flex flex-wrap gap-3 py-2">
              <div className="flex-1 min-w-[200px]">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search questions or tags..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>
              <Select value={filterType} onValueChange={setFilterType}>
                <SelectTrigger className="w-[150px]">
                  <SelectValue placeholder="Type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Types</SelectItem>
                  <SelectItem value="multiple_choice">Multiple Choice</SelectItem>
                  <SelectItem value="short_answer">Short Answer</SelectItem>
                  <SelectItem value="essay">Essay</SelectItem>
                </SelectContent>
              </Select>
              <Select value={filterDifficulty} onValueChange={setFilterDifficulty}>
                <SelectTrigger className="w-[140px]">
                  <SelectValue placeholder="Difficulty" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All</SelectItem>
                  <SelectItem value="easy">Easy</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="hard">Hard</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Selection header */}
            <div className="flex items-center justify-between py-2 border-b">
              <div className="flex items-center gap-2">
                <Checkbox
                  checked={
                    filteredQuestions.length > 0 &&
                    selectedIds.size === filteredQuestions.length
                  }
                  onCheckedChange={selectAll}
                />
                <span className="text-sm text-muted-foreground">
                  {selectedIds.size > 0
                    ? `${selectedIds.size} selected`
                    : `Select all (${filteredQuestions.length})`}
                </span>
              </div>
              <Badge variant="outline">
                {filteredQuestions.length} question(s) available
              </Badge>
            </div>

            {/* Questions list */}
            <ScrollArea className="flex-1 min-h-[300px]">
              {loading ? (
                <div className="flex items-center justify-center py-8 text-muted-foreground">
                  Loading questions...
                </div>
              ) : filteredQuestions.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-center">
                  <FileQuestion className="h-12 w-12 text-muted-foreground mb-4" />
                  <p className="font-medium">No questions found</p>
                  <p className="text-sm text-muted-foreground">
                    {questions.length === 0
                      ? "Add questions to your bank first"
                      : "Try adjusting your filters"}
                  </p>
                </div>
              ) : (
                <div className="space-y-2 pr-4">
                  {filteredQuestions.map((q) => (
                    <div
                      key={q.id}
                      className={`flex items-start gap-3 p-3 rounded-lg border cursor-pointer transition-colors ${
                        selectedIds.has(q.id)
                          ? "bg-primary/5 border-primary/30"
                          : "hover:bg-muted/50"
                      }`}
                      onClick={() => toggleSelection(q.id)}
                    >
                      <Checkbox
                        checked={selectedIds.has(q.id)}
                        onCheckedChange={() => toggleSelection(q.id)}
                        onClick={(e) => e.stopPropagation()}
                      />
                      <div className="flex-1 min-w-0">
                        <p className="font-medium line-clamp-2">{q.question_text}</p>
                        <div className="flex flex-wrap items-center gap-2 mt-2">
                          <Badge variant="outline" className="text-xs">
                            {q.question_type.replace("_", " ")}
                          </Badge>
                          <Badge className={`text-xs ${getDifficultyColor(q.difficulty)}`}>
                            {q.difficulty}
                          </Badge>
                          <span className="text-xs text-muted-foreground">
                            {q.points} pts
                          </span>
                          {q.category && (
                            <Badge variant="secondary" className="text-xs">
                              {q.category}
                            </Badge>
                          )}
                        </div>
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="shrink-0"
                        onClick={(e) => {
                          e.stopPropagation();
                          setPreviewQuestion(q);
                        }}
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </ScrollArea>
          </>
        )}

        <DialogFooter className="pt-4 border-t">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button
            onClick={handleImport}
            disabled={selectedIds.size === 0 || importing}
          >
            {importing
              ? "Importing..."
              : `Import ${selectedIds.size} Question${selectedIds.size !== 1 ? "s" : ""}`}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default QuestionBankPicker;
