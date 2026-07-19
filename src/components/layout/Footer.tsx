/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Link } from 'react-router-dom';
import { Utensils, MapPin, Phone, Mail, Globe, ArrowUp } from 'lucide-react';

export const Footer: React.FC = () => {
  const currentYear = new Date().getFullYear();

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="bg-slate-900 text-slate-400 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 md:gap-12">
          {/* Brand Info */}
          <div className="md:col-span-1 space-y-4">
            <Link to="/" className="flex items-center gap-2 text-white">
              <div className="p-2 bg-rose-500 rounded-xl text-white">
                <Utensils className="w-5 h-5" />
              </div>
              <span className="font-serif font-bold text-xl tracking-tight">
                Birthday<span className="text-rose-400 font-sans font-semibold">Messaging</span>
              </span>
            </Link>
            <p className="text-sm leading-relaxed text-slate-400">
              Discover the finest celebratory dining spots and casual hidden gems in cities worldwide. Your passport to memorable birthday dinners and exceptional culinary experiences.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-xs font-semibold text-white uppercase tracking-wider mb-4">
              Explore
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/" className="hover:text-white transition-colors">
                  Home
                </Link>
              </li>
              <li>
                <Link to="/restaurants" className="hover:text-white transition-colors">
                  Restaurant Directory
                </Link>
              </li>
              <li>
                <Link to="/restaurants?cuisineType=Italian" className="hover:text-white transition-colors">
                  Italian Dining
                </Link>
              </li>
              <li>
                <Link to="/restaurants?cuisineType=Japanese" className="hover:text-white transition-colors">
                  Japanese & Sushi
                </Link>
              </li>
            </ul>
          </div>

          {/* Popular Cities */}
          <div>
            <h3 className="text-xs font-semibold text-white uppercase tracking-wider mb-4">
              Featured Cities
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/restaurants?city=New York" className="hover:text-white transition-colors">
                  New York, USA
                </Link>
              </li>
              <li>
                <Link to="/restaurants?city=Paris" className="hover:text-white transition-colors">
                  Paris, France
                </Link>
              </li>
              <li>
                <Link to="/restaurants?city=Tokyo" className="hover:text-white transition-colors">
                  Tokyo, Japan
                </Link>
              </li>
              <li>
                <Link to="/restaurants?city=London" className="hover:text-white transition-colors">
                  London, UK
                </Link>
              </li>
            </ul>
          </div>

          {/* Newsletter */}
          <div>
            <h3 className="text-xs font-semibold text-white uppercase tracking-wider mb-4">
              Subscribe to Birthday Messaging
            </h3>
            <p className="text-sm text-slate-400 mb-3 leading-relaxed">
              Receive curated reviews, chef spotlights, and exclusive food news right in your inbox.
            </p>
            <form onSubmit={(e) => e.preventDefault()} className="flex gap-2">
              <input
                type="email"
                placeholder="Your email address"
                className="bg-slate-800 border border-slate-700 rounded-xl px-3.5 py-2 text-sm text-white placeholder-slate-500 focus:outline-hidden focus:border-rose-500 w-full"
                required
              />
              <button
                type="submit"
                className="bg-rose-500 hover:bg-rose-600 text-white font-semibold text-xs rounded-xl px-4 py-2 hover:shadow-lg transition-all"
              >
                Join
              </button>
            </form>
          </div>
        </div>

        {/* Separator */}
        <hr className="my-10 border-slate-800" />

        {/* Bottom Panel */}
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-xs text-slate-500">
            &copy; {currentYear} Birthday Messaging. All rights reserved. Made with passion for memorable experiences.
          </p>

          <button
            onClick={scrollToTop}
            className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-white font-semibold cursor-pointer"
          >
            Back to top
            <ArrowUp className="w-4 h-4" />
          </button>
        </div>
      </div>
    </footer>
  );
};
