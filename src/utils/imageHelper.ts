/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

const CUISINE_IMAGES: Record<string, string[]> = {
  italian: [
    'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=800&auto=format&fit=crop&q=80', // pizza
    'https://images.unsplash.com/photo-1546548970-71785318a17b?w=800&auto=format&fit=crop&q=80', // pasta
    'https://images.unsplash.com/photo-1551183053-bf91a1d81141?w=800&auto=format&fit=crop&q=80'  // upscale italian
  ],
  japanese: [
    'https://images.unsplash.com/photo-1579871494447-9811cf80d66c?w=800&auto=format&fit=crop&q=80', // sushi
    'https://images.unsplash.com/photo-1569718212165-3a8278d5f624?w=800&auto=format&fit=crop&q=80', // ramen
    'https://images.unsplash.com/photo-1611143669185-af224c5e3252?w=800&auto=format&fit=crop&q=80'  // sashimi
  ],
  mexican: [
    'https://images.unsplash.com/photo-1565299585323-38d6b0865b47?w=800&auto=format&fit=crop&q=80', // tacos
    'https://images.unsplash.com/photo-1615870216519-2f9fa575fa5c?w=800&auto=format&fit=crop&q=80', // quesadillas
    'https://images.unsplash.com/photo-1551504734-5ee1c4a1479b?w=800&auto=format&fit=crop&q=80'  // general mexican
  ],
  indian: [
    'https://images.unsplash.com/photo-1585938338392-50a5999074e7?w=800&auto=format&fit=crop&q=80', // curry
    'https://images.unsplash.com/photo-1601050690597-df056fb4ce78?w=800&auto=format&fit=crop&q=80', // samosa/nan
    'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=800&auto=format&fit=crop&q=80'  // fine indian
  ],
  american: [
    'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=800&auto=format&fit=crop&q=80', // burger
    'https://images.unsplash.com/photo-1534422298391-e4f8c172dddb?w=800&auto=format&fit=crop&q=80', // steak & fries
    'https://images.unsplash.com/photo-1544025162-d76694265947?w=800&auto=format&fit=crop&q=80'  // ribs/bbq
  ],
  french: [
    'https://images.unsplash.com/photo-1550966871-3ed3cdb5ed0c?w=800&auto=format&fit=crop&q=80', // bistro table
    'https://images.unsplash.com/photo-1600891964599-f61ba0e24092?w=800&auto=format&fit=crop&q=80', // steak frites
    'https://images.unsplash.com/photo-1514933651103-005eec06c04b?w=800&auto=format&fit=crop&q=80'  // fine wine/dine
  ],
  chinese: [
    'https://images.unsplash.com/photo-1563245372-f21724e3856d?w=800&auto=format&fit=crop&q=80', // dim sum
    'https://images.unsplash.com/photo-1525755662778-989d0524087e?w=800&auto=format&fit=crop&q=80', // noodles
    'https://images.unsplash.com/photo-1583182332473-b31ba08929c8?w=800&auto=format&fit=crop&q=80'  // general chinese
  ],
  thai: [
    'https://images.unsplash.com/photo-1627308595229-7830a5c91f9f?w=800&auto=format&fit=crop&q=80', // pad thai
    'https://images.unsplash.com/photo-1559314809-0d155014e29e?w=800&auto=format&fit=crop&q=80'  // curry
  ],
  mediterranean: [
    'https://images.unsplash.com/photo-1544025162-d76694265947?w=800&auto=format&fit=crop&q=80', // grilled
    'https://images.unsplash.com/photo-1530469041623-ac2940a65610?w=800&auto=format&fit=crop&q=80'  // greek
  ],
  seafood: [
    'https://images.unsplash.com/photo-1485921325814-a532d83e9cd2?w=800&auto=format&fit=crop&q=80', // lobster/shrimp
    'https://images.unsplash.com/photo-1534604973900-c43ab4c2e0ab?w=800&auto=format&fit=crop&q=80'  // oysters
  ],
  steakhouse: [
    'https://images.unsplash.com/photo-1544025162-d76694265947?w=800&auto=format&fit=crop&q=80', // steak
    'https://images.unsplash.com/photo-1600891964599-f61ba0e24092?w=800&auto=format&fit=crop&q=80'  // filet
  ],
  vegetarian: [
    'https://images.unsplash.com/photo-1540420773420-3366772f4999?w=800&auto=format&fit=crop&q=80', // salad bowl
    'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=800&auto=format&fit=crop&q=80'  // vegan nourish bowl
  ],
  cafe: [
    'https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?w=800&auto=format&fit=crop&q=80', // coffee shop
    'https://images.unsplash.com/photo-1554118811-1e0d58224f24?w=800&auto=format&fit=crop&q=80'  // pastries/bistro
  ],
  default: [
    'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=800&auto=format&fit=crop&q=80', // upscale diner
    'https://images.unsplash.com/photo-1552566626-52f8b828add9?w=800&auto=format&fit=crop&q=80', // cozy restaurant
    'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=800&auto=format&fit=crop&q=80'  // plating
  ]
};

/**
 * Gets a beautiful high-quality Unsplash image for a restaurant based on its cuisine.
 * Stably hashes the ID so that the same restaurant always returns the same image option.
 */
export const getRestaurantImage = (cuisine: string, id: number): string => {
  const cleanCuisine = (cuisine || '').toLowerCase().trim();
  const list = CUISINE_IMAGES[cleanCuisine] || CUISINE_IMAGES.default;
  const index = Math.abs(id) % list.length;
  return list[index];
};
