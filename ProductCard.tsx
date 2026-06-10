import React from 'react';
import { Product } from '../types';
import { Pencil, AlertTriangle, CheckSquare, Sparkles, TrendingUp, HelpCircle } from 'lucide-react';

interface ProductCardProps {
  product: Product;
  onEditClick: (product: Product) => void;
  onUpdateStock: (productId: string, newStock: number) => void;
  key?: string | number;
}

export default function ProductCard({ product, onEditClick, onUpdateStock }: ProductCardProps): React.JSX.Element {
  const isOutOfStock = product.stock === 0;
  const isLowStock = product.stock > 0 && product.stock <= product.minThreshold;

  // Derive static Zepto-style delivery estimation dynamically based on barcode hash
  const getDeliveryTime = () => {
    const value = parseInt(product.barcode.slice(-2)) || 7;
    return (value % 7) + 8; // returns 8 to 14 mins
  };

  return (
    <div 
      className="bg-white border border-slate-200 rounded-2xl p-4 hover:border-emerald-600/50 hover:shadow-[0_8px_30px_rgba(16,185,129,0.06)] transition-all flex flex-col justify-between group h-full relative" 
      id={`product-card-${product.id}`}
    >
      {/* Upper Status Tags */}
      <div className="absolute top-2.5 left-2.5 z-10 flex flex-col gap-1">
        {isOutOfStock ? (
          <span className="bg-red-55/90 border border-red-200 text-red-600 font-mono text-[9px] font-bold px-2 py-0.5 rounded-md uppercase tracking-wider shadow-xs flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-ping" />
            Out of Stock
          </span>
        ) : isLowStock ? (
          <span className="bg-amber-55/90 border border-amber-200 text-amber-600 font-mono text-[9px] font-bold px-2 py-0.5 rounded-md uppercase tracking-wider shadow-xs flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
            Low Stock ({product.stock})
          </span>
        ) : (
          <span className="bg-emerald-55/90 border border-emerald-200 text-emerald-700 font-mono text-[9px] font-bold px-2 py-0.5 rounded-md uppercase tracking-wider flex items-center gap-1 shadow-xs">
            <CheckSquare size={9} /> Healthy ({product.stock})
          </span>
        )}
      </div>

      {/* Main product area */}
      <div>
        {/* Visual Frame of the Product */}
        <div className="w-full aspect-square rounded-xl bg-slate-50 overflow-hidden relative border border-slate-100 mb-3 flex items-center justify-center">
          <img 
            src={product.image} 
            alt={product.name} 
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            loading="lazy"
            referrerPolicy="no-referrer"
            onError={(e) => {
              // Graceful food image fallback if Unsplash has load errors
              (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=200&q=50';
            }}
          />
          
          <div className="absolute bottom-2 left-2 bg-white/90 border border-slate-200 backdrop-blur-xs text-slate-700 text-[10px] font-mono font-medium px-2 py-0.5 rounded-full uppercase tracking-wider shadow-xs flex items-center gap-1">
            <span>⏱️ {getDeliveryTime()} mins</span>
          </div>

          <div className="absolute bottom-2 right-2 bg-emerald-900/90 border border-emerald-800 backdrop-blur-xs text-emerald-100 text-[10px] font-mono px-2 py-0.5 rounded-full flex items-center gap-0.5 font-semibold">
            <span>⭐ {product.rating}</span>
          </div>
        </div>

        {/* Brand label */}
        <span className="text-[10px] uppercase font-bold text-emerald-700 font-mono tracking-widest block">
          {product.brand}
        </span>

        {/* Product Name */}
        <h4 className="text-slate-800 font-semibold text-xs mt-1 leading-snug line-clamp-2 h-8 group-hover:text-emerald-700 transition-colors">
          {product.name}
        </h4>

        {/* Capacity / weight marker */}
        <span className="text-slate-500 text-[11px] font-mono mt-1 block">
          Pack: {product.weight}
        </span>
      </div>

      {/* Price tag along with action counters */}
      <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between">
        <div>
          <div className="flex items-center gap-1.5">
            <span className="text-[14px] font-bold text-slate-900 font-mono">₹{product.price}</span>
            {product.originalPrice && product.originalPrice > product.price && (
              <span className="text-[11px] text-slate-400 line-through font-mono">₹{product.originalPrice}</span>
            )}
          </div>
          <span className="text-[9px] text-slate-400 block font-mono">UPC: {product.barcode.slice(-4)}..</span>
        </div>

        {/* Counter interface */}
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => onUpdateStock(product.id, Math.max(0, product.stock - 1))}
            disabled={product.stock === 0}
            className={`w-6 h-6 rounded-lg flex items-center justify-center text-[11px] font-mono transition-colors border ${
              product.stock === 0 
                ? 'bg-slate-50 border-slate-200 text-slate-300 cursor-not-allowed' 
                : 'bg-white border-slate-200 text-red-500 hover:border-red-300 hover:bg-red-50'
            }`}
            title="Deduct 1 Item"
          >
            -
          </button>
          
          <span className={`w-7 text-center font-mono text-xs font-bold ${isOutOfStock ? 'text-red-500' : isLowStock ? 'text-amber-500' : 'text-slate-700'}`}>
            {product.stock}
          </span>

          <button
            type="button"
            onClick={() => onUpdateStock(product.id, product.stock + 1)}
            className="w-6 h-6 rounded-lg bg-emerald-50 border border-emerald-200 hover:bg-emerald-600 hover:text-white text-emerald-700 flex items-center justify-center text-[11px] font-mono transition-all font-bold"
            title="Add 1 Item"
          >
            +
          </button>

          <button
            type="button"
            onClick={() => onEditClick(product)}
            className="p-1 px-1.5 rounded-lg bg-white border border-slate-200 text-slate-500 hover:text-emerald-700 hover:border-emerald-300 transition-colors text-[10px]"
            title="Edit Details"
          >
            <Pencil size={11} />
          </button>
        </div>
      </div>
    </div>
  );
}
