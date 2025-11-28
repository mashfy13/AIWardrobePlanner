export interface Item {
  id: number;
  imagePath: string;
  category: string;
  colors: string[];
  seasons: string[];
  notes?: string;
  createdAt: string;
}

export interface Outfit {
  id: number;
  itemIds: number[];
  name?: string;
  createdAt: string;
}

export interface CreateItemDto {
  category: string;
  colors: string[];
  seasons: string[];
  notes?: string;
}

export interface CreateOutfitDto {
  itemIds: number[];
  name?: string;
}

export interface RecommendationRequest {
  weather: 'hot' | 'mild' | 'cold';
  occasion: 'work' | 'date' | 'casual';
}

