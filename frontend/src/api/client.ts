import axios from 'axios';
import { Item, Outfit, CreateItemDto, CreateOutfitDto, RecommendationRequest } from '../types';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const client = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const itemsApi = {
  getAll: async (filters?: { category?: string; season?: string; color?: string }): Promise<Item[]> => {
    const response = await client.get<Item[]>('/items', { params: filters });
    return response.data;
  },

  getById: async (id: number): Promise<Item> => {
    const response = await client.get<Item>(`/items/${id}`);
    return response.data;
  },

  create: async (data: CreateItemDto, image: File): Promise<Item> => {
    const formData = new FormData();
    formData.append('image', image);
    formData.append('category', data.category);
    formData.append('colors', JSON.stringify(data.colors));
    formData.append('seasons', JSON.stringify(data.seasons));
    if (data.notes) {
      formData.append('notes', data.notes);
    }

    const response = await client.post<Item>('/items', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  update: async (id: number, data: CreateItemDto, image?: File): Promise<void> => {
    const formData = new FormData();
    if (image) {
      formData.append('image', image);
    }
    formData.append('category', data.category);
    formData.append('colors', JSON.stringify(data.colors));
    formData.append('seasons', JSON.stringify(data.seasons));
    if (data.notes) {
      formData.append('notes', data.notes);
    }

    await client.put(`/items/${id}`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
  },

  delete: async (id: number): Promise<void> => {
    await client.delete(`/items/${id}`);
  },
};

export const outfitsApi = {
  getAll: async (): Promise<Outfit[]> => {
    const response = await client.get<Outfit[]>('/outfits');
    return response.data;
  },

  getById: async (id: number): Promise<Outfit> => {
    const response = await client.get<Outfit>(`/outfits/${id}`);
    return response.data;
  },

  create: async (data: CreateOutfitDto): Promise<Outfit> => {
    const response = await client.post<Outfit>('/outfits', data);
    return response.data;
  },

  delete: async (id: number): Promise<void> => {
    await client.delete(`/outfits/${id}`);
  },
};

export const recommendationsApi = {
  getRecommendations: async (request: RecommendationRequest): Promise<Outfit[]> => {
    const response = await client.post<Outfit[]>('/recommendations', request);
    return response.data;
  },
};

export const getImageUrl = (imagePath: string): string => {
  if (imagePath.startsWith('http')) {
    return imagePath;
  }
  return `${API_BASE_URL.replace('/api', '')}/${imagePath}`;
};

