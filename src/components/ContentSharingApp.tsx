import React, { useState } from "react";
import { Home, Search, Calendar, ShoppingCart, User, Plus } from "lucide-react";
import * as Icons from "lucide-react";
import { ContentCard } from "@/components/generic/ContentCard";
import { ContentDetail } from "@/components/generic/ContentDetail";
import { GenericFilters } from "@/components/generic/GenericFilters";
import { UserProfile } from "@/components/UserProfile";
import { ShoppingList } from "@/components/ShoppingList";
import { MealPlanner } from "@/components/MealPlanner";
import { mockRecipes, mockUsers } from "@/data/mockData";
import { platformConfig } from "@/platform.config";
import type { Recipe, SearchFilters as SearchFiltersType } from "@/types";
import type { BaseContent, BaseSearchFilters, ContentSection } from "@/types/base";

type View = "home" | "search" | "scheduler" | "list" | "profile";

// Convert Recipe to BaseContent for generic components
const adaptRecipeToContent = (recipe: Recipe): BaseContent & Record<string, any> => ({
  id: recipe.id,
  title: recipe.title,
  description: recipe.description,
  image: recipe.image,
  creatorId: recipe.authorId,
  creatorName: recipe.authorName,
  creatorAvatar: recipe.authorAvatar,
  rating: recipe.rating,
  reviewCount: recipe.reviewCount,
  tags: recipe.tags,
  createdAt: recipe.createdAt,
  updatedAt: recipe.updatedAt,
  // Recipe-specific fields
  category: recipe.category,
  classification: recipe.cuisineType,
  attributes: recipe.dietaryRestrictions,
  prepTime: recipe.prepTime + recipe.cookTime,
  cookTime: recipe.cookTime,
  servings: recipe.servings,
  scalable: true,
});

// Convert recipe sections to ContentSection
const adaptRecipeSections = (recipe: Recipe): ContentSection[] => [
  {
    id: "ingredients",
    type: "ingredients",
    label: "Ingredients",
    items: recipe.ingredients.map((ing) => ({
      id: ing.id,
      text: `${ing.amount} ${ing.unit} ${ing.name}`,
      metadata: { notes: ing.notes, amount: ing.amount, unit: ing.unit },
    })),
  },
  {
    id: "instructions",
    type: "instructions",
    label: "Instructions",
    items: recipe.instructions.map((inst) => ({
      id: inst.id,
      text: inst.description,
      metadata: { duration: inst.duration },
    })),
  },
];

const ContentSharingApp: React.FC = () => {
  const [currentView, setCurrentView] = useState<View>("home");
  const [selectedContent, setSelectedContent] = useState<(BaseContent & Record<string, any>) | null>(null);
  const [selectedRecipe, setSelectedRecipe] = useState<Recipe | null>(null);
  const [filters, setFilters] = useState<BaseSearchFilters>({});

  const filterContent = (recipes: Recipe[]) => {
    return recipes.filter((recipe) => {
      if (filters.query && !recipe.title.toLowerCase().includes(filters.query.toLowerCase())) {
        return false;
      }
      if (filters.metadata?.category && recipe.category !== filters.metadata.category) {
        return false;
      }
      if (filters.metadata?.cuisine && recipe.cuisineType !== filters.metadata.cuisine) {
        return false;
      }
      if (filters.metadata?.prepTime && recipe.prepTime > filters.metadata.prepTime) {
        return false;
      }
      if (filters.metadata?.cookTime && recipe.cookTime > filters.metadata.cookTime) {
        return false;
      }
      if (filters.minRating && recipe.rating < filters.minRating) {
        return false;
      }
      if (filters.attributes && filters.attributes.length > 0) {
        const hasAllAttributes = filters.attributes.every((attr) =>
          recipe.dietaryRestrictions.includes(attr as any)
        );
        if (!hasAllAttributes) return false;
      }
      return true;
    });
  };

  const filteredRecipes = filterContent(mockRecipes);

  if (selectedContent && selectedRecipe) {
    return (
      <ContentDetail
        content={selectedContent}
        sections={adaptRecipeSections(selectedRecipe)}
        onClose={() => {
          setSelectedContent(null);
          setSelectedRecipe(null);
        }}
      />
    );
  }

  const handleContentClick = (recipe: Recipe) => {
    setSelectedRecipe(recipe);
    setSelectedContent(adaptRecipeToContent(recipe));
  };

  // Get icon components dynamically
  const SchedulerIcon = platformConfig.navigation.scheduler?.icon
    ? (Icons as any)[platformConfig.navigation.scheduler.icon] || Calendar
    : Calendar;
  const ListIcon = platformConfig.navigation.list?.icon
    ? (Icons as any)[platformConfig.navigation.list.icon] || ShoppingCart
    : ShoppingCart;

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-40 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto flex h-16 items-center justify-between px-4">
          <div className="flex items-center gap-2">
            <span className="text-2xl">{platformConfig.branding.emoji}</span>
            <h1 className="text-xl font-bold">{platformConfig.branding.name}</h1>
          </div>
          <nav className="flex gap-1">
            <button
              onClick={() => setCurrentView("home")}
              className={`flex items-center gap-2 rounded-lg px-4 py-2 font-medium transition-colors ${
                currentView === "home"
                  ? "bg-primary text-primary-foreground"
                  : "hover:bg-muted"
              }`}
            >
              <Home className="h-4 w-4" />
              <span className="hidden sm:inline">Home</span>
            </button>
            <button
              onClick={() => setCurrentView("search")}
              className={`flex items-center gap-2 rounded-lg px-4 py-2 font-medium transition-colors ${
                currentView === "search"
                  ? "bg-primary text-primary-foreground"
                  : "hover:bg-muted"
              }`}
            >
              <Search className="h-4 w-4" />
              <span className="hidden sm:inline">Search</span>
            </button>
            {platformConfig.features.scheduler && platformConfig.navigation.scheduler && (
              <button
                onClick={() => setCurrentView("scheduler")}
                className={`flex items-center gap-2 rounded-lg px-4 py-2 font-medium transition-colors ${
                  currentView === "scheduler"
                    ? "bg-primary text-primary-foreground"
                    : "hover:bg-muted"
                }`}
              >
                <SchedulerIcon className="h-4 w-4" />
                <span className="hidden sm:inline">{platformConfig.navigation.scheduler.label}</span>
              </button>
            )}
            {platformConfig.features.lists && platformConfig.navigation.list && (
              <button
                onClick={() => setCurrentView("list")}
                className={`flex items-center gap-2 rounded-lg px-4 py-2 font-medium transition-colors ${
                  currentView === "list"
                    ? "bg-primary text-primary-foreground"
                    : "hover:bg-muted"
                }`}
              >
                <ListIcon className="h-4 w-4" />
                <span className="hidden sm:inline">{platformConfig.navigation.list.label}</span>
              </button>
            )}
            {platformConfig.features.social && (
              <button
                onClick={() => setCurrentView("profile")}
                className={`flex items-center gap-2 rounded-lg px-4 py-2 font-medium transition-colors ${
                  currentView === "profile"
                    ? "bg-primary text-primary-foreground"
                    : "hover:bg-muted"
                }`}
              >
                <User className="h-4 w-4" />
                <span className="hidden sm:inline">Profile</span>
              </button>
            )}
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <main>
        {currentView === "home" && (
          <div className="container mx-auto px-4 py-8">
            <div className="mb-8 flex items-center justify-between">
              <div>
                <h2 className="text-3xl font-bold">
                  Discover {platformConfig.terminology.content.plural.charAt(0).toUpperCase() + platformConfig.terminology.content.plural.slice(1)}
                </h2>
                <p className="text-muted-foreground">
                  {platformConfig.branding.tagline}
                </p>
              </div>
              <button className="flex items-center gap-2 rounded-lg bg-primary px-6 py-3 font-medium text-primary-foreground hover:bg-primary/90">
                <Plus className="h-5 w-5" />
                Create {platformConfig.terminology.content.singular.charAt(0).toUpperCase() + platformConfig.terminology.content.singular.slice(1)}
              </button>
            </div>

            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {mockRecipes.map((recipe) => (
                <ContentCard
                  key={recipe.id}
                  content={adaptRecipeToContent(recipe)}
                  onClick={() => handleContentClick(recipe)}
                />
              ))}
            </div>
          </div>
        )}

        {currentView === "search" && (
          <div className="container mx-auto px-4 py-8">
            <div className="mb-8">
              <h2 className="text-3xl font-bold">
                Search {platformConfig.terminology.content.plural.charAt(0).toUpperCase() + platformConfig.terminology.content.plural.slice(1)}
              </h2>
              <p className="text-muted-foreground">
                Find the perfect {platformConfig.terminology.content.singular} with our advanced filters
              </p>
            </div>

            <div className="grid gap-6 lg:grid-cols-[300px_1fr]">
              <aside>
                <GenericFilters onFilterChange={setFilters} />
              </aside>

              <div>
                <p className="mb-6 text-sm text-muted-foreground">
                  Found {filteredRecipes.length} {filteredRecipes.length === 1 ? platformConfig.terminology.content.singular : platformConfig.terminology.content.plural}
                </p>
                <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
                  {filteredRecipes.map((recipe) => (
                    <ContentCard
                      key={recipe.id}
                      content={adaptRecipeToContent(recipe)}
                      onClick={() => handleContentClick(recipe)}
                    />
                  ))}
                </div>
                {filteredRecipes.length === 0 && (
                  <div className="rounded-lg border border-dashed p-12 text-center">
                    <p className="text-lg font-medium">
                      No {platformConfig.terminology.content.plural} found
                    </p>
                    <p className="text-sm text-muted-foreground">
                      Try adjusting your filters
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {currentView === "scheduler" && platformConfig.features.scheduler && <MealPlanner />}

        {currentView === "list" && platformConfig.features.lists && <ShoppingList />}

        {currentView === "profile" && platformConfig.features.social && (
          <UserProfile
            user={mockUsers[0]}
            recipes={mockRecipes}
            onRecipeClick={handleContentClick}
          />
        )}
      </main>
    </div>
  );
};

export default ContentSharingApp;
