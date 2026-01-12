import { useState } from "react";
import { Check, Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

export interface EventCategory {
  id: string;
  label: string;
  color: {
    bg: string;
    border: string;
    text: string;
    dot: string;
  };
}

export const eventCategories: EventCategory[] = [
  {
    id: "event",
    label: "Event",
    color: {
      bg: "bg-accent/20",
      border: "border-accent",
      text: "text-accent",
      dot: "bg-accent",
    },
  },
  {
    id: "meeting",
    label: "Meeting",
    color: {
      bg: "bg-info/20",
      border: "border-info",
      text: "text-info",
      dot: "bg-info",
    },
  },
  {
    id: "exam",
    label: "Exam",
    color: {
      bg: "bg-warning/20",
      border: "border-warning",
      text: "text-warning",
      dot: "bg-warning",
    },
  },
  {
    id: "sports",
    label: "Sports",
    color: {
      bg: "bg-success/20",
      border: "border-success",
      text: "text-success",
      dot: "bg-success",
    },
  },
  {
    id: "career",
    label: "Career",
    color: {
      bg: "bg-purple-500/20",
      border: "border-purple-500",
      text: "text-purple-500",
      dot: "bg-purple-500",
    },
  },
  {
    id: "holiday",
    label: "Holiday",
    color: {
      bg: "bg-muted",
      border: "border-muted-foreground",
      text: "text-muted-foreground",
      dot: "bg-muted-foreground",
    },
  },
];

interface EventCategoryFilterProps {
  visibleCategories: string[];
  onToggleCategory: (categoryId: string) => void;
  onShowAll: () => void;
  onHideAll: () => void;
}

export function EventCategoryFilter({
  visibleCategories,
  onToggleCategory,
  onShowAll,
  onHideAll,
}: EventCategoryFilterProps) {
  const allVisible = visibleCategories.length === eventCategories.length;
  const noneVisible = visibleCategories.length === 0;

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="outline" size="sm" className="gap-2">
          {allVisible ? (
            <Eye className="w-4 h-4" />
          ) : (
            <EyeOff className="w-4 h-4" />
          )}
          Categories
          <Badge variant="secondary" className="ml-1 px-1.5 py-0 text-xs">
            {visibleCategories.length}/{eventCategories.length}
          </Badge>
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-64 p-3" align="start">
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="font-medium text-sm">Event Categories</h4>
            <div className="flex gap-1">
              <Button
                variant="ghost"
                size="sm"
                className="h-7 px-2 text-xs"
                onClick={onShowAll}
                disabled={allVisible}
              >
                All
              </Button>
              <Button
                variant="ghost"
                size="sm"
                className="h-7 px-2 text-xs"
                onClick={onHideAll}
                disabled={noneVisible}
              >
                None
              </Button>
            </div>
          </div>
          
          <div className="space-y-2">
            {eventCategories.map((category) => {
              const isVisible = visibleCategories.includes(category.id);
              
              return (
                <div
                  key={category.id}
                  className={cn(
                    "flex items-center justify-between p-2 rounded-lg transition-colors cursor-pointer",
                    isVisible ? category.color.bg : "bg-muted/50 opacity-60"
                  )}
                  onClick={() => onToggleCategory(category.id)}
                >
                  <div className="flex items-center gap-2">
                    <div
                      className={cn(
                        "w-3 h-3 rounded-full",
                        category.color.dot
                      )}
                    />
                    <span
                      className={cn(
                        "text-sm font-medium",
                        isVisible ? category.color.text : "text-muted-foreground"
                      )}
                    >
                      {category.label}
                    </span>
                  </div>
                  <Switch
                    checked={isVisible}
                    onCheckedChange={() => onToggleCategory(category.id)}
                    className="scale-75"
                  />
                </div>
              );
            })}
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
}

// Inline filter badges for quick toggle
export function EventCategoryBadges({
  visibleCategories,
  onToggleCategory,
}: {
  visibleCategories: string[];
  onToggleCategory: (categoryId: string) => void;
}) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {eventCategories.map((category) => {
        const isVisible = visibleCategories.includes(category.id);
        
        return (
          <button
            key={category.id}
            onClick={() => onToggleCategory(category.id)}
            className={cn(
              "inline-flex items-center gap-1.5 px-2 py-1 rounded-full text-xs font-medium transition-all border",
              isVisible
                ? `${category.color.bg} ${category.color.border} ${category.color.text}`
                : "bg-muted/50 border-transparent text-muted-foreground opacity-60 hover:opacity-80"
            )}
          >
            <div
              className={cn(
                "w-2 h-2 rounded-full",
                isVisible ? category.color.dot : "bg-muted-foreground"
              )}
            />
            {category.label}
            {isVisible && <Check className="w-3 h-3 ml-0.5" />}
          </button>
        );
      })}
    </div>
  );
}
