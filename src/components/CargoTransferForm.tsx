import React, { useState } from 'react';
import { Movement, Unit, Driver, Route } from '../types';
import { ArrowRight, User, Navigation, AlertCircle } from 'lucide-react';
import { cn } from '../lib/utils';

interface CargoTransferFormProps {
  sourceMovement: Movement;
  units: Unit[];
  onSubmit: (data: { destUnitId: string, jv: number, jn: number, notes: string }) => void;
  onClose: () => void;
}

export default function CargoTransferForm({ 
  sourceMovement, 
  units, 
  onSubmit, 
  onClose 
}: CargoTransferFormProps) {
  const [destUnitId, setDestUnitId] = useState('');
  const [jv, setJv] = useState(0);
  const [jn, setJn] = useState(0);
  const [notes, setNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const sourceUnit = units.find(u => u.id === sourceMovement.unitId);
  const targetUnits = units.filter(u => (u.status === 'Available' || u.status === 'In Pantano') && u.id !== sourceMovement.unitId);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!destUnitId || isSubmitting) return;
    
    setIsSubmitting(true);
    try {
      await onSubmit({ destUnitId, jv, jn, notes });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="p-6 lg:p-8 space-y-6">
      <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
        <div className="p-2 bg-amber-50 text-amber-600 rounded-lg">
          <ArrowRight size={20} />
        </div>
        <div>
          <h2 className="text-xl font-bold text-slate-800 tracking-tight text-amber-700 uppercase italic">Traspaso Directo</h2>
          <p className="text-[10px] text-slate-400 uppercase tracking-widest font-bold">Mover carga de U-{sourceUnit?.number} a Unidad Bodega</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
           <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-2">Disponibles en U-{sourceUnit?.number}</span>
           <div className="flex gap-6">
             <div className="flex items-center gap-2">
               <div className="w-2 h-2 rounded-full bg-emerald-500"></div>
               <span className="text-sm font-black text-slate-700">{sourceMovement.jvOut} Jabas Verdes</span>
             </div>
             <div className="flex items-center gap-2">
               <div className="w-2 h-2 rounded-full bg-slate-800"></div>
               <span className="text-sm font-black text-slate-700">{sourceMovement.jnOut} Jabas Negras</span>
             </div>
           </div>
        </div>

        <div className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest px-1">Nueva Unidad Bodega (Disponibles o en Pantano)</label>
            <select 
              className="w-full bg-white border border-slate-200 rounded-xl px-4 py-3 text-sm font-bold focus:ring-2 focus:ring-amber-500 outline-none appearance-none"
              value={destUnitId}
              onChange={(e) => setDestUnitId(e.target.value)}
              required
            >
              <option value="">Seleccionar Unidad...</option>
              {targetUnits.map(u => (
                <option key={u.id} value={u.id}>
                  Unidad #{u.number} {u.status === 'In Pantano' ? '(Ya en Pantano)' : '(Disponible)'}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest px-1">Jabas Verdes a mover</label>
            <input 
              type="number"
              min="0"
              max={sourceMovement.jvOut}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm font-bold focus:bg-white focus:ring-2 focus:ring-amber-500 outline-none transition-all"
              value={jv}
              onChange={(e) => setJv(Number(e.target.value))}
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest px-1">Jabas Negras a mover</label>
            <input 
              type="number"
              min="0"
              max={sourceMovement.jnOut}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm font-bold focus:bg-white focus:ring-2 focus:ring-amber-500 outline-none transition-all"
              value={jn}
              onChange={(e) => setJn(Number(e.target.value))}
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest px-1">Glosa / Observación</label>
          <textarea 
            className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:bg-white focus:ring-2 focus:ring-amber-500 outline-none transition-all resize-none"
            rows={2}
            placeholder="Ej: Unidad de reemplazo por falla mecánica..."
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />
        </div>

        {(jv + jn === 0) && (
          <div className="p-3 bg-amber-50 border border-amber-100 rounded-lg flex items-center gap-2 text-[10px] font-bold text-amber-700 uppercase tracking-tight">
            <AlertCircle size={14} />
            Indique las cantidades a transferir
          </div>
        )}

        <div className="flex gap-4 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 py-4 px-4 rounded-xl border border-slate-200 text-slate-600 font-bold uppercase text-[10px] tracking-widest hover:bg-slate-50 transition-all"
          >
            Cerrar
          </button>
          <button
            type="submit"
            disabled={!destUnitId || (jv + jn === 0) || isSubmitting}
            className="flex-[2] py-4 px-4 rounded-xl bg-amber-600 text-white font-bold uppercase text-[10px] tracking-widest hover:shadow-xl hover:shadow-amber-500/20 transition-all disabled:opacity-30 disabled:cursor-not-allowed shadow-lg flex items-center justify-center gap-2"
          >
            {isSubmitting ? 'Procesando...' : 'Procesar Traspaso'}
          </button>
        </div>
      </form>
    </div>
  );
}
