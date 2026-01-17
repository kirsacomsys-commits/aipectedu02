import { useState, useRef } from 'react';
import { Upload, FileSpreadsheet, Loader2, Check, X, AlertCircle, Download } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

interface StudentRow {
  fullName: string;
  email: string;
  password: string;
  phone?: string;
  status: 'pending' | 'success' | 'error';
  error?: string;
}

interface BulkStudentImportDialogProps {
  onSuccess?: () => void;
  trigger?: React.ReactNode;
}

export function BulkStudentImportDialog({ onSuccess, trigger }: BulkStudentImportDialogProps) {
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [open, setOpen] = useState(false);
  const [students, setStudents] = useState<StudentRow[]>([]);
  const [importing, setImporting] = useState(false);
  const [parseError, setParseError] = useState<string | null>(null);
  const [importComplete, setImportComplete] = useState(false);

  const resetState = () => {
    setStudents([]);
    setParseError(null);
    setImportComplete(false);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleOpenChange = (newOpen: boolean) => {
    setOpen(newOpen);
    if (!newOpen) {
      resetState();
    }
  };

  const parseCSV = (content: string): StudentRow[] => {
    const lines = content.trim().split('\n');
    if (lines.length < 2) {
      throw new Error('CSV must contain a header row and at least one data row');
    }

    const header = lines[0].toLowerCase().split(',').map(h => h.trim().replace(/"/g, ''));
    const requiredColumns = ['fullname', 'email', 'password'];
    const missingColumns = requiredColumns.filter(col => 
      !header.includes(col) && !header.includes(col.replace('fullname', 'full_name'))
    );

    if (missingColumns.length > 0) {
      throw new Error(`Missing required columns: ${missingColumns.join(', ')}`);
    }

    const nameIndex = header.findIndex(h => h === 'fullname' || h === 'full_name' || h === 'name');
    const emailIndex = header.findIndex(h => h === 'email');
    const passwordIndex = header.findIndex(h => h === 'password');
    const phoneIndex = header.findIndex(h => h === 'phone');

    const parsedStudents: StudentRow[] = [];
    
    for (let i = 1; i < lines.length; i++) {
      const line = lines[i].trim();
      if (!line) continue;

      // Handle quoted values with commas
      const values: string[] = [];
      let current = '';
      let inQuotes = false;
      
      for (const char of line) {
        if (char === '"') {
          inQuotes = !inQuotes;
        } else if (char === ',' && !inQuotes) {
          values.push(current.trim());
          current = '';
        } else {
          current += char;
        }
      }
      values.push(current.trim());

      const fullName = values[nameIndex]?.replace(/"/g, '') || '';
      const email = values[emailIndex]?.replace(/"/g, '') || '';
      const password = values[passwordIndex]?.replace(/"/g, '') || '';
      const phone = phoneIndex >= 0 ? values[phoneIndex]?.replace(/"/g, '') : undefined;

      if (!fullName || !email || !password) {
        parsedStudents.push({
          fullName: fullName || '(empty)',
          email: email || '(empty)',
          password: password ? '••••••' : '(empty)',
          phone,
          status: 'error',
          error: 'Missing required fields',
        });
        continue;
      }

      if (password.length < 6) {
        parsedStudents.push({
          fullName,
          email,
          password: '••••••',
          phone,
          status: 'error',
          error: 'Password must be at least 6 characters',
        });
        continue;
      }

      if (!email.includes('@')) {
        parsedStudents.push({
          fullName,
          email,
          password: '••••••',
          phone,
          status: 'error',
          error: 'Invalid email format',
        });
        continue;
      }

      parsedStudents.push({
        fullName,
        email,
        password,
        phone,
        status: 'pending',
      });
    }

    return parsedStudents;
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setParseError(null);
    setImportComplete(false);

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const content = e.target?.result as string;
        const parsed = parseCSV(content);
        setStudents(parsed);
        
        if (parsed.length === 0) {
          setParseError('No valid student data found in CSV');
        }
      } catch (error: any) {
        setParseError(error.message);
        setStudents([]);
      }
    };
    reader.onerror = () => {
      setParseError('Failed to read file');
    };
    reader.readAsText(file);
  };

  const handleImport = async () => {
    const validStudents = students.filter(s => s.status === 'pending');
    if (validStudents.length === 0) {
      toast({
        title: 'No valid students',
        description: 'Please fix the errors before importing',
        variant: 'destructive',
      });
      return;
    }

    setImporting(true);
    const updatedStudents = [...students];

    for (let i = 0; i < updatedStudents.length; i++) {
      const student = updatedStudents[i];
      if (student.status !== 'pending') continue;

      try {
        const { error } = await supabase.auth.signUp({
          email: student.email,
          password: student.password,
          options: {
            data: {
              full_name: student.fullName,
              role: 'student',
            },
          },
        });

        if (error) throw error;

        updatedStudents[i] = { ...student, status: 'success' };
      } catch (error: any) {
        updatedStudents[i] = {
          ...student,
          status: 'error',
          error: error.message || 'Failed to create account',
        };
      }

      setStudents([...updatedStudents]);
    }

    setImporting(false);
    setImportComplete(true);

    const successCount = updatedStudents.filter(s => s.status === 'success').length;
    const errorCount = updatedStudents.filter(s => s.status === 'error').length;

    toast({
      title: 'Import Complete',
      description: `${successCount} students added successfully${errorCount > 0 ? `, ${errorCount} failed` : ''}`,
      variant: errorCount > 0 && successCount === 0 ? 'destructive' : 'default',
    });

    if (successCount > 0) {
      onSuccess?.();
    }
  };

  const downloadTemplate = () => {
    const template = 'fullname,email,password,phone\nJohn Doe,john@example.com,password123,+1234567890\nJane Smith,jane@example.com,securepass,';
    const blob = new Blob([template], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'student_import_template.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  const validCount = students.filter(s => s.status === 'pending').length;
  const errorCount = students.filter(s => s.status === 'error').length;
  const successCount = students.filter(s => s.status === 'success').length;

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        {trigger || (
          <Button variant="outline" className="gap-2">
            <Upload className="w-4 h-4" />
            Bulk Import
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="max-w-3xl max-h-[85vh] flex flex-col">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <FileSpreadsheet className="w-5 h-5" />
            Bulk Import Students
          </DialogTitle>
          <DialogDescription>
            Upload a CSV file to add multiple students at once.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 flex-1 overflow-hidden flex flex-col">
          {/* Upload Section */}
          {students.length === 0 && !parseError && (
            <div className="space-y-4">
              <div
                className="border-2 border-dashed border-border rounded-lg p-8 text-center hover:border-primary/50 transition-colors cursor-pointer"
                onClick={() => fileInputRef.current?.click()}
              >
                <Upload className="w-10 h-10 mx-auto text-muted-foreground mb-3" />
                <p className="font-medium">Click to upload CSV file</p>
                <p className="text-sm text-muted-foreground mt-1">
                  Required columns: fullname, email, password
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  Optional: phone
                </p>
              </div>
              <input
                ref={fileInputRef}
                type="file"
                accept=".csv"
                onChange={handleFileUpload}
                className="hidden"
              />
              <Button variant="link" onClick={downloadTemplate} className="gap-2">
                <Download className="w-4 h-4" />
                Download CSV Template
              </Button>
            </div>
          )}

          {/* Parse Error */}
          {parseError && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{parseError}</AlertDescription>
            </Alert>
          )}

          {/* Preview Table */}
          {students.length > 0 && (
            <>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  {validCount > 0 && (
                    <Badge variant="secondary">{validCount} ready</Badge>
                  )}
                  {successCount > 0 && (
                    <Badge className="bg-success/10 text-success border-success/20">
                      {successCount} imported
                    </Badge>
                  )}
                  {errorCount > 0 && (
                    <Badge variant="destructive">{errorCount} errors</Badge>
                  )}
                </div>
                <Button variant="ghost" size="sm" onClick={resetState}>
                  Upload Different File
                </Button>
              </div>

              <ScrollArea className="flex-1 border rounded-lg">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-muted/50">
                      <TableHead>Status</TableHead>
                      <TableHead>Full Name</TableHead>
                      <TableHead>Email</TableHead>
                      <TableHead>Phone</TableHead>
                      <TableHead>Error</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {students.map((student, index) => (
                      <TableRow key={index}>
                        <TableCell>
                          {student.status === 'pending' && (
                            <div className="w-5 h-5 rounded-full border-2 border-muted-foreground/30" />
                          )}
                          {student.status === 'success' && (
                            <Check className="w-5 h-5 text-success" />
                          )}
                          {student.status === 'error' && (
                            <X className="w-5 h-5 text-destructive" />
                          )}
                        </TableCell>
                        <TableCell className="font-medium">{student.fullName}</TableCell>
                        <TableCell>{student.email}</TableCell>
                        <TableCell className="text-muted-foreground">
                          {student.phone || '-'}
                        </TableCell>
                        <TableCell className="text-destructive text-sm">
                          {student.error}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </ScrollArea>

              {/* Import Button */}
              {!importComplete && validCount > 0 && (
                <Button
                  onClick={handleImport}
                  disabled={importing}
                  className="w-full"
                >
                  {importing ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Importing Students...
                    </>
                  ) : (
                    <>
                      <Upload className="w-4 h-4 mr-2" />
                      Import {validCount} Student{validCount !== 1 ? 's' : ''}
                    </>
                  )}
                </Button>
              )}

              {importComplete && (
                <Button onClick={() => handleOpenChange(false)} className="w-full">
                  Done
                </Button>
              )}
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
