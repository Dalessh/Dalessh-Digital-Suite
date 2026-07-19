/// <reference types="vite/client" />

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import axios from 'axios';
import { Restaurant, RestaurantFilters, PaginatedRestaurants } from '../types';

const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 5000,
});

export const MOCK_RESTAURANTS: Restaurant[] = [
  {
    id: 1,
    name: "La Piazza Bella",
    restaurantType: "Fine Dining",
    cuisineType: "Italian",
    websiteUrl: "https://lapiazzabella.example.com",
    phone: "+1 (555) 123-4567",
    email: "info@lapiazzabella.com",
    country: "United States",
    state: "New York",
    city: "New York",
    address: "128 Mulberry St, New York, NY 10013",
    priceRange: "$$$",
    dateAdded: "2026-01-15T18:30:00.000Z",
    sourcePage: "https://eats-guide.example.com/ny/la-piazza"
  },
  {
    id: 2,
    name: "Sakura Zen Sushi",
    restaurantType: "Casual Dining",
    cuisineType: "Japanese",
    websiteUrl: "https://sakurazensushi.example.com",
    phone: "+81 3-5555-0192",
    email: "contact@sakurazen.jp",
    country: "Japan",
    state: "Tokyo",
    city: "Tokyo",
    address: "1-Chome-2-3 Shibakoen, Minato City, Tokyo 105-0011",
    priceRange: "$$",
    dateAdded: "2026-02-10T11:15:00.000Z",
    sourcePage: "https://tokyofoodie.example.com/restaurants/sakura"
  },
  {
    id: 3,
    name: "El Taco Chapulin",
    restaurantType: "Fast Food",
    cuisineType: "Mexican",
    websiteUrl: null,
    phone: "+1 (555) 987-6543",
    email: "hola@eltacochapulin.com",
    country: "United States",
    state: "California",
    city: "Los Angeles",
    address: "842 S Alvarado St, Los Angeles, CA 90057",
    priceRange: "$",
    dateAdded: "2026-03-01T22:45:00.000Z",
    sourcePage: "https://la-tacos.example.com/chapulin"
  },
  {
    id: 4,
    name: "Le Bistrot Gourmand",
    restaurantType: "Bistro",
    cuisineType: "French",
    websiteUrl: "https://lebistrotgourmand.example.com",
    phone: "+33 1 42 68 53 00",
    email: "reservation@bistrotgourmand.fr",
    country: "France",
    state: "Île-de-France",
    city: "Paris",
    address: "14 Rue de la Paix, 75002 Paris",
    priceRange: "$$$",
    dateAdded: "2025-11-20T20:00:00.000Z",
    sourcePage: "https://parisfoodguide.example.com/bistrot-gourmand"
  },
  {
    id: 5,
    name: "Taj Mahal Palace Dining",
    restaurantType: "Fine Dining",
    cuisineType: "Indian",
    websiteUrl: "https://tajmahalpalacedining.example.com",
    phone: "+91 22 6665 3366",
    email: "dining@tajmahalmumbai.com",
    country: "India",
    state: "Maharashtra",
    city: "Mumbai",
    address: "Apollo Bandar, Colaba, Mumbai, Maharashtra 400001",
    priceRange: "$$$$",
    dateAdded: "2026-04-12T13:00:00.000Z",
    sourcePage: "https://mumbaieats.example.com/taj-palace"
  },
  {
    id: 6,
    name: "The Craft Burger Lab",
    restaurantType: "Casual Dining",
    cuisineType: "American",
    websiteUrl: "https://thecraftburgerlab.example.com",
    phone: "+1 (555) 345-6789",
    email: "burgers@craftlab.com",
    country: "United States",
    state: "Illinois",
    city: "Chicago",
    address: "415 N LaSalle St, Chicago, IL 60654",
    priceRange: "$$",
    dateAdded: "2026-05-05T17:00:00.000Z",
    sourcePage: "https://chicagoburgers.example.com/lab"
  },
  {
    id: 7,
    name: "Golden Dragon Buffet",
    restaurantType: "Buffet",
    cuisineType: "Chinese",
    websiteUrl: null,
    phone: "+1 (555) 456-7890",
    email: null,
    country: "United States",
    state: "California",
    city: "San Francisco",
    address: "825 Washington St, San Francisco, CA 94108",
    priceRange: "$$",
    dateAdded: "2025-09-10T12:00:00.000Z",
    sourcePage: null
  },
  {
    id: 8,
    name: "Mai Thai Kitchen",
    restaurantType: "Casual Dining",
    cuisineType: "Thai",
    websiteUrl: "https://maithaikitchen.example.com",
    phone: "+66 2 258 0123",
    email: "sawasdee@maithaikitchen.co.th",
    country: "Thailand",
    state: "Bangkok",
    city: "Bangkok",
    address: "23 Sukhumvit Rd, Khlong Toei, Bangkok 10110",
    priceRange: "$$",
    dateAdded: "2026-06-18T19:30:00.000Z",
    sourcePage: "https://bangkokbite.example.com/mai-thai"
  },
  {
    id: 9,
    name: "Aegean Olive Garden",
    restaurantType: "Bistro",
    cuisineType: "Mediterranean",
    websiteUrl: "https://aegeanolivegarden.example.com",
    phone: "+30 21 0321 4567",
    email: "aegean@olivegarden.gr",
    country: "Greece",
    state: "Attica",
    city: "Athens",
    address: "Adrianou 48, Plaka, Athens 105 55",
    priceRange: "$$$",
    dateAdded: "2026-01-30T14:40:00.000Z",
    sourcePage: "https://athensfoodies.example.com/aegean-garden"
  },
  {
    id: 10,
    name: "The Daily Coffee Grind",
    restaurantType: "Cafe",
    cuisineType: "Cafe",
    websiteUrl: "https://thedailygrind.example.com",
    phone: "+44 20 7946 0958",
    email: "hello@dailygrind.co.uk",
    country: "United Kingdom",
    state: "England",
    city: "London",
    address: "72 Clerkenwell Rd, London EC1M 5QA",
    priceRange: "$",
    dateAdded: "2026-05-20T08:00:00.000Z",
    sourcePage: "https://londoncoffees.example.com/daily-grind"
  },
  {
    id: 11,
    name: "Churrascaria Rio de Janeiro",
    restaurantType: "Buffet",
    cuisineType: "Brazilian",
    websiteUrl: "https://churrascariario.example.com",
    phone: "+55 21 2546-1928",
    email: "reservas@churrascariario.com.br",
    country: "Brazil",
    state: "Rio de Janeiro",
    city: "Rio de Janeiro",
    address: "Av. Atlântica, 2900 - Copacabana, Rio de Janeiro - RJ, 22070-000",
    priceRange: "$$$$",
    dateAdded: "2026-04-01T20:15:00.000Z",
    sourcePage: "https://brazilsteak.example.com/rio-copacabana"
  },
  {
    id: 12,
    name: "The Gourmet Nomad Truck",
    restaurantType: "Food Truck",
    cuisineType: "Mediterranean",
    websiteUrl: null,
    phone: "+1 (555) 765-4321",
    email: "nomadfoodtruck@example.com",
    country: "United States",
    state: "Texas",
    city: "Austin",
    address: "1603 S Congress Ave, Austin, TX 78704",
    priceRange: "$",
    dateAdded: "2026-07-02T12:30:00.000Z",
    sourcePage: "https://austinfoodtrucks.example.com/nomad"
  }
];

export const RestaurantService = {
  async getRestaurants(filters: RestaurantFilters = {}): Promise<PaginatedRestaurants> {
    try {
      const params = new URLSearchParams();
      if (filters.search) params.append('search', filters.search);
      if (filters.cuisineType && filters.cuisineType !== 'All') params.append('cuisineType', filters.cuisineType);
      if (filters.country && filters.country !== 'All') params.append('country', filters.country);
      if (filters.city && filters.city !== 'All') params.append('city', filters.city);
      if (filters.restaurantType && filters.restaurantType !== 'All') params.append('restaurantType', filters.restaurantType);
      if (filters.priceRange && filters.priceRange !== 'All') params.append('priceRange', filters.priceRange);
      if (filters.sortBy) params.append('sortBy', filters.sortBy);
      if (filters.page) params.append('page', String(filters.page));
      if (filters.limit) params.append('limit', String(filters.limit));

      // Attempt actual API call
      const response = await api.get<PaginatedRestaurants>(`/restaurants?${params.toString()}`);
      if (!response.data || typeof response.data === 'string' || !Array.isArray(response.data.restaurants)) {
        throw new Error('Invalid API response format (expected PaginatedRestaurants JSON, got HTML or string/null).');
      }
      return response.data;
    } catch (error) {
      console.warn('API call failed, falling back to local mock database:', error);
      return this.getMockRestaurants(filters);
    }
  },

  async getRestaurant(id: number): Promise<Restaurant> {
    try {
      const response = await api.get<Restaurant>(`/restaurants/${id}`);
      if (!response.data || typeof response.data === 'string' || !response.data.id) {
        throw new Error('Invalid API response format (expected Restaurant JSON, got HTML or string/null).');
      }
      return response.data;
    } catch (error) {
      console.warn(`API call for restaurant ${id} failed, falling back to mock database.`);
      const mock = MOCK_RESTAURANTS.find(r => r.id === id);
      if (!mock) {
        throw new Error(`Restaurant with ID ${id} not found.`);
      }
      return mock;
    }
  },

  async getFilterOptions(): Promise<{
    cuisines: string[];
    countries: string[];
    cities: string[];
    types: string[];
  }> {
    try {
      const response = await api.get('/filter-options');
      if (!response.data || typeof response.data === 'string' || !Array.isArray(response.data.cuisines)) {
        throw new Error('Invalid API response format (expected filter options JSON, got HTML or string/null).');
      }
      return response.data;
    } catch (error) {
      const cuisines = Array.from(new Set(MOCK_RESTAURANTS.map(r => r.cuisineType))).sort();
      const countries = Array.from(new Set(MOCK_RESTAURANTS.map(r => r.country))).sort();
      const cities = Array.from(new Set(MOCK_RESTAURANTS.map(r => r.city))).sort();
      const types = Array.from(new Set(MOCK_RESTAURANTS.map(r => r.restaurantType))).sort();
      return { cuisines, countries, cities, types };
    }
  },

  async createRestaurant(restaurant: Omit<Restaurant, 'id' | 'dateAdded'>): Promise<Restaurant> {
    const response = await api.post<Restaurant>('/restaurants', restaurant);
    return response.data;
  },

  async updateRestaurant(id: number, restaurant: Partial<Restaurant>): Promise<Restaurant> {
    const response = await api.put<Restaurant>(`/restaurants/${id}`, restaurant);
    return response.data;
  },

  async deleteRestaurant(id: number): Promise<{ success: boolean; message: string }> {
    const response = await api.delete<{ success: boolean; message: string }>(`/restaurants/${id}`);
    return response.data;
  },

  getMockRestaurants(filters: RestaurantFilters = {}): PaginatedRestaurants {
    let list = [...MOCK_RESTAURANTS];

    if (filters.search) {
      const q = filters.search.toLowerCase();
      list = list.filter(r => 
        r.name.toLowerCase().includes(q) ||
        r.cuisineType.toLowerCase().includes(q) ||
        r.restaurantType.toLowerCase().includes(q) ||
        r.city.toLowerCase().includes(q) ||
        r.address.toLowerCase().includes(q)
      );
    }

    if (filters.cuisineType && filters.cuisineType !== 'All') {
      list = list.filter(r => r.cuisineType.toLowerCase() === filters.cuisineType!.toLowerCase());
    }

    if (filters.country && filters.country !== 'All') {
      list = list.filter(r => r.country.toLowerCase() === filters.country!.toLowerCase());
    }

    if (filters.city && filters.city !== 'All') {
      list = list.filter(r => r.city.toLowerCase() === filters.city!.toLowerCase());
    }

    if (filters.restaurantType && filters.restaurantType !== 'All') {
      list = list.filter(r => r.restaurantType.toLowerCase() === filters.restaurantType!.toLowerCase());
    }

    if (filters.priceRange && filters.priceRange !== 'All') {
      list = list.filter(r => r.priceRange === filters.priceRange);
    }

    if (filters.sortBy) {
      switch (filters.sortBy) {
        case 'name_asc':
          list.sort((a, b) => a.name.localeCompare(b.name));
          break;
        case 'name_desc':
          list.sort((a, b) => b.name.localeCompare(a.name));
          break;
        case 'newest':
          list.sort((a, b) => new Date(b.dateAdded).getTime() - new Date(a.dateAdded).getTime());
          break;
        case 'oldest':
          list.sort((a, b) => new Date(a.dateAdded).getTime() - new Date(b.dateAdded).getTime());
          break;
      }
    } else {
      list.sort((a, b) => new Date(b.dateAdded).getTime() - new Date(a.dateAdded).getTime());
    }

    const page = filters.page || 1;
    const limit = filters.limit || 6;
    const total = list.length;
    const totalPages = Math.ceil(total / limit);
    
    const startIndex = (page - 1) * limit;
    const paginatedList = list.slice(startIndex, startIndex + limit);

    return {
      restaurants: paginatedList,
      total,
      page,
      limit,
      totalPages
    };
  }
};
