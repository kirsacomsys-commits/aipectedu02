import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Trash2, Tags, BarChart3, ChevronDown, X } from "lucide-react";

interface QuestionBankBulkActionsProps {
  selectedIds: string[];
  onClearSelection: () => void;
  onRefresh: () => void;
}

const QuestionBankBulkActions = ({
  selectedIds,
  onClearSelection,
  onRefresh,
}: QuestionBankBulkActionsProps) => {
  const [tagDialogOpen, setTagDialogOpen] = useState(false);
  const [tagInput, setTagInput] = useState("");
  const [tagMode, setTagMode] = useState<"add" | "replace">("add");
  const [processing, setProcessing] = useState(false);

  const count = selectedIds.length;

  const handleBulkDelete = async () => {
    if (!confirm(`Delete ${count} question${count !== 1 ? "s" : ""} permanently?`)) return;

    setProcessing(true);
    try {
      const { error } = await supabase
        .from("question_bank")
        .delete()
        .in("id", selectedIds);
      if (error) throw error;
      toast.success(`${count} question${count !== 1 ? "s" : ""} deleted`);
      onClearSelection();
      onRefresh();
    } catch (error: any) {
      toast.error("Failed to delete: " + error.message);
    } finally {
      setProcessing(false);
    }
  };

  const handleBulkDifficulty = async (difficulty: string) => {
    setProcessing(true);
    try {
      const { error } = await supabase
        .from("question_bank")
        .update({ difficulty })
        .in("id", selectedIds);
      if (error) throw error;
      toast.success(`Updated difficulty to "${difficulty}" for ${count} question${count !== 1 ? "s" : ""}`);
      onClearSelection();
      onRefresh();
    } catch (error: any) {
      toast.error("Failed to update difficulty: " + error.message);
    } finally {
      setProcessing(false);
    }
  };

  const handleBulkTag = async () => {
    const newTags = tagInput.split(",").map(t => t.trim()).filter(Boolean);
    if (newTags.length === 0) {
      toast.error("Please enter at least one tag");
      return;
    }

    setProcessing(true);
    try {
      // Fetch current tags for selected questions
      const { data: questions, error: fetchError } = await supabase
        .from("question_bank")
        .select("id, tags")
        .in("id", selectedIds);
      if (fetchError) throw fetchError;

      // Update each question
      const updates = (questions || []).map((q) => {
        const currentTags: string[] = Array.isArray(q.tags) ? q.tags : [];
        const updatedTags = tagMode === "replace"
          ? newTags
          : [...new Set([...currentTags, ...newTags])];
        return supabase
          .from("question_bank")
          .update({ tags: updatedTags })
          .eq("id", q.id);
      });

      const results = await Promise.all(updates);
      const failed = results.filter(r => r.error);
      if (failed.length > 0) throw failed[0].error;

      toast.success(`Tags updated for ${count} question${count !== 1 ? "s" : ""}`);
      setTagDialogOpen(false);
      setTagInput("");
      onClearSelection();
      onRefresh();
    } catch (error: any) {
      toast.error("Failed to update tags: " + error.message);
    } finally {
      setProcessing(false);
    }
  };

  if (count === 0) return null;

  return (
    <>
      <div className="flex items-center gap-3 rounded-lg border border-primary/20 bg-primary/5 px-4 py-2">
        <Badge variant="secondary" className="text-sm">
          {count} selected
        </Badge>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size="sm" disabled={processing}>
              Bulk Actions
              <ChevronDown className="h-4 w-4 ml-1" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start">
            <DropdownMenuSub>
              <DropdownMenuSubTrigger>
                <BarChart3 className="h-4 w-4 mr-2" />
                Set Difficulty
              </DropdownMenuSubTrigger>
              <DropdownMenuSubContent>
                <DropdownMenuItem onClick={() => handleBulkDifficulty("easy")}>
                  Easy
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => handleBulkDifficulty("medium")}>
                  Medium
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => handleBulkDifficulty("hard")}>
                  Hard
                </DropdownMenuItem>
              </DropdownMenuSubContent>
            </DropdownMenuSub>

            <DropdownMenuItem onClick={() => setTagDialogOpen(true)}>
              <Tags className="h-4 w-4 mr-2" />
              Manage Tags
            </DropdownMenuItem>

            <DropdownMenuSeparator />

            <DropdownMenuItem
              onClick={handleBulkDelete}
              className="text-destructive focus:text-destructive"
            >
              <Trash2 className="h-4 w-4 mr-2" />
              Delete Selected
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        <Button
          variant="ghost"
          size="sm"
          onClick={onClearSelection}
          className="ml-auto"
        >
          <X className="h-4 w-4 mr-1" />
          Clear
        </Button>
      </div>

      {/* Tag Dialog */}
      <Dialog open={tagDialogOpen} onOpenChange={setTagDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Manage Tags for {count} Question{count !== 1 ? "s" : ""}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Select value={tagMode} onValueChange={(v) => setTagMode(v as "add" | "replace")}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="add">Add tags (keep existing)</SelectItem>
                  <SelectItem value="replace">Replace all tags</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Input
              value={tagInput}
              onChange={(e) => setTagInput(e.target.value)}
              placeholder="Enter tags, comma-separated (e.g. algebra, equations)"
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setTagDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleBulkTag} disabled={processing}>
              {processing ? "Updating..." : "Apply Tags"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default QuestionBankBulkActions;
