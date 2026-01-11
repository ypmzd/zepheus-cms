/**
 * CUSTOMIZATION GUIDE
 *
 * This file contains the core data models for the platform.
 * To adapt this template for different content types:
 *
 * 1. Rename types (Recipe → Book, Movie, Product, etc.)
 * 2. Update category/classification enums
 * 3. Modify fields to match your domain
 * 4. Keep core fields: id, title, description, image, rating, authorId
 *
 * Examples:
 * - Books: Add author, isbn, pageCount, genre
 * - Movies: Add director, runtime, releaseYear, genre
 * - Products: Add price, brand, sku, specifications
 */

// CUSTOMIZE: Change these categories to match your content type
// Examples: For books: "fiction" | "non-fiction" | "biography" | "fantasy"
//           For movies: "action" | "comedy" | "drama" | "sci-fi"
export type Category = "appetizer" | "main" | "dessert" | "side" | "breakfast" | "snack";

// CUSTOMIZE: Change this to match your content's secondary classification
// Examples: For books: "genre", For products: "brand"
export type CuisineType =
  | "italian"
  | "mexican"
  | "chinese"
  | "indian"
  | "french"
  | "thai"
  | "japanese"
  | "mediterranean"
  | "american"
  | "other";

// CUSTOMIZE: Change to relevant attributes or remove if not needed
// Examples: For products: "color" | "size" | "material"
//           For courses: "beginner" | "intermediate" | "advanced"
export type DietaryRestriction =
  | "vegetarian"
  | "vegan"
  | "gluten-free"
  | "dairy-free"
  | "nut-free"
  | "keto"
  | "paleo"
  | "low-carb";

// CUSTOMIZE: Replace with domain-specific sub-items
// Examples: For books: Chapter, For courses: Module/Lesson
// Can be removed if not applicable to your content type
export interface Ingredient {
  id: string;
  name: string;
  amount: number;
  unit: string;
  notes?: string;
}

// CUSTOMIZE: Replace with domain-specific steps/sections
// Examples: For workouts: Exercise, For courses: Lesson
// Can be removed if not applicable
export interface Instruction {
  id: string;
  step: number;
  description: string;
  duration?: number; // in minutes
}

// CORE CONTENT TYPE - This is the main entity of your platform
// CUSTOMIZE: Rename to your content type (Book, Movie, Product, Course, etc.)
// Keep: id, title, description, authorId, image, rating, createdAt
// Modify: All other fields based on your domain
export interface Recipe {
  id: string;
  title: string;
  description: string;
  authorId: string;
  authorName: string;
  authorAvatar?: string;
  image?: string;
  category: Category;
  cuisineType: CuisineType;
  prepTime: number; // in minutes
  cookTime: number; // in minutes
  servings: number;
  ingredients: Ingredient[];
  instructions: Instruction[];
  dietaryRestrictions: DietaryRestriction[];
  tags: string[];
  rating: number;
  reviewCount: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface Review {
  id: string;
  recipeId: string;
  userId: string;
  userName: string;
  userAvatar?: string;
  rating: number; // 1-5
  comment: string;
  images?: string[];
  helpful: number;
  createdAt: Date;
}

export interface Comment {
  id: string;
  recipeId: string;
  userId: string;
  userName: string;
  userAvatar?: string;
  content: string;
  createdAt: Date;
  replies?: Comment[];
}

export interface User {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  bio?: string;
  location?: string;
  specialties: string[];
  followers: number;
  following: number;
  recipeCount: number;
  favoriteRecipes: string[];
  collections: Collection[];
  createdAt: Date;
}

export interface Collection {
  id: string;
  name: string;
  description?: string;
  recipeIds: string[];
  isPublic: boolean;
  createdAt: Date;
}

export interface ShoppingListItem {
  id: string;
  recipeId?: string;
  recipeName?: string;
  ingredient: string;
  amount: number;
  unit: string;
  checked: boolean;
  category?: string; // e.g., "produce", "dairy", "meat"
}

export interface MealPlan {
  id: string;
  userId: string;
  date: Date;
  mealType: "breakfast" | "lunch" | "dinner" | "snack";
  recipeId: string;
  recipeName: string;
  recipeImage?: string;
  servings: number;
}

export interface SearchFilters {
  query?: string;
  category?: Category;
  cuisineType?: CuisineType;
  maxPrepTime?: number;
  maxCookTime?: number;
  dietaryRestrictions?: DietaryRestriction[];
  ingredients?: string[];
  minRating?: number;
}
