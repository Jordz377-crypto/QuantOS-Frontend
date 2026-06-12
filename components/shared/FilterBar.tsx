import { Search, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

export interface FilterOption {
  value: string;
  label: string;
}

export interface FilterConfig {
  key: string;
  label: string;
  type: 'select' | 'date' | 'search';
  options?: FilterOption[];
  placeholder?: string;
}

interface FilterBarProps {
  filters: FilterConfig[];
  values: Record<string, string>;
  onChange: (key: string, value: string) => void;
  onClear?: () => void;
}

export function FilterBar({ filters, values, onChange, onClear }: FilterBarProps) {
  const hasActiveFilters = Object.values(values).some((v) => v && v !== 'all');

  return (
    <div className="flex flex-wrap items-center gap-3 p-3 bg-surface border border-border rounded-md">
      {filters.map((filter) => {
        if (filter.type === 'search') {
          return (
            <div key={filter.key} className="relative flex-1 min-w-[200px]">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" />
              <input
                type="text"
                placeholder={filter.placeholder || 'Search...'}
                value={values[filter.key] || ''}
                onChange={(e) => onChange(filter.key, e.target.value)}
                className="w-full pl-9 pr-3 py-2 bg-surface-hover border border-border rounded text-xs text-text-primary placeholder-text-muted focus:outline-none focus:border-primary"
              />
            </div>
          );
        }

        if (filter.type === 'select') {
          return (
            <Select
              key={filter.key}
              value={values[filter.key] || 'all'}
              onValueChange={(value) => onChange(filter.key, value)}
            >
              <SelectTrigger className="w-[140px] h-8 text-xs bg-surface-hover border-border">
                <SelectValue placeholder={filter.label} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All {filter.label}</SelectItem>
                {filter.options?.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          );
        }

        if (filter.type === 'date') {
          return (
            <input
              key={filter.key}
              type="date"
              value={values[filter.key] || ''}
              onChange={(e) => onChange(filter.key, e.target.value)}
              className="h-8 px-3 bg-surface-hover border border-border rounded text-xs text-text-primary focus:outline-none focus:border-primary"
            />
          );
        }

        return null;
      })}

      {hasActiveFilters && onClear && (
        <Button
          variant="ghost"
          size="sm"
          onClick={onClear}
          className="h-8 text-xs text-text-muted hover:text-text-secondary"
        >
          <X size={14} className="mr-1" />
          Clear
        </Button>
      )}
    </div>
  );
}
