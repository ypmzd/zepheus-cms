import { Clock, Users, Star } from "lucide-react";
import type { Recipe } from "../types";

interface RecipeCardProps {
  recipe: Recipe;
  onClick?: () => void;
}

export function RecipeCard({ recipe, onClick }: RecipeCardProps) {
  return (
    <div
      onClick={onClick}
      className="group cursor-pointer overflow-hidden rounded-lg border bg-card text-card-foreground shadow-sm transition-all hover:shadow-lg"
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-muted">
        {recipe.image ? (
          <img
            src={recipe.image}
            alt={recipe.title}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-muted">
            <span className="text-4xl">🍽️</span>
          </div>
        )}
        <div className="absolute right-2 top-2 flex items-center gap-1 rounded-full bg-background/90 px-2 py-1 text-sm font-medium backdrop-blur-sm">
          <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
          <span>{recipe.rating.toFixed(1)}</span>
        </div>
      </div>

      <div className="p-4">
        <div className="mb-2 flex items-start justify-between gap-2">
          <h3 className="line-clamp-2 text-lg font-semibold group-hover:text-primary">
            {recipe.title}
          </h3>
        </div>

        <p className="mb-3 line-clamp-2 text-sm text-muted-foreground">
          {recipe.description}
        </p>

        <div className="mb-3 flex items-center gap-2">
          <img
            src={recipe.authorAvatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${recipe.authorName}`}
            alt={recipe.authorName}
            className="h-6 w-6 rounded-full"
          />
          <span className="text-sm text-muted-foreground">
            {recipe.authorName}
          </span>
        </div>

        <div className="flex items-center gap-4 text-sm text-muted-foreground">
          <div className="flex items-center gap-1">
            <Clock className="h-4 w-4" />
            <span>{recipe.prepTime + recipe.cookTime} min</span>
          </div>
          <div className="flex items-center gap-1">
            <Users className="h-4 w-4" />
            <span>{recipe.servings} servings</span>
          </div>
        </div>

        <div className="mt-3 flex flex-wrap gap-2">
          <span className="inline-flex items-center rounded-full bg-primary/10 px-2 py-1 text-xs font-medium text-primary">
            {recipe.category}
          </span>
          <span className="inline-flex items-center rounded-full bg-secondary px-2 py-1 text-xs font-medium">
            {recipe.cuisineType}
          </span>
        </div>
      </div>
    </div>
  );
}
