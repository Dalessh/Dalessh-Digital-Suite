/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { Restaurant, RestaurantFilters } from '../types';
import { RestaurantService } from '../services/RestaurantService';

interface RestaurantContextType {
  restaurants: Restaurant[];
  total: number;
  totalPages: number;
  loading: boolean;
  error: string | null;
  filters: RestaurantFilters;
  setFilters: React.Dispatch<React.SetStateAction<RestaurantFilters>>;
  filterOptions: {
    cuisines: string[];
    countries: string[];
    cities: string[];
    types: string[];
  };
  refresh: () => Promise<void>;
  getRestaurantDetails: (id: number) => Promise<Restaurant>;
  addRestaurant: (newRest: Omit<Restaurant, 'id' | 'dateAdded'>) => Promise<Restaurant>;
  editRestaurant: (id: number, updatedRest: Partial<Restaurant>) => Promise<Restaurant>;
  removeRestaurant: (id: number) => Promise<void>;
}

const RestaurantContext = createContext<RestaurantContextType | undefined>(undefined);

export const RestaurantProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const [filters, setFilters] = useState<RestaurantFilters>({
    search: '',
    cuisineType: 'All',
    country: 'All',
    city: 'All',
    restaurantType: 'All',
    priceRange: 'All',
    sortBy: 'newest',
    page: 1,
    limit: 6,
  });

  const [filterOptions, setFilterOptions] = useState<{
    cuisines: string[];
    countries: string[];
    cities: string[];
    types: string[];
  }>({
    cuisines: [],
    countries: [],
    cities: [],
    types: [],
  });

  // Fetch filter options (cuisines, cities, etc.)
  const fetchOptions = useCallback(async () => {
    try {
      const options = await RestaurantService.getFilterOptions();
      setFilterOptions({
        cuisines: ['All', ...(Array.isArray(options?.cuisines) ? options.cuisines : [])],
        countries: ['All', ...(Array.isArray(options?.countries) ? options.countries : [])],
        cities: ['All', ...(Array.isArray(options?.cities) ? options.cities : [])],
        types: ['All', ...(Array.isArray(options?.types) ? options.types : [])],
      });
    } catch (err) {
      console.error('Failed to load filter options:', err);
    }
  }, []);

  useEffect(() => {
    fetchOptions();
  }, [fetchOptions]);

  // Fetch restaurants based on filters
  const fetchRestaurants = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await RestaurantService.getRestaurants(filters);
      setRestaurants(Array.isArray(data?.restaurants) ? data.restaurants : []);
      setTotal(typeof data?.total === 'number' ? data.total : 0);
      setTotalPages(typeof data?.totalPages === 'number' ? data.totalPages : 0);
    } catch (err: any) {
      setError(err.message || 'An error occurred while fetching restaurants.');
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    fetchRestaurants();
  }, [fetchRestaurants]);

  const refresh = useCallback(async () => {
    await fetchOptions();
    await fetchRestaurants();
  }, [fetchOptions, fetchRestaurants]);

  const getRestaurantDetails = async (id: number): Promise<Restaurant> => {
    return await RestaurantService.getRestaurant(id);
  };

  const addRestaurant = async (newRest: Omit<Restaurant, 'id' | 'dateAdded'>) => {
    const res = await RestaurantService.createRestaurant(newRest);
    await refresh();
    return res;
  };

  const editRestaurant = async (id: number, updatedRest: Partial<Restaurant>) => {
    const res = await RestaurantService.updateRestaurant(id, updatedRest);
    await refresh();
    return res;
  };

  const removeRestaurant = async (id: number) => {
    await RestaurantService.deleteRestaurant(id);
    await refresh();
  };

  return (
    <RestaurantContext.Provider
      value={{
        restaurants,
        total,
        totalPages,
        loading,
        error,
        filters,
        setFilters,
        filterOptions,
        refresh,
        getRestaurantDetails,
        addRestaurant,
        editRestaurant,
        removeRestaurant,
      }}
    >
      {children}
    </RestaurantContext.Provider>
  );
};

export const useRestaurants = () => {
  const context = useContext(RestaurantContext);
  if (context === undefined) {
    throw new Error('useRestaurants must be used within a RestaurantProvider');
  }
  return context;
};
