import { useState, useMemo } from 'react';
import { Product, InventoryAlert } from '../types';
import { ShieldAlert, AlertTriangle, CheckCircle, TrendingUp, SlidersHorizontal, ArrowDownWideNarrow, Zap, RefreshCw, Layers } from 'lucide-react';
import { motion } from 'motion/react';

interface InventoryAlertsProps {
  products: Product[];
  alerts: InventoryAlert[];
  onRestockMultiple: (items: { id: string; quantity: number }[]) => void;
  onUpdateStock: (productId: string, newStock: number) => void;
}

export default function InventoryAlerts({ products, alerts, onRestockMultiple, onUpdateStock }: InventoryAlertsProps) {
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [batchRestockQty, setBatchRestockQty] = useState(25);
  const [filterSeverity, setFilterSeverity] = useState<'all' | 'out_of_stock' | 'low'>('all');

  // Compute Warehouse Stock Health KPIs
  const kpis = useMemo(() => {
    const total = products.length;
    const outOfStock = products.filter(p => p.stock === 0).length;
    const lowStock = products.filter(p => p.stock > 0 && p.stock <= p.minThreshold).length;
    const healthy = total - outOfStock - lowStock;
    const healthPercentage = parseFloat(((healthy / total) * 100).toFixed(1));
    const totalInventoryItems = products.reduce((sum, p) => sum + p.stock, 0);

    return {
      total,
      outOfStock,
      lowStock,
      healthy,
      healthPercentage,
      totalInventoryItems
    };
  }, [products]);

  // Unique categories in alerts
  const categoriesInAlert = useMemo(() => {
    const cats = new Set(alerts.map(a => a.category));
    return ['all', ...Array.from(cats)];
  }, [alerts]);

  // Filtered Alert rows
  const filteredAlerts = useMemo(() => {
    return alerts.filter(alert => {
      const matchCat = selectedCategory === 'all' || alert.category === selectedCategory;
      const matchSev = filterSeverity === 'all' || alert.severity === filterSeverity;
      return matchCat && matchSev;
    });
  }, [alerts, selectedCategory, filterSeverity]);

  // Trigger global Automated Reorder Restocking for ALL warning items
  const handleBatchRestock = () => {
    if (filteredAlerts.length === 0) return;
    
    // Create reorder schedule: for each alerting item, reorder the difference or a fixed set quantity
    const itemsToRestock = filteredAlerts.map(alert => ({
      id: alert.productId,
      // Restock to safety threshold + batch choice
      quantity: batchRestockQty
    }));
    
    onRestockMultiple(itemsToRestock);
  };

  return (
    <div className="space-y-6" id="alerts-control-panel-wrapper">
      
      {/* SECTION: KPI SUMMARY METRIC CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4" id="kpi-metric-cards">
        
        {/* KPI: OUT OF STOCK */}
        <div className="bg-white border border-slate-200/80 rounded-2xl p-5 flex items-center justify-between shadow-xs">
          <div>
            <span className="text-[10px] text-slate-400 font-bold uppercase font-mono block">Out Of Stock</span>
            <span className="text-3xl font-mono font-bold text-red-600 mt-1 block">
              {kpis.outOfStock}
            </span>
            <span className="text-[10px] text-red-600 font-mono mt-1 px-1.5 py-0.5 rounded bg-red-50 border border-red-100 inline-block">
              ⚠️ Critical Outage Row
            </span>
          </div>
          <div className="w-12 h-12 rounded-xl bg-red-50 border border-red-150 flex items-center justify-center text-red-500">
            <ShieldAlert size={22} className="animate-pulse" />
          </div>
        </div>

        {/* KPI: LOW STOCK WARNINGS */}
        <div className="bg-white border border-slate-200/80 rounded-2xl p-5 flex items-center justify-between shadow-xs">
          <div>
            <span className="text-[10px] text-slate-400 font-bold uppercase font-mono block">Low Stock Warnings</span>
            <span className="text-3xl font-mono font-bold text-amber-600 mt-1 block">
              {kpis.lowStock}
            </span>
            <span className="text-[10px] text-amber-600 font-mono mt-1 px-1.5 py-0.5 rounded bg-amber-50 border border-amber-100 inline-block font-medium">
              ⚡ Safe limit breached
            </span>
          </div>
          <div className="w-12 h-12 rounded-xl bg-amber-50 border border-amber-150 flex items-center justify-center text-amber-500">
            <AlertTriangle size={22} />
          </div>
        </div>

        {/* KPI: CAT HEALTH INDEX */}
        <div className="bg-white border border-slate-200/80 rounded-2xl p-5 flex items-center justify-between shadow-xs">
          <div>
            <span className="text-[10px] text-slate-400 font-bold uppercase font-mono block">Stock Health Index</span>
            <span className="text-3xl font-mono font-bold text-emerald-700 mt-1 block">
              {kpis.healthPercentage}%
            </span>
            <span className="text-[10px] text-emerald-700 font-mono mt-1 px-1.5 py-0.5 rounded bg-emerald-50 border border-emerald-100 inline-block font-medium">
              ★ {kpis.healthy} of {kpis.total} items safe
            </span>
          </div>
          <div className="w-12 h-12 rounded-xl bg-emerald-50 border border-emerald-150 flex items-center justify-center text-emerald-700">
            <CheckCircle size={22} />
          </div>
        </div>

        {/* KPI: WAREHOUSE VOLUME */}
        <div className="bg-white border border-slate-200/80 rounded-2xl p-5 flex items-center justify-between shadow-xs">
          <div>
            <span className="text-[10px] text-slate-400 font-bold uppercase font-mono block">Total Units In stock</span>
            <span className="text-3xl font-mono font-bold text-slate-800 mt-1 block font-mono">
              {kpis.totalInventoryItems.toLocaleString()}
            </span>
            <span className="text-[10px] text-slate-500 font-mono mt-1 px-1.5 py-0.5 rounded bg-slate-50 border border-slate-150 inline-block font-medium">
              Seeded Catalog Database
            </span>
          </div>
          <div className="w-12 h-12 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-center text-slate-600">
            <TrendingUp size={20} />
          </div>
        </div>
      </div>

      {/* AUTOMATED RESTOCK DISPATCH SHUTTLE */}
      <div className="bg-emerald-950 border border-emerald-900 rounded-2xl p-6 shadow-md flex flex-col md:flex-row md:items-center md:justify-between gap-6" id="automated_batch_replenisher">
        <div className="max-w-xl">
          <div className="flex items-center gap-2 text-emerald-450 mb-1">
            <Zap size={18} className="animate-bounce text-emerald-400" />
            <h3 className="font-bold text-sm tracking-wide uppercase font-mono text-emerald-200">Automated Inventory Replenishment Hub</h3>
          </div>
          <p className="text-emerald-100/80 text-xs leading-relaxed">
            Eliminate critical outages automatically. Choose a replenishment volume below and dispatch instant restock actions across all <strong className="text-emerald-400 font-semibold">{filteredAlerts.length} listing warnings</strong> matching your filter configuration.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 bg-emerald-900/60 border border-emerald-850 p-3 rounded-xl min-w-[280px]">
          <div>
            <span className="text-[9px] text-emerald-300 font-mono uppercase block mb-1">Restock Units/Item</span>
            <div className="flex items-center gap-1">
              {[15, 25, 50, 100].map((qty) => (
                <button
                  type="button"
                  key={qty}
                  onClick={() => setBatchRestockQty(qty)}
                  className={`px-2.5 py-1 text-2xs font-mono rounded font-bold transition-all ${batchRestockQty === qty ? 'bg-emerald-500 text-slate-950' : 'bg-emerald-900/80 text-emerald-250 hover:bg-emerald-900 hover:text-white'}`}
                >
                  +{qty}
                </button>
              ))}
            </div>
          </div>

          <button
            type="button"
            disabled={filteredAlerts.length === 0}
            onClick={handleBatchRestock}
            className={`flex-1 py-2 px-4 rounded-lg text-xs font-bold font-mono tracking-wider shadow-sm transition-all flex items-center justify-center gap-1.5 ${
              filteredAlerts.length === 0 
                ? 'bg-emerald-900/40 border border-emerald-850 text-emerald-400/50 cursor-not-allowed' 
                : 'bg-emerald-500 hover:bg-emerald-400 text-slate-950 active:scale-95 cursor-pointer'
            }`}
          >
            <RefreshCw size={12} className="animate-spin-slow" /> DISPATCH RESTOCK
          </button>
        </div>
      </div>

      {/* FILTER CONTROLS */}
      <div className="bg-white border border-slate-200/80 p-4 rounded-2xl flex flex-wrap gap-4 items-center justify-between shadow-xs">
        <div className="flex flex-wrap items-center gap-2">
          {/* Severity toggle */}
          <div className="flex bg-slate-50 p-1 rounded-xl border border-slate-200/60 text-2xs font-mono">
            {(['all', 'out_of_stock', 'low'] as const).map(sev => (
              <button
                type="button"
                key={sev}
                onClick={() => setFilterSeverity(sev)}
                className={`px-3 py-1 rounded-lg transition-colors capitalize ${filterSeverity === sev ? 'bg-white text-emerald-700 font-bold shadow-xs' : 'text-slate-400 hover:text-slate-650'}`}
              >
                {sev === 'all' ? 'All Alerts' : sev === 'out_of_stock' ? 'Out of Stock' : 'Low Stock'}
              </button>
            ))}
          </div>

          {/* Category Filter */}
          <div className="flex items-center gap-1">
            <SlidersHorizontal size={12} className="text-slate-450 ml-1" />
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="bg-white border border-slate-200 rounded-xl text-2xs font-mono py-1.5 px-3 text-slate-700 focus:outline-none focus:border-emerald-600 capitalize cursor-pointer font-medium"
            >
              <option value="all">Every Category ({alerts.length})</option>
              {categoriesInAlert.filter(c => c !== 'all').map(catId => (
                <option key={catId} value={catId}>{catId.replace('-', ' ')}</option>
              ))}
            </select>
          </div>
        </div>

        <span className="text-[10px] text-slate-400 font-mono font-semibold uppercase tracking-wider">
          Showing {filteredAlerts.length} alert records
        </span>
      </div>

      {/* LIST OF THREAT ALERT RECORDS */}
      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-xs" id="threat_alerts_table_housing">
        {filteredAlerts.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse font-sans">
              <thead>
                <tr className="bg-slate-50/70 border-b border-slate-200 text-[10px] font-mono uppercase tracking-wider text-slate-500">
                  <th className="py-3.5 px-5 font-semibold">Product Name</th>
                  <th className="py-3.5 px-5 font-semibold">Category</th>
                  <th className="py-3.5 px-5 font-semibold text-center">Status Label</th>
                  <th className="py-3.5 px-5 font-semibold text-center">Shelf Stock</th>
                  <th className="py-3.5 px-5 font-semibold text-center">Trigger Limit</th>
                  <th className="py-3.5 px-5 font-semibold text-right">Quick Restock Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {filteredAlerts.map((alert) => {
                  const prod = products.find(p => p.id === alert.productId);
                  return (
                    <tr 
                      key={alert.id} 
                      className="hover:bg-slate-50/40 transition-colors"
                      id={`alert-row-${alert.productId}`}
                    >
                      {/* Name */}
                      <td className="py-4 px-5 font-medium text-slate-800">
                        <div>
                          <span className="text-slate-800 font-semibold text-[13px] block leading-snug">
                            {alert.productName}
                          </span>
                          <span className="text-[10px] text-slate-405 font-mono mt-0.5 block">
                            Database ID: {alert.productId} • Code: {prod?.barcode}
                          </span>
                        </div>
                      </td>

                      {/* Category */}
                      <td className="py-4 px-5">
                        <span className="text-slate-500 font-mono capitalize">
                          {alert.category.replace('-', ' ')}
                        </span>
                      </td>

                      {/* Status */}
                      <td className="py-4 px-5 text-center">
                        {alert.currentStock === 0 ? (
                          <span className="bg-red-50 border border-red-150 text-red-600 text-[9px] font-mono font-bold px-2 py-0.5 rounded uppercase inline-flex items-center gap-1">
                            ⚠️ Out of Stock
                          </span>
                        ) : (
                          <span className="bg-amber-50 border border-amber-150 text-amber-600 text-[9px] font-mono font-bold px-2 py-0.5 rounded uppercase inline-flex items-center gap-1">
                            ⚡ Warning Low
                          </span>
                        )}
                      </td>

                      {/* Stock */}
                      <td className="py-4 px-5 text-center font-mono font-bold">
                        <span className={alert.currentStock === 0 ? 'text-red-600' : 'text-amber-600'}>
                          {alert.currentStock}
                        </span>
                        <span className="text-slate-400 text-[10px] font-normal ml-0.5">left</span>
                      </td>

                      {/* Threshold */}
                      <td className="py-4 px-5 text-center font-mono text-slate-500 font-medium font-bold">
                        {alert.minThreshold} <span className="text-slate-400 text-[10px] font-normal">units</span>
                      </td>

                      {/* Quick Restock triggers */}
                      <td className="py-4 px-5 text-right font-medium">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => onUpdateStock(alert.productId, alert.currentStock + 10)}
                            className="bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 text-[10px] font-mono px-2.5 py-1 rounded-lg transition-all font-semibold shadow-2xs"
                            title="Add 10 instantly"
                          >
                            +10
                          </button>
                          <button
                            type="button"
                            onClick={() => onUpdateStock(alert.productId, alert.currentStock + 30)}
                            className="bg-emerald-50 hover:bg-emerald-600 hover:text-white border border-emerald-200/80 text-emerald-700 text-[10px] font-mono px-2.5 py-1 rounded-lg transition-all font-bold shadow-2xs"
                            title="Add 30 instantly"
                          >
                            +30
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-16 bg-white flex flex-col items-center">
            <div className="w-16 h-16 rounded-full bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-600 mb-4 shadow-[0_4px_12px_rgba(16,185,129,0.1)]">
              <CheckCircle size={28} />
            </div>
            <h4 className="text-slate-800 font-bold text-normal mb-1">Stock Level Fully Optimized</h4>
            <p className="text-slate-500 text-xs max-w-sm mx-auto leading-relaxed">
              Congratulations! All 1,000 grocery items in the database are currently above safety thresholds. There are zero inventory shortages at this time.
            </p>
          </div>
        )}
      </div>

    </div>
  );
}
