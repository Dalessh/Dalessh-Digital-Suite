/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useRestaurants } from '../context/RestaurantContext';
import { Restaurant } from '../types';
import { Breadcrumb } from '../components/ui/Breadcrumb';
import { Badge } from '../components/ui/Badge';
import { RestaurantDetailSkeleton } from '../components/ui/LoadingSkeleton';
import { getRestaurantImage } from '../utils/imageHelper';
import { 
  MapPin, Phone, Mail, Globe, Clock, Calendar, 
  Users, ChevronRight, ArrowLeft, Star, Heart, Share2, AlertCircle, ShieldCheck, X
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { toast, Toaster } from 'react-hot-toast';

export const RestaurantDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { getRestaurantDetails, editRestaurant, removeRestaurant } = useRestaurants();
  
  const [restaurant, setRestaurant] = useState<Restaurant | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Reservation Form State
  const [date, setDate] = useState('');
  const [time, setTime] = useState('19:00');
  const [guests, setGuests] = useState('2');
  const [bookingName, setBookingName] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Edit Modal State
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editForm, setEditForm] = useState<Omit<Restaurant, 'id' | 'dateAdded'>>({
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

  useEffect(() => {
    const fetchDetails = async () => {
      if (!id) return;
      setLoading(true);
      setError(null);
      try {
        const data = await getRestaurantDetails(Number(id));
        setRestaurant(data);
      } catch (err: any) {
        setError(err.message || 'Failed to fetch restaurant details.');
      } finally {
        setLoading(false);
      }
    };
    fetchDetails();
  }, [id, getRestaurantDetails]);

  const handleBooking = (e: React.FormEvent) => {
    e.preventDefault();
    if (!bookingName.trim() || !date) {
      toast.error('Please fill in your name and choose a date.');
      return;
    }
    
    setIsSubmitting(true);
    setTimeout(() => {
      setIsSubmitting(false);
      toast.success(
        `Reservation secured! Confirmed for ${guests} guests on ${date} at ${time}.`,
        { duration: 4000 }
      );
      setBookingName('');
      setDate('');
    }, 1200);
  };

  const handleOpenEditModal = () => {
    if (!restaurant) return;
    setEditForm({
      name: restaurant.name,
      restaurantType: restaurant.restaurantType,
      cuisineType: restaurant.cuisineType,
      websiteUrl: restaurant.websiteUrl || '',
      phone: restaurant.phone || '',
      email: restaurant.email || '',
      country: restaurant.country,
      state: restaurant.state || '',
      city: restaurant.city,
      address: restaurant.address,
      priceRange: restaurant.priceRange || '$$',
      sourcePage: restaurant.sourcePage || ''
    });
    setIsEditModalOpen(true);
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!id || !restaurant) return;
    try {
      const updated = await editRestaurant(Number(id), editForm);
      setRestaurant(updated);
      setIsEditModalOpen(false);
      toast.success('Restaurant details updated successfully!');
    } catch (err: any) {
      toast.error(err.message || 'Failed to update restaurant.');
    }
  };

  const handleDelete = async () => {
    if (!id || !restaurant) return;
    if (window.confirm(`Are you sure you want to remove "${restaurant.name}" from the directory?`)) {
      try {
        await removeRestaurant(Number(id));
        toast.success(`${restaurant.name} has been successfully removed.`);
        setTimeout(() => {
          navigate('/restaurants');
        }, 1200);
      } catch (err: any) {
        toast.error(err.message || 'Failed to delete restaurant.');
      }
    }
  };

  const formattedDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <RestaurantDetailSkeleton />
      </div>
    );
  }

  if (error || !restaurant) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center space-y-6">
        <div className="w-16 h-16 bg-rose-50 rounded-2xl flex items-center justify-center text-rose-500 mx-auto">
          <AlertCircle className="w-8 h-8" />
        </div>
        <div className="space-y-1">
          <h2 className="font-serif font-bold text-2xl text-slate-900">
            Establishment Not Found
          </h2>
          <p className="text-slate-500 text-sm max-w-sm mx-auto">
            {error || 'The restaurant details could not be found.'}
          </p>
        </div>
        <Link
          to="/restaurants"
          className="inline-flex items-center justify-center gap-1.5 px-5 py-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs cursor-pointer transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Directory
        </Link>
      </div>
    );
  }

  const imageUrl = getRestaurantImage(restaurant.cuisineType, restaurant.id);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <Toaster position="top-center" reverseOrder={false} />

      {/* Navigation Breadcrumbs & Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <Breadcrumb
          items={[
            { label: 'Directory', to: '/restaurants' },
            { label: restaurant.name },
          ]}
        />
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={handleOpenEditModal}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white hover:bg-amber-50 border border-slate-200 hover:border-amber-400 text-slate-700 hover:text-amber-700 font-semibold text-xs transition-all cursor-pointer shadow-xs"
          >
            Edit Spot
          </button>
          <button
            onClick={handleDelete}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-100 text-rose-600 hover:text-rose-700 font-semibold text-xs transition-all cursor-pointer shadow-xs"
          >
            Delete Spot
          </button>
          <Link
            to="/restaurants"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-slate-900 transition-colors cursor-pointer ml-1.5"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to listings
          </Link>
        </div>
      </div>

      {/* =======================================
          HERO PROFILE PANEL
          ======================================= */}
      <motion.section 
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative bg-white rounded-3xl border border-slate-100 overflow-hidden shadow-xs grid grid-cols-1 lg:grid-cols-12 gap-0"
      >
        {/* Left/Top: Image cover */}
        <div className="relative h-64 lg:h-auto lg:col-span-5 bg-slate-100">
          <img
            src={imageUrl}
            alt={restaurant.name}
            className="w-full h-full object-cover"
            referrerPolicy="no-referrer"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-transparent to-black/25 opacity-40" />
        </div>

        {/* Right/Bottom: Restaurant Primary details */}
        <div className="p-6 md:p-10 lg:col-span-7 flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            {/* Badges bar */}
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="cuisine">{restaurant.cuisineType}</Badge>
              <span className="text-xs font-semibold text-slate-500 bg-slate-50 border border-slate-100 px-2.5 py-1 rounded-lg">
                {restaurant.restaurantType}
              </span>
              {restaurant.priceRange && (
                <Badge variant="price">{restaurant.priceRange}</Badge>
              )}
            </div>

            {/* Name & Slogan */}
            <h1 className="font-serif text-3xl md:text-4xl font-bold tracking-tight text-slate-900 leading-tight">
              {restaurant.name}
            </h1>

            {/* Address */}
            <div className="flex items-start gap-2 text-slate-600 text-sm">
              <MapPin className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
              <span>
                {restaurant.address}, {restaurant.city}, {restaurant.state ? `${restaurant.state}, ` : ''}{restaurant.country}
              </span>
            </div>
          </div>

          {/* Quick Metrics Cards */}
          <div className="grid grid-cols-3 gap-3 pt-6 border-t border-slate-100">
            {[
              { title: 'Quality Rating', val: '4.8 ★', color: 'text-amber-500' },
              { title: 'Atmosphere', val: 'Chic', color: 'text-indigo-600' },
              { title: 'Indexed Since', val: restaurant.dateAdded ? new Date(restaurant.dateAdded).getFullYear() : '2026', color: 'text-slate-900' },
            ].map((metric, i) => (
              <div key={i} className="bg-slate-50 rounded-xl p-3 text-center border border-slate-100/50">
                <span className="block text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-1">
                  {metric.title}
                </span>
                <span className={`block text-xs font-bold ${metric.color}`}>
                  {metric.val}
                </span>
              </div>
            ))}
          </div>
        </div>
      </motion.section>

      {/* =======================================
          DETAILS GRID (THREE COLUMNS)
          ======================================= */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Column 1: Editorial Details & Info */}
        <section className="lg:col-span-4 space-y-8">
          {/* About / Ambience */}
          <div className="bg-white rounded-3xl border border-slate-100 p-6 space-y-4 shadow-xs">
            <h2 className="font-serif text-lg font-bold text-slate-900">
              About the Experience
            </h2>
            <p className="text-xs text-slate-600 leading-relaxed font-light">
              This magnificent establishment offers an exceptional {restaurant.cuisineType} dining experience in the heart of {restaurant.city}. Renowned for its ambient atmosphere and spectacular craftsmanship, {restaurant.name} continues to captivate visitors with a meticulously curated menu and flawless service. Perfect for special celebratory events or delightful family dinners alike.
            </p>
          </div>

          {/* Contacts & Metadata info */}
          <div className="bg-white rounded-3xl border border-slate-100 p-6 space-y-4 shadow-xs">
            <h2 className="font-serif text-lg font-bold text-slate-900">
              Information
            </h2>
            
            <div className="space-y-3.5 text-xs">
              {restaurant.phone && (
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-rose-50 rounded-xl flex items-center justify-center text-rose-500 shrink-0">
                    <Phone className="w-3.5 h-3.5" />
                  </div>
                  <div>
                    <span className="block text-[9px] font-semibold text-slate-400 uppercase tracking-wider">Phone</span>
                    <a href={`tel:${restaurant.phone}`} className="text-slate-800 hover:text-rose-600 hover:underline font-medium">
                      {restaurant.phone}
                    </a>
                  </div>
                </div>
              )}

              {restaurant.email && (
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-rose-50 rounded-xl flex items-center justify-center text-rose-500 shrink-0">
                    <Mail className="w-3.5 h-3.5" />
                  </div>
                  <div>
                    <span className="block text-[9px] font-semibold text-slate-400 uppercase tracking-wider">Email</span>
                    <a href={`mailto:${restaurant.email}`} className="text-slate-800 hover:text-rose-600 hover:underline font-medium">
                      {restaurant.email}
                    </a>
                  </div>
                </div>
              )}

              {restaurant.websiteUrl && (
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-rose-50 rounded-xl flex items-center justify-center text-rose-500 shrink-0">
                    <Globe className="w-3.5 h-3.5" />
                  </div>
                  <div>
                    <span className="block text-[9px] font-semibold text-slate-400 uppercase tracking-wider">Website</span>
                    <a 
                      href={restaurant.websiteUrl} 
                      target="_blank" 
                      rel="noopener noreferrer" 
                      className="text-slate-800 hover:text-rose-600 hover:underline font-medium inline-flex items-center gap-0.5"
                    >
                      {restaurant.websiteUrl.replace(/https?:\/\//, '')}
                      <ChevronRight className="w-3 h-3" />
                    </a>
                  </div>
                </div>
              )}

              {/* Added on Metadata */}
              <div className="pt-3 border-t border-slate-100 flex flex-col gap-1.5 text-[11px] text-slate-400">
                <span>Listed on: <strong className="text-slate-600 font-semibold">{formattedDate(restaurant.dateAdded)}</strong></span>
                {restaurant.sourcePage && (
                  <span>
                    Source Ref:{' '}
                    <a 
                      href={restaurant.sourcePage} 
                      target="_blank" 
                      rel="noopener noreferrer" 
                      className="text-rose-500 hover:underline font-medium"
                    >
                      External Link
                    </a>
                  </span>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* Column 2: Interactive Reservation Bookings */}
        <section className="lg:col-span-4 sticky lg:top-24 space-y-6">
          <div className="bg-white rounded-3xl border border-slate-100 p-6 shadow-md space-y-6">
            <div className="space-y-1.5 text-center">
              <h3 className="font-serif text-lg font-bold text-slate-900">
                Secure a Table
              </h3>
              <p className="text-xs text-slate-500">
                Book instantly via Birthday Messaging. No credit card required.
              </p>
            </div>

            {/* Form */}
            <form onSubmit={handleBooking} className="space-y-4">
              {/* Full Name */}
              <div className="space-y-1.5">
                <label htmlFor="booking-name" className="block text-xs font-semibold text-slate-500 uppercase tracking-wider">
                  Full Name
                </label>
                <input
                  id="booking-name"
                  type="text"
                  placeholder="e.g. Jean Dupont"
                  value={bookingName}
                  onChange={(e) => setBookingName(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs placeholder-slate-400 focus:outline-hidden focus:border-rose-500"
                  required
                />
              </div>

              {/* Grid: Guests & Date */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {/* Date */}
                <div className="space-y-1.5">
                  <label htmlFor="booking-date" className="block text-xs font-semibold text-slate-500 uppercase tracking-wider">
                    Date
                  </label>
                  <div className="relative">
                    <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 pointer-events-none" />
                    <input
                      id="booking-date"
                      type="date"
                      value={date}
                      onChange={(e) => setDate(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-2 py-2 text-xs focus:outline-hidden focus:border-rose-500"
                      required
                    />
                  </div>
                </div>

                {/* Time */}
                <div className="space-y-1.5">
                  <label htmlFor="booking-time" className="block text-xs font-semibold text-slate-500 uppercase tracking-wider">
                    Time
                  </label>
                  <div className="relative">
                    <Clock className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 pointer-events-none" />
                    <select
                      id="booking-time"
                      value={time}
                      onChange={(e) => setTime(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-2 py-2 text-xs text-slate-800 focus:outline-hidden focus:border-rose-500"
                    >
                      <option value="12:00">12:00 PM</option>
                      <option value="13:00">1:00 PM</option>
                      <option value="14:00">2:00 PM</option>
                      <option value="17:00">5:00 PM</option>
                      <option value="18:00">6:00 PM</option>
                      <option value="19:00">7:00 PM</option>
                      <option value="20:00">8:00 PM</option>
                      <option value="21:00">9:00 PM</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Number of Guests */}
              <div className="space-y-1.5">
                <label htmlFor="booking-guests" className="block text-xs font-semibold text-slate-500 uppercase tracking-wider">
                  Party Size
                </label>
                <div className="relative">
                  <Users className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 pointer-events-none" />
                  <select
                    id="booking-guests"
                    value={guests}
                    onChange={(e) => setGuests(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-2 py-2 text-xs text-slate-800 focus:outline-hidden focus:border-rose-500"
                  >
                    <option value="1">1 Guest</option>
                    <option value="2">2 Guests</option>
                    <option value="3">3 Guests</option>
                    <option value="4">4 Guests</option>
                    <option value="5">5 Guests</option>
                    <option value="6">6 Guests</option>
                    <option value="8">8 Guests (Large Party)</option>
                  </select>
                </div>
              </div>

              {/* Booking Submit Button */}
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full flex items-center justify-center py-2.5 rounded-xl font-bold text-xs bg-rose-500 hover:bg-rose-600 text-white shadow-xs transition-all cursor-pointer disabled:opacity-50"
              >
                {isSubmitting ? 'Securing reservation...' : 'Confirm Reservation'}
              </button>
            </form>

            <div className="pt-3 border-t border-slate-100 flex items-center justify-center gap-1 text-[9px] text-slate-400 font-semibold uppercase tracking-wider">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
              Instant Confirmation via Birthday Messaging
            </div>
          </div>
        </section>

        {/* Column 3: Beautiful Interactive Map */}
        <section className="lg:col-span-4 space-y-6 lg:sticky lg:top-24">
          <div className="bg-white rounded-3xl border border-slate-100 p-6 shadow-md space-y-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-rose-50 rounded-xl flex items-center justify-center text-rose-500">
                <MapPin className="w-4 h-4" />
              </div>
              <div>
                <h3 className="font-serif text-lg font-bold text-slate-900 leading-tight">
                  Location Map
                </h3>
                <p className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold">
                  Get Directions
                </p>
              </div>
            </div>

            <div className="relative aspect-square w-full rounded-2xl overflow-hidden border border-slate-100 bg-slate-50 shadow-inner">
              <iframe
                title={`Interactive Map for ${restaurant.name}`}
                width="100%"
                height="100%"
                style={{ border: 0 }}
                loading="lazy"
                allowFullScreen
                referrerPolicy="no-referrer-when-downgrade"
                src={`https://maps.google.com/maps?q=${encodeURIComponent(
                  `${restaurant.address}, ${restaurant.city}, ${restaurant.country}`
                )}&t=&z=15&ie=UTF8&iwloc=&output=embed`}
                className="absolute inset-0"
              />
            </div>

            <div className="space-y-1 pt-1">
              <p className="text-xs font-semibold text-slate-700 leading-snug">
                {restaurant.address}
              </p>
              <p className="text-xs text-slate-500">
                {restaurant.city}, {restaurant.state ? `${restaurant.state}, ` : ''}{restaurant.country}
              </p>
              <a 
                href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                  `${restaurant.name} ${restaurant.address} ${restaurant.city} ${restaurant.country}`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-3 inline-flex items-center justify-center w-full py-2 border border-slate-200 hover:border-rose-500 rounded-xl font-bold text-xs text-slate-700 hover:text-rose-500 bg-white transition-all cursor-pointer gap-1.5"
              >
                <Globe className="w-3.5 h-3.5" />
                Open in Google Maps
              </a>
            </div>
          </div>
        </section>
      </div>

      {/* =======================================
          EDIT ESTABLISHMENT MODAL (MODERN BOX)
          ======================================= */}
      <AnimatePresence>
        {isEditModalOpen && (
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
                    Edit Establishment Details
                  </h3>
                  <p className="text-xs text-slate-400">
                    Modify directory profile details in the database.
                  </p>
                </div>
                <button
                  onClick={() => setIsEditModalOpen(false)}
                  className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Form Content */}
              <form onSubmit={handleEditSubmit} className="flex-1 overflow-y-auto p-6 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Name */}
                  <div className="space-y-1 sm:col-span-2">
                    <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Restaurant Name</label>
                    <input
                      type="text"
                      value={editForm.name}
                      onChange={e => setEditForm({ ...editForm, name: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs text-slate-800 focus:outline-hidden focus:border-rose-500"
                      required
                    />
                  </div>

                  {/* Cuisine & Type */}
                  <div className="space-y-1">
                    <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Cuisine Type</label>
                    <select
                      value={editForm.cuisineType}
                      onChange={e => setEditForm({ ...editForm, cuisineType: e.target.value })}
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
                      value={editForm.restaurantType}
                      onChange={e => setEditForm({ ...editForm, restaurantType: e.target.value })}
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
                      value={editForm.priceRange || '$$'}
                      onChange={e => setEditForm({ ...editForm, priceRange: e.target.value })}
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
                      value={editForm.phone || ''}
                      onChange={e => setEditForm({ ...editForm, phone: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs text-slate-800 focus:outline-hidden focus:border-rose-500"
                    />
                  </div>

                  {/* Email & Website */}
                  <div className="space-y-1">
                    <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Email Address</label>
                    <input
                      type="email"
                      placeholder="hello@spot.com"
                      value={editForm.email || ''}
                      onChange={e => setEditForm({ ...editForm, email: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs text-slate-800 focus:outline-hidden focus:border-rose-500"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Website URL</label>
                    <input
                      type="url"
                      placeholder="https://example.com"
                      value={editForm.websiteUrl || ''}
                      onChange={e => setEditForm({ ...editForm, websiteUrl: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs text-slate-800 focus:outline-hidden focus:border-rose-500"
                    />
                  </div>

                  {/* Address */}
                  <div className="space-y-1 sm:col-span-2">
                    <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Street Address</label>
                    <input
                      type="text"
                      placeholder="123 Foodie Lane"
                      value={editForm.address}
                      onChange={e => setEditForm({ ...editForm, address: e.target.value })}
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
                      value={editForm.city}
                      onChange={e => setEditForm({ ...editForm, city: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs text-slate-800 focus:outline-hidden focus:border-rose-500"
                      required
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">State / Province</label>
                    <input
                      type="text"
                      placeholder="Île-de-France"
                      value={editForm.state || ''}
                      onChange={e => setEditForm({ ...editForm, state: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs text-slate-800 focus:outline-hidden focus:border-rose-500"
                    />
                  </div>

                  <div className="space-y-1 sm:col-span-2">
                    <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Country</label>
                    <input
                      type="text"
                      placeholder="France"
                      value={editForm.country}
                      onChange={e => setEditForm({ ...editForm, country: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs text-slate-800 focus:outline-hidden focus:border-rose-500"
                      required
                    />
                  </div>
                </div>

                {/* Submit Panel */}
                <div className="pt-6 border-t border-slate-100 flex items-center justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setIsEditModalOpen(false)}
                    className="px-5 py-2.5 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 font-bold text-xs cursor-pointer transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-6 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs cursor-pointer transition-colors shadow-xs"
                  >
                    Save Changes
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
