/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useBusinessOS } from '../../context/BusinessOSContext';
import { motion } from 'motion/react';
import { Package, Plus, AlertTriangle, ArrowUpDown, Trash2, Tag, Search, Filter, Layers, X } from 'lucide-react';

export const InventoryModule: React.FC = () => {
  const { tenantData, addInventoryItem, updateInventoryQuantity, deleteInventoryItem } = useBusinessOS();
  const [showAdd, setShowAdd] = useState(false);
  const [search, setSearch] = useState('');
  const [selectedCat, setSelectedCat] = useState('All');

  // Input States
  const [name, setName] = useState('');
  const [sku, setSku] = useState('');
  const [quantity, setQuantity] = useState('');
  const [minStock, setMinStock] = useState('');
  const [price, setPrice] = useState('');
  const [category, setCategory] = useState('Hardware');

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !sku || !quantity || !minStock || !price) return;

    addInventoryItem({
      name,
      sku: sku.toUpperCase(),
      quantity: Number(quantity),
      minStock: Number(minStock),
      price: Number(price),
      category
    });

    // Reset
    setName('');
    setSku('');
    setQuantity('');
    setMinStock('');
    setPrice('');
    setCategory('Hardware');
    setShowAdd(false);
  };

  // Unique categories
  const categories = ['All', ...Array.from(new Set(tenantData.inventory.map(i => i.category)))];

  // Filtering
  const filtered = tenantData.inventory.filter((item) => {
    const matchesSearch = item.name.toLowerCase().includes(search.toLowerCase()) || item.sku.toLowerCase().includes(search.toLowerCase());
    const matchesCat = selectedCat === 'All' || item.category === selectedCat;
    return matchesSearch && matchesCat;
  });

  return (
    <div className="space-y-6">
      {/* Title */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-100 pb-5">
        <div>
          <h2 className="text-xl font-bold text-slate-950">Dalessh Real-time Inventory & Asset Registry</h2>
          <p className="text-xs text-slate-400">Track structural hardware components, cloud allocation blocks, and accessories isolates</p>
        </div>

        <button
          onClick={() => setShowAdd(true)}
          className="flex items-center gap-1.5 self-start rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-indigo-500 transition-all active:scale-[0.98]"
        >
          <Plus className="h-4 w-4" />
          <span>Provision Stock SKU</span>
        </button>
      </div>

      {/* Control Filters Row */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-slate-50 p-4 rounded-2xl border border-slate-100/50">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute top-2.5 left-3 h-4 w-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search by Name or SKU..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-white pl-9 pr-4 py-2 text-xs focus:border-indigo-500 focus:outline-hidden"
          />
        </div>

        <div className="flex items-center gap-2">
          <Filter className="h-4 w-4 text-slate-400" />
          <div className="flex flex-wrap gap-1">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCat(cat)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold border transition-all ${
                  selectedCat === cat
                    ? 'bg-indigo-600 text-white border-indigo-600'
                    : 'bg-white text-slate-500 border-slate-200 hover:bg-slate-50'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Grid of Items */}
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.length === 0 ? (
          <div className="sm:col-span-3 text-center py-12 border-2 border-dashed border-slate-100 bg-white rounded-2xl">
            <Package className="h-10 w-10 text-slate-300 mx-auto" />
            <p className="text-xs text-slate-400 font-medium mt-3">No inventory items matched your criteria.</p>
          </div>
        ) : (
          filtered.map((item) => {
            const lowStock = item.quantity <= item.minStock;

            return (
              <motion.div
                key={item.id}
                whileHover={{ y: -3 }}
                className={`rounded-2xl border bg-white p-5 shadow-2xs hover:shadow-xs transition-all relative overflow-hidden ${
                  lowStock ? 'border-rose-100 shadow-rose-50/10' : 'border-slate-100'
                }`}
              >
                {lowStock && (
                  <div className="absolute top-0 right-0 rounded-bl-xl bg-rose-500 text-white px-2 py-1 text-[9px] font-black tracking-wider uppercase flex items-center gap-1">
                    <AlertTriangle className="h-3 w-3" />
                    <span>Low Stock</span>
                  </div>
                )}

                <div className="space-y-3">
                  <div className="flex items-start justify-between">
                    <div>
                      <span className="text-[9px] font-bold text-slate-400 bg-slate-100 px-1.5 py-0.5 rounded-sm uppercase tracking-wide">
                        {item.category}
                      </span>
                      <h3 className="text-xs font-bold text-slate-800 block mt-1.5 break-words max-w-[200px]">{item.name}</h3>
                      <span className="text-[10px] font-mono text-slate-400 block mt-0.5">SKU: {item.sku}</span>
                    </div>

                    <button
                      onClick={() => deleteInventoryItem(item.id)}
                      className="text-slate-300 hover:text-rose-500 transition-colors shrink-0 mt-1"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="pt-3 border-t border-slate-50 flex items-center justify-between">
                    <div>
                      <span className="block text-[10px] text-slate-400 font-bold uppercase tracking-wider">Unit Value</span>
                      <span className="text-sm font-black text-slate-800">${item.price.toLocaleString()}</span>
                    </div>

                    <div>
                      <span className="block text-[10px] text-slate-400 font-bold uppercase tracking-wider text-right">Inventory Count</span>
                      <span className={`text-sm font-black block text-right ${lowStock ? 'text-rose-600' : 'text-emerald-600'}`}>
                        {item.quantity} units
                      </span>
                    </div>
                  </div>

                  {/* Stock adjust selectors */}
                  <div className="pt-3 flex items-center justify-between bg-slate-50 p-2 rounded-xl border border-slate-100/50">
                    <span className="text-[10px] font-bold text-slate-500">Quick Restock:</span>
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => updateInventoryQuantity(item.id, -1)}
                        className="h-7 w-7 rounded-lg bg-white border border-slate-200 text-slate-600 font-black hover:bg-slate-100 text-xs flex items-center justify-center transition-colors"
                      >
                        -1
                      </button>
                      <button
                        onClick={() => updateInventoryQuantity(item.id, 1)}
                        className="h-7 w-7 rounded-lg bg-indigo-600 text-white font-black hover:bg-indigo-500 text-xs flex items-center justify-center transition-colors"
                      >
                        +1
                      </button>
                      <button
                        onClick={() => updateInventoryQuantity(item.id, 10)}
                        className="h-7 px-1.5 rounded-lg bg-emerald-600 text-white font-black hover:bg-emerald-500 text-xs flex items-center justify-center transition-colors"
                      >
                        +10
                      </button>
                    </div>
                  </div>
                </div>
              </motion.div>
            );
          })
        )}
      </div>

      {/* ==========================================
          ADD SKU DIALOG MODAL
          ========================================== */}
      {showAdd && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full max-w-md rounded-2xl bg-white border border-slate-100 p-6 shadow-2xl relative"
          >
            <button
              onClick={() => setShowAdd(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 transition-colors"
            >
              <X className="h-4 w-4" />
            </button>
            <h3 className="text-sm font-bold text-slate-900 border-b border-slate-50 pb-3">Provision Stock SKU</h3>

            <form onSubmit={handleCreate} className="mt-4 space-y-4">
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Product / Asset Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Wireless Terminal Scan"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-xs focus:border-indigo-500 focus:outline-hidden"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">SKU Code</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. POS-WLS-09"
                    value={sku}
                    onChange={(e) => setSku(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-xs focus:border-indigo-500 focus:outline-hidden"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Category</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs focus:border-indigo-500 focus:outline-hidden bg-white"
                  >
                    <option value="Hardware">Hardware</option>
                    <option value="Accessories">Accessories</option>
                    <option value="Consumables">Consumables</option>
                    <option value="Software Licenses">Software Licenses</option>
                    <option value="Cloud Infrastructure">Cloud Infrastructure</option>
                    <option value="Security">Security</option>
                  </select>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Quantity</label>
                  <input
                    type="number"
                    required
                    placeholder="e.g. 50"
                    value={quantity}
                    onChange={(e) => setQuantity(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-xs focus:border-indigo-500 focus:outline-hidden"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Min Stock</label>
                  <input
                    type="number"
                    required
                    placeholder="e.g. 10"
                    value={minStock}
                    onChange={(e) => setMinStock(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-xs focus:border-indigo-500 focus:outline-hidden"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Unit Cost ($)</label>
                  <input
                    type="number"
                    required
                    placeholder="e.g. 199"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-xs focus:border-indigo-500 focus:outline-hidden"
                  />
                </div>
              </div>

              <div className="pt-2 flex items-center justify-end gap-3 border-t border-slate-50">
                <button
                  type="button"
                  onClick={() => setShowAdd(false)}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-500 hover:bg-slate-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-indigo-500 transition-colors"
                >
                  Provision SKU
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
};
