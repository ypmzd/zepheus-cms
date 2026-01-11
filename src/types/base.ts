/**
 * Generic Base Types for Content Sharing Platform
 *
 * These types are completely content-agnostic and can be extended
 * for any use case: recipes, books, movies, products, courses, etc.
 */

// Base metadata that all content types share
export interface BaseContent {
  id: string;
  title: string;
  description: string;
  image?: string;

  // Creator info (platform user who shared this content)
  creatorId: string;
  creatorName: string;
  creatorAvatar?: string;

  // Social/engagement
  rating: number;
  reviewCount: number;
  tags: string[];

  // Timestamps
  createdAt: Date;
  updatedAt: Date;
}

// Generic metadata field for flexible attributes
export interface MetadataField {
  key: string;
  label: string;
  value: string | number | boolean | Date;
  type: "text" | "number" | "date" | "boolean" | "duration";
  icon?: string;
}

// Generic section for content details (ingredients, chapters, specs, etc.)
export interface ContentSection {
  id: string;
  type: string;
  label: string;
  items: ContentSectionItem[];
}

export interface ContentSectionItem {
  id: string;
  text: string;
  metadata?: Record<string, any>;
  checked?: boolean;
}

// Generic review
export interface BaseReview {
  id: string;
  contentId: string;
  userId: string;
  userName: string;
  userAvatar?: string;
  rating: number;
  comment: string;
  images?: string[];
  helpful: number;
  createdAt: Date;
}

// Generic comment
export interface BaseComment {
  id: string;
  contentId: string;
  userId: string;
  userName: string;
  userAvatar?: string;
  content: string;
  createdAt: Date;
  replies?: BaseComment[];
}

// Generic user profile
export interface BaseUser {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  bio?: string;
  location?: string;
  specialties: string[];
  followers: number;
  following: number;
  contentCount: number;
  favoriteIds: string[];
  collections: Collection[];
  createdAt: Date;
}

// Generic collection
export interface Collection {
  id: string;
  name: string;
  description?: string;
  contentIds: string[];
  isPublic: boolean;
  createdAt: Date;
}

// Generic list item (reading list, watchlist, shopping list, etc.)
export interface ListItem {
  id: string;
  contentId?: string;
  contentTitle?: string;
  contentImage?: string;
  label: string;
  amount?: number;
  unit?: string;
  checked: boolean;
  category?: string;
  metadata?: Record<string, any>;
}

// Generic schedule/planner item
export interface ScheduleItem {
  id: string;
  userId: string;
  date: Date;
  slot: string; // flexible slot name
  contentId: string;
  contentTitle: string;
  contentImage?: string;
  metadata?: Record<string, any>;
}

// Generic search filters
export interface BaseSearchFilters {
  query?: string;
  categories?: string[];
  attributes?: string[];
  minRating?: number;
  metadata?: Record<string, any>;
  sortBy?: "rating" | "date" | "title" | "popularity";
  sortOrder?: "asc" | "desc";
}

// Filter configuration
export interface FilterConfig {
  id: string;
  label: string;
  type: "select" | "multiselect" | "range" | "slider" | "checkbox";
  options?: Array<{ value: string; label: string }>;
  min?: number;
  max?: number;
  step?: number;
}
