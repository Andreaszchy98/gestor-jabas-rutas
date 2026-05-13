import React, { useState, useEffect } from 'react';
import { Movement, Driver, Route } from '../types';
import { X, Save, Edit, ClipboardList, User, Navigation } from 'lucide-react';
import { motion } from 'motion/react';

interface EditMovementModalProps {
  movement: Movement;
  unitNumber: string;
  drivers: Driver[];
  routes: Route[];
  onClose: () => void;
  onSubmit: (data: Partial<Movement>) => void;
}

export default function EditMovementModal({ movement, unitNumber, drivers, routes, onClose, onSubmit }: EditMovementModalProps) {
  const [formData, setFormData] = useState({
    folio: movement.folio || '',
    driverId: movement.driverId || '',
    routeId: movement.routeId || '',
    jvOut: movement.jvOut || 0,
    jnOut: movement.jnOut || 0,
    jvIn: movement.jvIn || 0,
    jnIn: movement.jnIn || 0,
    notes: movement.notes || ''
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <div className="bg-white rounded-3xl md:rounded-[2.5rem] shadow-2xl p-4 sm:p-8 w-full max-w-lg border border-slate-100 overflow-hidden relative">
      <div className="absolute top-0 left-0 w-full h-1.5 bg-slate-900" />
      
      <div className="flex justify-between items-start mb-6 sm:mb-8">
        <div className="flex items-center gap-3 sm:gap-4">
          <div className="w-10 h-10 sm:w-14 sm:h-14 bg-slate-50 rounded-xl sm:rounded-2xl flex items-center justify-center text-slate-900">
            <Edit size={20} className="sm:hidden" />
            <Edit size={28} className="hidden sm:block" />
          </div>
          <div>
            <h3 className="text-lg sm:text-2xl font-bold text-slate-800 uppercase italic leading-none mb-1">Editar Registro</h3>
            <p className="text-[9px] sm:text-[10px] text-slate-400 font-bold uppercase tracking-widest flex items-center gap-2">
              <span className="text-slate-900">Unidad #{unitNumber}</span>
              <span className="opacity-30">|</span>
              <span>Folio: {movement.folio}</span>
            </p>
          </div>
        </div>
        <button onClick={onClose} className="p-1.5 sm:p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-50 rounded-xl transition-all">
          <X size={20} className="sm:hidden" />
          <X size={24} className="hidden sm:block" />
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6 sm:space-y-8">
        <div className="space-y-4 sm:space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Folio */}
            <div className="space-y-1.5 sm:space-y-2">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest px-1 flex items-center gap-2">
                <ClipboardList size={12} /> Folio / Vale
              </label>
              <input 
                type="text"
                value={formData.folio}
                onChange={(e) => setFormData({ ...formData, folio: e.target.value })}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl sm:rounded-2xl px-4 sm:px-6 py-3 sm:py-4 font-mono text-base sm:text-lg font-bold outline-none focus:ring-2 focus:ring-slate-900 focus:border-transparent transition-all"
                placeholder="00000"
              />
            </div>

            {/* Route */}
            <div className="space-y-1.5 sm:space-y-2">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest px-1 flex items-center gap-2">
                <Navigation size={12} /> Ruta
              </label>
              <select 
                value={formData.routeId}
                onChange={(e) => setFormData({ ...formData, routeId: e.target.value })}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl sm:rounded-2xl px-4 sm:px-6 py-3 sm:py-4 text-xs sm:text-sm font-bold outline-none focus:ring-2 focus:ring-slate-900 focus:border-transparent transition-all"
              >
                {routes.map(r => (
                  <option key={r.id} value={r.id}>{r.name}</option>
                ))}
              </select>
            </div>

            {/* Driver */}
            <div className="space-y-1.5 sm:space-y-2 md:col-span-2">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest px-1 flex items-center gap-2">
                <User size={12} /> Chofer
              </label>
              <select 
                value={formData.driverId}
                onChange={(e) => setFormData({ ...formData, driverId: e.target.value })}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl sm:rounded-2xl px-4 sm:px-6 py-3 sm:py-4 text-xs sm:text-sm font-bold outline-none focus:ring-2 focus:ring-slate-900 focus:border-transparent transition-all"
              >
                {drivers.map(d => (
                  <option key={d.id} value={d.id}>{d.name}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Jabas Section */}
          <div className="grid grid-cols-2 gap-4 sm:gap-6">
            <div className="space-y-4">
              <div className="flex items-center gap-2 px-1">
                <div className="w-1.5 h-1.5 rounded-full bg-slate-400" />
                <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Salida</span>
              </div>
              <div className="space-y-3">
                <div className="space-y-1.5">
                    <label className="text-[9px] font-bold text-slate-400 uppercase tracking-widest px-1">JV</label>
                    <input 
                      type="number"
                      min="0"
                      value={formData.jvOut}
                      onChange={(e) => setFormData({ ...formData, jvOut: Number(e.target.value) })}
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg sm:rounded-xl px-3 sm:px-4 py-2.5 sm:py-3 font-mono text-sm font-bold outline-none focus:ring-2 focus:ring-slate-900 transition-all"
                    />
                </div>
                <div className="space-y-1.5">
                    <label className="text-[9px] font-bold text-slate-400 uppercase tracking-widest px-1">JN</label>
                    <input 
                      type="number"
                      min="0"
                      value={formData.jnOut}
                      onChange={(e) => setFormData({ ...formData, jnOut: Number(e.target.value) })}
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg sm:rounded-xl px-3 sm:px-4 py-2.5 sm:py-3 font-mono text-sm font-bold outline-none focus:ring-2 focus:ring-slate-900 transition-all"
                    />
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex items-center gap-2 px-1">
                <div className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest text-emerald-600">Retorno</span>
              </div>
              <div className="space-y-3">
                <div className="space-y-1.5">
                    <label className="text-[9px] font-bold text-slate-400 uppercase tracking-widest px-1">JV</label>
                    <input 
                      type="number"
                      min="0"
                      value={formData.jvIn}
                      disabled={movement.status !== 'Completed'}
                      onChange={(e) => setFormData({ ...formData, jvIn: Number(e.target.value) })}
                      className="w-full bg-emerald-50/50 border border-emerald-100 rounded-lg sm:rounded-xl px-3 sm:px-4 py-2.5 sm:py-3 font-mono text-sm font-bold outline-none focus:ring-2 focus:ring-emerald-600 transition-all disabled:opacity-50"
                    />
                </div>
                <div className="space-y-1.5">
                    <label className="text-[9px] font-bold text-slate-400 uppercase tracking-widest px-1">JN</label>
                    <input 
                      type="number"
                      min="0"
                      value={formData.jnIn}
                      disabled={movement.status !== 'Completed'}
                      onChange={(e) => setFormData({ ...formData, jnIn: Number(e.target.value) })}
                      className="w-full bg-emerald-50/50 border border-emerald-100 rounded-lg sm:rounded-xl px-3 sm:px-4 py-2.5 sm:py-3 font-mono text-sm font-bold outline-none focus:ring-2 focus:ring-emerald-600 transition-all disabled:opacity-50"
                    />
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-1.5 sm:space-y-2">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest px-1">Observaciones</label>
            <textarea 
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl sm:rounded-2xl px-4 sm:px-6 py-3 sm:py-4 text-xs sm:text-sm font-medium outline-none focus:ring-2 focus:ring-slate-900 min-h-[80px] sm:min-h-[100px] resize-none"
            />
          </div>
        </div>

        <button 
          type="submit"
          className="w-full py-4 sm:py-5 bg-slate-900 text-white font-bold uppercase text-[10px] sm:text-[11px] tracking-widest rounded-xl sm:rounded-2xl hover:bg-slate-800 shadow-xl shadow-slate-200 transition-all flex items-center justify-center gap-3"
        >
          <Save size={18} /> Guardar Cambios
        </button>
      </form>
    </div>
  );
}
