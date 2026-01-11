import { Clock, Users, ChefHat, Star, Heart, Share2, Printer, Plus, Minus } from "lucide-react";
import { useState } from "react";
import type { Recipe } from "../types";

interface RecipeDetailProps {
  recipe: Recipe;
  onClose: () => void;
}

export function RecipeDetail({ recipe, onClose }: RecipeDetailProps) {
  const [servings, setServings] = useState(recipe.servings);
  const [activeTab, setActiveTab] = useState<"ingredients" | "instructions">("ingredients");
  const servingMultiplier = servings / recipe.servings;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-background">
      <div className="mx-auto max-w-4xl">
        {/* Header */}
        <div className="sticky top-0 z-10 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
          <div className="flex items-center justify-between p-4">
            <button
              onClick={onClose}
              className="text-sm font-medium hover:text-primary"
            >
              ← Back
            </button>
            <div className="flex items-center gap-2">
              <button className="rounded-full p-2 hover:bg-muted">
                <Heart className="h-5 w-5" />
              </button>
              <button className="rounded-full p-2 hover:bg-muted">
                <Share2 className="h-5 w-5" />
              </button>
              <button className="rounded-full p-2 hover:bg-muted">
                <Printer className="h-5 w-5" />
              </button>
            </div>
          </div>
        </div>

        {/* Hero Image */}
        <div className="relative aspect-[16/9] overflow-hidden bg-muted">
          {recipe.image ? (
            <img
              src={recipe.image}
              alt={recipe.title}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center">
              <span className="text-8xl">🍽️</span>
            </div>
          )}
        </div>

        {/* Content */}
        <div className="p-6">
          {/* Title & Meta */}
          <div className="mb-6">
            <h1 className="mb-2 text-3xl font-bold">{recipe.title}</h1>
            <p className="mb-4 text-lg text-muted-foreground">{recipe.description}</p>

            <div className="mb-4 flex items-center gap-4">
              <img
                src={recipe.authorAvatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${recipe.authorName}`}
                alt={recipe.authorName}
                className="h-10 w-10 rounded-full"
              />
              <div>
                <p className="font-medium">{recipe.authorName}</p>
                <p className="text-sm text-muted-foreground">
                  {recipe.createdAt.toLocaleDateString()}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 mb-4">
              <div className="flex items-center gap-1">
                <Star className="h-5 w-5 fill-yellow-400 text-yellow-400" />
                <span className="font-semibold">{recipe.rating.toFixed(1)}</span>
              </div>
              <span className="text-sm text-muted-foreground">
                ({recipe.reviewCount} reviews)
              </span>
            </div>

            <div className="flex flex-wrap gap-4 rounded-lg bg-muted p-4">
              <div className="flex items-center gap-2">
                <ChefHat className="h-5 w-5 text-primary" />
                <div>
                  <p className="text-xs text-muted-foreground">Prep Time</p>
                  <p className="font-medium">{recipe.prepTime} min</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Clock className="h-5 w-5 text-primary" />
                <div>
                  <p className="text-xs text-muted-foreground">Cook Time</p>
                  <p className="font-medium">{recipe.cookTime} min</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Users className="h-5 w-5 text-primary" />
                <div>
                  <p className="text-xs text-muted-foreground">Servings</p>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setServings(Math.max(1, servings - 1))}
                      className="rounded-full p-1 hover:bg-background"
                    >
                      <Minus className="h-3 w-3" />
                    </button>
                    <p className="font-medium">{servings}</p>
                    <button
                      onClick={() => setServings(servings + 1)}
                      className="rounded-full p-1 hover:bg-background"
                    >
                      <Plus className="h-3 w-3" />
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Tags */}
            <div className="mt-4 flex flex-wrap gap-2">
              <span className="rounded-full bg-primary/10 px-3 py-1 text-sm font-medium text-primary">
                {recipe.category}
              </span>
              <span className="rounded-full bg-secondary px-3 py-1 text-sm font-medium">
                {recipe.cuisineType}
              </span>
              {recipe.dietaryRestrictions.map((diet) => (
                <span
                  key={diet}
                  className="rounded-full bg-green-100 px-3 py-1 text-sm font-medium text-green-700 dark:bg-green-900/30 dark:text-green-400"
                >
                  {diet}
                </span>
              ))}
            </div>
          </div>

          {/* Tabs */}
          <div className="mb-6 border-b">
            <div className="flex gap-4">
              <button
                onClick={() => setActiveTab("ingredients")}
                className={`border-b-2 px-4 py-2 font-medium transition-colors ${
                  activeTab === "ingredients"
                    ? "border-primary text-primary"
                    : "border-transparent text-muted-foreground hover:text-foreground"
                }`}
              >
                Ingredients
              </button>
              <button
                onClick={() => setActiveTab("instructions")}
                className={`border-b-2 px-4 py-2 font-medium transition-colors ${
                  activeTab === "instructions"
                    ? "border-primary text-primary"
                    : "border-transparent text-muted-foreground hover:text-foreground"
                }`}
              >
                Instructions
              </button>
            </div>
          </div>

          {/* Ingredients */}
          {activeTab === "ingredients" && (
            <div className="space-y-3">
              {recipe.ingredients.map((ingredient) => (
                <div
                  key={ingredient.id}
                  className="flex items-start gap-3 rounded-lg border p-3"
                >
                  <input type="checkbox" className="mt-1 h-4 w-4 rounded" />
                  <div className="flex-1">
                    <p className="font-medium">
                      {(ingredient.amount * servingMultiplier).toFixed(1)}{" "}
                      {ingredient.unit} {ingredient.name}
                    </p>
                    {ingredient.notes && (
                      <p className="text-sm text-muted-foreground">
                        {ingredient.notes}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Instructions */}
          {activeTab === "instructions" && (
            <div className="space-y-4">
              {recipe.instructions.map((instruction) => (
                <div
                  key={instruction.id}
                  className="flex gap-4 rounded-lg border p-4"
                >
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-bold text-primary-foreground">
                    {instruction.step}
                  </div>
                  <div className="flex-1">
                    <p className="mb-1">{instruction.description}</p>
                    {instruction.duration && (
                      <p className="text-sm text-muted-foreground">
                        <Clock className="inline h-3 w-3" /> {instruction.duration} min
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
