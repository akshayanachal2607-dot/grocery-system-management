import React, { useState } from 'react';
import { CATEGORIES } from '../data/grocerySeed';
import { Product } from '../types';
import { PlusCircle, X, Barcode, Grid, ShoppingBag, Plus, Sparkles } from 'lucide-react';
import { motion } from 'motion/react';

interface AddProductModalProps {
  onClose: () => void;
  onCreateProduct: (product: Omit<Product, 'id'>) => void;
}

export default function AddProductModal({ onClose, onCreateProduct }: AddProductModalProps) {
  const [name, setName] = useState('');
  const [brand, setBrand] = useState('');
  const [category, setCategory] = useState('fruits-veg');
  const [price, setPrice] = useState('45');
  const [originalPrice, setOriginalPrice] = useState('55');
  const [weight, setWeight] = useState('500g Pack');
  const [barcode, setBarcode] = useState('');
  const [stock, setStock] = useState('50');
  const [minThreshold, setMinThreshold] = useState('10');
  const [image, setImage] = useState('https://images.unsplash.com/photo-1542838132-92c53300491e?w=400&q=80&fit=crop');
  const [description, setDescription] = useState('');

  // Auto generate realistic 13-digit EAN-13 Barcode
  const generateRandomBarcode = () => {
    const randomSeq = Math.floor(1000000000 + Math.random() * 9000000000).toString();
    setBarcode(`890${randomSeq}`);
  };

  const handlePresetImage = (foodType: string) => {
    const urls: Record<string, string> = {
      apple: 'https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?w=400&q=80&fit=crop',
      banana: 'https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?w=400&q=80&fit=crop',
      milk: 'https://images.unsplash.com/photo-1563636619-e9143da7973b?w=400&q=80&fit=crop',
      egg: 'https://images.unsplash.com/photo-1506976785307-8732e854ad03?w=400&q=80&fit=crop',
      chips: 'https://images.unsplash.com/photo-1566478989037-eec170784d0b?w=400&q=80&fit=crop',
      cola: 'https://images.unsplash.com/photo-1622483767028-3f66f32aef97?w=400&q=80&fit=crop',
      bread: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=400&q=80&fit=crop',
      general: 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=400&q=80&fit=crop'
    };
    setImage(urls[foodType] || urls.general);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !brand || !price || !barcode) {
      alert('Must complete catalog barcode, brand label, product name, and retail price.');
      return;
    }

    onCreateProduct({
      name,
      brand,
      category,
      price: parseInt(price) || 20,
      originalPrice: parseInt(originalPrice) || undefined,
      weight,
      image,
      barcode,
      stock: parseInt(stock) || 0,
      minThreshold: parseInt(minThreshold) || 10,
      rating: 4.5,
      description: description || `Premium ${brand} selected products prepared hygienically. Sourced with freshness in mind.`
    });

    onClose();
  };

  return (
    <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <div 
        className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-lg overflow-hidden shadow-2xl" id="add-product-modal-root"
      >
        {/* Header */}
        <div className="bg-slate-950 px-6 py-4 flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center gap-2">
            <PlusCircle className="text-emerald-500" size={18} />
            <h3 className="text-slate-100 font-bold text-sm tracking-wide">Register New Grocery Item</h3>
          </div>
          <button 
            type="button"
            onClick={onClose} 
            className="text-slate-500 hover:text-slate-300 transition-colors p-1"
          >
            <X size={18} />
          </button>
        </div>

        {/* Content */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[500px] overflow-y-auto" id="new_item_formal">
          
          {/* Row: Brand & Category */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="brand_input" className="text-[10px] text-slate-500 font-mono uppercase font-semibold block mb-1">Brand Name*</label>
              <input 
                id="brand_input"
                type="text" 
                placeholder="e.g. Amul, Fresho"
                value={brand}
                onChange={(e) => setBrand(e.target.value)}
                required
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-emerald-600 font-mono"
              />
            </div>

            <div>
              <label htmlFor="category_select" className="text-[10px] text-slate-500 font-mono uppercase font-semibold block mb-1">Catalog Category</label>
              <select 
                id="category_select"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-300 focus:outline-none focus:border-emerald-600 font-mono capitalize cursor-pointer"
              >
                {CATEGORIES.map(c => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Row: Product Name */}
          <div>
            <label htmlFor="name_input" className="text-[10px] text-slate-500 font-mono uppercase font-semibold block mb-1">Product Title*</label>
            <input 
              id="name_input"
              type="text" 
              placeholder="e.g. Premium Alphonso Mangoes"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2 text-xs text-slate-200 focus:outline-none focus:border-emerald-600"
            />
          </div>

          {/* Row: Barcode EAN-13 */}
          <div>
            <label htmlFor="barcode_input" className="text-[10px] text-slate-500 font-mono uppercase font-semibold block mb-1">EAN-13 Barcode ID*</label>
            <div className="flex gap-2">
              <input 
                id="barcode_input"
                type="text" 
                placeholder="Type or auto-generate EAN-13 code..."
                value={barcode}
                onChange={(e) => setBarcode(e.target.value)}
                required
                className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-emerald-600 font-mono"
              />
              <button
                type="button"
                onClick={generateRandomBarcode}
                className="bg-slate-800 text-emerald-400 hover:text-emerald-300 border border-slate-700 rounded-xl text-2xs font-mono px-3 hover:bg-slate-700 transition"
                title="Auto Generate EAN Code"
              >
                <Barcode size={14} className="inline mr-1" /> GENERATE
              </button>
            </div>
          </div>

          {/* Row: Prices & Weight */}
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label htmlFor="price_input" className="text-[10px] text-slate-500 font-mono uppercase font-semibold block mb-1">Price (₹)*</label>
              <input 
                id="price_input"
                type="number" 
                placeholder="45"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                required
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-emerald-600 font-mono"
              />
            </div>

            <div>
              <label htmlFor="original_price_input" className="text-[10px] text-slate-500 font-mono uppercase font-semibold block mb-1">Original (₹)</label>
              <input 
                id="original_price_input"
                type="number" 
                placeholder="55"
                value={originalPrice}
                onChange={(e) => setOriginalPrice(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-emerald-600 font-mono"
              />
            </div>

            <div>
              <label htmlFor="weight_input" className="text-[10px] text-slate-500 font-mono uppercase font-semibold block mb-1">Pack weight</label>
              <input 
                id="weight_input"
                type="text" 
                placeholder="e.g. 500g Pack"
                value={weight}
                onChange={(e) => setWeight(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-emerald-600 font-mono"
              />
            </div>
          </div>

          {/* Row: Initial stock & Threshold */}
          <div className="grid grid-cols-2 gap-3 pb-2 border-b border-slate-800/60 font-mono text-xs">
            <div>
              <label htmlFor="stock_input" className="text-[10px] text-slate-500 uppercase font-semibold block mb-1">Initial Stock Level</label>
              <input 
                id="stock_input"
                type="number" 
                placeholder="50"
                value={stock}
                onChange={(e) => setStock(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-emerald-600"
              />
            </div>

            <div>
              <label htmlFor="min_threshold_input" className="text-[10px] text-slate-500 uppercase font-semibold block mb-1">Safety warning Limit</label>
              <input 
                id="min_threshold_input"
                type="number" 
                placeholder="10"
                value={minThreshold}
                onChange={(e) => setMinThreshold(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-emerald-600"
              />
            </div>
          </div>

          {/* Row: Food Presets & Image URL */}
          <div>
            <label htmlFor="image_input" className="text-[10px] text-slate-500 font-mono uppercase font-semibold block mb-1">Product Photo URL</label>
            <input 
              id="image_input"
              type="url" 
              placeholder="e.g. https://images.unsplash.com/..."
              value={image}
              onChange={(e) => setImage(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-[11px] text-slate-300 focus:outline-none focus:border-emerald-600 font-mono mb-2"
            />
            
            {/* Presets picker */}
            <div className="flex flex-wrap items-center gap-1.5 bg-slate-950/40 p-2 rounded-xl">
              <span className="text-[9px] text-slate-500 uppercase font-mono mr-1">Preset images:</span>
              {['apple', 'banana', 'milk', 'egg', 'chips', 'cola', 'bread'].map(food => (
                <button
                  type="button"
                  key={food}
                  onClick={() => handlePresetImage(food)}
                  className="bg-slate-800 hover:bg-slate-700 hover:text-emerald-400 font-mono text-[9px] px-2 py-0.5 rounded capitalize transition-colors"
                >
                  {food}
                </button>
              ))}
            </div>
          </div>

          {/* Row: Description */}
          <div>
            <label htmlFor="description_textarea" className="text-[10px] text-slate-500 font-mono uppercase font-semibold block mb-1 font-semibold">Product Description</label>
            <textarea 
              id="description_textarea"
              placeholder="Healthy, nutrient rich properties..."
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-emerald-600 leading-relaxed"
            />
          </div>

          {/* Footer Submit */}
          <div className="pt-2 flex gap-3">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 bg-slate-950 border border-slate-800 hover:bg-slate-800 text-slate-400 py-2.5 rounded-xl text-xs font-semibold font-mono tracking-wider transition-all"
            >
              CANCEL
            </button>
            <button
              type="submit"
              className="flex-1 bg-emerald-500 hover:bg-emerald-400 text-slate-950 py-2.5 rounded-xl text-xs font-semibold font-mono tracking-wider shadow-[0_4px_12px_#10b9811c] active:scale-95 transition-all"
            >
              REGISTER PRODUCT
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
