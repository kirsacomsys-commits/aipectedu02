import { useState, useRef } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Upload, FileSpreadsheet, CheckCircle2, XCircle, Loader2, Download } from "lucide-react";

interface CsvStudent {
  full_name: string;
  email: string;
  password: string;
  grade?: string;
  section?: string;
  gender?: string;
  date_of_birth?: string;
  phone?: string;
  parent_name?: string;
  parent_phone?: string;
  parent_email?: string;
  address?: string;
  city?: string;
  state?: string;
}

interface ImportResult {
  name: string;
  email: string;
  status: "success" | "error";
  message: string;
}

export function BulkAdmissionImportDialog({ onSuccess }: { onSuccess?: () => void }) {
  const [open, setOpen] = useState(false);
  const [parsed, setParsed] = useState<CsvStudent[]>([]);
  const [importing, setImporting] = useState(false);
  const [results, setResults] = useState<ImportResult[]>([]);
  const [progress, setProgress] = useState(0);
  const fileRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const downloadTemplate = () => {
    const headers = "full_name,email,password,grade,section,gender,date_of_birth,phone,parent_name,parent_phone,parent_email,address,city,state";
    const sample = "John Doe,john@example.com,password123,10,A,male,2010-05-15,9876543210,Jane Doe,9876543211,jane@example.com,123 Main St,Mumbai,Maharashtra";
    const blob = new Blob([headers + "\n" + sample], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "admission_import_template.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  const parseCsv = (text: string): CsvStudent[] => {
    const lines = text.trim().split("\n");
    if (lines.length < 2) return [];
    const headers = lines[0].split(",").map(h => h.trim().toLowerCase().replace(/\s+/g, "_"));
    return lines.slice(1).filter(l => l.trim()).map(line => {
      const values = line.split(",").map(v => v.trim());
      const obj: any = {};
      headers.forEach((h, i) => { obj[h] = values[i] || ""; });
      return obj as CsvStudent;
    });
  };

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setResults([]);
    const reader = new FileReader();
    reader.onload = (ev) => {
      const text = ev.target?.result as string;
      const students = parseCsv(text);
      setParsed(students);
    };
    reader.readAsText(file);
  };

  const handleImport = async () => {
    if (parsed.length === 0) return;
    setImporting(true);
    setProgress(0);
    const importResults: ImportResult[] = [];

    for (let i = 0; i < parsed.length; i++) {
      const s = parsed[i];
      try {
        if (!s.full_name || !s.email || !s.password) {
          throw new Error("Missing required fields (full_name, email, password)");
        }
        if (s.password.length < 6) {
          throw new Error("Password must be at least 6 characters");
        }

        const { data: authData, error: authError } = await supabase.auth.signUp({
          email: s.email,
          password: s.password,
          options: { data: { full_name: s.full_name, role: "student" } },
        });

        if (authError) throw authError;
        if (!authData.user) throw new Error("Failed to create user");

        const { error: admError } = await supabase.from("student_admissions").insert({
          user_id: authData.user.id,
          grade: s.grade || null,
          section: s.section || null,
          gender: s.gender || null,
          date_of_birth: s.date_of_birth || null,
          phone: s.phone || null,
          parent_name: s.parent_name || null,
          parent_phone: s.parent_phone || null,
          parent_email: s.parent_email || null,
          address: s.address || null,
          city: s.city || null,
          state: s.state || null,
        });

        if (admError) throw admError;

        importResults.push({ name: s.full_name, email: s.email, status: "success", message: "Admitted successfully" });
      } catch (err: any) {
        importResults.push({ name: s.full_name || "Unknown", email: s.email || "", status: "error", message: err.message || "Import failed" });
      }
      setProgress(Math.round(((i + 1) / parsed.length) * 100));
      setResults([...importResults]);
    }

    setImporting(false);
    const successCount = importResults.filter(r => r.status === "success").length;
    toast({
      title: "Import Complete",
      description: `${successCount} of ${parsed.length} students admitted successfully`,
    });
    if (successCount > 0) onSuccess?.();
  };

  const reset = () => {
    setParsed([]);
    setResults([]);
    setProgress(0);
    if (fileRef.current) fileRef.current.value = "";
  };

  return (
    <Dialog open={open} onOpenChange={(v) => { setOpen(v); if (!v) reset(); }}>
      <DialogTrigger asChild>
        <Button variant="outline" className="gap-2">
          <Upload className="w-4 h-4" /> Bulk Admit (CSV)
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-3xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <FileSpreadsheet className="w-5 h-5" /> Bulk Student Admission via CSV
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <Button variant="outline" size="sm" onClick={downloadTemplate} className="gap-2">
              <Download className="w-4 h-4" /> Download Template
            </Button>
            <span className="text-sm text-muted-foreground">Required: full_name, email, password</span>
          </div>

          <div className="border-2 border-dashed border-border rounded-lg p-6 text-center">
            <input ref={fileRef} type="file" accept=".csv" onChange={handleFile} className="hidden" id="csv-admission-upload" />
            <label htmlFor="csv-admission-upload" className="cursor-pointer flex flex-col items-center gap-2">
              <Upload className="w-8 h-8 text-muted-foreground" />
              <span className="text-sm text-muted-foreground">Click to upload CSV file</span>
            </label>
          </div>

          {parsed.length > 0 && results.length === 0 && (
            <>
              <div className="text-sm font-medium">{parsed.length} students found in CSV</div>
              <div className="max-h-48 overflow-y-auto border rounded-md">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Name</TableHead>
                      <TableHead>Email</TableHead>
                      <TableHead>Grade</TableHead>
                      <TableHead>Section</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {parsed.slice(0, 10).map((s, i) => (
                      <TableRow key={i}>
                        <TableCell className="font-medium">{s.full_name}</TableCell>
                        <TableCell>{s.email}</TableCell>
                        <TableCell>{s.grade || "-"}</TableCell>
                        <TableCell>{s.section || "-"}</TableCell>
                      </TableRow>
                    ))}
                    {parsed.length > 10 && (
                      <TableRow>
                        <TableCell colSpan={4} className="text-center text-muted-foreground">
                          ...and {parsed.length - 10} more
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </div>
              <Button onClick={handleImport} disabled={importing} className="w-full gap-2">
                {importing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
                Import {parsed.length} Students
              </Button>
            </>
          )}

          {importing && (
            <div className="space-y-2">
              <Progress value={progress} />
              <p className="text-sm text-muted-foreground text-center">{progress}% complete</p>
            </div>
          )}

          {results.length > 0 && !importing && (
            <div className="space-y-3">
              <div className="flex gap-3">
                <Badge variant="default" className="bg-success/10 text-success">
                  <CheckCircle2 className="w-3 h-3 mr-1" /> {results.filter(r => r.status === "success").length} Success
                </Badge>
                <Badge variant="destructive">
                  <XCircle className="w-3 h-3 mr-1" /> {results.filter(r => r.status === "error").length} Failed
                </Badge>
              </div>
              <div className="max-h-48 overflow-y-auto border rounded-md">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Name</TableHead>
                      <TableHead>Email</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Message</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {results.map((r, i) => (
                      <TableRow key={i}>
                        <TableCell>{r.name}</TableCell>
                        <TableCell>{r.email}</TableCell>
                        <TableCell>
                          {r.status === "success" ? (
                            <CheckCircle2 className="w-4 h-4 text-success" />
                          ) : (
                            <XCircle className="w-4 h-4 text-destructive" />
                          )}
                        </TableCell>
                        <TableCell className="text-sm">{r.message}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
              <Button variant="outline" onClick={reset} className="w-full">Upload Another File</Button>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
