import { useState, useEffect, useMemo, useRef } from 'react';
import { useInventory } from './hooks/useInventory';
import { CATEGORIES } from './data/grocerySeed';
import { Product } from './types';
import ProductCard from './components/ProductCard';
import InventoryAlerts from './components/InventoryAlerts';
import ProductBilling from './components/ProductBilling';
import AddProductModal from './components/AddProductModal';

// Lucide icons
import { 
  ShoppingBag, 
  Receipt, 
  ShieldAlert, 
  History, 
  Plus, 
  Search, 
  X, 
  SlidersHorizontal,
  ChevronLeft, 
  ChevronRight,
  TrendingDown,
  CheckCircle,
  Clock,
  Egg,
  CupSoda,
  Cookie,
  Cake,
  Flame,
  Wheat,
  Beef,
  Sparkles,
  Wind,
  AlertCircle,
  FileSpreadsheet,
  HelpCircle,
  Maximize2
} from 'lucide-react';

export default function App() {
  const {
    products,
    loading,
    logs,
    alerts,
    updateProductStock,
    restockMultiple,
    saveProductEdits,
    createProduct,
    triggerSound
  } = useInventory();

  // Navigation states
  const [activeTab, setActiveTab] = useState<'catalog' | 'billing' | 'alerts' | 'history'>('catalog');
  
  // Catalog filter states
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [stockFilter, setStockFilter] = useState<'all' | 'in_stock' | 'low_stock' | 'out_of_stock'>('all');
  const [currentPage, setCurrentPage] = useState(1);
  const ITEMS_PER_PAGE = 24;

  // Modals & Drawers states
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  // UTC clock state representing professional real-time dispatch tracking
  const [timeStr, setTimeStr] = useState('');
  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setTimeStr(now.toISOString().replace('T', ' ').substring(0, 19) + ' UTC');
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  // Filter products on catalog tab based on search query, category selected, and stock health type
  const filteredProducts = useMemo(() => {
    let result = products;

    // Search query matches Name, Brand or EAN Barcode
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase().trim();
      result = result.filter(
        p => 
          p.name.toLowerCase().includes(query) || 
          p.brand.toLowerCase().includes(query) ||
          p.barcode.includes(query)
      );
    }

    // Category selection
    if (selectedCategory !== 'all') {
      result = result.filter(p => p.category === selectedCategory);
    }

    // Stock Filter
    if (stockFilter === 'in_stock') {
      result = result.filter(p => p.stock > p.minThreshold);
    } else if (stockFilter === 'low_stock') {
      result = result.filter(p => p.stock > 0 && p.stock <= p.minThreshold);
    } else if (stockFilter === 'out_of_stock') {
      result = result.filter(p => p.stock === 0);
    }

    return result;
  }, [products, searchQuery, selectedCategory, stockFilter]);

  // Handle active page offsets
  const paginatedProducts = useMemo(() => {
    const start = (currentPage - 1) * ITEMS_PER_PAGE;
    return filteredProducts.slice(start, start + ITEMS_PER_PAGE);
  }, [filteredProducts, currentPage]);

  const totalPages = Math.ceil(filteredProducts.length / ITEMS_PER_PAGE) || 1;

  // Reset page pagination on filter queries
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, selectedCategory, stockFilter]);

  // Jump to alerts view if alert banner/indicator is clicked
  const handleAlertBadgeClick = () => {
    setActiveTab('alerts');
    triggerSound('beep');
    setStockFilter('out_of_stock'); // auto tune filter if needed
  };

  // Helper macro icons mapping for categories
  const getCategoryIconComponent = (iconName: string) => {
    const classes = "w-4 h-4";
    switch (iconName) {
      case 'Egg': return <Egg className={classes} />;
      case 'CupSoda': return <CupSoda className={classes} />;
      case 'Cookie': return <Cookie className={classes} />;
      case 'Cake': return <Cake className={classes} />;
      case 'Flame': return <Flame className={classes} />;
      case 'Wheat': return <Wheat className={classes} />;
      case 'Beef': return <Beef className={classes} />;
      case 'Sparkles': return <Sparkles className={classes} />;
      case 'Wind': return <Wind className={classes} />;
      default: return null;
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center text-slate-800 font-sans">
        <span className="w-10 h-10 rounded-full border-4 border-slate-200 border-t-emerald-600 animate-spin" />
        <h3 className="mt-4 font-mono text-emerald-800 font-bold tracking-widest text-sm uppercase">Loading Catalog Ledger...</h3>
        <p className="text-xs text-slate-500 mt-1">Bootstrapping 1,000 grocery products in local memory</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-700 font-sans flex flex-col md:flex-row" id="applet-main-container">
      
      {/* SIDEBAR FOR DESKTOP */}
      <aside className="hidden md:flex md:w-64 flex-col bg-emerald-950 text-white h-screen sticky top-0 z-40 shadow-xl border-r border-emerald-900 justify-between flex-shrink-0">
        <div>
          {/* Brand Logo Header */}
          <div className="p-5 border-b border-emerald-900/60 flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500 flex items-center justify-center text-slate-950 font-black tracking-tighter text-xl shadow-[0_4px_12px_rgba(16,185,129,0.3)]">
              FS
            </div>
            <div>
              <h1 className="font-bold text-white tracking-tight text-base">FreshStock</h1>
              <span className="text-[9px] text-emerald-400 font-mono tracking-widest uppercase block font-bold">POLISHED PANEL</span>
            </div>
          </div>

          {/* Operational Area indicators */}
          <div className="p-4 bg-emerald-900/30 m-4 rounded-xl border border-emerald-850">
            <span className="text-[10px] text-emerald-300 font-mono tracking-wide block uppercase font-bold">Live Hub Node</span>
            <span className="text-[11px] text-emerald-100 font-bold block mt-1">#Z-90372 (HUB NORTH)</span>
            <div className="w-full bg-emerald-900/60 rounded-full h-1 mt-2.5 overflow-hidden">
              <div className="bg-emerald-400 h-1 rounded-full w-full animate-pulse" />
            </div>
          </div>

          {/* Nav Items */}
          <nav className="px-3 py-2 space-y-1">
            <button
              type="button"
              onClick={() => { setActiveTab('catalog'); triggerSound('beep'); }}
              className={`w-full px-3.5 py-3 rounded-lg text-xs font-bold font-mono tracking-wider transition-all flex items-center gap-2.5 cursor-pointer ${
                activeTab === 'catalog' 
                  ? 'bg-emerald-500 text-slate-950 font-black shadow-lg' 
                  : 'text-emerald-250 hover:text-white hover:bg-emerald-900/50'
              }`}
            >
              <ShoppingBag size={15} /> Catalog (1,000 items)
            </button>

            <button
              type="button"
              onClick={() => { setActiveTab('billing'); triggerSound('beep'); }}
              className={`w-full px-3.5 py-3 rounded-lg text-xs font-bold font-mono tracking-wider transition-all flex items-center gap-2.5 cursor-pointer ${
                activeTab === 'billing' 
                  ? 'bg-emerald-500 text-slate-950 font-black shadow-lg' 
                  : 'text-emerald-250 hover:text-white hover:bg-emerald-900/50'
              }`}
            >
              <Receipt size={15} /> POS Billing Desk
            </button>

            <button
              type="button"
              id="alarm_hub_nav_trigger"
              onClick={() => { setActiveTab('alerts'); triggerSound('beep'); }}
              className={`w-full px-3.5 py-3 rounded-lg text-xs font-bold font-mono tracking-wider transition-all flex items-center justify-between cursor-pointer ${
                activeTab === 'alerts' 
                  ? 'bg-emerald-500 text-slate-950 font-black shadow-lg' 
                  : 'text-emerald-250 hover:text-white hover:bg-emerald-900/50'
              }`}
            >
              <span className="flex items-center gap-2.5">
                <ShieldAlert size={15} /> Alert Centre
              </span>
              {alerts.length > 0 && (
                <span className={`w-4.5 h-4.5 rounded-full font-mono text-[9px] font-black flex items-center justify-center ${activeTab === 'alerts' ? 'bg-slate-950 text-emerald-400' : 'bg-red-500 text-white'}`}>
                  {alerts.length}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => { setActiveTab('history'); triggerSound('beep'); }}
              className={`w-full px-3.5 py-3 rounded-lg text-xs font-bold font-mono tracking-wider transition-all flex items-center gap-2.5 cursor-pointer ${
                activeTab === 'history' 
                  ? 'bg-emerald-500 text-slate-950 font-black shadow-lg' 
                  : 'text-emerald-250 hover:text-white hover:bg-emerald-900/50'
              }`}
            >
              <History size={15} /> Store Audit Log
            </button>
          </nav>
        </div>

        {/* Sidebar Footer with Clock */}
        <div className="p-4 border-t border-emerald-900/60 text-[10.5px] text-emerald-200 font-mono space-y-2">
          <div className="flex items-center gap-1.5 text-emerald-300">
            <Clock size={12} className="text-emerald-400" />
            <span>{timeStr || 'UTC Dispatch On..'}</span>
          </div>
          <div className="text-emerald-450/80 uppercase tracking-widest text-[8px] font-bold">
            SYNC STATUS: SECURE_LIVE
          </div>
        </div>
      </aside>

      {/* MOBILE HEADER BAR */}
      <header className="md:hidden bg-emerald-950 text-emerald-100 border-b border-emerald-900 sticky top-0 z-40 shadow-md">
        <div className="px-4 py-3.5 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-emerald-500 flex items-center justify-center text-slate-950 font-black tracking-tighter text-sm">
              FS
            </div>
            <div>
              <h1 className="font-bold text-white tracking-tight text-sm">FreshStock</h1>
              <span className="text-[8px] text-emerald-400 font-mono uppercase tracking-wider block">Real-time system</span>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            {/* Quick warning trigger */}
            <button 
              type="button" 
              onClick={handleAlertBadgeClick}
              className="p-1 px-2.5 rounded-lg bg-emerald-900 border border-emerald-800 text-[9.5px] font-mono flex items-center gap-1 text-emerald-300 cursor-pointer"
            >
              <ShieldAlert size={11} className="text-red-400 animate-pulse" />
              <span>{alerts.length}</span>
            </button>
          </div>
        </div>

        {/* Mobile Horizontal Tabs */}
        <div className="bg-emerald-900/50 border-t border-emerald-900/50 p-1 flex items-center gap-0.5 overflow-x-auto select-none">
          <button
            type="button"
            onClick={() => { setActiveTab('catalog'); triggerSound('beep'); }}
            className={`px-3 py-1.5 rounded-lg text-2xs font-bold font-mono tracking-wider transition-all whitespace-nowrap flex items-center gap-1 cursor-pointer ${
              activeTab === 'catalog' ? 'bg-emerald-500 text-slate-950 font-black' : 'text-emerald-250'
            }`}
          >
            Catalog
          </button>
          <button
            type="button"
            onClick={() => { setActiveTab('billing'); triggerSound('beep'); }}
            className={`px-3 py-1.5 rounded-lg text-2xs font-bold font-mono tracking-wider transition-all whitespace-nowrap flex items-center gap-1 cursor-pointer ${
              activeTab === 'billing' ? 'bg-emerald-500 text-slate-950 font-black' : 'text-emerald-250'
            }`}
          >
            Billing POS
          </button>
          <button
            type="button"
            onClick={() => { setActiveTab('alerts'); triggerSound('beep'); }}
            className={`px-3 py-1.5 rounded-lg text-2xs font-bold font-mono tracking-wider transition-all whitespace-nowrap flex items-center gap-1 cursor-pointer ${
              activeTab === 'alerts' ? 'bg-emerald-500 text-slate-950 font-black' : 'text-emerald-250'
            }`}
          >
            Alerts ({alerts.length})
          </button>
          <button
            type="button"
            onClick={() => { setActiveTab('history'); triggerSound('beep'); }}
            className={`px-3 py-1.5 rounded-lg text-2xs font-bold font-mono tracking-wider transition-all whitespace-nowrap flex items-center gap-1 cursor-pointer ${
              activeTab === 'history' ? 'bg-emerald-500 text-slate-950 font-black' : 'text-emerald-250'
            }`}
          >
            Audit Log
          </button>
        </div>
      </header>

      {/* MAIN WORK CONTENT ZONE */}
      <div className="flex-1 min-h-screen bg-slate-50 flex flex-col justify-between overflow-x-hidden" id="workspace_main_scroller">
        
        {/* TOP EXECUTIVE FLOATING STATUS BAR (FOR DESKTOP VIEWS) */}
        <header className="hidden md:flex bg-white h-20 border-b border-slate-200/80 px-6 items-center justify-between sticky top-0 z-30 shadow-2xs">
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-slate-400">OPERATIONAL ENVIRONMENT:</span>
            <span className="bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 text-[10px] font-bold font-mono px-2 py-0.5 rounded-md uppercase tracking-wider transition-colors select-none">
              ★ SEED_1000_CATALOG_ACTIVE_SYNC
            </span>
          </div>

          <div className="flex items-center gap-3">
            <div className="text-right">
              <span className="text-[10px] text-slate-400 font-mono uppercase font-bold block">Delivery Network</span>
              <span className="text-xs text-slate-705 font-semibold block flex items-center gap-1 justify-end"><span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping inline-block" /> Active & Online (Zepto Inspired)</span>
            </div>
            <div className="w-9 h-9 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-700 font-mono text-xs font-black shadow-2xs" title="Store Administrator">
              JD
            </div>
          </div>
        </header>

        {/* PRIMARY SCROLL VIEW CONTAINER */}
        <main className="flex-1 p-4 md:p-6 space-y-6 max-w-7xl w-full mx-auto" id="applet-viewport-deck">
          
          {/* TAB 1: STORE CATALOG */}
          {activeTab === 'catalog' && (
            <div className="space-y-6" id="catalog-section-root">
              
              {/* Visual Promo Banner Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4" id="promotional-ledger-banners">
                <div className="bg-gradient-to-br from-emerald-900 to-emerald-950 border border-emerald-850 rounded-2xl p-6 flex flex-col justify-between min-h-[140px] shadow-sm text-white">
                  <div>
                    <span className="bg-emerald-500/20 border border-emerald-400/30 text-emerald-300 font-mono text-[9px] font-bold px-2 py-0.5 rounded uppercase tracking-wider">Operational Directive</span>
                    <h3 className="text-white font-bold text-normal sm:text-base mt-2 leading-snug">Continuous Real-Time Dispatch Mode</h3>
                    <p className="text-emerald-100/70 text-2xs mt-1 leading-relaxed max-w-md">
                      Verify physical barcode matches, check safety margins, adjust stock items, and ensure seamless delivery targets under 10 minutes. 
                    </p>
                  </div>
                  <div className="flex gap-4 text-[10.5px] text-emerald-400 font-mono mt-4 font-bold">
                    <span>🚀 1,000 Active Seed Products</span>
                    <span>✨ Delivery: Active</span>
                  </div>
                </div>

                <div className="bg-white border border-slate-200/90 rounded-2xl p-6 flex flex-col justify-between min-h-[140px] shadow-xs">
                  <div>
                    <span className="bg-amber-50 border border-amber-200 text-amber-700 font-mono text-[9px] font-bold px-2 py-0.5 rounded uppercase tracking-wider">Automated Safety Engine</span>
                    <h3 className="text-slate-800 font-bold text-normal sm:text-base mt-2 leading-snug">Interactive System Overviews</h3>
                    <p className="text-slate-500 text-2xs mt-1 leading-relaxed max-w-sm">
                      Low stock or depleted grocery assets automatically trigger in-app warnings. Restock single items in one tap or dispatch complete batch reorders.
                  </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveTab('alerts')}
                    className="text-[10px] text-emerald-700 hover:text-emerald-855 font-mono font-black mt-4 text-left tracking-wider uppercase flex items-center gap-1.5 cursor-pointer"
                  >
                    Configure automated alert limits &rarr;
                  </button>
                </div>
              </div>

              {/* CATEGORY SWIPE RIBBON CAROUSEL */}
              <div className="space-y-2">
                <span className="text-[10px] text-slate-400 uppercase tracking-widest font-mono font-bold block">Zepto Category Aisle</span>
                
                <div className="flex items-center gap-2 overflow-x-auto pb-2 pr-1 select-none" id="category-aisle-carousel">
                  {/* Option All */}
                  <button
                    type="button"
                    onClick={() => { setSelectedCategory('all'); triggerSound('beep'); }}
                    className={`px-4.5 py-3 rounded-xl border text-xs font-bold font-mono tracking-wide transition-all whitespace-nowrap flex items-center gap-2 flex-shrink-0 cursor-pointer ${
                      selectedCategory === 'all'
                        ? 'bg-emerald-600 border-transparent text-white font-bold shadow-sm'
                        : 'bg-white hover:bg-slate-50 border-slate-200 text-slate-600 hover:text-slate-800 shadow-2xs'
                    }`}
                  >
                    🍇 All Aisles
                  </button>

                  {CATEGORIES.map(cat => (
                    <button
                      type="button"
                      key={cat.id}
                      onClick={() => { setSelectedCategory(cat.id); triggerSound('beep'); }}
                      className={`px-4.5 py-3 rounded-xl border text-xs font-bold font-mono tracking-wide transition-all whitespace-nowrap flex items-center gap-2 flex-shrink-0 cursor-pointer capitalize ${
                        selectedCategory === cat.id
                          ? 'bg-emerald-600 border-transparent text-white font-bold shadow-sm'
                          : 'bg-white hover:bg-slate-50 border-slate-200 text-slate-600 hover:text-slate-800 shadow-2xs'
                      }`}
                    >
                      <span className="text-xs">{getCategoryIconComponent(cat.iconName) || '📦'}</span>
                      <span>{cat.name}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* CATALOG QUERY BLOCK */}
              <div className="bg-white border border-slate-205 rounded-2xl p-5 flex flex-col lg:flex-row gap-4 items-center justify-between shadow-xs" id="searching-catalog-controls">
                
                {/* Search box */}
                <div className="relative w-full lg:max-w-md" id="search-input-parent-box">
                  <input 
                    type="text" 
                    placeholder="Search 1,000 items (name, brand, category, or barcode)..." 
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-emerald-500 focus:bg-white transition-all font-mono"
                  />
                  {searchQuery ? (
                    <button type="button" onClick={() => setSearchQuery('')} className="absolute right-3.5 top-3.5 text-slate-400 hover:text-slate-600">
                      <X size={14} />
                    </button>
                  ) : (
                    <Search size={14} className="absolute right-4 top-3.5 text-slate-400" />
                  )}
                </div>

                {/* Advanced stock health togglers & Insert Button */}
                <div className="flex flex-wrap items-center gap-2.5 w-full lg:w-auto justify-end">
                  
                  {/* Stock health filter pills */}
                  <div className="flex bg-slate-50 p-1 border border-slate-200 rounded-xl text-2xs font-mono shadow-2xs">
                    {(['all', 'in_stock', 'low_stock', 'out_of_stock'] as const).map((filter) => (
                      <button
                        type="button"
                        key={filter}
                        onClick={() => setStockFilter(filter)}
                        className={`px-3 py-1.5 rounded-lg transition-colors capitalize ${stockFilter === filter ? 'bg-white text-emerald-700 font-bold shadow-2xs border border-slate-100' : 'text-slate-400 hover:text-slate-600'}`}
                      >
                        {filter.replace('_', ' ')}
                      </button>
                    ))}
                  </div>

                  {/* Add Custom Product Button */}
                  <button
                    type="button"
                    onClick={() => setIsAddOpen(true)}
                    className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold font-mono tracking-wider text-xs px-4.5 py-3 rounded-xl flex items-center gap-1.5 shadow-sm active:scale-95 transition-all cursor-pointer"
                  >
                    <Plus size={14} /> REGISTER
                  </button>
                </div>
              </div>

              {/* PRODUCT GRID DISPLAY */}
              <div className="space-y-4" id="inventory-grid-row-view">
                
                <div className="flex items-center justify-between text-xs text-slate-400 font-mono font-bold">
                  <span>MATCHED <strong className="text-slate-600">{filteredProducts.length}</strong> CATALOG ENTRIES</span>
                  <span>PAGE {currentPage} OF {totalPages}</span>
                </div>

                {filteredProducts.length > 0 ? (
                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4" id="catalytic-grid-box">
                    {paginatedProducts.map(p => (
                      <ProductCard 
                        key={p.id} 
                        product={p} 
                        onEditClick={(item) => setEditingProduct(item)}
                        onUpdateStock={updateProductStock}
                      />
                    ))}
                  </div>
                ) : (
                  <div className="bg-white border border-slate-200 p-16 text-center rounded-2xl flex flex-col items-center">
                    <div className="w-12 h-12 rounded-full bg-slate-50 flex items-center justify-center text-slate-405 mb-3 border border-slate-100 shadow-2xs">
                      <Search size={22} className="opacity-60" />
                    </div>
                    <h4 className="text-slate-700 font-bold text-sm mb-1">No Grocery Matches Found</h4>
                    <p className="text-slate-400 text-xs max-w-sm mx-auto leading-relaxed">
                      Check spelling details, clear searching input filters, or insert a brand new product using the Register buttons.
                    </p>
                  </div>
                )}

                {/* PAGINATION PANEL FOR 1000 DATABASES */}
                {totalPages > 1 && (
                  <div className="bg-white border border-slate-200 p-4 rounded-xl flex items-center justify-between shadow-2xs" id="pagination-panel">
                    
                    <button
                      type="button"
                      disabled={currentPage === 1}
                      onClick={() => { setCurrentPage(prev => Math.max(1, prev - 1)); triggerSound('beep'); }}
                      className={`px-3.5 py-2 border rounded-xl text-xs font-mono flex items-center gap-1.5 transition ${
                        currentPage === 1 
                          ? 'bg-slate-50 border-slate-250 text-slate-300 cursor-not-allowed' 
                          : 'bg-white border-slate-200 text-slate-700 hover:border-emerald-600 hover:text-emerald-700 shadow-2xs'
                      }`}
                    >
                      <ChevronLeft size={14} /> Previous Part
                    </button>

                    {/* Desktop Jump Info */}
                    <span className="hidden sm:inline text-xs text-slate-400 font-mono font-semibold">
                      Showing products {(currentPage - 1) * ITEMS_PER_PAGE + 1} - {Math.min(currentPage * ITEMS_PER_PAGE, filteredProducts.length)} of {filteredProducts.length}
                    </span>

                    <button
                      type="button"
                      disabled={currentPage === totalPages}
                      onClick={() => { setCurrentPage(prev => Math.min(totalPages, prev + 1)); triggerSound('beep'); }}
                      className={`px-3.5 py-2 border rounded-xl text-xs font-mono flex items-center gap-1.5 transition ${
                        currentPage === totalPages 
                          ? 'bg-slate-50 border-slate-250 text-slate-350 cursor-not-allowed' 
                          : 'bg-white border-slate-200 text-slate-700 hover:border-emerald-600 hover:text-emerald-700 shadow-2xs'
                      }`}
                    >
                      Next Part <ChevronRight size={14} />
                    </button>

                  </div>
                )}

              </div>
            </div>
          )}

          {/* TAB 2: PRODUCT POS BILLING ZONE */}
          {activeTab === 'billing' && (
            <ProductBilling 
              products={products}
              onUpdateStock={updateProductStock}
              triggerSound={triggerSound}
            />
          )}

          {/* TAB 3: ALERT CENTRE & BATCH REORDER */}
          {activeTab === 'alerts' && (
            <InventoryAlerts 
              products={products}
              alerts={alerts}
              onRestockMultiple={restockMultiple}
              onUpdateStock={updateProductStock}
            />
          )}

          {/* TAB 4: STORE AUDIT CHRONICLES */}
          {activeTab === 'history' && (
            <div className="space-y-4" id="store-history-chronicle">
              <div className="flex items-center justify-between border-b border-slate-200 pb-3.5">
                <div>
                  <h2 className="text-slate-800 font-bold text-normal sm:text-base">Store Ledger Chronicles</h2>
                  <p className="text-slate-450 text-2xs mt-0.5">Real-time audit trace tracking scanning, checkout actions, and automated replenishment loops.</p>
                </div>
                <span className="text-[10px] text-emerald-800 font-mono uppercase tracking-widest bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-md font-bold">
                  SECURE TRACE ENABLED
                </span>
              </div>

              <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-xs">
                <div className="max-h-[500px] overflow-y-auto divide-y divide-slate-100 pr-1">
                  {logs.length > 0 ? (
                    logs.map((log) => (
                      <div key={log.id} className="p-4 hover:bg-slate-50/50 transition-colors flex items-start gap-3 flex-row animate-fade-in" id={`log-item-${log.id}`}>
                        {/* Typo icon indicator */}
                        <div className="mt-0.5 flex-shrink-0">
                          {log.type === 'sale' && (
                            <span className="w-8 h-8 rounded-lg bg-red-50 text-red-600 border border-red-200 flex items-center justify-center font-bold text-[10px] font-mono shadow-2xs">
                              OUT
                            </span>
                          )}
                          {log.type === 'restock' && (
                            <span className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center justify-center font-semibold text-[10px] font-mono shadow-2xs">
                              IN
                            </span>
                          )}
                          {log.type === 'add' && (
                            <span className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 border border-blue-200 flex items-center justify-center font-bold text-[10px] font-mono shadow-2xs">
                              ADD
                            </span>
                          )}
                          {log.type === 'alert_triggered' && (
                            <span className="w-8 h-8 rounded-lg bg-red-100 text-red-700 border border-red-200/80 flex items-center justify-center font-bold text-[10px] font-mono animate-pulse shadow-2xs">
                              ALR
                            </span>
                          )}
                        </div>

                        <div className="flex-1">
                          <div className="flex items-center justify-between flex-wrap gap-2">
                            <h4 className="text-slate-800 font-semibold text-xs font-mono flex items-center gap-1.5 leading-none">
                              {log.productName}
                            </h4>
                            <span className="text-[10px] text-slate-400 font-mono font-medium">
                              {log.timestamp.replace('T', ' ').substring(0, 19)}
                            </span>
                          </div>
                          <p className="text-slate-500 text-xs mt-1 leading-relaxed">
                            {log.details}
                          </p>
                          {log.productId && (
                            <span className="text-[9px] text-slate-404 block mt-1 font-mono">
                              Resource path ID: products/{log.productId}
                            </span>
                          )}
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="p-16 text-center text-slate-404 text-xs">
                      No operations documented in this session. Execute scans to trigger ledger tracks.
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

        </main>

        {/* FOOTER METADATA CREDITS */}
        <footer className="bg-white border-t border-slate-200/80 px-6 py-4 mt-8 text-center text-[11px] text-slate-400 font-mono shadow-2xs">
          <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2.5">
            <span>FreshStock Unified Store Catalog Terminal</span>
            <span className="font-bold text-slate-500">1,000 Verified Records • Green Asset Sync Configured</span>
          </div>
        </footer>

      </div>

      {/* LEVEL MODAL: REGISTER ITEM */}
      {isAddOpen && (
        <AddProductModal 
          onClose={() => setIsAddOpen(false)}
          onCreateProduct={createProduct}
        />
      )}

      {/* DRAWER LEVEL MODAL: EDIT PRODUCT DETAILS */}
      {editingProduct && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs flex items-center justify-end p-0 z-50 animate-fade-in" id="edit-drawer-wrapper">
          
          <div className="bg-white h-full w-full max-w-md border-l border-slate-200 flex flex-col justify-between overflow-hidden shadow-2xl">
            
            {/* Header */}
            <div className="bg-slate-50 px-6 py-5 flex items-center justify-between border-b border-slate-200">
              <div>
                <span className="text-[9px] uppercase font-bold text-emerald-700 font-mono">Ledger Node: {editingProduct.id}</span>
                <h3 className="text-slate-800 font-bold text-sm tracking-wide">Edit Catalog Details</h3>
              </div>
              <button 
                type="button"
                onClick={() => setEditingProduct(null)} 
                className="text-slate-400 hover:text-slate-600 p-1.5 rounded-full hover:bg-slate-100 transition cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            {/* Editable Form Fields */}
            <div className="p-6 flex-1 overflow-y-auto space-y-4">
              
              {/* Product Info Block */}
              <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-150 flex gap-3">
                <img 
                  src={editingProduct.image} 
                  alt={editingProduct.name} 
                  className="w-12 h-12 rounded-lg object-cover bg-slate-200"
                  referrerPolicy="no-referrer"
                />
                <div>
                  <span className="text-[9px] uppercase font-bold text-emerald-700 font-mono tracking-wider block">{editingProduct.brand}</span>
                  <p className="text-slate-800 font-bold text-xs leading-tight line-clamp-1">{editingProduct.name}</p>
                  <p className="text-[10px] text-slate-400 font-mono mt-0.5">EAN code: {editingProduct.barcode}</p>
                </div>
              </div>

              {/* Editable Name */}
              <div>
                <label htmlFor="edit_name" className="text-[10px] text-slate-400 font-mono uppercase font-bold block mb-1">Product Title</label>
                <input 
                  id="edit_name"
                  type="text" 
                  value={editingProduct.name}
                  onChange={(e) => setEditingProduct({ ...editingProduct, name: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs text-slate-850 focus:outline-none focus:border-emerald-500"
                />
              </div>

              {/* Editable Brand */}
              <div>
                <label htmlFor="edit_brand" className="text-[10px] text-slate-400 font-mono uppercase font-bold block mb-1">Brand Label</label>
                <input 
                  id="edit_brand"
                  type="text" 
                  value={editingProduct.brand}
                  onChange={(e) => setEditingProduct({ ...editingProduct, brand: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-205 rounded-xl px-4 py-2.5 text-xs text-slate-850 focus:outline-none focus:border-emerald-500 font-mono"
                />
              </div>

              {/* Row: Price and Pack */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="edit_price" className="text-[10px] text-slate-400 font-mono uppercase font-bold block mb-1">Price (₹)</label>
                  <input 
                    id="edit_price"
                    type="number" 
                    value={editingProduct.price}
                    onChange={(e) => setEditingProduct({ ...editingProduct, price: parseInt(e.target.value) || 0 })}
                    className="w-full bg-slate-50 border border-slate-205 rounded-xl px-3 py-2 text-xs text-slate-850 focus:outline-none focus:border-emerald-500 font-mono"
                  />
                </div>
                <div>
                  <label htmlFor="edit_weight" className="text-[10px] text-slate-400 font-mono uppercase font-bold block mb-1">Pack Size / Weight</label>
                  <input 
                    id="edit_weight"
                    type="text" 
                    value={editingProduct.weight}
                    onChange={(e) => setEditingProduct({ ...editingProduct, weight: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-205 rounded-xl px-3 py-2 text-xs text-slate-850 focus:outline-none focus:border-emerald-500 font-mono"
                  />
                </div>
              </div>

              {/* Divider */}
              <div className="border-t border-slate-100 my-4" />

              {/* Row: Active Stock & minThreshold */}
              <div className="grid grid-cols-2 gap-4 font-mono text-xs text-slate-755">
                
                {/* Editable Stock Level */}
                <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-150 flex flex-col justify-between">
                  <label htmlFor="edit_stock" className="text-[9px] text-slate-400 uppercase font-bold block mb-2">Shelf Stock Inventory</label>
                  <div className="flex items-center gap-2">
                    <button 
                      type="button"
                      onClick={() => setEditingProduct({ ...editingProduct, stock: Math.max(0, editingProduct.stock - 1) })}
                      className="w-8 h-8 rounded bg-white hover:bg-slate-100 active:scale-90 flex items-center justify-center font-bold font-mono border border-slate-200 text-slate-700 select-none shadow-2xs"
                    >
                      -
                    </button>
                    <input 
                      id="edit_stock"
                      type="number" 
                      value={editingProduct.stock}
                      onChange={(e) => setEditingProduct({ ...editingProduct, stock: parseInt(e.target.value) || 0 })}
                      className="w-12 text-center bg-transparent border-b border-slate-300 focus:border-emerald-555 py-1 font-bold text-sm focus:outline-none text-slate-850"
                  />
                    <button 
                      type="button"
                      onClick={() => setEditingProduct({ ...editingProduct, stock: editingProduct.stock + 1 })}
                      className="w-8 h-8 rounded bg-white hover:bg-slate-100 active:scale-90 flex items-center justify-center font-bold font-mono border border-slate-200 text-slate-700 select-none shadow-2xs"
                    >
                      +
                    </button>
                  </div>
                </div>

                {/* Safety warning alert threshold limit */}
                <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-150 flex flex-col justify-between">
                  <label htmlFor="edit_min_threshold" className="text-[9px] text-slate-400 uppercase font-bold block mb-2">Warning Safety Limit</label>
                  <div className="flex items-center gap-2">
                    <button 
                      type="button"
                      onClick={() => setEditingProduct({ ...editingProduct, minThreshold: Math.max(0, editingProduct.minThreshold - 1) })}
                      className="w-8 h-8 rounded bg-white hover:bg-slate-100 active:scale-90 flex items-center justify-center font-bold font-mono border border-slate-200 text-slate-700 select-none shadow-2xs"
                    >
                      -
                    </button>
                    <input 
                      id="edit_min_threshold"
                      type="number" 
                      value={editingProduct.minThreshold}
                      onChange={(e) => setEditingProduct({ ...editingProduct, minThreshold: parseInt(e.target.value) || 0 })}
                      className="w-12 text-center bg-transparent border-b border-slate-300 focus:border-emerald-555 py-1 font-bold text-sm focus:outline-none text-slate-850"
                    />
                    <button 
                      type="button"
                      onClick={() => setEditingProduct({ ...editingProduct, minThreshold: editingProduct.minThreshold + 1 })}
                      className="w-8 h-8 rounded bg-white hover:bg-slate-100 active:scale-90 flex items-center justify-center font-bold font-mono border border-slate-200 text-slate-700 select-none shadow-2xs"
                    >
                      +
                    </button>
                  </div>
                </div>

              </div>

              {/* Editable Barcode */}
              <div>
                <label htmlFor="edit_barcode" className="text-[10px] text-slate-400 font-mono uppercase font-bold block mb-1">EAN-13 Product Barcode</label>
                <input 
                  id="edit_barcode"
                  type="text" 
                  value={editingProduct.barcode}
                  onChange={(e) => setEditingProduct({ ...editingProduct, barcode: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-205 rounded-xl px-4 py-2.5 text-xs text-slate-850 focus:outline-none focus:border-emerald-500 font-mono"
                />
              </div>

            </div>

            {/* Footer Buttons */}
            <div className="bg-slate-50 p-4 border-t border-slate-200/60 flex gap-3 text-xs font-mono font-bold shadow-2xs">
              <button
                type="button"
                onClick={() => setEditingProduct(null)}
                className="flex-1 bg-white hover:bg-slate-50 text-slate-705 border border-slate-200 py-3.5 rounded-xl tracking-wider transition-colors shadow-2xs cursor-pointer"
              >
                CANCEL
              </button>
              <button
                type="button"
                onClick={() => {
                  saveProductEdits(editingProduct);
                  setEditingProduct(null);
                }}
                className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white py-3.5 rounded-xl tracking-wider shadow-sm transition-colors cursor-pointer"
              >
                SAVE LEDGER
              </button>
            </div>

          </div>

        </div>
      )}

    </div>
  );
}
