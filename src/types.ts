export type TagCategory = 'A' | 'B' | 'C';

export interface Tag {
  id: string;
  name: string;
  categoryId: TagCategory;
  color: string; // Tailwind color name or hex (e.g. 'indigo', 'emerald')
}

export interface Snippet {
  id: string;
  title?: string;
  content: string;
  createdAt: number;
  tagIds: string[];
  linkedIds: string[]; // Array of snippet IDs that this snippet is linked to
}

export interface SearchFilters {
  keyword: string;
  tagIds: string[]; // Selected tags for filtering
}
