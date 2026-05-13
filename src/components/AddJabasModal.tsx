import React, { useState } from 'react';
import { Unit, Movement } from '../types';
import { Plus, X, Package } from 'lucide-react';
import { motion } from 'motion/react';

interface AddJabasModalProps {
  unit: Unit;
  movement: Movement;
  onClose: () => void;
  onSubmit: (jv: number, jn: number) => void;
}

export default function AddJabasModal({ unit, movement, onClose, onSubmit }: AddJabasModalProps) {
  const [jv, setJv] = useState(0);
  const [jn, setJn] = useState(0);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (jv === 0 && jn === 0) return;
    onSubmit(jv, jn);
  };

  return (
    <div className="bg-white rounded-3xl shadow-2xl p-6 sm:p-8 w-full max-w-sm border border-slate-100 overflow-hidden relative">
      <div className="absolute top-0 left-0 w-full h-1.5 bg-blue-600" />
      
      <div className="flex justify-between items-start mb-6 sm:mb-8">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 sm:w-12 sm:h-12 bg-blue-50 rounded-xl sm:rounded-2xl flex items-center justify-center text-blue-600">
            <Package size={20} className="sm:hidden" />
            <Package size={24} className="hidden sm:block" />
          </div>
          <div>
            <h3 className="text-lg sm:text-xl font-bold text-slate-800 uppercase italic">Agregar Jabas</h3>
            <p className="text-[9px] sm:text-[10px] text-slate-400 font-bold uppercase tracking-widest">Unidad #{unit.number}</p>
          </div>
        </div>
        <button onClick={onClose} className="p-1 text-slate-400 hover:text-slate-600">
          <X size={20} />
        </button>
      </div>

      <div className="bg-slate-50 rounded-2xl p-4 mb-8">
        <div className="flex justify-between items-center mb-2">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Carga Actual:</span>
        </div>
        <div className="flex gap-4">
           <div className="px-3 py-1.5 bg-white rounded-lg border border-slate-200">
              <span className="text-[9px] font-black text-slate-400 block leading-none mb-1">VERDES</span>
              <span className="text-sm font-black text-slate-800">{movement.jvOut}</span>
           </div>
           <div className="px-3 py-1.5 bg-white rounded-lg border border-slate-200">
              <span className="text-[9px] font-black text-slate-400 block leading-none mb-1">NEGRAS</span>
              <span className="text-sm font-black text-slate-800">{movement.jnOut}</span>
           </div>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest px-1">Verdes a sumar</label>
            <input 
              type="number"
              min="0"
              value={jv}
              onChange={(e) => setJv(Number(e.target.value))}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 font-mono text-lg font-bold outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent"
              autoFocus
            />
          </div>
          <div className="space-y-2">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest px-1">Negras a sumar</label>
            <input 
              type="number"
              min="0"
              value={jn}
              onChange={(e) => setJn(Number(e.target.value))}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 font-mono text-lg font-bold outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent"
            />
          </div>
        </div>

        <button 
          type="submit"
          className="w-full py-4 bg-blue-600 text-white font-bold uppercase text-[10px] tracking-widest rounded-xl hover:bg-blue-700 shadow-lg shadow-blue-200 transition-all flex items-center justify-center gap-2"
        >
          <Plus size={14} /> Confirmar Adición
        </button>
      </form>
    </div>
  );
}
