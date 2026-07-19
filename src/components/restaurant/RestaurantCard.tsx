/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, ArrowRight, DollarSign, Utensils } from 'lucide-react';
import { Restaurant } from '../../types';
import { Badge } from '../ui/Badge';
import { getRestaurantImage } from '../../utils/imageHelper';
import { motion } from 'motion/react';

interface RestaurantCardProps {
  restaurant: Restaurant;
}

export const RestaurantCard: React.FC<RestaurantCardProps> = ({ restaurant }) => {
  const imageUrl = getRestaurantImage(restaurant.cuisineType, restaurant.id);

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 15 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      whileHover={{ y: -6, transition: { duration: 0.2 } }}
      className="bg-white rounded-2xl overflow-hidden shadow-xs hover:shadow-xl border border-slate-100 transition-all duration-300 flex flex-col h-full group"
    >
      {/* Image Panel */}
      <div className="relative h-48 w-full overflow-hidden bg-slate-100">
        <img
          src={imageUrl}
          alt={restaurant.name}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          loading="lazy"
          referrerPolicy="no-referrer"
        />
        <div className="absolute inset-0 bg-linear-to-t from-slate-950/40 via-transparent to-transparent opacity-80" />
        
        {/* Floating Badges */}
        <div className="absolute top-4 left-4 flex flex-wrap gap-1.5">
          <Badge variant="cuisine">{restaurant.cuisineType}</Badge>
        </div>
        
        <div className="absolute bottom-4 left-4">
          <span className="text-white text-xs font-semibold tracking-wide bg-slate-900/60 backdrop-blur-xs px-2.5 py-1 rounded-lg">
            {restaurant.restaurantType}
          </span>
        </div>
      </div>

      {/* Content Panel */}
      <div className="p-5 flex-1 flex flex-col justify-between">
        <div>
          <h3 className="font-serif font-bold text-lg text-slate-900 group-hover:text-rose-600 transition-colors line-clamp-1 mb-1.5">
            {restaurant.name}
          </h3>

          <div className="flex items-center gap-1 text-slate-500 text-sm mb-3">
            <MapPin className="w-3.5 h-3.5 text-rose-500 shrink-0" />
            <span className="truncate">
              {restaurant.city}, {restaurant.country}
            </span>
          </div>
        </div>

        {/* Footer info & Actions */}
        <div className="pt-4 border-t border-slate-100 flex items-center justify-between mt-auto">
          {/* Price Range */}
          <div className="flex items-center">
            {restaurant.priceRange ? (
              <Badge variant="price">{restaurant.priceRange}</Badge>
            ) : (
              <span className="text-xs text-slate-400 italic">Price N/A</span>
            )}
          </div>

          {/* Action Button */}
          <Link
            to={`/restaurants/${restaurant.id}`}
            className="inline-flex items-center gap-1 text-xs font-bold text-slate-900 group-hover/btn:translate-x-1 hover:text-rose-600 transition-all cursor-pointer group-hover:underline decoration-rose-500 underline-offset-4"
          >
            View Details
            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>
      </div>
    </motion.div>
  );
};
