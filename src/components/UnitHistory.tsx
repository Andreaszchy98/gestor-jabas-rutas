import React from 'react';
import { Movement, Unit, Driver, Route } from '../types';
import { formatDate } from '../lib/utils';
import { History, ArrowLeft, CheckCircle, AlertTriangle } from 'lucide-react';
import { cn } from '../lib/utils';

interface UnitHistoryProps {
  unit: Unit;
  movements: Movement[];
  drivers: Driver[];
  routes: Route[];
  onBack: () => void;
}

export default function UnitHistory({ unit, movements, drivers, routes, onBack }: UnitHistoryProps) {
  const unitMovements = movements
    .filter(m => m.unitId === unit.id)
    .sort((a, b) => new Date(b.exitTime).getTime() - new Date(a.exitTime).getTime());

  return (
    <div className="space-y-6 lg:space-y-8">
      <div className="flex items-center gap-4 lg:gap-6">
        <button 
          onClick={onBack}
          className="p-2 lg:p-3 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-500 transition-all shadow-sm"
        >
          <ArrowLeft size={16} />
        </button>
        <div>
          <h2 className="text-lg lg:text-2xl font-bold text-slate-800 tracking-tight flex items-center gap-2 lg:gap-3">
            Unidad <span className="font-mono bg-slate-100 px-2 py-0.5 rounded text-base lg:text-lg">#{unit.number}</span>
          </h2>
          <p className="text-[9px] lg:text-[10px] font-bold uppercase tracking-widest text-slate-400 mt-0.5 lg:mt-1">Historial Operativo</p>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 lg:gap-6">
        <div className="card p-4 lg:p-6">
          <div className="text-[9px] lg:text-[10px] font-bold uppercase text-slate-400 tracking-widest mb-1 lg:mb-2">Estado</div>
          <div className={cn(
            "text-sm lg:text-lg font-bold uppercase tracking-wide",
            unit.status === 'Available' ? "text-emerald-600" : 
            unit.status === 'Loading' ? "text-blue-600" : "text-amber-600"
          )}>{unit.status === 'Loading' ? 'Cargando' : unit.status}</div>
        </div>
        <div className="card p-4 lg:p-6 bg-emerald-50/30 border-emerald-100">
          <div className="text-[9px] lg:text-[10px] font-bold uppercase text-emerald-600 tracking-widest mb-1 lg:mb-2">JV Pend.</div>
          <div className="text-xl lg:text-2xl font-bold text-emerald-700">{unit.jvPending}</div>
        </div>
        <div className="card p-4 lg:p-6 col-span-2 lg:col-span-1">
          <div className="text-[9px] lg:text-[10px] font-bold uppercase text-slate-400 tracking-widest mb-1 lg:mb-2">JN Pend.</div>
          <div className="text-xl lg:text-2xl font-bold text-slate-800">{unit.jnPending} <span className="text-[10px] font-normal opacity-40">devolución</span></div>
        </div>
      </div>

      <div className="card overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 bg-white flex items-center gap-2">
          <History size={14} className="text-slate-400" />
          <h3 className="font-bold text-slate-700 uppercase text-[10px] tracking-widest">Cronología de Movimientos</h3>
        </div>
        
        <div className="divide-y divide-slate-100">
          {unitMovements.length === 0 ? (
            <div className="p-12 text-center text-slate-400 font-medium italic">No hay historial registrado para esta unidad</div>
          ) : (
            unitMovements.map((move) => {
              const driver = drivers.find(d => d.id === move.driverId);
              const route = routes.find(r => r.id === move.routeId);
              const isCompleted = move.status === 'Completed';
              
              return (
                <div key={move.id} className="p-4 lg:p-6 hover:bg-slate-50 transition-colors">
                  <div className="flex flex-col lg:flex-row justify-between items-start gap-4">
                    <div className="space-y-2 lg:space-y-3">
                      <div className="flex items-center gap-2 lg:gap-3">
                        <div className={cn(
                          "w-2 h-2 rounded-full",
                          isCompleted ? "bg-emerald-500" : "bg-amber-500"
                        )}></div>
                        <span className="font-bold text-slate-800 text-sm lg:text-base">{route?.name}</span>
                        <span className="text-[9px] lg:text-[10px] font-mono px-2 py-0.5 rounded border border-slate-100 bg-white text-slate-400">Vale: {move.folio}</span>
                      </div>
                      <div className="text-[10px] lg:text-xs flex flex-wrap items-center gap-3">
                        <p className="text-slate-500"><span className="font-bold text-slate-400 uppercase tracking-tighter mr-1">Chofer:</span> {driver?.name}</p>
                        {isCompleted && <span className="text-emerald-600 font-bold uppercase text-[8px] lg:text-[9px] bg-emerald-50 px-2 py-0.5 rounded-full">OK</span>}
                      </div>
                      {move.notes && (
                        <div className="mt-2 text-xs text-slate-500 italic bg-amber-50/50 p-3 rounded-lg border border-amber-100/50">
                          <span className="font-bold text-amber-600 text-[10px] uppercase block mb-1">Nota del Operador:</span>
                          "{move.notes}"
                        </div>
                      )}
                    </div>
                    
                    <div className="flex w-full lg:w-auto justify-between lg:justify-end gap-6 lg:gap-10">
                      <div className="text-left lg:text-right">
                        <div className="text-[8px] lg:text-[9px] font-bold uppercase text-slate-400 tracking-widest mb-1 lg:mb-1.5 border-b border-slate-100 pb-0.5">Salida</div>
                        <div className="data-value text-[10px] lg:text-[11px] text-slate-600">{formatDate(move.exitTime)}</div>
                        <div className="mt-2 flex gap-1 lg:gap-1.5 justify-start lg:justify-end">
                           <span className="bg-emerald-50 text-emerald-700 text-[9px] lg:text-[10px] px-1.5 lg:px-2 py-0.5 rounded font-bold">JV {move.jvOut}</span>
                           <span className="bg-slate-100 text-slate-800 text-[9px] lg:text-[10px] px-1.5 lg:px-2 py-0.5 rounded font-bold">JN {move.jnOut}</span>
                        </div>
                      </div>

                      {move.entryTime && (
                        <div className="text-right border-l border-slate-100 pl-4 lg:pl-10">
                          <div className="text-[8px] lg:text-[9px] font-bold uppercase text-emerald-600 tracking-widest mb-1 lg:mb-1.5 border-b border-emerald-50 pb-0.5">Regreso</div>
                          <div className="data-value text-[10px] lg:text-[11px] text-slate-600">{formatDate(move.entryTime)}</div>
                          <div className="mt-2 flex gap-1 lg:gap-1.5 justify-end">
                             <span className="bg-emerald-100/50 text-emerald-800 text-[9px] lg:text-[10px] px-1.5 lg:px-2 py-0.5 rounded font-medium">JV {move.jvIn}</span>
                             <span className="bg-slate-50 text-slate-500 text-[9px] lg:text-[10px] px-1.5 lg:px-2 py-0.5 rounded font-medium">JN {move.jnIn}</span>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
