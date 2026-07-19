/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState, useTransition } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useRestaurants } from '../context/RestaurantContext';
import { RestaurantCard } from '../components/restaurant/RestaurantCard';
import { RestaurantGridSkeleton } from '../components/ui/LoadingSkeleton';
import { Breadcrumb } from '../components/ui/Breadcrumb';
import { 
  Search, SlidersHorizontal, ArrowUpDown, RefreshCw, 
  MapPin, Globe, Utensils, Tag, ListFilter, X, Grid 
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { toast, Toaster } from 'react-hot-toast';
import { Restaurant } from '../types';

export const RestaurantDirectory: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { 
    restaurants, 
    total, 
    totalPages, 
    loading, 
    filters, 
    setFilters, 
    filterOptions,
    refresh,
    addRestaurant
  } = useRestaurants();

  const [showMobileFilters, setShowMobileFilters] = useState(false);
  const [localSearch, setLocalSearch] = useState('');
  const [isPending, startTransition] = useTransition();

  // Add Restaurant Modal State
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [addForm, setAddForm] = useState<Omit<Restaurant, 'id' | 'dateAdded'>>({
    name: '',
    restaurantType: 'Casual Dining',
    cuisineType: 'Italian',
    websiteUrl: '',
    phone: '',
    email: '',
    country: '',
    state: '',
    city: '',
    address: '',
    priceRange: '$$',
    sourcePage: ''
  });
  // 1. Sync URL Search Params to Context Filters
  useEffect(() => {
    const search = searchParams.get('search') || '';
    const cuisineType = searchParams.get('cuisineType') || 'All';
    const country = searchParams.get('country') || 'All';
    const city = searchParams.get('city') || 'All';
    const restaurantType = searchParams.get('restaurantType') || 'All';
    const priceRange = searchParams.get('priceRange') || 'All';
    const sortBy = (searchParams.get('sortBy') as any) || 'newest';
    const page = Number(searchParams.get('page')) || 1;

    setLocalSearch(search);

    setFilters({
      search,
      cuisineType,
      country,
      city,
      restaurantType,
      priceRange,
      sortBy,
      page,
      limit: 6,
    });
  }, [searchParams, setFilters]);

  // 2. Helper to set a search parameter and sync the URL
  const updateQueryParam = (updates: Record<string, string | number | null>) => {
    const newParams = new URLSearchParams(searchParams);
    Object.entries(updates).forEach(([key, val]) => {
      if (val === null || val === 'All' || val === '') {
        newParams.delete(key);
      } else {
        newParams.set(key, String(val));
      }
    });
    // Reset page to 1 if filter fields (except page) change
    if (!updates.hasOwnProperty('page')) {
      newParams.delete('page');
    }
    startTransition(() => {
      setSearchParams(newParams);
    });
  };

  // 3. Debounce or apply search input immediately
  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateQueryParam({ search: localSearch });
  };

  const handleResetFilters = () => {
    setLocalSearch('');
    startTransition(() => {
      setSearchParams(new URLSearchParams());
    });
  };

  const handleAddSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await addRestaurant(addForm);
      setIsAddModalOpen(false);
      // Reset Form State
      setAddForm({
        name: '',
        restaurantType: 'Casual Dining',
        cuisineType: 'Italian',
        websiteUrl: '',
        phone: '',
        email: '',
        country: '',
        state: '',
        city: '',
        address: '',
        priceRange: '$$',
        sourcePage: ''
      });
    } catch (err: any) {
      toast.error(err.message || 'Failed to register restaurant.');
    }
  };

  const activeFiltersCount = [
    searchParams.get('search'),
    searchParams.get('cuisineType'),
    searchParams.get('country'),
    searchParams.get('city'),
    searchParams.get('restaurantType'),
    searchParams.get('priceRange'),
  ].filter(Boolean).length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <Toaster position="top-center" reverseOrder={false} />

      {/* Breadcrumb & Title */}
      <div className="space-y-2">
        <Breadcrumb items={[{ label: 'Directory' }]} />
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="font-serif text-3xl md:text-4xl font-bold tracking-tight text-slate-900">
              Restaurant Directory
            </h1>
            <p className="text-slate-500 text-sm font-light mt-1">
              Showing <span className="font-semibold text-slate-900">{restaurants.length}</span> of{' '}
              <span className="font-semibold text-slate-900">{total}</span> gourmet establishments
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            {/* Register New Restaurant Button */}
            <button
              onClick={() => setIsAddModalOpen(true)}
              className="px-4 py-2.5 rounded-xl bg-rose-500 hover:bg-rose-600 text-white font-bold text-xs cursor-pointer transition-all shadow-xs flex items-center gap-1.5"
            >
              <span>+ Register Spot</span>
            </button>

            {/* Quick Refresh */}
            <button
              onClick={refresh}
              disabled={loading}
              className="p-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 transition-all cursor-pointer inline-flex items-center gap-1.5 text-xs font-semibold shadow-2xs"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              Sync DB
            </button>

            {/* Mobile Filters Toggle */}
            <button
              onClick={() => setShowMobileFilters(true)}
              className="md:hidden flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-slate-900 text-white font-semibold text-xs cursor-pointer hover:bg-slate-800 transition-colors"
            >
              <SlidersHorizontal className="w-4 h-4" />
              Filters {activeFiltersCount > 0 ? `(${activeFiltersCount})` : ''}
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 items-start">
        {/* =======================================
            DESKTOP FILTERS SIDEBAR (Sticky)
            ======================================= */}
        <aside className="hidden lg:block lg:sticky lg:top-24 bg-white rounded-2xl border border-slate-100 p-6 space-y-6 shadow-xs max-h-[85vh] overflow-y-auto">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <div className="flex items-center gap-2">
              <ListFilter className="w-4 h-4 text-rose-500" />
              <h2 className="font-semibold text-slate-900">Search Filters</h2>
            </div>
            {activeFiltersCount > 0 && (
              <button
                onClick={handleResetFilters}
                className="text-xs font-semibold text-rose-500 hover:text-rose-600 hover:underline cursor-pointer"
              >
                Reset ({activeFiltersCount})
              </button>
            )}
          </div>

          {/* Search Term Form */}
          <form onSubmit={handleSearchSubmit} className="space-y-2">
            <label htmlFor="search-input-desktop" className="block text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Keyword Search
            </label>
            <div className="relative">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                id="search-input-desktop"
                type="text"
                placeholder="Name, cuisine, address, city..."
                value={localSearch}
                onChange={(e) => setLocalSearch(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-4 py-2.5 text-sm placeholder-slate-400 focus:outline-hidden focus:border-rose-500"
              />
            </div>
          </form>

          {/* Cuisine Filter */}
          <div className="space-y-2">
            <label htmlFor="cuisine-select-desktop" className="block text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Cuisine Style
            </label>
            <select
              id="cuisine-select-desktop"
              value={filters.cuisineType || 'All'}
              onChange={(e) => updateQueryParam({ cuisineType: e.target.value })}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800 focus:outline-hidden focus:border-rose-500"
            >
              {filterOptions.cuisines.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>

          {/* Country Filter */}
          <div className="space-y-2">
            <label htmlFor="country-select-desktop" className="block text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Country
            </label>
            <select
              id="country-select-desktop"
              value={filters.country || 'All'}
              onChange={(e) => updateQueryParam({ country: e.target.value })}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800 focus:outline-hidden focus:border-rose-500"
            >
              {filterOptions.countries.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>

          {/* City Filter */}
          <div className="space-y-2">
            <label htmlFor="city-select-desktop" className="block text-xs font-semibold text-slate-500 uppercase tracking-wider">
              City
            </label>
            <select
              id="city-select-desktop"
              value={filters.city || 'All'}
              onChange={(e) => updateQueryParam({ city: e.target.value })}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800 focus:outline-hidden focus:border-rose-500"
            >
              {filterOptions.cities.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>

          {/* Establishment Type Filter */}
          <div className="space-y-2">
            <label htmlFor="type-select-desktop" className="block text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Est. Type
            </label>
            <select
              id="type-select-desktop"
              value={filters.restaurantType || 'All'}
              onChange={(e) => updateQueryParam({ restaurantType: e.target.value })}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800 focus:outline-hidden focus:border-rose-500"
            >
              {filterOptions.types.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>

          {/* Price Range Filter */}
          <div className="space-y-2">
            <label htmlFor="price-select-desktop" className="block text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Price Range
            </label>
            <select
              id="price-select-desktop"
              value={filters.priceRange || 'All'}
              onChange={(e) => updateQueryParam({ priceRange: e.target.value })}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800 focus:outline-hidden focus:border-rose-500"
            >
              <option value="All">All Pricing Types</option>
              <option value="$">$ (Inexpensive)</option>
              <option value="$$">$$ (Moderate)</option>
              <option value="$$$">$$$ (Expensive)</option>
              <option value="$$$$">$$$$ (Ultra Luxury)</option>
            </select>
          </div>
        </aside>

        {/* =======================================
            MAIN DIRECTORY SECTION
            ======================================= */}
        <section className="lg:col-span-3 space-y-6">
          {/* Controls Bar: Sort order */}
          <div className="bg-white rounded-2xl border border-slate-100 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-3xs">
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <Grid className="w-4 h-4 text-slate-400" />
              <span>
                Displaying {restaurants.length} of {total} listings
              </span>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-400 whitespace-nowrap inline-flex items-center gap-1">
                <ArrowUpDown className="w-3 h-3" />
                Sort by:
              </span>
              <select
                value={filters.sortBy || 'newest'}
                onChange={(e) => updateQueryParam({ sortBy: e.target.value })}
                className="bg-slate-50 border border-slate-200 hover:border-slate-300 rounded-xl px-3 py-1.5 text-xs text-slate-700 font-medium focus:outline-hidden focus:border-rose-500"
              >
                <option value="newest">Newest Added</option>
                <option value="oldest">Oldest Added</option>
                <option value="name_asc">Name (A-Z)</option>
                <option value="name_desc">Name (Z-A)</option>
              </select>
            </div>
          </div>

          {/* Main Grid Render */}
          {loading ? (
            <RestaurantGridSkeleton />
          ) : restaurants.length === 0 ? (
            <div className="bg-white rounded-3xl border border-slate-100 p-12 text-center max-w-lg mx-auto space-y-4">
              <div className="w-12 h-12 bg-rose-50 rounded-full flex items-center justify-center text-rose-500 mx-auto">
                <Search className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <h3 className="font-serif text-lg font-bold text-slate-900">
                  No Establishments Found
                </h3>
                <p className="text-xs text-slate-500 leading-relaxed max-w-sm mx-auto">
                  We couldn't find any restaurants matching your search filters. Try widening your search or resetting active parameters.
                </p>
              </div>
              <button
                onClick={handleResetFilters}
                className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs rounded-xl cursor-pointer transition-colors"
              >
                Clear Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {restaurants.map((restaurant) => (
                <RestaurantCard key={restaurant.id} restaurant={restaurant} />
              ))}
            </div>
          )}

          {/* Pagination Navigation */}
          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 pt-4">
              <button
                onClick={() => updateQueryParam({ page: Math.max(1, (filters.page || 1) - 1) })}
                disabled={(filters.page || 1) <= 1}
                className="px-3.5 py-1.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 bg-white hover:bg-slate-50 disabled:opacity-40 transition-colors cursor-pointer"
              >
                Prev
              </button>
              
              {Array.from({ length: totalPages }).map((_, idx) => {
                const pageNum = idx + 1;
                const isActive = (filters.page || 1) === pageNum;
                return (
                  <button
                    key={pageNum}
                    onClick={() => updateQueryParam({ page: pageNum })}
                    className={`w-8 h-8 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                      isActive
                        ? 'bg-rose-500 text-white shadow-sm'
                        : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    {pageNum}
                  </button>
                );
              })}

              <button
                onClick={() => updateQueryParam({ page: Math.min(totalPages, (filters.page || 1) + 1) })}
                disabled={(filters.page || 1) >= totalPages}
                className="px-3.5 py-1.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 bg-white hover:bg-slate-50 disabled:opacity-40 transition-colors cursor-pointer"
              >
                Next
              </button>
            </div>
          )}
        </section>
      </div>

      {/* =======================================
          MOBILE FILTERS BOTTOM SHEET / DRAWER
          ======================================= */}
      <AnimatePresence>
        {showMobileFilters && (
          <>
            {/* Backdrop */}
            <div
              className="fixed inset-0 z-40 bg-slate-900/40 backdrop-blur-xs"
              onClick={() => setShowMobileFilters(false)}
            />

            {/* Bottom Sheet container */}
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 220 }}
              className="fixed bottom-0 left-0 right-0 z-50 bg-white rounded-t-3xl p-6 border-t border-slate-100 flex flex-col gap-6 max-h-[85vh] overflow-y-auto shadow-2xl"
            >
              {/* Drawer header panel */}
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2">
                  <SlidersHorizontal className="w-4 h-4 text-rose-500" />
                  <h3 className="font-serif text-lg font-bold text-slate-950">
                    Refine Search
                  </h3>
                </div>
                <button
                  onClick={() => setShowMobileFilters(false)}
                  className="p-1 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-700"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Drawer body scroll container */}
              <div className="space-y-5">
                {/* Mobile Search input */}
                <form onSubmit={handleSearchSubmit} className="space-y-2">
                  <label htmlFor="search-input-mobile" className="block text-xs font-bold text-slate-400 uppercase tracking-wider">
                    Keyword Search
                  </label>
                  <div className="relative">
                    <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input
                      id="search-input-mobile"
                      type="text"
                      placeholder="e.g. Sushi, Italian, Chicago..."
                      value={localSearch}
                      onChange={(e) => setLocalSearch(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-4 py-2.5 text-sm placeholder-slate-400"
                    />
                  </div>
                </form>

                {/* Mobile Cuisine Select */}
                <div className="space-y-2">
                  <label htmlFor="cuisine-select-mobile" className="block text-xs font-bold text-slate-400 uppercase tracking-wider">
                    Cuisine
                  </label>
                  <select
                    id="cuisine-select-mobile"
                    value={filters.cuisineType || 'All'}
                    onChange={(e) => updateQueryParam({ cuisineType: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm text-slate-800"
                  >
                    {filterOptions.cuisines.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Mobile Country Select */}
                <div className="space-y-2">
                  <label htmlFor="country-select-mobile" className="block text-xs font-bold text-slate-400 uppercase tracking-wider">
                    Country
                  </label>
                  <select
                    id="country-select-mobile"
                    value={filters.country || 'All'}
                    onChange={(e) => updateQueryParam({ country: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm text-slate-800"
                  >
                    {filterOptions.countries.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Mobile City Select */}
                <div className="space-y-2">
                  <label htmlFor="city-select-mobile" className="block text-xs font-bold text-slate-400 uppercase tracking-wider">
                    City
                  </label>
                  <select
                    id="city-select-mobile"
                    value={filters.city || 'All'}
                    onChange={(e) => updateQueryParam({ city: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm text-slate-800"
                  >
                    {filterOptions.cities.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Mobile Restaurant Type Select */}
                <div className="space-y-2">
                  <label htmlFor="type-select-mobile" className="block text-xs font-bold text-slate-400 uppercase tracking-wider">
                    Est. Type
                  </label>
                  <select
                    id="type-select-mobile"
                    value={filters.restaurantType || 'All'}
                    onChange={(e) => updateQueryParam({ restaurantType: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm text-slate-800"
                  >
                    {filterOptions.types.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Mobile Price Select */}
                <div className="space-y-2">
                  <label htmlFor="price-select-mobile" className="block text-xs font-bold text-slate-400 uppercase tracking-wider">
                    Price Range
                  </label>
                  <select
                    id="price-select-mobile"
                    value={filters.priceRange || 'All'}
                    onChange={(e) => updateQueryParam({ priceRange: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm text-slate-800"
                  >
                    <option value="All">All Pricing Types</option>
                    <option value="$">$ (Inexpensive)</option>
                    <option value="$$">$$ (Moderate)</option>
                    <option value="$$$">$$$ (Expensive)</option>
                    <option value="$$$$">$$$$ (Ultra Luxury)</option>
                  </select>
                </div>
              </div>

              {/* Drawer footer panel */}
              <div className="pt-4 border-t border-slate-100 flex gap-3">
                <button
                  onClick={handleResetFilters}
                  className="flex-1 py-3 text-xs font-bold text-slate-700 bg-slate-50 border border-slate-200 hover:bg-slate-100 rounded-xl transition-all cursor-pointer text-center"
                >
                  Reset All
                </button>
                <button
                  onClick={() => setShowMobileFilters(false)}
                  className="flex-1 py-3 text-xs font-bold text-white bg-slate-900 hover:bg-slate-800 rounded-xl transition-all cursor-pointer text-center"
                >
                  Apply Filters
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* =======================================
          ADD/REGISTER ESTABLISHMENT MODAL
          ======================================= */}
      <AnimatePresence>
        {isAddModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              className="relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl border border-slate-100 overflow-hidden flex flex-col max-h-[90vh]"
            >
              {/* Header */}
              <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
                <div>
                  <h3 className="font-serif text-lg font-bold text-slate-900">
                    Register New Establishment
                  </h3>
                  <p className="text-xs text-slate-400">
                    Add a gourmet spot to our database directory.
                  </p>
                </div>
                <button
                  onClick={() => setIsAddModalOpen(false)}
                  className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Form Content */}
              <form onSubmit={handleAddSubmit} className="flex-1 overflow-y-auto p-6 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Name */}
                  <div className="space-y-1 sm:col-span-2">
                    <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Restaurant Name</label>
                    <input
                      type="text"
                      placeholder="e.g. Le Gourmet Palace"
                      value={addForm.name}
                      onChange={e => setAddForm({ ...addForm, name: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs text-slate-800 focus:outline-hidden focus:border-rose-500"
                      required
                    />
                  </div>

                  {/* Cuisine & Type */}
                  <div className="space-y-1">
                    <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Cuisine Type</label>
                    <select
                      value={addForm.cuisineType}
                      onChange={e => setAddForm({ ...addForm, cuisineType: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs text-slate-800 focus:outline-hidden focus:border-rose-500"
                    >
                      {['Italian', 'Japanese', 'Mexican', 'French', 'Indian', 'American', 'Chinese', 'Thai', 'Mediterranean', 'Brazilian', 'Cafe', 'Seafood', 'Steakhouse', 'Vegetarian'].map(c => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Establishment Type</label>
                    <select
                      value={addForm.restaurantType}
                      onChange={e => setAddForm({ ...addForm, restaurantType: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs text-slate-800 focus:outline-hidden focus:border-rose-500"
                    >
                      {['Fine Dining', 'Casual Dining', 'Bistro', 'Cafe', 'Fast Food', 'Buffet', 'Food Truck', 'Gastropub'].map(t => (
                        <option key={t} value={t}>{t}</option>
                      ))}
                    </select>
                  </div>

                  {/* Price Level & Phone */}
                  <div className="space-y-1">
                    <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Price Level</label>
                    <select
                      value={addForm.priceRange || '$$'}
                      onChange={e => setAddForm({ ...addForm, priceRange: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs text-slate-800 focus:outline-hidden focus:border-rose-500"
                    >
                      <option value="$">$ (Value)</option>
                      <option value="$$">$$ (Moderate)</option>
                      <option value="$$$">$$$ (Upscale)</option>
                      <option value="$$$$">$$$$ (Luxury)</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Phone</label>
                    <input
                      type="text"
                      placeholder="+1 (555) 000-0000"
                      value={addForm.phone || ''}
                      onChange={e => setAddForm({ ...addForm, phone: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs text-slate-800 focus:outline-hidden focus:border-rose-500"
                    />
                  </div>

                  {/* Email & Website */}
                  <div className="space-y-1">
                    <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Email Address</label>
                    <input
                      type="email"
                      placeholder="hello@spot.com"
                      value={addForm.email || ''}
                      onChange={e => setAddForm({ ...addForm, email: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs text-slate-800 focus:outline-hidden focus:border-rose-500"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Website URL</label>
                    <input
                      type="url"
                      placeholder="https://example.com"
                      value={addForm.websiteUrl || ''}
                      onChange={e => setAddForm({ ...addForm, websiteUrl: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs text-slate-800 focus:outline-hidden focus:border-rose-500"
                    />
                  </div>

                  {/* Address */}
                  <div className="space-y-1 sm:col-span-2">
                    <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Street Address</label>
                    <input
                      type="text"
                      placeholder="123 Foodie Lane"
                      value={addForm.address}
                      onChange={e => setAddForm({ ...addForm, address: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs text-slate-800 focus:outline-hidden focus:border-rose-500"
                      required
                    />
                  </div>

                  {/* City, State, Country */}
                  <div className="space-y-1">
                    <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">City</label>
                    <input
                      type="text"
                      placeholder="Paris"
                      value={addForm.city}
                      onChange={e => setAddForm({ ...addForm, city: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs text-slate-800 focus:outline-hidden focus:border-rose-500"
                      required
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">State / Province</label>
                    <input
                      type="text"
                      placeholder="Île-de-France"
                      value={addForm.state || ''}
                      onChange={e => setAddForm({ ...addForm, state: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs text-slate-800 focus:outline-hidden focus:border-rose-500"
                    />
                  </div>

                  <div className="space-y-1 sm:col-span-2">
                    <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Country</label>
                    <input
                      type="text"
                      placeholder="France"
                      value={addForm.country}
                      onChange={e => setAddForm({ ...addForm, country: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs text-slate-800 focus:outline-hidden focus:border-rose-500"
                      required
                    />
                  </div>
                </div>

                {/* Submit Panel */}
                <div className="pt-6 border-t border-slate-100 flex items-center justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setIsAddModalOpen(false)}
                    className="px-5 py-2.5 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 font-bold text-xs cursor-pointer transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-6 py-2.5 rounded-xl bg-rose-500 hover:bg-rose-600 text-white font-bold text-xs cursor-pointer transition-colors shadow-xs"
                  >
                    Register Spot
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
