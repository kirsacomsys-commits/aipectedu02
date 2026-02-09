import { useState, useRef } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Upload, Download, FileUp, FileJson, FileSpreadsheet, AlertCircle, CheckCircle2 } from "lucide-react";

interface Question {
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
  created_at: string;
}

interface ImportResult {
  success: number;
  failed: number;
  errors: string[];
}

interface QuestionBankImportExportProps {
  questions: Question[];
  onImportComplete: () => void;
}

const CSV_HEADERS = ["question_text", "question_type", "options", "correct_answer", "points", "category", "difficulty", "tags"];

function escapeCSV(value: string): string {
  if (value.includes(",") || value.includes('"') || value.includes("\n")) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

function parseCSVLine(line: string): string[] {
  const result: string[] = [];
  let current = "";
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    if (inQuotes) {
      if (char === '"' && line[i + 1] === '"') {
        current += '"';
        i++;
      } else if (char === '"') {
        inQuotes = false;
      } else {
        current += char;
      }
    } else {
      if (char === '"') {
        inQuotes = true;
      } else if (char === ",") {
        result.push(current.trim());
        current = "";
      } else {
        current += char;
      }
    }
  }
  result.push(current.trim());
  return result;
}

export default function QuestionBankImportExport({ questions, onImportComplete }: QuestionBankImportExportProps) {
  const { user } = useAuth();
  const [importDialogOpen, setImportDialogOpen] = useState(false);
  const [exportFormat, setExportFormat] = useState<"csv" | "json">("csv");
  const [importResult, setImportResult] = useState<ImportResult | null>(null);
  const [importing, setImporting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const exportQuestions = () => {
    if (questions.length === 0) {
      toast.error("No questions to export");
      return;
    }

    let content: string;
    let filename: string;
    let mimeType: string;

    if (exportFormat === "json") {
      const exportData = questions.map(({ id, created_at, usage_count, ...rest }) => rest);
      content = JSON.stringify(exportData, null, 2);
      filename = `question_bank_${new Date().toISOString().slice(0, 10)}.json`;
      mimeType = "application/json";
    } else {
      const rows = questions.map((q) => [
        escapeCSV(q.question_text),
        q.question_type,
        escapeCSV(q.options.join("|")),
        escapeCSV(q.correct_answer),
        String(q.points),
        q.category || "",
        q.difficulty,
        escapeCSV(q.tags.join("|")),
      ]);
      content = [CSV_HEADERS.join(","), ...rows.map((r) => r.join(","))].join("\n");
      filename = `question_bank_${new Date().toISOString().slice(0, 10)}.csv`;
      mimeType = "text/csv";
    }

    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
    toast.success(`Exported ${questions.length} questions as ${exportFormat.toUpperCase()}`);
  };

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setImporting(true);
    setImportResult(null);

    try {
      const text = await file.text();
      let parsed: Array<Record<string, any>>;

      if (file.name.endsWith(".json")) {
        parsed = JSON.parse(text);
        if (!Array.isArray(parsed)) throw new Error("JSON must be an array of questions");
      } else if (file.name.endsWith(".csv")) {
        parsed = parseCSVFile(text);
      } else {
        throw new Error("Unsupported file type. Use .csv or .json");
      }

      const result = await importQuestions(parsed);
      setImportResult(result);

      if (result.success > 0) {
        onImportComplete();
      }
    } catch (error: any) {
      toast.error("Import failed: " + error.message);
    } finally {
      setImporting(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const parseCSVFile = (text: string): Array<Record<string, any>> => {
    const lines = text.split("\n").filter((l) => l.trim());
    if (lines.length < 2) throw new Error("CSV must have a header row and at least one data row");

    const headers = parseCSVLine(lines[0]).map((h) => h.toLowerCase().trim());
    const requiredHeaders = ["question_text", "correct_answer"];
    for (const req of requiredHeaders) {
      if (!headers.includes(req)) throw new Error(`Missing required column: ${req}`);
    }

    return lines.slice(1).map((line) => {
      const values = parseCSVLine(line);
      const obj: Record<string, any> = {};
      headers.forEach((h, i) => {
        obj[h] = values[i] || "";
      });
      return obj;
    });
  };

  const importQuestions = async (rows: Array<Record<string, any>>): Promise<ImportResult> => {
    let success = 0;
    let failed = 0;
    const errors: string[] = [];

    const validTypes = ["multiple_choice", "short_answer", "essay"];
    const validDifficulties = ["easy", "medium", "hard"];

    const batch = [];

    for (let i = 0; i < rows.length; i++) {
      const row = rows[i];
      const questionText = row.question_text?.toString().trim();
      const correctAnswer = row.correct_answer?.toString().trim();

      if (!questionText || !correctAnswer) {
        failed++;
        errors.push(`Row ${i + 1}: Missing question_text or correct_answer`);
        continue;
      }

      const questionType = validTypes.includes(row.question_type) ? row.question_type : "multiple_choice";
      const difficulty = validDifficulties.includes(row.difficulty) ? row.difficulty : "medium";

      let options: string[] = [];
      if (row.options) {
        options = typeof row.options === "string"
          ? row.options.split("|").map((o: string) => o.trim()).filter(Boolean)
          : Array.isArray(row.options) ? row.options : [];
      }

      let tags: string[] = [];
      if (row.tags) {
        tags = typeof row.tags === "string"
          ? row.tags.split("|").map((t: string) => t.trim()).filter(Boolean)
          : Array.isArray(row.tags) ? row.tags : [];
      }

      const points = parseInt(row.points) || 1;
      const category = row.category?.toString().trim() || null;

      batch.push({
        instructor_id: user?.id,
        question_text: questionText,
        question_type: questionType,
        options,
        correct_answer: correctAnswer,
        points,
        category,
        difficulty,
        tags,
      });
    }

    if (batch.length > 0) {
      // Insert in chunks of 50
      for (let i = 0; i < batch.length; i += 50) {
        const chunk = batch.slice(i, i + 50);
        const { error } = await supabase.from("question_bank").insert(chunk);
        if (error) {
          failed += chunk.length;
          errors.push(`Batch insert error: ${error.message}`);
        } else {
          success += chunk.length;
        }
      }
    }

    if (success > 0) toast.success(`Imported ${success} questions`);
    if (failed > 0) toast.error(`${failed} questions failed`);

    return { success, failed, errors };
  };

  return (
    <div className="flex gap-2">
      {/* Export */}
      <div className="flex items-center gap-1">
        <Select value={exportFormat} onValueChange={(v) => setExportFormat(v as "csv" | "json")}>
          <SelectTrigger className="w-[100px] h-9">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="csv">
              <span className="flex items-center gap-1"><FileSpreadsheet className="h-3 w-3" /> CSV</span>
            </SelectItem>
            <SelectItem value="json">
              <span className="flex items-center gap-1"><FileJson className="h-3 w-3" /> JSON</span>
            </SelectItem>
          </SelectContent>
        </Select>
        <Button variant="outline" size="sm" onClick={exportQuestions}>
          <Download className="h-4 w-4 mr-1" />
          Export
        </Button>
      </div>

      {/* Import */}
      <Dialog open={importDialogOpen} onOpenChange={(open) => { setImportDialogOpen(open); if (!open) setImportResult(null); }}>
        <DialogTrigger asChild>
          <Button variant="outline" size="sm">
            <Upload className="h-4 w-4 mr-1" />
            Import
          </Button>
        </DialogTrigger>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Import Questions</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="rounded-lg border-2 border-dashed border-muted-foreground/25 p-6 text-center">
              <FileUp className="h-10 w-10 mx-auto text-muted-foreground mb-2" />
              <p className="text-sm text-muted-foreground mb-3">
                Upload a CSV or JSON file with your questions
              </p>
              <input
                ref={fileInputRef}
                type="file"
                accept=".csv,.json"
                onChange={handleFileSelect}
                className="hidden"
              />
              <Button onClick={() => fileInputRef.current?.click()} disabled={importing}>
                {importing ? "Importing..." : "Choose File"}
              </Button>
            </div>

            <div className="space-y-2 text-sm">
              <p className="font-medium">File format:</p>
              <div className="rounded-md bg-muted p-3 text-xs font-mono space-y-1">
                <p className="text-muted-foreground">CSV columns (pipe-separate options & tags):</p>
                <p>question_text, question_type, options, correct_answer, points, category, difficulty, tags</p>
                <p className="text-muted-foreground mt-2">Example row:</p>
                <p>"What is 2+2?", multiple_choice, 3|4|5|6, 4, 1, Math, easy, arithmetic|addition</p>
              </div>
            </div>

            {importResult && (
              <div className="rounded-md border p-3 space-y-2">
                <div className="flex gap-3">
                  {importResult.success > 0 && (
                    <Badge className="bg-green-500/10 text-green-500">
                      <CheckCircle2 className="h-3 w-3 mr-1" />
                      {importResult.success} imported
                    </Badge>
                  )}
                  {importResult.failed > 0 && (
                    <Badge variant="destructive">
                      <AlertCircle className="h-3 w-3 mr-1" />
                      {importResult.failed} failed
                    </Badge>
                  )}
                </div>
                {importResult.errors.length > 0 && (
                  <ul className="text-xs text-destructive space-y-1 max-h-32 overflow-y-auto">
                    {importResult.errors.map((err, i) => (
                      <li key={i}>• {err}</li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
