import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Zap, Search, ChevronDown, LayoutDashboard, Download, MapPin,
  ArrowRightLeft, ShoppingCart, Package, Truck, FileText, Box, RefreshCcw,
  Activity, CheckCircle2, AlertTriangle, Clock, Terminal,
  UserCircle2, Moon, Sun, ShieldAlert
} from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts';

// --- MOCK DATA & CONSTANTS ---
const CLIENTS = ['All Clients', 'Client A', 'Client B', 'Client C'];

const MODULES = [
  { name: 'Dashboard', icon: LayoutDashboard, id: 'dashboard' },
  { name: 'Receiving/Put-away', icon: Download, id: 'receiving' },
  { name: 'Location Mgmt', icon: MapPin, id: 'location' },
  { name: 'Sorting', icon: ArrowRightLeft, id: 'sorting' },
  { name: 'Picking', icon: ShoppingCart, id: 'picking' },
  { name: 'Packing', icon: Package, id: 'packing' },
  { name: 'Loading', icon: Truck, id: 'loading' },
  { name: 'Invoicing/Dispatch', icon: FileText, id: 'invoicing' },
  { name: 'Movement/Storage', icon: Box, id: 'movement' },
  { name: 'Reconciliation', icon: RefreshCcw, id: 'reconciliation' },
];

const INITIAL_INVENTORY = [
  { id: 'INV-001', sku: 'SKU-892', desc: 'Quantum Processors', client: 'Client A', loc: 'Aisle 4, Bin 2', expected: 500, actual: 498, status: 'Mismatch' },
  { id: 'INV-002', sku: 'SKU-104', desc: 'Thermal Paste Tubes', client: 'Client B', loc: 'Aisle 1, Bin 9', expected: 1200, actual: 1200, status: 'Verified' },
  { id: 'INV-003', sku: 'SKU-553', desc: 'Optical Sensors', client: 'Client A', loc: 'Zone 7, Bin 1', expected: 350, actual: 350, status: 'Verified' },
  { id: 'INV-004', sku: 'SKU-991', desc: 'Lithium Cells', client: 'Client C', loc: 'Dock B, Staging', expected: 8000, actual: 7950, status: 'Mismatch' },
  { id: 'INV-005', sku: 'SKU-220', desc: 'Titanium Casings', client: 'Client B', loc: 'Aisle 9, Bin 4', expected: 150, actual: 150, status: 'Verified' },
  { id: 'INV-006', sku: 'SKU-412', desc: 'LED Arrays', client: 'Client C', loc: 'Aisle 2, Bin 8', expected: 400, actual: 400, status: 'Verified' },
  { id: 'INV-007', sku: 'SKU-888', desc: 'Cooling Fans', client: 'Client A', loc: 'Zone 3, Bin 2', expected: 900, actual: 885, status: 'Mismatch' },
];

const INITIAL_KANBAN = [
  { id: 'ORD-901', client: 'Client A', status: 'Awaiting Pick', items: 45, priority: 'High' },
  { id: 'ORD-902', client: 'Client B', status: 'Awaiting Pick', items: 12, priority: 'Normal' },
  { id: 'ORD-903', client: 'Client A', status: 'Packed', items: 128, priority: 'Normal' },
  { id: 'ORD-904', client: 'Client C', status: 'Packed', items: 5, priority: 'Low' },
  { id: 'ORD-905', client: 'Client B', status: 'Freight Scheduled', items: 88, priority: 'High' },
  { id: 'ORD-906', client: 'Client C', status: 'Freight Scheduled', items: 34, priority: 'Normal' },
  { id: 'ORD-907', client: 'Client A', status: 'Dispatched', items: 500, priority: 'Normal' },
];

const BIN_CAPACITY_DATA = [
  { name: 'Zone 1', 'Client A': 4000, 'Client B': 2400, 'Client C': 2400, Available: 1200 },
  { name: 'Zone 2', 'Client A': 3000, 'Client B': 1398, 'Client C': 2210, Available: 3392 },
  { name: 'Zone 3', 'Client A': 2000, 'Client B': 9800, 'Client C': 2290, Available: 910 },
  { name: 'Zone 4', 'Client A': 2780, 'Client B': 3908, 'Client C': 2000, Available: 1312 },
  { name: 'Zone 5', 'Client A': 1890, 'Client B': 4800, 'Client C': 2181, Available: 1129 },
];

// --- COMPONENTS ---

const Header = ({ 
  selectedClient, 
  setSelectedClient, 
  isDarkMode, 
  setIsDarkMode,
  activeModule,
  setActiveModule
}: { 
  selectedClient: string, 
  setSelectedClient: (c: string) => void,
  isDarkMode: boolean,
  setIsDarkMode: (d: boolean) => void,
  activeModule: string,
  setActiveModule: (id: string) => void
}) => (
  <header className="bg-white dark:bg-slate-900 border-b border-gray-200 dark:border-slate-800 sticky top-0 z-50 transition-colors duration-300">
    {/* Tier 1: Top Bar */}
    <div className="flex items-center justify-between px-6 h-16">
      {/* Logo */}
      <div className="flex items-center gap-3 w-64 shrink-0">
        <div className="p-1.5 bg-blue-100 dark:bg-blue-900/30 rounded-md border border-blue-200 dark:border-blue-800">
          <Zap className="w-5 h-5 text-blue-600 dark:text-blue-400" />
        </div>
        <span className="text-gray-900 dark:text-white font-bold tracking-widest text-lg">RRK WMS</span>
      </div>

      {/* Global Search */}
      <div className="flex-1 max-w-2xl mx-8 relative group hidden md:block">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 dark:text-gray-500 group-focus-within:text-blue-600 dark:group-focus-within:text-blue-400 transition-colors" />
        <input 
          type="text" 
          placeholder="Global Search: SKU, PO, or Lot Number..." 
          className="w-full bg-gray-50 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-full py-2 pl-10 pr-4 text-sm text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:border-blue-500 dark:focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all shadow-sm dark:shadow-none"
        />
        <div className="absolute right-3 top-1/2 -translate-y-1/2 flex gap-1">
          <kbd className="px-1.5 py-0.5 rounded bg-white dark:bg-slate-700 border border-gray-200 dark:border-slate-600 text-[10px] text-gray-500 dark:text-gray-400 font-mono shadow-sm">⌘</kbd>
          <kbd className="px-1.5 py-0.5 rounded bg-white dark:bg-slate-700 border border-gray-200 dark:border-slate-600 text-[10px] text-gray-500 dark:text-gray-400 font-mono shadow-sm">K</kbd>
        </div>
      </div>

      {/* Right Actions */}
      <div className="flex items-center gap-4 shrink-0">
        {/* Theme Toggle */}
        <button 
          onClick={() => setIsDarkMode(!isDarkMode)}
          className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-slate-800 text-gray-600 dark:text-gray-300 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500"
          aria-label="Toggle Dark Mode"
        >
          {isDarkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
        </button>

        {/* Live Sync Indicator */}
        <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800/50">
          <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shadow-[0_0_8px_rgba(16,185,129,0.6)]" />
          <span className="text-emerald-700 dark:text-emerald-400 text-[10px] font-bold tracking-widest uppercase">Live Sync</span>
        </div>

        {/* Client Dropdown */}
        <div className="relative hidden sm:block">
          <select 
            value={selectedClient}
            onChange={(e) => setSelectedClient(e.target.value)}
            className="appearance-none bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-lg py-1.5 pl-3 pr-8 text-xs font-medium text-gray-700 dark:text-gray-200 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 cursor-pointer hover:bg-gray-50 dark:hover:bg-slate-700 transition-colors shadow-sm"
          >
            {CLIENTS.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
          <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-3 h-3 text-gray-400 pointer-events-none" />
        </div>

        <div className="h-6 w-px bg-gray-200 dark:bg-slate-700 hidden sm:block" />

        {/* Profile */}
        <div className="flex items-center gap-3 cursor-pointer group">
          <div className="text-right hidden md:block">
            <div className="text-xs font-bold text-gray-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">Welcome, Lokesh Gangaputra</div>
            <div className="text-[10px] text-gray-500 dark:text-gray-400 font-mono">System Admin</div>
          </div>
          <div className="w-8 h-8 rounded-full bg-blue-100 dark:bg-slate-700 flex items-center justify-center border border-blue-200 dark:border-slate-600 text-blue-600 dark:text-blue-400">
            <UserCircle2 className="w-5 h-5" />
          </div>
        </div>
      </div>
    </div>

    {/* Tier 2: Horizontal Menu */}
    <div className="px-6 border-t border-gray-100 dark:border-slate-800/50 bg-gray-50/50 dark:bg-slate-900/50">
      <nav className="flex items-center gap-1 overflow-x-auto custom-scrollbar py-2">
        {MODULES.map((item) => {
          const isActive = activeModule === item.id;
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              onClick={() => setActiveModule(item.id)}
              className={`
                flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-all duration-200 whitespace-nowrap
                ${isActive 
                  ? 'bg-blue-600 text-white shadow-sm' 
                  : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-slate-800 hover:text-gray-900 dark:hover:text-white'}
              `}
            >
              <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-gray-400 dark:text-gray-500'}`} />
              {item.name}
            </button>
          );
        })}
      </nav>
    </div>
  </header>
);

// --- TAB VIEWS ---

const TabOverview = ({ selectedClient, liveFeed }: { selectedClient: string, liveFeed: any[] }) => {
  const accuracy = selectedClient === 'All Clients' ? 99.9 : selectedClient === 'Client A' ? 99.7 : selectedClient === 'Client B' ? 100 : 99.8;
  const processing = selectedClient === 'All Clients' ? 50 : selectedClient === 'Client A' ? 42 : selectedClient === 'Client B' ? 65 : 48;
  const dispatches = selectedClient === 'All Clients' ? 142 : selectedClient === 'Client A' ? 56 : selectedClient === 'Client B' ? 34 : 52;
  const grns = selectedClient === 'All Clients' ? 18 : selectedClient === 'Client A' ? 5 : selectedClient === 'Client B' ? 8 : 5;

  const chartData = useMemo(() => {
    if (selectedClient === 'All Clients') return BIN_CAPACITY_DATA;
    return BIN_CAPACITY_DATA.map(d => ({
      name: d.name,
      [selectedClient]: d[selectedClient as keyof typeof d],
      Available: d.Available + (d['Client A'] as number) + (d['Client B'] as number) + (d['Client C'] as number) - (d[selectedClient as keyof typeof d] as number)
    }));
  }, [selectedClient]);

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
      className="flex flex-col gap-6"
    >
      {/* Top Row: Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-xl bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 shadow-sm flex flex-col justify-between">
          <div className="flex justify-between items-start mb-2">
            <div className="text-sm font-medium text-gray-600 dark:text-gray-400">Inventory Accuracy</div>
            <Activity className="w-4 h-4 text-blue-600 dark:text-blue-400" />
          </div>
          <div className="text-3xl font-bold text-gray-900 dark:text-white">{accuracy}%</div>
          <div className="mt-2 text-xs text-emerald-600 dark:text-emerald-400 flex items-center gap-1"><CheckCircle2 className="w-3 h-3" /> +0.2% from last week</div>
        </div>
        <div className="p-5 rounded-xl bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 shadow-sm flex flex-col justify-between">
          <div className="flex justify-between items-start mb-2">
            <div className="text-sm font-medium text-gray-600 dark:text-gray-400">Orders Processing</div>
            <Zap className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
          </div>
          <div className="text-3xl font-bold text-gray-900 dark:text-white">{processing}% <span className="text-base text-gray-500 dark:text-gray-400 font-normal">faster</span></div>
          <div className="mt-2 text-xs text-gray-500 dark:text-gray-400 flex items-center gap-1"><Clock className="w-3 h-3" /> Avg cycle time: 12m 45s</div>
        </div>
        <div className="p-5 rounded-xl bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 shadow-sm flex flex-col justify-between">
          <div className="flex justify-between items-start mb-2">
            <div className="text-sm font-medium text-gray-600 dark:text-gray-400">Active Dispatches</div>
            <Truck className="w-4 h-4 text-blue-600 dark:text-blue-400" />
          </div>
          <div className="text-3xl font-bold text-gray-900 dark:text-white">{dispatches}</div>
          <div className="mt-2 text-xs text-amber-600 dark:text-amber-400 flex items-center gap-1"><AlertTriangle className="w-3 h-3" /> 2 delayed routes</div>
        </div>
        <div className="p-5 rounded-xl bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 shadow-sm flex flex-col justify-between">
          <div className="flex justify-between items-start mb-2">
            <div className="text-sm font-medium text-gray-600 dark:text-gray-400">Open GRNs</div>
            <FileText className="w-4 h-4 text-blue-600 dark:text-blue-400" />
          </div>
          <div className="text-3xl font-bold text-gray-900 dark:text-white">{grns}</div>
          <div className="mt-2 text-xs text-gray-500 dark:text-gray-400 flex items-center gap-1"><Download className="w-3 h-3" /> Awaiting put-away</div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Chart */}
        <div className="col-span-1 lg:col-span-2 p-6 rounded-xl bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 shadow-sm">
          <div className="text-base font-bold text-gray-900 dark:text-white mb-6 flex items-center justify-between">
            <span>Bin Capacity vs. Available Space</span>
            <span className="text-[10px] font-mono text-gray-500 dark:text-gray-400 bg-gray-100 dark:bg-slate-700 px-2 py-1 rounded border border-gray-200 dark:border-slate-600">LIVE DATA</span>
          </div>
          <div className="h-[350px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="currentColor" className="text-gray-200 dark:text-slate-700" vertical={false} />
                <XAxis dataKey="name" stroke="currentColor" className="text-gray-500 dark:text-gray-400" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="currentColor" className="text-gray-500 dark:text-gray-400" fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: 'var(--tooltip-bg)', borderColor: 'var(--tooltip-border)', borderRadius: '8px', color: 'var(--tooltip-text)' }}
                  itemStyle={{ fontSize: '13px' }}
                  labelStyle={{ fontWeight: 'bold', marginBottom: '4px', fontSize: '13px' }}
                  cursor={{ fill: 'rgba(156, 163, 175, 0.1)' }}
                />
                <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '20px' }} iconType="circle" />
                {selectedClient === 'All Clients' || selectedClient === 'Client A' ? <Bar dataKey="Client A" stackId="a" fill="#2563eb" /> : null}
                {selectedClient === 'All Clients' || selectedClient === 'Client B' ? <Bar dataKey="Client B" stackId="a" fill="#10b981" /> : null}
                {selectedClient === 'All Clients' || selectedClient === 'Client C' ? <Bar dataKey="Client C" stackId="a" fill="#f59e0b" /> : null}
                <Bar dataKey="Available" stackId="a" fill="#e5e7eb" className="dark:fill-slate-700" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Terminal Feed */}
        <div className="col-span-1 p-6 rounded-xl bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 shadow-sm flex flex-col h-[450px]">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Terminal className="w-5 h-5 text-blue-600 dark:text-blue-400" />
              <span className="text-base font-bold text-gray-900 dark:text-white">Live Scan Feed</span>
            </div>
            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
          </div>
          <div className="flex-1 overflow-y-auto custom-scrollbar pr-2 space-y-3">
            <AnimatePresence initial={false}>
              {liveFeed.map((feed) => (
                <motion.div 
                  key={feed.id}
                  initial={{ opacity: 0, x: -20, height: 0 }}
                  animate={{ opacity: 1, x: 0, height: 'auto' }}
                  className="text-xs p-3 rounded-lg bg-gray-50 dark:bg-slate-700/50 border border-gray-100 dark:border-slate-700"
                >
                  <div className="flex justify-between text-gray-500 dark:text-gray-400 mb-1 font-mono text-[10px]">
                    <span>{feed.time}</span>
                    <span className="font-bold text-blue-600 dark:text-blue-400">{feed.client}</span>
                  </div>
                  <div className="text-gray-700 dark:text-gray-200">
                    <span className="font-bold text-gray-900 dark:text-white">{feed.sku}</span> {feed.action} <span className="font-medium text-gray-900 dark:text-white">{feed.loc}</span>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

const TabDispatch = ({ selectedClient }: { selectedClient: string }) => {
  const columns = ['Awaiting Pick', 'Packed', 'Freight Scheduled', 'Dispatched'];
  
  const filteredKanban = useMemo(() => {
    return INITIAL_KANBAN.filter(item => selectedClient === 'All Clients' || item.client === selectedClient);
  }, [selectedClient]);

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
      className="h-full flex flex-col"
    >
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">Outbound Logistics</h2>
          <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">Manage and track outbound freight orders.</p>
        </div>
        <button className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg transition-colors flex items-center gap-2 shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 dark:focus:ring-offset-slate-900">
          <Truck className="w-4 h-4" /> Schedule Freight
        </button>
      </div>

      <div className="flex-1 grid grid-cols-1 md:grid-cols-4 gap-6 overflow-x-auto pb-4">
        {columns.map(col => {
          const items = filteredKanban.filter(k => k.status === col);
          return (
            <div key={col} className="flex flex-col bg-gray-100/50 dark:bg-slate-800/50 rounded-xl border border-gray-200 dark:border-slate-700 p-4 min-w-[280px]">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-bold text-gray-700 dark:text-gray-300">{col}</h3>
                <span className="bg-white dark:bg-slate-700 text-gray-600 dark:text-gray-300 text-xs px-2.5 py-0.5 rounded-full font-medium border border-gray-200 dark:border-slate-600 shadow-sm">{items.length}</span>
              </div>
              <div className="flex flex-col gap-3 flex-1 overflow-y-auto custom-scrollbar pr-1">
                {items.map(item => (
                  <div 
                    key={item.id} 
                    className="p-4 rounded-lg bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 shadow-sm hover:shadow-md hover:border-blue-300 dark:hover:border-blue-500 transition-all cursor-grab active:cursor-grabbing"
                  >
                    <div className="flex justify-between items-start mb-3">
                      <span className="text-sm font-bold text-gray-900 dark:text-white">{item.id}</span>
                      {item.priority === 'High' && (
                        <span className="flex items-center gap-1 text-[10px] font-bold text-red-700 dark:text-red-400 bg-red-50 dark:bg-red-900/20 px-2 py-0.5 rounded border border-red-200 dark:border-red-800/50 uppercase tracking-wider">
                          High Priority
                        </span>
                      )}
                    </div>
                    <div className="flex justify-between items-end">
                      <div className="flex flex-col gap-1">
                        <span className="text-[10px] text-gray-500 dark:text-gray-400 uppercase tracking-wider">Client</span>
                        <span className="text-xs font-medium text-gray-700 dark:text-gray-300">{item.client}</span>
                      </div>
                      <div className="flex flex-col gap-1 text-right">
                        <span className="text-[10px] text-gray-500 dark:text-gray-400 uppercase tracking-wider">Items</span>
                        <span className="text-xs font-bold text-blue-600 dark:text-blue-400">{item.items}</span>
                      </div>
                    </div>
                  </div>
                ))}
                {items.length === 0 && (
                  <div className="flex-1 flex items-center justify-center border-2 border-dashed border-gray-300 dark:border-slate-700 rounded-lg">
                    <span className="text-sm text-gray-500 dark:text-gray-400">No orders</span>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </motion.div>
  );
};

const TabReconciliation = ({ selectedClient }: { selectedClient: string }) => {
  const filteredInventory = useMemo(() => {
    return INITIAL_INVENTORY.filter(item => selectedClient === 'All Clients' || item.client === selectedClient);
  }, [selectedClient]);

  const mismatches = filteredInventory.filter(i => i.status === 'Mismatch').length;

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
      className="h-full flex flex-col"
    >
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">Inventory Exceptions</h2>
          <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">Real-time variance analysis between expected and actual bin counts.</p>
        </div>
        {mismatches > 0 && (
          <button className="px-4 py-2 bg-red-50 dark:bg-red-900/20 hover:bg-red-100 dark:hover:bg-red-900/40 text-red-700 dark:text-red-400 border border-red-200 dark:border-red-800/50 text-sm font-medium rounded-lg transition-colors flex items-center gap-2 focus:outline-none focus:ring-2 focus:ring-red-500">
            <ShieldAlert className="w-4 h-4" /> Auto-Reconcile ({mismatches})
          </button>
        )}
      </div>

      <div className="flex-1 bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-xl shadow-sm overflow-hidden flex flex-col">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 dark:bg-slate-900/50 border-b border-gray-200 dark:border-slate-700">
                <th className="p-4 text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider">SKU</th>
                <th className="p-4 text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider">Description</th>
                <th className="p-4 text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider">Client</th>
                <th className="p-4 text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider">Location</th>
                <th className="p-4 text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider text-right">Expected</th>
                <th className="p-4 text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider text-right">Actual</th>
                <th className="p-4 text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider text-center">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 dark:divide-slate-700">
              {filteredInventory.map((row) => {
                const isMismatch = row.status === 'Mismatch';
                return (
                  <tr key={row.id} className={`hover:bg-gray-50 dark:hover:bg-slate-700/50 transition-colors ${isMismatch ? 'bg-red-50/50 dark:bg-red-900/10' : ''}`}>
                    <td className="p-4 text-sm font-medium text-gray-900 dark:text-white">{row.sku}</td>
                    <td className="p-4 text-sm text-gray-600 dark:text-gray-300">{row.desc}</td>
                    <td className="p-4 text-sm text-gray-600 dark:text-gray-400">{row.client}</td>
                    <td className="p-4 text-sm text-gray-600 dark:text-gray-400">{row.loc}</td>
                    <td className="p-4 text-sm text-gray-600 dark:text-gray-300 text-right">{row.expected}</td>
                    <td className={`p-4 text-sm text-right font-bold flex items-center justify-end gap-2 ${isMismatch ? 'text-red-600 dark:text-red-400' : 'text-gray-900 dark:text-white'}`}>
                      {isMismatch && <AlertTriangle className="w-4 h-4" />}
                      {row.actual}
                    </td>
                    <td className="p-4 text-center">
                      <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium border ${
                        isMismatch 
                          ? 'bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400 border-red-200 dark:border-red-800/50' 
                          : 'bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800/50'
                      }`}>
                        {row.status}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {filteredInventory.length === 0 && (
            <div className="p-12 text-center text-gray-500 dark:text-gray-400 text-sm">No inventory records found for this client.</div>
          )}
        </div>
      </div>
    </motion.div>
  );
};

// --- MAIN APP ---

export default function App() {
  const [isDarkMode, setIsDarkMode] = useState<boolean>(false);
  const [selectedClient, setSelectedClient] = useState<string>('All Clients');
  const [activeModule, setActiveModule] = useState<string>('dashboard');
  const [liveFeed, setLiveFeed] = useState<any[]>([]);

  // Handle Dark Mode Toggle
  useEffect(() => {
    const root = window.document.documentElement;
    if (isDarkMode) {
      root.classList.add('dark');
      // Set CSS variables for Recharts tooltip in dark mode
      root.style.setProperty('--tooltip-bg', '#1e293b'); // slate-800
      root.style.setProperty('--tooltip-border', '#334155'); // slate-700
      root.style.setProperty('--tooltip-text', '#f8fafc'); // slate-50
    } else {
      root.classList.remove('dark');
      // Set CSS variables for Recharts tooltip in light mode
      root.style.setProperty('--tooltip-bg', '#ffffff');
      root.style.setProperty('--tooltip-border', '#e5e7eb'); // gray-200
      root.style.setProperty('--tooltip-text', '#111827'); // gray-900
    }
  }, [isDarkMode]);

  // Simulate incoming WebSockets for Live Feed
  useEffect(() => {
    const actions = ['Verified at', 'Picked from', 'Stowed in', 'Exception at'];
    const skus = ['SKU-102', 'SKU-892', 'SKU-553', 'SKU-991', 'SKU-412'];
    const locs = ['Bin 4', 'Aisle 2', 'Dock B', 'Zone 7', 'Staging Area'];
    const clients = ['Client A', 'Client B', 'Client C'];

    const interval = setInterval(() => {
      const newEvent = {
        id: Math.random().toString(36).substr(2, 9),
        time: new Date().toLocaleTimeString([], { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' }),
        sku: skus[Math.floor(Math.random() * skus.length)],
        action: actions[Math.floor(Math.random() * actions.length)],
        loc: locs[Math.floor(Math.random() * locs.length)],
        client: clients[Math.floor(Math.random() * clients.length)],
      };

      setLiveFeed(prev => {
        const updated = [newEvent, ...prev];
        return updated.slice(0, 15); // Keep last 15
      });
    }, 3000);

    return () => clearInterval(interval);
  }, []);

  // Map sidebar modules to tabs for the prototype
  const renderContent = () => {
    switch (activeModule) {
      case 'dashboard':
        return <TabOverview selectedClient={selectedClient} liveFeed={liveFeed} />;
      case 'invoicing': // Map Invoicing/Dispatch to Kanban
      case 'loading':
        return <TabDispatch selectedClient={selectedClient} />;
      case 'reconciliation':
        return <TabReconciliation selectedClient={selectedClient} />;
      default:
        return (
          <div className="flex-1 flex flex-col items-center justify-center border-2 border-dashed border-gray-200 dark:border-slate-700 rounded-xl bg-gray-50/50 dark:bg-slate-800/30 min-h-[400px]">
            <LayoutDashboard className="w-12 h-12 text-gray-400 dark:text-gray-600 mb-4" />
            <h2 className="text-xl font-bold text-gray-700 dark:text-gray-300">Module Under Construction</h2>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">Select Dashboard, Loading, or Reconciliation for prototype views.</p>
          </div>
        );
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-slate-900 text-gray-900 dark:text-white font-sans selection:bg-blue-200 dark:selection:bg-blue-900 transition-colors duration-300 flex flex-col">
      <Header 
        selectedClient={selectedClient} 
        setSelectedClient={setSelectedClient} 
        isDarkMode={isDarkMode}
        setIsDarkMode={setIsDarkMode}
        activeModule={activeModule}
        setActiveModule={setActiveModule}
      />
      
      <main className="flex-1 p-6 md:p-8 overflow-y-auto custom-scrollbar">
        <div className="max-w-[1600px] mx-auto h-full">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeModule + selectedClient}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="h-full"
            >
              {renderContent()}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}
