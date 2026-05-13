import React from 'react';
import { Unit, Movement, Driver, Route } from '../types';
import { cn } from '../lib/utils';
import { Edit2, Plus, Check } from 'lucide-react';

interface MonitoringTableProps {
  movements: Movement[];
  units: Unit[];
  drivers: Driver[];
  routes: Route[];
  onAddJabas: (unit: Unit, movement: Movement) => void;
  onDispatch: (unit: Unit) => void;
  onEdit: (movement: Movement) => void;
}

export default function MonitoringTable({ 
  movements, 
  units, 
  drivers, 
  routes, 
  onAddJabas, 
  onDispatch, 
  onEdit 
}: MonitoringTableProps) {
  return (
    <div className="card overflow-hidden rounded-2xl border-slate-100 shadow-xl shadow-slate-200/20">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-50 border-b border-slate-100">
            <tr>
              <th className="col-header p-4 pl-6">Hora</th>
              <th className="col-header p-4">Folio/Unidad</th>
              <th className="col-header p-4">Chofer/Ruta</th>
              <th className="col-header p-4">Salida (V/N)</th>
              <th className="col-header p-4">Retorno (V/N)</th>
              <th className="col-header p-4">Observaciones</th>
              <th className="col-header p-4 pr-6">Estado</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {movements.length === 0 ? (
              <tr>
                <td colSpan={7} className="p-16 text-center">
                  <p className="text-slate-400 font-medium italic text-[10px] uppercase tracking-widest">No hay movimientos registrados</p>
                </td>
              </tr>
            ) : (
              movements.map(m => {
                const u = units.find(unit => unit.id === m.unitId);
                const d = drivers.find(driver => driver.id === m.driverId);
                const r = routes.find(route => route.id === m.routeId);
                return (
                  <tr key={m.id} className="data-row hover:bg-slate-50/50 transition-colors">
                    <td className="px-6 py-4 font-mono text-[10px] text-slate-500">
                      {new Date(m.exitTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex flex-col">
                        <span className="font-black italic text-slate-800">#{u?.number || '---'}</span>
                        <span className="text-[9px] font-bold text-slate-400 uppercase tracking-tighter">{m.folio || '---'}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex flex-col">
                        <span className="font-bold text-slate-700">{d?.name || '---'}</span>
                        <span className="text-[9px] font-bold text-emerald-600 uppercase tracking-tighter">{r?.name || 'Venta Local'}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-1.5">
                        <span className="px-1.5 py-0.5 bg-slate-100 rounded text-[10px] font-bold">{m.jvOut} Verdes</span>
                        <span className="px-1.5 py-0.5 bg-slate-100 rounded text-[10px] font-bold">{m.jnOut} Negras</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      {m.status === 'Completed' ? (
                        <div className="flex items-center gap-1.5">
                          <span className="px-1.5 py-0.5 bg-emerald-50 text-emerald-700 rounded text-[10px] font-bold">{m.jvIn} Verdes</span>
                          <span className="px-1.5 py-0.5 bg-emerald-50 text-emerald-700 rounded text-[10px] font-bold">{m.jnIn} Negras</span>
                        </div>
                      ) : (
                        <span className="text-[10px] font-bold text-slate-300 italic">En Camino</span>
                      )}
                    </td>
                    <td className="px-6 py-4 max-w-[150px] truncate">
                      <p className="text-[10px] text-slate-500 italic leading-tight" title={m.notes}>
                        {m.notes || '---'}
                      </p>
                    </td>
                    <td className="px-6 py-4 pr-6">
                      <div className="flex flex-col items-end gap-2">
                        <span className={cn(
                          "px-2.5 py-1 rounded-full text-[9px] font-bold uppercase tracking-wider",
                          m.status === 'Completed' ? "bg-emerald-100 text-emerald-700" : 
                          m.status === 'Pantano' ? "bg-amber-100 text-amber-700" :
                          m.status === 'Loading' ? "bg-blue-100 text-blue-700" :
                          "bg-slate-100 text-slate-500"
                        )}>
                          {m.status === 'Loading' ? 'Cargando' : m.status}
                        </span>
                        {m.status === 'Loading' && u && (
                          <div className="flex gap-2">
                            <button 
                              onClick={() => onAddJabas(u, m)}
                              className="px-2 py-1 bg-blue-50 text-blue-600 rounded-lg text-[9px] font-bold uppercase tracking-wider hover:bg-blue-100 border border-blue-100 transition-all font-bold"
                            >
                              + Jabas
                            </button>
                            <button 
                              onClick={() => onDispatch(u)}
                              className="px-2 py-1 bg-blue-600 text-white rounded-lg text-[9px] font-bold uppercase tracking-wider hover:bg-blue-700 shadow-md transition-all font-bold"
                            >
                              Despachar
                            </button>
                          </div>
                        )}
                        <button 
                          onClick={() => onEdit(m)}
                          className="px-2 py-1 bg-slate-50 text-slate-400 rounded-lg text-[9px] font-bold uppercase tracking-wider hover:bg-slate-100 hover:text-slate-600 transition-all border border-slate-100"
                        >
                          Editar
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
