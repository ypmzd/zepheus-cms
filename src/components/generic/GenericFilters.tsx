import { Search } from "lucide-react";
import { useState } from "react";
import type { BaseSearchFilters } from "../../types/base";
import { platformConfig } from "../../platform.config";

interface GenericFiltersProps {
  onFilterChange: (filters: BaseSearchFilters) => void;
}

export function GenericFilters({ onFilterChange }: GenericFiltersProps) {
  const [filters, setFilters] = useState<BaseSearchFilters>({});

  const updateFilter = (key: string, value: any) => {
    const newFilters = { ...filters, [key]: value };
    setFilters(newFilters);
    onFilterChange(newFilters);
  };

  const clearFilters = () => {
    setFilters({});
    onFilterChange({});
  };

  return (
    <div className="space-y-6 rounded-lg border bg-card p-6">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">Filters</h2>
        <button
          onClick={clearFilters}
          className="text-sm text-primary hover:underline"
        >
          Clear all
        </button>
      </div>

      {/* Search Query */}
      <div>
        <label className="mb-2 block text-sm font-medium">Search</label>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="text"
            placeholder={`Search ${platformConfig.terminology.content.plural}...`}
            value={filters.query || ""}
            onChange={(e) => updateFilter("query", e.target.value)}
            className="w-full rounded-md border bg-background px-10 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
          />
        </div>
      </div>

      {/* Dynamic Filters from Config */}
      {platformConfig.filters.map((filterConfig) => {
        if (filterConfig.type === "select") {
          // Get options from categories or classification
          let options: Array<{ value: string; label: string }> = [];

          if (filterConfig.id === "category") {
            options = platformConfig.categories;
          } else if (
            filterConfig.id === "cuisine" ||
            filterConfig.id === "genre"
          ) {
            options = platformConfig.classification?.options || [];
          } else if (filterConfig.options) {
            options = filterConfig.options;
          }

          return (
            <div key={filterConfig.id}>
              <label className="mb-2 block text-sm font-medium">
                {filterConfig.label}
              </label>
              <select
                value={(filters.metadata?.[filterConfig.id] as string) || ""}
                onChange={(e) =>
                  updateFilter("metadata", {
                    ...filters.metadata,
                    [filterConfig.id]: e.target.value || undefined,
                  })
                }
                className="w-full rounded-md border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
              >
                <option value="">All {filterConfig.label.toLowerCase()}</option>
                {options.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          );
        }

        if (filterConfig.type === "slider") {
          const value =
            (filters.metadata?.[filterConfig.id] as number) || filterConfig.max;

          return (
            <div key={filterConfig.id}>
              <label className="mb-2 block text-sm font-medium">
                {filterConfig.label}: {value === filterConfig.max ? "Any" : value}
              </label>
              <input
                type="range"
                min={filterConfig.min || 0}
                max={filterConfig.max || 100}
                step={filterConfig.step || 1}
                value={value}
                onChange={(e) =>
                  updateFilter("metadata", {
                    ...filters.metadata,
                    [filterConfig.id]: Number(e.target.value),
                  })
                }
                className="w-full"
              />
              <div className="mt-1 flex justify-between text-xs text-muted-foreground">
                <span>{filterConfig.min || 0}</span>
                <span>{filterConfig.max || 100}</span>
              </div>
            </div>
          );
        }

        if (filterConfig.type === "multiselect") {
          const options =
            filterConfig.id === "dietary"
              ? platformConfig.attributes?.options || []
              : [];
          const selected = (filters.attributes as string[]) || [];

          return (
            <div key={filterConfig.id}>
              <label className="mb-2 block text-sm font-medium">
                {filterConfig.label}
              </label>
              <div className="space-y-2">
                {options.map((option) => (
                  <label key={option.value} className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={selected.includes(option.value)}
                      onChange={(e) => {
                        const updated = e.target.checked
                          ? [...selected, option.value]
                          : selected.filter((v) => v !== option.value);
                        updateFilter(
                          "attributes",
                          updated.length > 0 ? updated : undefined
                        );
                      }}
                      className="h-4 w-4 rounded border-gray-300"
                    />
                    <span className="text-sm">{option.label}</span>
                  </label>
                ))}
              </div>
            </div>
          );
        }

        if (filterConfig.type === "range") {
          return (
            <div key={filterConfig.id}>
              <label className="mb-2 block text-sm font-medium">
                {filterConfig.label}
              </label>
              <div className="flex gap-2">
                <input
                  type="number"
                  placeholder="Min"
                  min={filterConfig.min}
                  max={filterConfig.max}
                  className="w-full rounded-md border bg-background px-3 py-2 text-sm"
                  onChange={(e) =>
                    updateFilter("metadata", {
                      ...filters.metadata,
                      [`${filterConfig.id}Min`]: e.target.value
                        ? Number(e.target.value)
                        : undefined,
                    })
                  }
                />
                <input
                  type="number"
                  placeholder="Max"
                  min={filterConfig.min}
                  max={filterConfig.max}
                  className="w-full rounded-md border bg-background px-3 py-2 text-sm"
                  onChange={(e) =>
                    updateFilter("metadata", {
                      ...filters.metadata,
                      [`${filterConfig.id}Max`]: e.target.value
                        ? Number(e.target.value)
                        : undefined,
                    })
                  }
                />
              </div>
            </div>
          );
        }

        return null;
      })}

      {/* Rating Filter */}
      {platformConfig.features.ratings && (
        <div>
          <label className="mb-2 block text-sm font-medium">
            Minimum Rating
          </label>
          <select
            value={filters.minRating || ""}
            onChange={(e) =>
              updateFilter(
                "minRating",
                e.target.value ? Number(e.target.value) : undefined
              )
            }
            className="w-full rounded-md border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
          >
            <option value="">Any rating</option>
            <option value="4.5">4.5+ stars</option>
            <option value="4.0">4.0+ stars</option>
            <option value="3.5">3.5+ stars</option>
            <option value="3.0">3.0+ stars</option>
          </select>
        </div>
      )}
    </div>
  );
}
