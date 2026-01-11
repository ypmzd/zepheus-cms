/**
 * Platform Configuration
 *
 * This is the ONLY file you need to edit to customize your platform!
 * Change this configuration to adapt the entire app for your use case.
 */

import type { FilterConfig, MetadataField } from "./types/base";

export interface PlatformConfig {
  // Branding
  branding: {
    name: string;
    emoji: string;
    tagline: string;
  };

  // Terminology
  terminology: {
    content: {
      singular: string;
      plural: string;
    };
    creator: {
      singular: string;
      plural: string;
    };
  };

  // Features to enable/disable
  features: {
    scheduler: boolean;
    lists: boolean;
    ratings: boolean;
    reviews: boolean;
    comments: boolean;
    social: boolean;
    collections: boolean;
    print: boolean;
  };

  // Navigation configuration
  navigation: {
    scheduler?: {
      label: string;
      icon: string;
    };
    list?: {
      label: string;
      icon: string;
    };
  };

  // Content card display fields
  cardFields: Array<{
    key: string;
    label: string;
    icon?: string;
    formatter?: (value: any) => string;
  }>;

  // Detail view sections
  detailSections: Array<{
    id: string;
    label: string;
    type: "list" | "steps" | "text" | "grid";
  }>;

  // Metadata fields shown in detail view
  metadataFields: Array<{
    key: string;
    label: string;
    icon?: string;
    type: "text" | "number" | "duration" | "date";
    formatter?: (value: any) => string;
  }>;

  // Search filter configuration
  filters: FilterConfig[];

  // List/Collection configuration
  list?: {
    name: string;
    categories: string[];
    allowCustomItems: boolean;
  };

  // Scheduler configuration
  scheduler?: {
    name: string;
    slots: string[];
    daysInView: number;
  };

  // Content categories
  categories: Array<{
    value: string;
    label: string;
    color?: string;
  }>;

  // Secondary classification (cuisine, genre, type, etc.)
  classification?: {
    label: string;
    options: Array<{
      value: string;
      label: string;
    }>;
  };

  // Attributes/tags (dietary, difficulty, etc.)
  attributes?: {
    label: string;
    options: Array<{
      value: string;
      label: string;
    }>;
  };
}

// ============================================================================
// CURRENT CONFIGURATION: Recipe Sharing Platform
// ============================================================================

export const platformConfig: PlatformConfig = {
  branding: {
    name: "RecipeShare",
    emoji: "👨‍🍳",
    tagline: "Share your favorite recipes",
  },

  terminology: {
    content: {
      singular: "recipe",
      plural: "recipes",
    },
    creator: {
      singular: "cook",
      plural: "cooks",
    },
  },

  features: {
    scheduler: true,
    lists: true,
    ratings: true,
    reviews: true,
    comments: true,
    social: true,
    collections: true,
    print: true,
  },

  navigation: {
    scheduler: {
      label: "Planner",
      icon: "Calendar",
    },
    list: {
      label: "List",
      icon: "ShoppingCart",
    },
  },

  cardFields: [
    {
      key: "prepTime",
      label: "Total Time",
      icon: "Clock",
      formatter: (value: number) => `${value} min`,
    },
    {
      key: "servings",
      label: "Servings",
      icon: "Users",
    },
  ],

  detailSections: [
    {
      id: "ingredients",
      label: "Ingredients",
      type: "list",
    },
    {
      id: "instructions",
      label: "Instructions",
      type: "steps",
    },
  ],

  metadataFields: [
    {
      key: "prepTime",
      label: "Prep Time",
      icon: "ChefHat",
      type: "duration",
      formatter: (value: number) => `${value} min`,
    },
    {
      key: "cookTime",
      label: "Cook Time",
      icon: "Clock",
      type: "duration",
      formatter: (value: number) => `${value} min`,
    },
    {
      key: "servings",
      label: "Servings",
      icon: "Users",
      type: "number",
    },
  ],

  filters: [
    {
      id: "category",
      label: "Category",
      type: "select",
    },
    {
      id: "cuisine",
      label: "Cuisine",
      type: "select",
    },
    {
      id: "prepTime",
      label: "Max Prep Time",
      type: "slider",
      min: 0,
      max: 120,
      step: 15,
    },
    {
      id: "cookTime",
      label: "Max Cook Time",
      type: "slider",
      min: 0,
      max: 180,
      step: 15,
    },
    {
      id: "dietary",
      label: "Dietary Restrictions",
      type: "multiselect",
    },
    {
      id: "rating",
      label: "Minimum Rating",
      type: "select",
      options: [
        { value: "4.5", label: "4.5+ stars" },
        { value: "4.0", label: "4.0+ stars" },
        { value: "3.5", label: "3.5+ stars" },
        { value: "3.0", label: "3.0+ stars" },
      ],
    },
  ],

  list: {
    name: "Shopping List",
    categories: ["produce", "meat", "dairy", "pantry", "other"],
    allowCustomItems: true,
  },

  scheduler: {
    name: "Meal Planner",
    slots: ["breakfast", "lunch", "dinner", "snack"],
    daysInView: 7,
  },

  categories: [
    { value: "appetizer", label: "Appetizer" },
    { value: "main", label: "Main Course" },
    { value: "dessert", label: "Dessert" },
    { value: "side", label: "Side Dish" },
    { value: "breakfast", label: "Breakfast" },
    { value: "snack", label: "Snack" },
  ],

  classification: {
    label: "Cuisine",
    options: [
      { value: "italian", label: "Italian" },
      { value: "mexican", label: "Mexican" },
      { value: "chinese", label: "Chinese" },
      { value: "indian", label: "Indian" },
      { value: "french", label: "French" },
      { value: "thai", label: "Thai" },
      { value: "japanese", label: "Japanese" },
      { value: "mediterranean", label: "Mediterranean" },
      { value: "american", label: "American" },
      { value: "other", label: "Other" },
    ],
  },

  attributes: {
    label: "Dietary Restrictions",
    options: [
      { value: "vegetarian", label: "Vegetarian" },
      { value: "vegan", label: "Vegan" },
      { value: "gluten-free", label: "Gluten-Free" },
      { value: "dairy-free", label: "Dairy-Free" },
      { value: "nut-free", label: "Nut-Free" },
      { value: "keto", label: "Keto" },
      { value: "paleo", label: "Paleo" },
      { value: "low-carb", label: "Low-Carb" },
    ],
  },
};

// ============================================================================
// EXAMPLE CONFIGURATIONS FOR OTHER PLATFORMS
// ============================================================================

/**
 * Book Review Platform Configuration
 */
export const bookPlatformConfig: PlatformConfig = {
  branding: {
    name: "BookClub",
    emoji: "📚",
    tagline: "Discover your next great read",
  },

  terminology: {
    content: {
      singular: "book",
      plural: "books",
    },
    creator: {
      singular: "reader",
      plural: "readers",
    },
  },

  features: {
    scheduler: true,
    lists: true,
    ratings: true,
    reviews: true,
    comments: true,
    social: true,
    collections: true,
    print: false,
  },

  navigation: {
    scheduler: {
      label: "Reading",
      icon: "BookOpen",
    },
    list: {
      label: "List",
      icon: "List",
    },
  },

  cardFields: [
    {
      key: "author",
      label: "Author",
      icon: "User",
    },
    {
      key: "pageCount",
      label: "Pages",
      icon: "FileText",
    },
  ],

  detailSections: [
    {
      id: "description",
      label: "Description",
      type: "text",
    },
    {
      id: "details",
      label: "Details",
      type: "grid",
    },
  ],

  metadataFields: [
    {
      key: "author",
      label: "Author",
      icon: "User",
      type: "text",
    },
    {
      key: "pageCount",
      label: "Pages",
      icon: "FileText",
      type: "number",
    },
    {
      key: "publishDate",
      label: "Published",
      icon: "Calendar",
      type: "date",
    },
  ],

  filters: [
    {
      id: "genre",
      label: "Genre",
      type: "select",
    },
    {
      id: "pageCount",
      label: "Page Count",
      type: "range",
      min: 0,
      max: 1000,
      step: 50,
    },
    {
      id: "rating",
      label: "Minimum Rating",
      type: "select",
    },
  ],

  list: {
    name: "Reading List",
    categories: ["to-read", "reading", "finished", "wishlist"],
    allowCustomItems: false,
  },

  scheduler: {
    name: "Reading Schedule",
    slots: ["morning", "afternoon", "evening", "night"],
    daysInView: 7,
  },

  categories: [
    { value: "fiction", label: "Fiction" },
    { value: "non-fiction", label: "Non-Fiction" },
    { value: "biography", label: "Biography" },
    { value: "fantasy", label: "Fantasy" },
    { value: "mystery", label: "Mystery" },
    { value: "romance", label: "Romance" },
  ],

  classification: {
    label: "Genre",
    options: [
      { value: "literary", label: "Literary" },
      { value: "thriller", label: "Thriller" },
      { value: "historical", label: "Historical" },
      { value: "contemporary", label: "Contemporary" },
      { value: "classic", label: "Classic" },
    ],
  },

  attributes: {
    label: "Attributes",
    options: [
      { value: "award-winner", label: "Award Winner" },
      { value: "bestseller", label: "Bestseller" },
      { value: "quick-read", label: "Quick Read" },
      { value: "series", label: "Series" },
    ],
  },
};

/**
 * Movie Database Configuration
 */
export const moviePlatformConfig: PlatformConfig = {
  branding: {
    name: "CineWatch",
    emoji: "🎬",
    tagline: "Track and discover great films",
  },

  terminology: {
    content: {
      singular: "movie",
      plural: "movies",
    },
    creator: {
      singular: "curator",
      plural: "curators",
    },
  },

  features: {
    scheduler: true,
    lists: true,
    ratings: true,
    reviews: true,
    comments: true,
    social: true,
    collections: true,
    print: false,
  },

  navigation: {
    scheduler: {
      label: "Watch",
      icon: "Calendar",
    },
    list: {
      label: "Watchlist",
      icon: "List",
    },
  },

  cardFields: [
    {
      key: "director",
      label: "Director",
      icon: "Video",
    },
    {
      key: "runtime",
      label: "Runtime",
      icon: "Clock",
      formatter: (value: number) => `${value} min`,
    },
  ],

  detailSections: [
    {
      id: "overview",
      label: "Overview",
      type: "text",
    },
    {
      id: "cast",
      label: "Cast & Crew",
      type: "grid",
    },
  ],

  metadataFields: [
    {
      key: "director",
      label: "Director",
      icon: "Video",
      type: "text",
    },
    {
      key: "runtime",
      label: "Runtime",
      icon: "Clock",
      type: "duration",
      formatter: (value: number) => `${value} min`,
    },
    {
      key: "releaseYear",
      label: "Released",
      icon: "Calendar",
      type: "number",
    },
  ],

  filters: [
    {
      id: "genre",
      label: "Genre",
      type: "multiselect",
    },
    {
      id: "runtime",
      label: "Max Runtime",
      type: "slider",
      min: 0,
      max: 240,
      step: 15,
    },
    {
      id: "year",
      label: "Release Year",
      type: "range",
      min: 1900,
      max: new Date().getFullYear(),
    },
  ],

  list: {
    name: "Watchlist",
    categories: ["to-watch", "watching", "watched", "favorites"],
    allowCustomItems: false,
  },

  scheduler: {
    name: "Watch Schedule",
    slots: ["morning", "afternoon", "evening", "late-night"],
    daysInView: 7,
  },

  categories: [
    { value: "action", label: "Action" },
    { value: "comedy", label: "Comedy" },
    { value: "drama", label: "Drama" },
    { value: "horror", label: "Horror" },
    { value: "sci-fi", label: "Sci-Fi" },
    { value: "documentary", label: "Documentary" },
  ],
};
