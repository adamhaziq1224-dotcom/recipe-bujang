import type { Language } from '../utils/translations';

/** Text that exists in every app language. Both are required, so languages cannot be mixed. */
export type Bilingual<T = string> = Record<Language, T>;

export type Category =
  | 'rice' | 'noodles' | 'meat' | 'seafood' | 'vegetable'
  | 'soup' | 'bread' | 'snack' | 'dessert' | 'breakfast' | 'drink' | 'sauce';

/** Type of food. Every recipe has exactly one. "Popular" is a tag, because a popular dish is also a main dish or a drink. */
export const COURSES = ['main', 'side', 'dessert', 'drink', 'snack', 'soup', 'sauce'] as const;
export type Course = (typeof COURSES)[number];
export type Tag = 'popular' | 'street' | 'cafe' | 'festive' | 'traditional';

/** Groups inside the Viral Food collection. One recipe can be in several. */
export const VIRAL_GROUPS = ['main', 'street', 'snack', 'dessert', 'pastry', 'drink'] as const;
export type ViralGroup = (typeof VIRAL_GROUPS)[number];

/** Collections go across countries. A recipe keeps its country and is stored only once. */
export interface Collections {
  viral?: ViralGroup[];
}

export type Difficulty = 'easy' | 'medium' | 'hard';

export type Allergen =
  | 'egg' | 'fish' | 'shellfish' | 'peanut' | 'nuts' | 'milk'
  | 'gluten' | 'soy' | 'sesame';

export interface RecipeImage {
  /** Path inside the app, or a full address for downloaded recipes. */
  src: string;
  author: string;
  licence: string;
  licenceUrl: string | null;
  page: string;
  /** Set when the photo shows a similar dish and not this one. The recipe page says so. */
  like?: Bilingual;
  /** Our website has a copy, /photos-online/<id>.webp. It is used in place of `src`. */
  online?: boolean;
}

export interface RecipeSource {
  /** "original" = written for this app. "wikibooks" = adapted under CC BY-SA. */
  type: 'original' | 'wikibooks';
  reference: string | null;
  licence?: string;
}

export interface Recipe {
  id: string;
  country: string;
  cuisine: string;
  category: Category;
  origin: Bilingual;
  servings: number;
  prepMin: number;
  cookMin: number;
  difficulty: Difficulty;
  contains: Allergen[];
  name: Bilingual;
  about: Bilingual;
  ingredients: Bilingual<string[]>;
  steps: Bilingual<string[]>;
  source: RecipeSource;
  image: RecipeImage | null;
  collections?: Collections;
  course?: Course;
  tags?: Tag[];
}

/** A recipe as kept in the local database. */
export interface StoredRecipe extends Recipe {
  origin_set: 'built-in' | 'downloaded';
  /** Position in the recipe file. Downloaded recipes come after the built-in ones. */
  order: number;
}
