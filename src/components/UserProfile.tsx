import { MapPin, Users, BookOpen, Star } from "lucide-react";
import type { User, Recipe } from "../types";
import { RecipeCard } from "./RecipeCard";

interface UserProfileProps {
  user: User;
  recipes: Recipe[];
  onRecipeClick: (recipe: Recipe) => void;
}

export function UserProfile({ user, recipes, onRecipeClick }: UserProfileProps) {
  const userRecipes = recipes.filter((r) => r.authorId === user.id);

  return (
    <div className="mx-auto max-w-6xl space-y-8 p-6">
      {/* Profile Header */}
      <div className="rounded-lg border bg-card p-8">
        <div className="flex flex-col items-start gap-6 md:flex-row">
          <img
            src={user.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.name}`}
            alt={user.name}
            className="h-32 w-32 rounded-full border-4 border-primary"
          />
          <div className="flex-1">
            <h1 className="mb-2 text-3xl font-bold">{user.name}</h1>
            {user.bio && (
              <p className="mb-4 text-lg text-muted-foreground">{user.bio}</p>
            )}
            {user.location && (
              <div className="mb-4 flex items-center gap-2 text-muted-foreground">
                <MapPin className="h-4 w-4" />
                <span>{user.location}</span>
              </div>
            )}

            {/* Stats */}
            <div className="flex flex-wrap gap-6">
              <div className="flex items-center gap-2">
                <BookOpen className="h-5 w-5 text-primary" />
                <div>
                  <p className="text-2xl font-bold">{user.recipeCount}</p>
                  <p className="text-sm text-muted-foreground">Recipes</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Users className="h-5 w-5 text-primary" />
                <div>
                  <p className="text-2xl font-bold">{user.followers}</p>
                  <p className="text-sm text-muted-foreground">Followers</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Users className="h-5 w-5 text-primary" />
                <div>
                  <p className="text-2xl font-bold">{user.following}</p>
                  <p className="text-sm text-muted-foreground">Following</p>
                </div>
              </div>
            </div>

            {/* Specialties */}
            {user.specialties.length > 0 && (
              <div className="mt-4">
                <p className="mb-2 text-sm font-medium">Specialties</p>
                <div className="flex flex-wrap gap-2">
                  {user.specialties.map((specialty) => (
                    <span
                      key={specialty}
                      className="rounded-full bg-primary/10 px-3 py-1 text-sm font-medium text-primary"
                    >
                      {specialty}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <div className="mt-6 flex gap-3">
              <button className="rounded-lg bg-primary px-6 py-2 font-medium text-primary-foreground hover:bg-primary/90">
                Follow
              </button>
              <button className="rounded-lg border px-6 py-2 font-medium hover:bg-muted">
                Message
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Recipes */}
      <div>
        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-2xl font-bold">Recipes</h2>
          <p className="text-muted-foreground">{userRecipes.length} recipes</p>
        </div>

        {userRecipes.length > 0 ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {userRecipes.map((recipe) => (
              <RecipeCard
                key={recipe.id}
                recipe={recipe}
                onClick={() => onRecipeClick(recipe)}
              />
            ))}
          </div>
        ) : (
          <div className="rounded-lg border border-dashed p-12 text-center">
            <BookOpen className="mx-auto mb-4 h-12 w-12 text-muted-foreground" />
            <p className="text-lg font-medium">No recipes yet</p>
            <p className="text-sm text-muted-foreground">
              This cook hasn't shared any recipes yet.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
