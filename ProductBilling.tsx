import { useState, useMemo } from 'react';
import { Product } from '../types';
import { 
  Search, 
  Plus, 
  Minus, 
  Trash2, 
  Receipt, 
  CheckCircle, 
  PlusCircle, 
  Ticket, 
  Printer, 
  ArrowRight, 
  BadgePercent,
  Sparkles,
  ShoppingBag,
  Package,
  Clock,
  User,
  Check,
  RotateCcw
} from 'lucide-react';

interface BillingItem {
  product: Product;
  quantity: number;
}

interface SavedInvoice {
  id: string;
  timestamp: string;
  items: {
    name: string;
    brand: string;
    price: number;
    quantity: number;
  }[];
  subtotal: number;
  tax: number;
  discount: number;
  total: number;
  customerName: string;
}

interface ProductBillingProps {
  products: Product[];
  onUpdateStock: (productId: string, newStock: number) => void;
  triggerSound: (type: 'beep' | 'success' | 'alert' | 'error') => void;
}

export default function ProductBilling({ products, onUpdateStock, triggerSound }: ProductBillingProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [cart, setCart] = useState<BillingItem[]>([]);
  const [customerName, setCustomerName] = useState('Walk-in Customer');
  const [couponCode, setCouponCode] = useState('');
  const [appliedDiscount, setAppliedDiscount] = useState(0); // absolute discount %
  const [couponError, setCouponError] = useState('');
  const [couponSuccess, setCouponSuccess] = useState('');
  const [activeInvoice, setActiveInvoice] = useState<SavedInvoice | null>(null);
  const [savedInvoices, setSavedInvoices] = useState<SavedInvoice[]>([]);

  // Search filter for picking products
  const matchedProducts = useMemo(() => {
    if (!searchQuery.trim()) {
      // return first 6 products for quick select
      return products.slice(0, 6);
    }
    const query = searchQuery.toLowerCase().trim();
    return products.filter(
      p => p.name.toLowerCase().includes(query) || 
           p.brand.toLowerCase().includes(query) ||
           p.barcode.includes(query)
    ).slice(0, 8); // limit results
  }, [products, searchQuery]);

  // Add Item to current active bill
  const addToBill = (product: Product) => {
    if (product.stock === 0) {
      triggerSound('error');
      alert(`Cannot add ${product.name} to bill. Item is completely out of stock!`);
      return;
    }

    const existingIndex = cart.findIndex(item => item.product.id === product.id);
    if (existingIndex > -1) {
      const currentQty = cart[existingIndex].quantity;
      if (currentQty >= product.stock) {
        triggerSound('error');
        alert(`Cannot add more. Restricting to maximum warehouse stocks available: (${product.stock} units).`);
        return;
      }
      const updatedCart = [...cart];
      updatedCart[existingIndex].quantity += 1;
      setCart(updatedCart);
    } else {
      setCart([...cart, { product, quantity: 1 }]);
    }
    
    triggerSound('beep');
  };

  // Adjust Cart Quantities
  const updateQuantity = (productId: string, delta: number) => {
    const existingIndex = cart.findIndex(item => item.product.id === productId);
    if (existingIndex === -1) return;

    const item = cart[existingIndex];
    const newQty = item.quantity + delta;

    if (newQty <= 0) {
      // Remove item
      setCart(cart.filter(c => c.product.id !== productId));
      triggerSound('beep');
    } else {
      // Validate with main product stock
      if (newQty > item.product.stock) {
        triggerSound('error');
        alert(`Only ${item.product.stock} units are currently available on shelves.`);
        return;
      }
      const updatedCart = [...cart];
      updatedCart[existingIndex].quantity = newQty;
      setCart(updatedCart);
      triggerSound('beep');
    }
  };

  // Remove Item
  const removeFromCart = (productId: string) => {
    setCart(cart.filter(item => item.product.id !== productId));
    triggerSound('beep');
  };

  // Pre-configured Coupon Codes
  const handleApplyCoupon = () => {
    const code = couponCode.trim().toUpperCase();
    if (code === 'ZEPTO10' || code === 'FRESH10') {
      setAppliedDiscount(10);
      setCouponSuccess('Coupon applied! 10% instant discount credited!');
      setCouponError('');
      triggerSound('success');
    } else if (code === 'SUPER20' || code === 'BATCH20') {
      setAppliedDiscount(20);
      setCouponSuccess('VIP Coupon applied! 20% instant bulk discount credited!');
      setCouponError('');
      triggerSound('success');
    } else if (code === 'SAVER5') {
      setAppliedDiscount(5);
      setCouponSuccess('Coupon applied! 5% discount credited!');
      setCouponError('');
      triggerSound('success');
    } else {
      setCouponError('Invalid promo code. Try codes: FRESH10, SUPER20, or SAVER5');
      setCouponSuccess('');
      triggerSound('error');
    }
  };

  const handleClearCoupon = () => {
    setCouponCode('');
    setAppliedDiscount(0);
    setCouponSuccess('');
    setCouponError('');
    triggerSound('beep');
  };

  // Calculate totals
  const subtotal = useMemo(() => {
    return cart.reduce((sum, item) => sum + (item.product.price * item.quantity), 0);
  }, [cart]);

  const discountAmount = useMemo(() => {
    return Math.round((subtotal * appliedDiscount) / 100);
  }, [subtotal, appliedDiscount]);

  // SGST 9% + CGST 9% = 18% GST (Standard Indian Groceries taxation)
  const taxAmount = useMemo(() => {
    const taxableBasis = subtotal - discountAmount;
    return Math.round(taxableBasis * 0.18);
  }, [subtotal, discountAmount]);

  const totalAmount = useMemo(() => {
    return (subtotal - discountAmount) + taxAmount;
  }, [subtotal, discountAmount, taxAmount]);

  // Pay and Complete Transaction
  const handleCheckout = () => {
    if (cart.length === 0) {
      triggerSound('error');
      alert('Your billing cart is empty.');
      return;
    }

    // Double check stock constraints before committing
    for (const item of cart) {
      const liveProduct = products.find(p => p.id === item.product.id);
      if (!liveProduct || liveProduct.stock < item.quantity) {
        triggerSound('error');
        alert(`Stock mismatch for ${item.product.name}. Only ${liveProduct?.stock || 0} units are currently present on shelves. Please adjust quantities.`);
        return;
      }
    }

    // Create Invoice object
    const invoiceId = `INV-${Date.now().toString().slice(-6)}-${Math.floor(1000 + Math.random() * 9000)}`;
    const newInvoice: SavedInvoice = {
      id: invoiceId,
      timestamp: new Date().toISOString(),
      items: cart.map(item => ({
        name: item.product.name,
        brand: item.product.brand,
        price: item.product.price,
        quantity: item.quantity
      })),
      subtotal,
      discount: discountAmount,
      tax: taxAmount,
      total: totalAmount,
      customerName: customerName || 'Walk-in Customer'
    };

    // Deduct stock in core hook
    cart.forEach(item => {
      onUpdateStock(item.product.id, item.product.stock - item.quantity);
    });

    // Save invoice
    setSavedInvoices([newInvoice, ...savedInvoices]);
    setActiveInvoice(newInvoice);
    
    // Clear cart & play cash register double-chime trigger
    setCart([]);
    setCustomerName('Walk-in Customer');
    setCouponCode('');
    setAppliedDiscount(0);
    setCouponSuccess('');
    setCouponError('');
    triggerSound('success');
  };

  return (
    <div className="space-y-6" id="product-billing-container">
      
      {/* Title Header banner */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between border-b border-slate-200 pb-4">
        <div>
          <h2 className="text-slate-800 font-bold text-lg flex items-center gap-2">
            <Receipt className="text-emerald-600" /> Executive POS Billing Core
          </h2>
          <p className="text-slate-450 text-xs mt-0.5">Generate compliant retail receipts, log customer transactions, and optimize store dispatch.</p>
        </div>
        <span className="text-[10px] text-emerald-800 font-mono uppercase tracking-widest bg-emerald-50 border border-emerald-250 px-2.5 py-1 rounded-md font-bold mt-2 sm:mt-0">
          SECURE PAY &bull; SYNC ACTIVE
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* LEFT TWO-THIRDS: PRODUCT FINDER & BILL CART */}
        <div className="lg:col-span-8 space-y-6">
          
          {/* STEP 1: FIND AND ADD PRODUCT */}
          <div className="bg-white border border-slate-200 p-5 rounded-2xl shadow-2xs space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-[10px] text-slate-400 font-mono uppercase font-bold tracking-wider">Step 1: Universal Product Locator</span>
              <span className="text-[10px] text-emerald-650 font-mono font-bold bg-emerald-50 px-2 py-0.5 rounded">1,000 Verified Assets</span>
            </div>
            
            {/* Search Input bar */}
            <div className="relative">
              <input 
                type="text" 
                placeholder="Search products by title, manufacturer brand, category, or barcode..." 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-4 py-3 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-emerald-505 focus:bg-white transition-all font-mono"
              />
              <Search size={15} className="absolute left-3.5 top-3.5 text-slate-400" />
            </div>

            {/* Quick selectors results */}
            <div className="space-y-2">
              <h4 className="text-[10px] text-slate-450 font-semibold uppercase tracking-wider font-mono">
                {searchQuery ? 'Direct Matches' : 'Popular Hot-Items Suggestions'}
              </h4>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5">
                {matchedProducts.map(p => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => addToBill(p)}
                    className="flex items-center gap-2.5 p-2 bg-slate-50 hover:bg-emerald-50 hover:border-emerald-200 border border-slate-150 rounded-xl text-left transition duration-150 group cursor-pointer"
                  >
                    <img 
                      src={p.image} 
                      alt={p.name} 
                      className="w-10 h-10 rounded-lg object-cover bg-slate-200 group-hover:scale-105 transition"
                      referrerPolicy="no-referrer"
                    />
                    <div className="flex-1 min-w-0">
                      <span className="text-[8px] font-bold text-slate-400 font-mono block uppercase">{p.brand}</span>
                      <p className="text-[11.5px] font-bold text-slate-700 truncate leading-tight">{p.name}</p>
                      <div className="flex justify-between items-center mt-0.5">
                        <span className="text-xs text-emerald-800 font-bold font-mono">₹{p.price}</span>
                        <span className={`text-[9px] font-mono font-bold ${p.stock <= p.minThreshold ? 'text-amber-500' : 'text-slate-400'}`}>
                          {p.stock === 0 ? 'SOLD OUT' : `${p.stock} left`}
                        </span>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* STEP 2: ACTIVE BILLING CART TABLE */}
          <div className="bg-white border border-slate-200 rounded-2xl shadow-2xs overflow-hidden">
            <div className="bg-slate-50 border-b border-slate-200 px-5 py-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                <span className="text-xs font-mono font-bold text-slate-605 uppercase">Step 2: Active Billing Cart Ledger</span>
              </div>
              <span className="bg-slate-200 text-slate-650 font-mono text-[10px] px-2.5 py-0.5 rounded-full font-bold">
                {cart.reduce((sum, i) => sum + i.quantity, 0)} Items Added
              </span>
            </div>

            {cart.length > 0 ? (
              <div className="divide-y divide-slate-100 max-h-[400px] overflow-y-auto">
                {cart.map((item) => (
                  <div key={item.product.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50/40 transition">
                    
                    {/* Item Spec */}
                    <div className="flex items-center gap-3.5 flex-1">
                      <img 
                        src={item.product.image} 
                        alt={item.product.name} 
                        className="w-10 h-10 rounded-lg object-cover bg-slate-100" 
                        referrerPolicy="no-referrer"
                      />
                      <div>
                        <span className="bg-slate-100 text-slate-500 text-[8px] font-mono px-1 py-0.5 rounded uppercase font-bold tracking-wide">
                          {item.product.category}
                        </span>
                        <h4 className="text-xs font-bold text-slate-800 mt-0.5 leading-tight">{item.product.name}</h4>
                        <div className="flex items-center gap-2 mt-1 text-[10px] text-slate-400 font-mono">
                          <span>Rate: ₹{item.product.price}</span>
                          <span>&bull;</span>
                          <span>Code: {item.product.barcode}</span>
                        </div>
                      </div>
                    </div>

                    {/* Stock Alert Warning dynamic popup */}
                    {item.product.stock <= item.product.minThreshold && (
                      <div className="sm:hidden text-[9px] text-amber-600 bg-amber-50 px-2.5 py-1 rounded">
                        ⚠️ Low stock item ({item.product.stock} available)
                      </div>
                    )}

                    {/* Quantity Adjustment + Multipliers */}
                    <div className="flex items-center justify-between sm:justify-end gap-6">
                      
                      {/* Desktop Stock notice */}
                      <span className="hidden sm:inline-block text-[10px] text-right font-mono">
                        {item.product.stock <= item.product.minThreshold ? (
                          <span className="text-amber-500 block uppercase font-bold bg-amber-50 px-1 py-0.5 rounded text-[8px]">
                            ⚠️ Low {item.product.stock} left
                          </span>
                        ) : (
                          <span className="text-slate-400 font-medium block">
                            Shelved: {item.product.stock}
                          </span>
                        )}
                      </span>

                      {/* Control buttons */}
                      <div className="flex items-center border border-slate-200 rounded-lg bg-slate-50 p-0.5">
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.product.id, -1)}
                          className="w-7 h-7 rounded hover:bg-white active:scale-90 flex items-center justify-center text-slate-600 hover:text-slate-800 transition shadow-2xs font-bold cursor-pointer"
                        >
                          <Minus size={11} />
                        </button>
                        <span className="w-8 text-center text-xs font-mono font-bold text-slate-800">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.product.id, 1)}
                          className="w-7 h-7 rounded hover:bg-white active:scale-90 flex items-center justify-center text-slate-600 hover:text-slate-800 transition shadow-2xs font-bold cursor-pointer"
                        >
                          <Plus size={11} />
                        </button>
                      </div>

                      {/* Computed Price */}
                      <div className="text-right min-w-[70px]">
                        <span className="text-xs font-bold font-mono text-slate-800 block">
                          ₹{item.product.price * item.quantity}
                        </span>
                      </div>

                      {/* Delete */}
                      <button
                        type="button"
                        onClick={() => removeFromCart(item.product.id)}
                        className="p-1 px-1.5 text-slate-300 hover:text-red-500 transition cursor-pointer"
                        title="Remove item"
                      >
                        <Trash2 size={13} />
                      </button>

                    </div>

                  </div>
                ))}
              </div>
            ) : (
              <div className="p-16 text-center">
                <div className="w-12 h-12 rounded-full bg-slate-50 border border-slate-100 flex items-center justify-center text-slate-350 mx-auto mb-3 shadow-2xs">
                  <ShoppingBag size={20} className="stroke-[1.5]" />
                </div>
                <h4 className="text-slate-700 font-bold text-sm">Billing Cart is Vacant</h4>
                <p className="text-slate-400 text-xs max-w-sm mx-auto mt-1 leading-relaxed">
                  Utilize the Universal Product Locator above or search keyword to populate the digital dispatch receipt.
                </p>
              </div>
            )}
          </div>

        </div>

        {/* RIGHT ONE-THIRD: BILL SUBCOMMITTEE & CHECKOUT */}
        <div className="lg:col-span-4 space-y-6">

          {/* ACTIVE DISPATCH CUSTOMER SUMMARY */}
          <div className="bg-white border border-slate-202 rounded-2xl p-5 shadow-2xs space-y-4">
            <span className="text-[10px] text-slate-400 font-mono uppercase font-bold tracking-wider block">Customer Dispatch Details</span>
            
            <div className="space-y-3">
              <div>
                <label htmlFor="customer_input_name" className="text-[9.5px] text-slate-450 font-mono uppercase block font-bold mb-1">Customer Identifier Name</label>
                <div className="relative">
                  <input 
                    id="customer_input_name"
                    type="text" 
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Enter recipient name..."
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-3 py-2 text-xs text-slate-800 placeholder-slate-450 focus:outline-none focus:border-emerald-500 font-medium"
                  />
                  <User size={12} className="absolute left-3.5 top-3 text-slate-400" />
                </div>
              </div>
            </div>
          </div>

          {/* COUPON SPECIAL DISCOUNTS PANEL */}
          <div className="bg-white border border-slate-202 rounded-2xl p-5 shadow-2xs space-y-3">
            <span className="text-[10px] text-slate-400 font-mono uppercase font-bold tracking-wider block">Retail Promo Code Discounts</span>
            
            <div className="flex gap-2">
              <div className="relative flex-1">
                <input 
                  type="text" 
                  placeholder="Enter FRESH10 / SUPER20" 
                  value={couponCode}
                  onChange={(e) => setCouponCode(e.target.value)}
                  disabled={appliedDiscount > 0}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-8 pr-3 py-2 text-xs text-slate-850 placeholder-slate-400 focus:outline-none focus:border-emerald-500 tracking-wider font-mono font-bold uppercase disabled:bg-slate-100 disabled:text-slate-450"
                />
                <Ticket size={12} className="absolute left-2.5 top-3 text-emerald-600" />
              </div>
              
              {appliedDiscount > 0 ? (
                <button
                  type="button"
                  onClick={handleClearCoupon}
                  className="bg-slate-100 hover:bg-slate-200 text-slate-700 text-2xs font-mono font-black py-2 px-3 rounded-xl border border-slate-200 transition cursor-pointer"
                >
                  CLEAR
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleApplyCoupon}
                  className="bg-emerald-600 hover:bg-emerald-705 text-white text-2xs font-mono font-black py-2 px-3 rounded-xl shadow-xs transition cursor-pointer"
                >
                  APPLY
                </button>
              )}
            </div>

            {couponError && (
              <p className="text-[10px] text-red-500 font-mono font-semibold">{couponError}</p>
            )}
            {couponSuccess && (
              <p className="text-[10px] text-emerald-600 font-mono font-semibold flex items-center gap-1">
                <Check size={10} className="stroke-[3]" /> {couponSuccess}
              </p>
            )}

            <div className="flex items-center gap-1.5 pt-1">
              <span className="text-[8.5px] font-mono text-slate-400 block font-bold">PROMO SUGGESTIONS:</span>
              <span className="bg-slate-100 text-slate-500 text-[8.5px] font-mono font-bold px-1.5 py-0.5 rounded">FRESH10</span>
              <span className="bg-slate-100 text-slate-500 text-[8.5px] font-mono font-bold px-1.5 py-0.5 rounded">SUPER20</span>
            </div>
          </div>

          {/* FINANCIAL SUMMARY & PAY */}
          <div className="bg-white border border-slate-205 rounded-2xl p-5 shadow-sm space-y-4">
            <span className="text-[10px] text-slate-400 font-mono uppercase font-bold tracking-wider block">Financial Transaction Ledger</span>
            
            <div className="space-y-2.5 text-xs font-mono border-b border-slate-100 pb-3.5">
              <div className="flex justify-between text-slate-500">
                <span>Items Subtotal</span>
                <span>₹{subtotal}</span>
              </div>
              
              {appliedDiscount > 0 && (
                <div className="flex justify-between text-emerald-600 font-semibold">
                  <span className="flex items-center gap-1"><BadgePercent size={13} /> Coupon Promo ({appliedDiscount}%)</span>
                  <span>- ₹{discountAmount}</span>
                </div>
              )}

              <div className="flex justify-between text-slate-500">
                <span className="flex items-center gap-1">Unified GST Tax (18%)</span>
                <span>₹{taxAmount}</span>
              </div>
            </div>

            <div className="flex justify-between items-center text-slate-800">
              <span className="font-mono text-xs font-bold uppercase tracking-wider">TOTAL DUE AMOUNT</span>
              <span className="text-xl font-bold font-mono text-emerald-700 tracking-tight">₹{totalAmount}</span>
            </div>

            <button
              type="button"
              onClick={handleCheckout}
              disabled={cart.length === 0}
              className={`w-full py-4 rounded-xl font-mono font-black text-xs tracking-widest flex items-center justify-center gap-2 transition shadow-md ${
                cart.length > 0 
                  ? 'bg-emerald-600 hover:bg-emerald-700 text-white active:scale-98 cursor-pointer shadow-emerald-500/10' 
                  : 'bg-slate-100 text-slate-350 border border-slate-200 cursor-not-allowed shadow-none'
              }`}
            >
              PAY & DISPATCH INVOICE <ArrowRight size={14} />
            </button>
          </div>

        </div>

      </div>

      {/* RECENT HISTORIC GUEST INVOICES VIEW SECTOR */}
      {savedInvoices.length > 0 && (
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-2xs space-y-3.5">
          <div className="flex items-center justify-between">
            <span className="text-[10.5px] text-slate-400 font-mono uppercase font-bold tracking-wider block">Session Tax Invoices Generated</span>
            <span className="text-[9.5px] text-slate-400 font-mono">Real-time persistent</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
            {savedInvoices.map((inv) => (
              <button
                key={inv.id}
                type="button"
                onClick={() => { setActiveInvoice(inv); triggerSound('beep'); }}
                className="p-3 text-left bg-slate-50 hover:bg-emerald-50 hover:border-emerald-250 border border-slate-150 rounded-xl transition flex justify-between items-center group cursor-pointer"
              >
                <div>
                  <span className="text-[10px] font-mono font-bold text-slate-800 group-hover:text-emerald-750 block">{inv.id}</span>
                  <span className="text-[8.5px] text-slate-400 font-mono block mt-0.5">
                    {inv.timestamp.replace('T', ' ').substring(11, 16)} UTC &bull; {inv.items.reduce((acc, current) => acc + current.quantity, 0)} units
                  </span>
                  <span className="text-[9.5px] text-slate-500 font-medium block truncate max-w-[150px] mt-1">Cust: {inv.customerName}</span>
                </div>
                <div className="text-right">
                  <span className="text-[11.5px] font-bold font-mono text-emerald-800">₹{inv.total}</span>
                  <span className="bg-emerald-100 text-emerald-800 text-[7.5px] font-mono font-black uppercase px-1 py-0.5 rounded block mt-1 tracking-wider">PAID</span>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* LIGHTBOX MODAL: TAX RECEIPT INVOICE COMPLIANT PRINTABLE */}
      {activeInvoice && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in" id="invoice-lightbox">
          
          <div className="bg-white rounded-2xl w-full max-w-lg shadow-2xl border border-slate-200 overflow-hidden flex flex-col justify-between max-h-[90vh]">
            
            {/* Modal Header */}
            <div className="bg-slate-50 px-6 py-4 border-b border-slate-200 flex items-center justify-between">
              <div className="flex items-center gap-2 text-emerald-850">
                <Receipt size={16} />
                <span className="text-xs font-mono font-bold uppercase tracking-wide">COMPLIANT TAX INVOICE RECEIPT</span>
              </div>
              <button
                type="button"
                onClick={() => setActiveInvoice(null)}
                className="text-slate-400 hover:text-slate-600 font-mono font-black text-xs uppercase cursor-pointer"
              >
                CLOSE
              </button>
            </div>

            {/* Printable core content wrapper */}
            <div className="p-6 overflow-y-auto space-y-6" id="printable-gst-receipt">
              
              {/* Brand Letterhead */}
              <div className="text-center space-y-1">
                <span className="w-9 h-9 rounded-xl bg-emerald-600 text-white font-black text-lg shadow-xs inline-flex items-center justify-center mr-1">
                  FS
                </span>
                <h3 className="text-slate-800 font-bold text-base tracking-tight mt-1.5">FreshStock Hub Node POS</h3>
                <p className="text-[9.5px] text-slate-450 font-mono uppercase tracking-widest font-semibold block">Store Dispatch #Z-90372 (HUB NORTH)</p>
                <p className="text-[9px] text-slate-400 font-mono">100% Client-Authorized Inventory System • Live Cloud Ledger</p>
              </div>

              {/* Invoice Meta Grid */}
              <div className="grid grid-cols-2 gap-4 bg-slate-50 border border-slate-150 p-3.5 rounded-xl font-mono text-[10px] text-slate-655">
                <div>
                  <span className="text-slate-400 uppercase font-bold text-[8.5px] block font-mono">TRANSACTION REF ID</span>
                  <span className="font-bold text-slate-800 font-mono">{activeInvoice.id}</span>
                </div>
                <div>
                  <span className="text-slate-400 uppercase font-bold text-[8.5px] block font-mono">DISPATCH DATE / TIME</span>
                  <span className="text-slate-800 font-mono">
                    {activeInvoice.timestamp.replace('T', ' ').substring(0, 19)} UTC
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 uppercase font-bold text-[8.5px] block font-mono">AUTHENTICATING CLERK</span>
                  <span className="text-slate-800 font-mono font-semibold">Store Node #90372</span>
                </div>
                <div>
                  <span className="text-slate-400 uppercase font-bold text-[8.5px] block font-mono font-bold">DELIVERY CLIENT TARGET</span>
                  <span className="text-slate-800 font-mono font-bold">{activeInvoice.customerName}</span>
                </div>
              </div>

              {/* Table of items */}
              <div className="space-y-2">
                <span className="text-[9px] text-slate-400 uppercase font-bold tracking-wider block font-mono">Billed Articles List</span>
                
                <div className="divide-y divide-slate-150 border-y border-slate-200">
                  {activeInvoice.items.map((item, idx) => (
                    <div key={idx} className="py-2.5 flex items-center justify-between text-xs">
                      <div className="min-w-0 pr-4">
                        <span className="text-[9px] font-mono font-bold text-slate-400 block uppercase">{item.brand}</span>
                        <h5 className="font-bold text-slate-800 truncate leading-tight">{item.name}</h5>
                      </div>
                      <div className="text-right flex-shrink-0 font-mono">
                        <span className="text-slate-500">{item.quantity} x ₹{item.price}</span>
                        <span className="font-bold text-slate-800 block">₹{item.price * item.quantity}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Tax Receipts Computations */}
              <div className="space-y-1.5 text-xs font-mono pt-2 border-t border-dashed border-slate-200">
                <div className="flex justify-between text-slate-550">
                  <span>Gross Subtotal</span>
                  <span>₹{activeInvoice.subtotal}</span>
                </div>
                
                {activeInvoice.discount > 0 && (
                  <div className="flex justify-between text-emerald-705 font-bold">
                    <span>In-App Event Discount</span>
                    <span>- ₹{activeInvoice.discount}</span>
                  </div>
                )}

                <div className="flex justify-between text-slate-550">
                  <span>Unified Central GST (9%)</span>
                  <span>₹{Math.round(activeInvoice.tax / 2)}</span>
                </div>

                <div className="flex justify-between text-slate-550">
                  <span>Unified State GST (9%)</span>
                  <span>₹{Math.round(activeInvoice.tax / 2)}</span>
                </div>

                <div className="flex justify-between text-slate-800 font-bold text-sm pt-2 border-t border-slate-150">
                  <span>GRAND TOTAL PAID</span>
                  <span className="text-emerald-700">₹{activeInvoice.total}</span>
                </div>
              </div>

              {/* Paid seal stamping */}
              <div className="pt-4 flex flex-col items-center justify-center space-y-1">
                <div className="border-2 border-emerald-600 rounded-full text-emerald-600 px-6 py-1.5 text-xs font-mono font-black tracking-widest uppercase rotate-[-2deg] flex items-center gap-1">
                  <CheckCircle size={14} className="stroke-[3]" /> SECURE LIVE PAID
                </div>
                <span className="text-[8.5px] text-slate-400 font-mono font-semibold pt-1">FreshStock Operations Sync Compliant</span>
              </div>

            </div>

            {/* Print trigger footer action bar */}
            <div className="bg-slate-50 p-4 border-t border-slate-200/60 flex gap-3 text-xs font-mono font-bold shadow-2xs">
              <button
                type="button"
                onClick={() => {
                  window.print();
                }}
                className="flex-1 bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 py-3 rounded-xl flex items-center justify-center gap-1.5 transition shadow-2xs cursor-pointer"
              >
                <Printer size={13} /> PRINT TAX RECEIPT
              </button>
              <button
                type="button"
                onClick={() => setActiveInvoice(null)}
                className="flex-1 bg-emerald-600 hover:bg-emerald-705 text-white py-3 rounded-xl flex items-center justify-center gap-1.5 transition shadow-sm cursor-pointer"
              >
                NEW TRANSACTION <PlusCircle size={13} />
              </button>
            </div>

          </div>

        </div>
      )}

    </div>
  );
}
