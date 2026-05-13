import React from 'react';
import { Unit, Movement, Driver, Route } from '../types';
import { Truck, Box, AlertTriangle, ArrowRight, History, Move } from 'lucide-react';
import { formatDate, cn } from '../lib/utils';

interface DashboardProps {
  units: Unit[];
  movements: Movement[];
  drivers: Driver[];
  routes: Route[];
  onSelectUnit: (unit: Unit) => void;
}

export default function Dashboard({ units, movements, drivers, routes, onSelectUnit }: DashboardProps) {
  const activeOrRecentMovements = movements.slice(0, 20);
  const activeMovementsOnly = movements.filter(m => m.status === 'Active' || m.status === 'Pantano');
  const jvInRoute = activeMovementsOnly.reduce((acc, m) => acc + m.jvOut, 0);
  const jnInRoute = activeMovementsOnly.reduce((acc, m) => acc + m.jnOut, 0);
  const unitsInPantano = units.filter(u => u.status === 'In Pantano').length;

  return (
    <div className="space-y-6 lg:space-y-8">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 lg:gap-6">
        <div className="card p-4 lg:p-6">
          <div className="flex items-center gap-2 text-slate-400 mb-2">
            <Truck size={14} /> <span className="text-[9px] lg:text-[10px] font-bold uppercase tracking-wider">En Ruta</span>
          </div>
          <div className="text-xl lg:text-3xl font-bold text-slate-800 tracking-tight">{activeMovementsOnly.filter(m => m.status === 'Active').length}</div>
        </div>
        
        <div className="card p-4 lg:p-6 bg-amber-50/50 border-amber-200">
          <div className="flex items-center gap-2 text-amber-600 mb-2">
            <AlertTriangle size={14} /> <span className="text-[9px] lg:text-[10px] font-bold uppercase tracking-wider">En Pantano</span>
          </div>
          <div className="text-xl lg:text-3xl font-bold text-amber-700 tracking-tight">{unitsInPantano}</div>
        </div>

        <div className="card p-4 lg:p-6">
          <div className="flex items-center gap-2 text-slate-400 mb-2">
            <Box size={14} className="text-emerald-600" /> <span className="text-[9px] lg:text-[10px] font-bold uppercase tracking-wider">JV Fuera</span>
          </div>
          <div className="text-xl lg:text-3xl font-bold text-emerald-600 tracking-tight">{jvInRoute} <span className="hidden lg:inline text-sm font-normal text-slate-400 ml-1 italic lowercase">en campo</span></div>
        </div>

        <div className="card p-4 lg:p-6">
          <div className="flex items-center gap-2 text-slate-400 mb-2">
            <Box size={14} /> <span className="text-[9px] lg:text-[10px] font-bold uppercase tracking-wider">JN Fuera</span>
          </div>
          <div className="text-xl lg:text-3xl font-bold text-slate-800 tracking-tight">{jnInRoute} <span className="hidden lg:inline text-sm font-normal text-slate-400 ml-1 italic lowercase">en campo</span></div>
        </div>
      </div>
    </div>
  );
}
