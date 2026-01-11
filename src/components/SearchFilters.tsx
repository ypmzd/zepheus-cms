import { Search } from "lucide-react";
import { useState } from "react";
import type { SearchFilters as SearchFiltersType, Category, CuisineType, DietaryRestriction } from "../types";

interface SearchFiltersProps {
  onFilterChange: (filters: SearchFiltersType) => void;
}

const categories: Category[] = ["appetizer", "main", "dessert", "side", "breakfast", "snack"];
const cuisines: CuisineType[] = ["italian", "mexican", "chinese", "indian", "french", "thai", "japanese", "mediterranean", "american", "other"];
const dietaryOptions: DietaryRestriction[] = ["vegetarian", "vegan", "gluten-free", "dairy-free", "nut-free", "keto", "paleo", "low-carb"];

export function SearchFilters({ onFilterChange }: SearchFiltersProps) {
  const [filters, setFilters] = useState<SearchFiltersType>({});

  const updateFilter = (key: keyof SearchFiltersType, value: any) => {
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

      {/* Search */}
      <div>
        <label className="mb-2 block text-sm font-medium">Search</label>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search recipes..."
            value={filters.query || ""}
            onChange={(e) => updateFilter("query", e.target.value)}
            className="w-full rounded-md border bg-background px-10 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
          />
        </div>
      </div>

      {/* Category */}
      <div>
        <label className="mb-2 block text-sm font-medium">Category</label>
        <select
          value={filters.category || ""}
          onChange={(e) => updateFilter("category", e.target.value || undefined)}
          className="w-full rounded-md border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
        >
          <option value="">All categories</option>
          {categories.map((cat) => (
            <option key={cat} value={cat}>
              {cat.charAt(0).toUpperCase() + cat.slice(1)}
            </option>
          ))}
        </select>
      </div>

      {/* Cuisine */}
      <div>
        <label className="mb-2 block text-sm font-medium">Cuisine</label>
        <select
          value={filters.cuisineType || ""}
          onChange={(e) => updateFilter("cuisineType", e.target.value || undefined)}
          className="w-full rounded-md border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
        >
          <option value="">All cuisines</option>
          {cuisines.map((cuisine) => (
            <option key={cuisine} value={cuisine}>
              {cuisine.charAt(0).toUpperCase() + cuisine.slice(1)}
            </option>
          ))}
        </select>
      </div>

      {/* Max Prep Time */}
      <div>
        <label className="mb-2 block text-sm font-medium">
          Max Prep Time: {filters.maxPrepTime || "Any"}
        </label>
        <input
          type="range"
          min="0"
          max="120"
          step="15"
          value={filters.maxPrepTime || 120}
          onChange={(e) => updateFilter("maxPrepTime", Number(e.target.value))}
          className="w-full"
        />
        <div className="mt-1 flex justify-between text-xs text-muted-foreground">
          <span>0 min</span>
          <span>120 min</span>
        </div>
      </div>

      {/* Max Cook Time */}
      <div>
        <label className="mb-2 block text-sm font-medium">
          Max Cook Time: {filters.maxCookTime || "Any"}
        </label>
        <input
          type="range"
          min="0"
          max="180"
          step="15"
          value={filters.maxCookTime || 180}
          onChange={(e) => updateFilter("maxCookTime", Number(e.target.value))}
          className="w-full"
        />
        <div className="mt-1 flex justify-between text-xs text-muted-foreground">
          <span>0 min</span>
          <span>180 min</span>
        </div>
      </div>

      {/* Dietary Restrictions */}
      <div>
        <label className="mb-2 block text-sm font-medium">Dietary Restrictions</label>
        <div className="space-y-2">
          {dietaryOptions.map((option) => (
            <label key={option} className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={filters.dietaryRestrictions?.includes(option) || false}
                onChange={(e) => {
                  const current = filters.dietaryRestrictions || [];
                  const updated = e.target.checked
                    ? [...current, option]
                    : current.filter((d) => d !== option);
                  updateFilter("dietaryRestrictions", updated.length > 0 ? updated : undefined);
                }}
                className="h-4 w-4 rounded border-gray-300"
              />
              <span className="text-sm capitalize">{option.replace("-", " ")}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Min Rating */}
      <div>
        <label className="mb-2 block text-sm font-medium">Minimum Rating</label>
        <select
          value={filters.minRating || ""}
          onChange={(e) => updateFilter("minRating", e.target.value ? Number(e.target.value) : undefined)}
          className="w-full rounded-md border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
        >
          <option value="">Any rating</option>
          <option value="4.5">4.5+ stars</option>
          <option value="4.0">4.0+ stars</option>
          <option value="3.5">3.5+ stars</option>
          <option value="3.0">3.0+ stars</option>
        </select>
      </div>
    </div>
  );
}
