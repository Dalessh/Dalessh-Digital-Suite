/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Search, MapPin, Star, Compass, Clock, ShieldCheck, ArrowRight, Utensils, Heart } from 'lucide-react';
import { motion } from 'motion/react';
import { useRestaurants } from '../context/RestaurantContext';
import { RestaurantCard } from '../components/restaurant/RestaurantCard';

export const Home: React.FC = () => {
  const [searchVal, setSearchVal] = useState('');
  const { restaurants, loading } = useRestaurants();
  const navigate = useNavigate();

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchVal.trim()) {
      navigate(`/restaurants?search=${encodeURIComponent(searchVal.trim())}`);
    } else {
      navigate('/restaurants');
    }
  };

  const cuisinesList = [
    { name: 'Italian', count: '142 spots', icon: '🍕', color: 'from-amber-100 to-orange-100' },
    { name: 'Japanese', count: '98 spots', icon: '🍣', color: 'from-rose-100 to-pink-100' },
    { name: 'Mexican', count: '115 spots', icon: '🌮', color: 'from-emerald-100 to-teal-100' },
    { name: 'French', count: '64 spots', icon: '🥖', color: 'from-blue-100 to-indigo-100' },
    { name: 'Indian', count: '87 spots', icon: '🍛', color: 'from-yellow-100 to-amber-100' },
    { name: 'American', count: '124 spots', icon: '🍔', color: 'from-sky-100 to-blue-100' },
  ];

  // Recently Added Restaurants (Take top 3)
  const sortedByNewest = [...restaurants]
    .sort((a, b) => new Date(b.dateAdded).getTime() - new Date(a.dateAdded).getTime())
    .slice(0, 3);

  // Featured Restaurants (Static or based on rating - here we take 3 of the remaining or first 3)
  const featuredRestaurants = [...restaurants].slice(0, 3);

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
      },
    },
  };

  return (
    <div className="space-y-16 pb-20">
      {/* 1. HERO SECTION */}
      <section className="relative overflow-hidden bg-slate-900 text-white py-20 lg:py-28">
        <div className="absolute inset-0 bg-cover bg-center bg-no-referrer opacity-15" style={{ backgroundImage: "url('https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1600&q=80')" }} />
        <div className="absolute inset-0 bg-linear-to-b from-slate-950 via-slate-900 to-slate-950 opacity-90" />
        
        <div className="relative max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-8">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs font-semibold uppercase tracking-wider"
          >
            <Compass className="w-3.5 h-3.5" />
            Curated Culinary Discovery
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="font-serif text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-white leading-tight"
          >
            Discover Your Next <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-rose-400 to-amber-300">
              Unforgettable Dining Experience
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="text-base sm:text-lg lg:text-xl text-slate-300 max-w-2xl mx-auto font-light leading-relaxed"
          >
            Birthday Messaging Restaurant Directory maps out premium fine dining, lively family spots, and cozy neighbourhood bistros across top culinary cities.
          </motion.p>

          {/* Interactive Search Bar */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="max-w-xl mx-auto"
          >
            <form onSubmit={handleSearchSubmit} className="relative flex flex-col sm:flex-row items-stretch gap-2.5 p-2 bg-white/10 backdrop-blur-md rounded-2xl border border-white/15">
              <div className="relative flex-1 flex items-center">
                <Search className="absolute left-4 w-5 h-5 text-slate-400" />
                <input
                  type="text"
                  placeholder="Cuisine, restaurant type, city, address..."
                  value={searchVal}
                  onChange={(e) => setSearchVal(e.target.value)}
                  className="w-full bg-transparent pl-12 pr-4 py-3 text-sm text-white placeholder-slate-400 focus:outline-hidden"
                />
              </div>
              <button
                type="submit"
                className="bg-rose-500 hover:bg-rose-600 text-white font-semibold rounded-xl px-6 py-3 transition-colors shrink-0 cursor-pointer flex items-center justify-center gap-2"
              >
                Search Directory
              </button>
            </form>
            
            {/* Quick Suggestions */}
            <div className="flex flex-wrap items-center justify-center gap-2.5 mt-4 text-xs text-slate-400">
              <span>Popular:</span>
              {['Pizza', 'Sushi', 'Tacos', 'Burgers'].map((word) => (
                <Link
                  key={word}
                  to={`/restaurants?search=${word}`}
                  className="px-2.5 py-1 rounded-md bg-white/5 border border-white/10 hover:bg-white/10 text-slate-300 transition-colors"
                >
                  {word}
                </Link>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* 2. STATISTICS SECTION */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-24 relative z-10">
        <div className="bg-white rounded-3xl border border-slate-100 shadow-xl p-8 md:p-10 grid grid-cols-2 lg:grid-cols-4 gap-8 md:gap-12">
          {[
            { label: 'Verified Spots', val: '12,450+' },
            { label: 'Cuisines Map', val: '180+' },
            { label: 'Global Cities', val: '45+' },
            { label: 'Avg Rating', val: '4.9★' },
          ].map((stat, i) => (
            <div key={i} className="text-center space-y-1 md:border-r border-slate-100 last:border-r-0">
              <span className="block font-sans font-bold text-3xl sm:text-4xl text-slate-900 tracking-tight">
                {stat.val}
              </span>
              <span className="block text-xs font-semibold text-slate-500 uppercase tracking-wider">
                {stat.label}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* 3. FEATURED CUISINES (POPULAR CUISINES) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="text-center max-w-xl mx-auto space-y-2">
          <h2 className="font-serif text-3xl font-bold tracking-tight text-slate-900">
            Browse Popular Cuisines
          </h2>
          <p className="text-sm text-slate-500 leading-relaxed">
            From handmade local pasta and exquisite traditional sushi rolls to sizzling street-style tacos. Take a sensory journey.
          </p>
        </div>

        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: '-20px' }}
          className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4"
        >
          {cuisinesList.map((cuisine) => (
            <Link
              key={cuisine.name}
              to={`/restaurants?cuisineType=${encodeURIComponent(cuisine.name)}`}
              className="group block"
            >
              <motion.div
                variants={{
                  hidden: { opacity: 0, y: 15 },
                  show: { opacity: 1, y: 0 },
                }}
                className={`p-5 rounded-2xl bg-gradient-to-br ${cuisine.color} border border-slate-100 hover:shadow-lg hover:-translate-y-1 transition-all duration-300 text-center space-y-3 h-full`}
              >
                <span className="block text-3xl filter drop-shadow-xs transform group-hover:scale-110 transition-transform">
                  {cuisine.icon}
                </span>
                <div className="space-y-0.5">
                  <span className="block font-semibold text-slate-900 group-hover:text-rose-600 transition-colors">
                    {cuisine.name}
                  </span>
                  <span className="block text-xs text-slate-500">{cuisine.count}</span>
                </div>
              </motion.div>
            </Link>
          ))}
        </motion.div>
      </section>

      {/* 4. FEATURED RESTAURANTS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex items-end justify-between">
          <div className="space-y-1">
            <h2 className="font-serif text-3xl font-bold tracking-tight text-slate-900">
              Editor's Premium Choices
            </h2>
            <p className="text-sm text-slate-500 leading-relaxed max-w-md">
              Handpicked dining experiences offering stellar culinary craft, ambient service, and unmatched flavor.
            </p>
          </div>
          <Link
            to="/restaurants"
            className="group inline-flex items-center gap-1 text-sm font-semibold text-rose-500 hover:text-rose-600 transition-colors"
          >
            Explore all
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="bg-slate-100 h-64 rounded-2xl animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {featuredRestaurants.map((restaurant) => (
              <RestaurantCard key={restaurant.id} restaurant={restaurant} />
            ))}
          </div>
        )}
      </section>

      {/* 5. RECENTLY ADDED */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex items-end justify-between">
          <div className="space-y-1">
            <h2 className="font-serif text-3xl font-bold tracking-tight text-slate-900">
              New Additions
            </h2>
            <p className="text-sm text-slate-500 leading-relaxed max-w-md">
              Freshly indexed restaurants added to our global database this week.
            </p>
          </div>
          <Link
            to="/restaurants?sortBy=newest"
            className="group inline-flex items-center gap-1 text-sm font-semibold text-rose-500 hover:text-rose-600 transition-colors"
          >
            See new arrivals
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="bg-slate-100 h-64 rounded-2xl animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {sortedByNewest.map((restaurant) => (
              <RestaurantCard key={restaurant.id} restaurant={restaurant} />
            ))}
          </div>
        )}
      </section>

      {/* 6. CALL TO ACTION */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-gradient-to-br from-rose-500 to-amber-500 rounded-3xl p-8 md:p-14 text-white text-center md:text-left flex flex-col md:flex-row items-center justify-between gap-8 relative overflow-hidden">
          <div className="absolute inset-0 bg-radial bg-cover mix-blend-overlay opacity-20 pointer-events-none" />
          
          <div className="space-y-3 relative z-10 max-w-xl">
            <h2 className="font-serif text-3xl md:text-4xl font-bold tracking-tight">
              Looking for a specific dining atmosphere?
            </h2>
            <p className="text-white/80 text-sm md:text-base font-light leading-relaxed">
              Use our advanced directory directory search to filter restaurants by price levels, countries, and cuisines. Finding your table has never been easier.
            </p>
          </div>

          <div className="relative z-10 shrink-0">
            <Link
              to="/restaurants"
              className="inline-flex items-center justify-center px-6 py-3.5 rounded-xl font-bold text-slate-900 bg-white hover:bg-slate-50 hover:shadow-xl transition-all duration-200 cursor-pointer text-sm"
            >
              <Compass className="w-4.5 h-4.5 mr-2 text-rose-500" />
              Launch Interactive Directory
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};
