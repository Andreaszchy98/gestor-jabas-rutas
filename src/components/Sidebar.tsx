import React, { useState } from 'react';
import { LayoutDashboard, Truck, Users, Map, FileText, Settings, LogOut, Menu, X, Wallet } from 'lucide-react';
import { cn } from '../lib/utils';
import { auth } from '../services/firebase';

interface SidebarProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
  isAdmin?: boolean;
}

export default function Sidebar({ activeTab, onTabChange, isAdmin }: SidebarProps) {
  const [isOpen, setIsOpen] = useState(false);

  const menuItems = [
    { id: 'dashboard', label: 'Monitor', icon: LayoutDashboard },
    { id: 'units', label: 'Unidades', icon: Truck },
    ...(isAdmin ? [
      { id: 'drivers', label: 'Choferes', icon: Users },
      { id: 'routes', label: 'Rutas', icon: Map },
    ] : []),
    { id: 'balances', label: 'Saldos', icon: Wallet },
    { id: 'history', label: 'Historial', icon: FileText },
  ];

  const toggleSidebar = () => setIsOpen(!isOpen);

  return (
    <>
      {/* Mobile Toggle Button */}
      <button 
        onClick={toggleSidebar}
        className="lg:hidden fixed top-6 left-4 z-[60] p-2 bg-slate-900 text-white rounded-lg shadow-lg"
      >
        {isOpen ? <X size={20} /> : <Menu size={20} />}
      </button>

      {/* Backdrop for mobile */}
      {isOpen && (
        <div 
          className="lg:hidden fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-[50]"
          onClick={toggleSidebar}
        />
      )}

      <aside className={cn(
        "w-64 bg-white text-slate-500 h-screen fixed lg:sticky top-0 z-[55] flex flex-col border-r border-slate-200 transition-transform duration-300 ease-in-out",
        isOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
      )}>
        <div className="p-8">
          <h1 className="text-slate-900 font-bold text-2xl tracking-tight">
            LogiJaba <span className="text-emerald-600">Control</span>
          </h1>
          <p className="text-[10px] uppercase tracking-widest font-bold text-slate-400 mt-1">SISTEMA LOGÍSTICO</p>
        </div>

        <nav className="flex-1 px-4 space-y-1">
          {menuItems.map((item) => (
            <button
              key={item.id}
              onClick={() => {
                onTabChange(item.id);
                setIsOpen(false);
              }}
              className={cn(
                "w-full flex items-center gap-3 px-4 py-3 text-sm font-medium transition-all rounded-lg",
                activeTab === item.id 
                  ? "bg-slate-50 text-emerald-600" 
                  : "hover:bg-slate-50 hover:text-slate-900"
              )}
            >
              <item.icon size={18} className={activeTab === item.id ? "text-emerald-600" : "text-slate-400"} />
              {item.label}
            </button>
          ))}
        </nav>

        <div className="p-6 border-t border-slate-100 space-y-1">
          <button 
            onClick={() => {
              onTabChange('settings');
              setIsOpen(false);
            }}
            className={cn(
              "w-full flex items-center gap-3 px-4 py-2.5 text-xs font-medium transition-colors rounded-lg",
              activeTab === 'settings' ? "bg-slate-50 text-emerald-600" : "text-slate-500 hover:text-slate-900"
            )}
          >
            <Settings size={14} className={activeTab === 'settings' ? "text-emerald-600" : "text-slate-400"} /> Configuración
          </button>
          <button 
            onClick={() => auth.signOut()}
            className="w-full flex items-center gap-3 px-4 py-2.5 text-xs font-medium text-rose-500 hover:bg-rose-50 transition-colors rounded-lg"
          >
            <LogOut size={14} /> Cerrar Sesión
          </button>
        </div>
      </aside>
    </>
  );
}
