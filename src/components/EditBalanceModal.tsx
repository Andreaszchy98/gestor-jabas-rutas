import React, { useState } from 'react';
import { Unit } from '../types';
import { X, Save, Scale } from 'lucide-react';
import { motion } from 'motion/react';

interface EditBalanceModalProps {
  unit: Unit;
  onClose: () => void;
  onSubmit: (jv: number, jn: number) => void;
}

export default function EditBalanceModal({ unit, onClose, onSubmit }: EditBalanceModalProps) {
  const [jvPending, setJvPending] = useState(unit.jvPending);
  const [jnPending, setJnPending] = useState(unit.jnPending);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(jvPending, jnPending);
  };

  return (
    <div className="bg-white rounded-3xl p-6 sm:p-8 w-full max-w-sm border border-slate-100 overflow-hidden relative">
      <div className="absolute top-0 left-0 w-full h-1.5 bg-emerald-500" />
      
      <div className="flex justify-between items-start mb-6 sm:mb-8">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 sm:w-12 sm:h-12 bg-emerald-50 rounded-xl sm:rounded-2xl flex items-center justify-center text-emerald-600">
            <Scale size={20} className="sm:hidden" />
            <Scale size={24} className="hidden sm:block" />
          </div>
          <div>
            <h3 className="text-lg sm:text-xl font-bold text-slate-800 uppercase italic">Ajustar Saldo</h3>
            <p className="text-[9px] sm:text-[10px] text-slate-400 font-bold uppercase tracking-widest">Unidad #{unit.number}</p>
          </div>
        </div>
        <button onClick={onClose} className="p-1 text-slate-400 hover:text-slate-600 transition-colors">
          <X size={20} />
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="space-y-4">
          <div className="space-y-2">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest px-1">Jabas Verdes (Pendientes)</label>
            <input 
              type="number"
              min="0"
              value={jvPending}
              onChange={(e) => setJvPending(Number(e.target.value))}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 font-mono text-lg font-bold outline-none focus:ring-2 focus:ring-emerald-500 transition-all"
            />
          </div>
          <div className="space-y-2">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest px-1">Jabas Negras (Pendientes)</label>
            <input 
              type="number"
              min="0"
              value={jnPending}
              onChange={(e) => setJnPending(Number(e.target.value))}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 font-mono text-lg font-bold outline-none focus:ring-2 focus:ring-emerald-500 transition-all"
            />
          </div>
        </div>

        <button 
          type="submit"
          className="w-full py-4 bg-slate-900 text-white font-bold uppercase text-[10px] tracking-widest rounded-xl hover:bg-slate-800 shadow-xl shadow-slate-200 transition-all flex items-center justify-center gap-3"
        >
          <Save size={18} /> Actualizar Saldos
        </button>
      </form>
    </div>
  );
}
